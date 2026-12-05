import { type AuthContext, withAuth } from "@/lib/auth"
import { renderCertificatePdf } from "@/lib/certificates/renderCertificatePdf"
import {
  type CertificateRepository,
  issueOrGetAttendeeCertificate,
} from "@/lib/services/certificateService"
import { getUser } from "@/lib/services/profileService"
import { downloadCertificateQuerySchema } from "@/lib/validators/certificate"

function buildCertificateFilename(eventSlug: string | null, eventId: number, type: string): string {
  const safeSlug = (eventSlug || `evento-${eventId}`).replace(/[^a-z0-9-_]/gi, "-").toLowerCase()
  return `certificado-${safeSlug}-${type}.pdf`
}

export function createDownloadCertificateHandler(repository?: CertificateRepository) {
  return async ({ auth, url }: AuthContext): Promise<Response> => {
    const query = Object.fromEntries(url.searchParams.entries())
    const parsed = downloadCertificateQuerySchema.safeParse(query)

    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Parámetros inválidos" },
        { status: 400 }
      )
    }

    const { eventId, type } = parsed.data
    if (type !== "attendee") {
      return Response.json(
        { error: "Los certificados de organizador aún no están habilitados" },
        { status: 403 }
      )
    }

    const user = await getUser(auth.supabase)
    if (!user?.id) {
      return Response.json({ error: "No autenticado" }, { status: 401 })
    }

    const result = await issueOrGetAttendeeCertificate(user.id, eventId, repository)
    if (!result.ok) {
      return Response.json({ error: result.error }, { status: result.status })
    }

    const pdfBytes = await renderCertificatePdf(result.certificate, {
      verifyOrigin: url.origin,
    })

    const filename = buildCertificateFilename(
      result.certificate.event_slug,
      result.certificate.event_id,
      result.certificate.type
    )

    return new Response(new Uint8Array(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "private, no-store",
      },
    })
  }
}

export const GET = withAuth(createDownloadCertificateHandler())
