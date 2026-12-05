import { readFile } from "node:fs/promises"
import path from "node:path"
import fontkit from "@pdf-lib/fontkit"
import { PDFDocument, type PDFFont, type PDFPage, rgb } from "pdf-lib"
import QRCode from "qrcode"

import defaultLayoutConfig from "@/assets/certificates/templates/default.layout.json"
import type { CertificateDTO } from "@/lib/services/certificateService"

interface TextElementConfig {
  text?: string
  organizerText?: string
  x: number
  y: number
  size: number
  minSize?: number
  maxWidth?: number
  font: "regular" | "bold"
  align: "left" | "center" | "right"
  color: string
}

interface CertificateLayoutConfig {
  page: { width: number; height: number }
  fonts: { regular: string; bold: string }
  elements: {
    chapterLabel: TextElementConfig
    heading: TextElementConfig
    subtitle: TextElementConfig
    recipientName: TextElementConfig
    roleLine: TextElementConfig
    eventTitle: TextElementConfig
    eventMeta: TextElementConfig
    issuedAt: TextElementConfig
    certificateId: TextElementConfig
    verifyUrl: TextElementConfig
    qrCode: { x: number; y: number; size: number }
  }
}

export interface RenderCertificateOptions {
  verifyOrigin?: string
}

const DEFAULT_VERIFY_ORIGIN = "https://gdgsucre.com"

function hexToRgb(hex: string) {
  const clean = hex.replace("#", "")
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255
  return rgb(r, g, b)
}

function fitFontSize(text: string, font: PDFFont, config: TextElementConfig): number {
  let size = config.size
  if (!config.maxWidth) return size

  const minSize = config.minSize ?? 12
  while (size > minSize && font.widthOfTextAtSize(text, size) > config.maxWidth) {
    size -= 1
  }
  return size
}

function drawConfiguredText(
  page: PDFPage,
  text: string,
  config: TextElementConfig,
  fonts: { regular: PDFFont; bold: PDFFont }
) {
  const font = fonts[config.font]
  const size = fitFontSize(text, font, config)
  const width = font.widthOfTextAtSize(text, size)

  let x = config.x
  if (config.align === "center") {
    x = config.x - width / 2
  } else if (config.align === "right") {
    x = config.x - width
  }

  page.drawText(text, {
    x,
    y: config.y,
    size,
    font,
    color: hexToRgb(config.color),
  })
}

function formatSpanishDate(dateInput: string | null, timeZone = "America/La_Paz"): string | null {
  if (!dateInput) return null

  const isDateOnly = dateInput.length === 10
  const normalized = isDateOnly ? `${dateInput}T12:00:00Z` : dateInput
  const date = new Date(normalized)
  if (Number.isNaN(date.getTime())) return dateInput

  return new Intl.DateTimeFormat("es-BO", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: isDateOnly ? "UTC" : timeZone,
  }).format(date)
}

async function readAssetFile(relativePath: string): Promise<Uint8Array> {
  try {
    return await readFile(new URL(`../../assets/certificates/${relativePath}`, import.meta.url))
  } catch {
    return await readFile(path.resolve(process.cwd(), "src/assets/certificates", relativePath))
  }
}

async function loadTemplateAndLayout(templateId: string): Promise<{
  templateBytes: Uint8Array
  layout: CertificateLayoutConfig
}> {
  const safeTemplateId = /^[a-z0-9_-]+$/i.test(templateId) ? templateId : "default"

  if (safeTemplateId !== "default") {
    try {
      const [templateBytes, layoutRaw] = await Promise.all([
        readAssetFile(`templates/${safeTemplateId}.pdf`),
        readAssetFile(`templates/${safeTemplateId}.layout.json`),
      ])
      const layout = JSON.parse(new TextDecoder().decode(layoutRaw)) as CertificateLayoutConfig
      return { templateBytes, layout }
    } catch {
      // Fall back to shared chapter template
    }
  }

  const templateBytes = await readAssetFile("templates/default.pdf")
  return { templateBytes, layout: defaultLayoutConfig as CertificateLayoutConfig }
}

export async function renderCertificatePdf(
  certificate: CertificateDTO,
  options: RenderCertificateOptions = {}
): Promise<Uint8Array> {
  const { templateBytes, layout } = await loadTemplateAndLayout(certificate.template_id)
  const [regularFontBytes, boldFontBytes] = await Promise.all([
    readAssetFile(`fonts/${layout.fonts.regular}`),
    readAssetFile(`fonts/${layout.fonts.bold}`),
  ])

  const doc = await PDFDocument.load(templateBytes)
  doc.registerFontkit(fontkit)

  const [regularFont, boldFont] = await Promise.all([
    doc.embedFont(regularFontBytes, { subset: true }),
    doc.embedFont(boldFontBytes, { subset: true }),
  ])

  const fonts = { regular: regularFont, bold: boldFont }
  const page = doc.getPage(0)
  const { elements } = layout

  const verifyOrigin = (options.verifyOrigin || DEFAULT_VERIFY_ORIGIN).replace(/\/+$/, "")
  const verifyPath = `/certificates/verify/${certificate.id}`
  const verifyUrl = `${verifyOrigin}${verifyPath}`

  const roleLabel = certificate.type === "organizer" ? "Organizador" : "Participante"
  const headingText =
    certificate.type === "organizer" && elements.heading.organizerText
      ? elements.heading.organizerText
      : (elements.heading.text ?? "CERTIFICADO DE PARTICIPACIÓN")

  const eventTitle = certificate.custom_title?.trim() || certificate.event_name
  const formattedEventDate = formatSpanishDate(certificate.event_date)
  const metaParts = [formattedEventDate, certificate.hours?.trim()].filter(Boolean)
  const eventMetaText = metaParts.join("  •  ")
  const issuedDateText = formatSpanishDate(certificate.issued_at) ?? certificate.issued_at

  drawConfiguredText(
    page,
    elements.chapterLabel.text ?? "GOOGLE DEVELOPER GROUP SUCRE",
    elements.chapterLabel,
    fonts
  )
  drawConfiguredText(page, headingText, elements.heading, fonts)
  drawConfiguredText(
    page,
    elements.subtitle.text ?? "Se otorga el presente certificado a:",
    elements.subtitle,
    fonts
  )
  drawConfiguredText(page, certificate.name, elements.recipientName, fonts)
  drawConfiguredText(
    page,
    `Por su participación en calidad de ${roleLabel} en:`,
    elements.roleLine,
    fonts
  )
  drawConfiguredText(page, eventTitle, elements.eventTitle, fonts)
  if (eventMetaText) {
    drawConfiguredText(page, eventMetaText, elements.eventMeta, fonts)
  }
  drawConfiguredText(page, `Emitido el ${issuedDateText}`, elements.issuedAt, fonts)
  drawConfiguredText(page, `Certificado ID: ${certificate.id}`, elements.certificateId, fonts)
  drawConfiguredText(page, `Verificar en: ${verifyUrl}`, elements.verifyUrl, fonts)

  const qrPngBuffer = await QRCode.toBuffer(verifyUrl, {
    type: "png",
    width: 300,
    margin: 1,
    color: {
      dark: "#111827",
      light: "#FFFFFF",
    },
  })
  const qrImage = await doc.embedPng(qrPngBuffer)
  page.drawImage(qrImage, {
    x: elements.qrCode.x,
    y: elements.qrCode.y,
    width: elements.qrCode.size,
    height: elements.qrCode.size,
  })

  return await doc.save()
}
