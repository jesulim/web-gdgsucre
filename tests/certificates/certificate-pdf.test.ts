import { describe, expect, it } from "bun:test"
import { PDFDict, PDFDocument, PDFName } from "pdf-lib"
import type { CertificateToRender } from "@/lib/services/certificateService"
import "./mockCertificateDb"

const { renderCertificatePdf } = await import("@/lib/certificates/renderCertificatePdf")

describe("renderCertificatePdf", () => {
  const sampleCertificate: CertificateToRender = {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    name: "María José Peña Núñez",
    type: "attendee",
    profileId: "11111111-1111-1111-1111-111111111111",
    issuedAt: "2026-12-05T18:00:00.000Z",
    event: {
      name: "DevFest Sucre 2026 — ¡Edición Especial ñandú ü!",
      date: "2026-11-15",
      slug: "devfest-26",
    },
  }

  it("renders a valid %PDF- document with Spanish diacritics and embedded QR code", async () => {
    const pdfBytes = await renderCertificatePdf(sampleCertificate, "https://gdgsucre.com")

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

  it("rejects templates that do not exist instead of using another event's design", async () => {
    await expect(
      renderCertificatePdf(
        { ...sampleCertificate, event: { ...sampleCertificate.event, slug: "devfest-25" } },
        "https://gdgsucre.com"
      )
    ).rejects.toThrow("devfest-25.pdf")
  })
})
