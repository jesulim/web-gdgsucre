import { type AuthContext, withAuth } from "@/lib/auth"
import { renderCertificatePdf } from "@/lib/certificates/renderCertificatePdf"
import { type CertificateToRender, getCertificateById } from "@/lib/services/certificateService"
import { downloadCertificateQuerySchema } from "@/lib/validators/certificate"

type FindCertificate = (id: string) => Promise<CertificateToRender | undefined>

export function downloadCertificate(findCertificate: FindCertificate = getCertificateById) {
  return async ({ auth, url }: AuthContext): Promise<Response> => {
    const query = Object.fromEntries(url.searchParams.entries())
    const parsed = downloadCertificateQuerySchema.safeParse(query)

    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Parámetros inválidos" },
        { status: 400 }
      )
    }

    const certificate = await findCertificate(parsed.data.id)

    if (!certificate) {
      return Response.json({ error: "Certificado no encontrado" }, { status: 404 })
    }

    const pdfBytes = await renderCertificatePdf(certificate, url.origin)

    return new Response(new Uint8Array(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="certificado-${certificate.event.slug}-${certificate.type}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    })
  }
}

export const GET = withAuth(downloadCertificate())
