import { readFile } from "node:fs/promises"
import path from "node:path"
import fontkit from "@pdf-lib/fontkit"
import { layoutMultilineText, PDFDocument, type PDFFont, rgb, TextAlignment } from "pdf-lib"
import QRCode from "qrcode"

import { formatSpanishDate } from "@/lib/certificates/formatDate"
import type { CertificateToRender } from "@/lib/services/certificateService"

const BLACK = rgb(0.12, 0.12, 0.12)
const GRAY = rgb(0.27, 0.28, 0.27)
const BLUE = rgb(0.04, 0.34, 0.82)

const LEFT = 56
const NAME_MAX_WIDTH = 600
const PARAGRAPH_WIDTH = 430

function readAsset(relativePath: string) {
  return readFile(path.join(process.cwd(), "src/assets/certificates", relativePath))
}

export async function renderCertificatePdf(certificate: CertificateToRender, origin: string) {
  const { id, name, type, event } = certificate

  const [template, regularBytes, boldBytes] = await Promise.all([
    readAsset(`templates/${event.slug}.pdf`),
    readAsset("fonts/GoogleSansFlex-Regular.ttf"),
    readAsset("fonts/GoogleSansFlex-Bold.ttf"),
  ])

  const doc = await PDFDocument.load(template)
  doc.registerFontkit(fontkit)
  const regular = await doc.embedFont(regularBytes, { subset: true })
  const bold = await doc.embedFont(boldBytes, { subset: true })

  const page = doc.getPage(0)
  const center = page.getWidth() / 2

  function drawCentered(text: string, y: number, size: number, font: PDFFont, color = BLACK) {
    page.drawText(text, {
      x: center - font.widthOfTextAtSize(text, size) / 2,
      y,
      size,
      font,
      color,
    })
  }

  const isOrganizer = type === "organizer"
  const eventDate = formatSpanishDate(event.date)
  const verifyUrl = `${origin}/certificado/${id}`

  drawCentered(`CERTIFICADO DE ${isOrganizer ? "ORGANIZACIÓN" : "PARTICIPACIÓN"}`, 451, 32, bold)
  drawCentered(
    "Por la presente se reconoce y se otorga este certificado a:",
    427,
    13,
    regular,
    GRAY
  )

  let nameSize = 34
  while (nameSize > 16 && bold.widthOfTextAtSize(name, nameSize) > NAME_MAX_WIDTH) nameSize -= 1
  drawCentered(name, 382, nameSize, bold)

  const paragraph = layoutMultilineText(
    `Por su destacada participación como ${isOrganizer ? "organizador" : "participante"} en el evento ${event.name}${eventDate ? ` celebrado el ${eventDate}` : ""}`,
    {
      alignment: TextAlignment.Center,
      font: regular,
      fontSize: 14,
      bounds: { x: center - PARAGRAPH_WIDTH / 2, y: 359, width: PARAGRAPH_WIDTH, height: 0 },
    }
  )
  for (const { text, y } of paragraph.lines) drawCentered(text, y, 14, regular)

  const footer = { x: LEFT, font: regular }
  page.drawText(`Emitido en Sucre, Bolivia, el ${formatSpanishDate(certificate.issuedAt)}`, {
    ...footer,
    y: 83,
    size: 11,
    color: BLACK,
  })
  page.drawText(`Certificado ID: ${id}`, { ...footer, y: 67, size: 9, color: GRAY })
  page.drawText(`Verificar en: ${verifyUrl}`, { ...footer, y: 52, size: 9, color: BLUE })

  const qr = await doc.embedPng(await QRCode.toBuffer(verifyUrl, { width: 300, margin: 1 }))
  page.drawImage(qr, { x: 706, y: 56, width: 80, height: 80 })

  return doc.save()
}
