import { describe, expect, it } from "bun:test"
import { PDFDict, PDFDocument, PDFName } from "pdf-lib"
import { renderCertificatePdf } from "@/lib/certificates/renderCertificatePdf"
import type { CertificateDTO } from "@/lib/services/certificateService"

describe("renderCertificatePdf", () => {
  const sampleCertificate: CertificateDTO = {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    name: "María José Peña Núñez",
    type: "attendee",
    profile_id: "11111111-1111-1111-1111-111111111111",
    event_id: 1,
    file_url: null,
    issued_at: "2026-12-05T18:00:00.000Z",
    event_name: "DevFest Sucre 2026 — ¡Edición Especial ñandú ü!",
    event_date: "2026-11-15",
    event_slug: "devfest-26",
    template_id: "default",
    custom_title: "¿Qué hay de nuevo en IA? — Áéíóú Üñ",
    hours: "8 horas",
  }

  it("renders a valid %PDF- document with Spanish diacritics and embedded QR code", async () => {
    const pdfBytes = await renderCertificatePdf(sampleCertificate, {
      verifyOrigin: "https://gdgsucre.com",
    })

    expect(pdfBytes).toBeInstanceOf(Uint8Array)
    expect(pdfBytes.length).toBeGreaterThan(1000)

    const header = new TextDecoder().decode(pdfBytes.slice(0, 5))
    expect(header).toBe("%PDF-")

    const parsed = await PDFDocument.load(pdfBytes)
    expect(parsed.getPageCount()).toBe(1)

    const resources = parsed.getPage(0).node.Resources()
    const xObjects = resources?.lookup(PDFName.of("XObject"), PDFDict)
    expect(xObjects?.keys().length ?? 0).toBeGreaterThan(0)
  })

  it("renders a valid 1-page %PDF- document for organizer certificates", async () => {
    const pdfBytes = await renderCertificatePdf(
      { ...sampleCertificate, type: "organizer" },
      { verifyOrigin: "https://gdgsucre.com" }
    )

    expect(pdfBytes).toBeInstanceOf(Uint8Array)
    expect(new TextDecoder().decode(pdfBytes.slice(0, 5))).toBe("%PDF-")

    const parsed = await PDFDocument.load(pdfBytes)
    expect(parsed.getPageCount()).toBe(1)
  })
})
