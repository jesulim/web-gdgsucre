import { describe, expect, it, mock } from "bun:test"
import type { APIContext } from "astro"
import type { CertificateToRender } from "@/lib/services/certificateService"
import "./mockCertificateDb"

let currentUser: { id: string } | null = null

mock.module("@/lib/supabase", () => ({
  createUserClient: async () => ({
    auth: {
      getClaims: async () => ({
        data: currentUser ? { claims: { sub: currentUser.id } } : null,
      }),
      getUser: async () => ({
        data: { user: currentUser },
      }),
    },
  }),
}))

const { downloadCertificate: createDownloadCertificateHandler, GET } = await import(
  "@/pages/api/certificates/download"
)
const { withAuth } = await import("@/lib/auth")

const OWNER = "11111111-1111-1111-1111-111111111111"
const STRANGER = "22222222-2222-2222-2222-222222222222"
const CERTIFICATE_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"

function makeCertificate(overrides: Partial<CertificateToRender> = {}): CertificateToRender {
  return {
    id: CERTIFICATE_ID,
    name: "Sofía Álvarez",
    type: "attendee",
    profileId: OWNER,
    issuedAt: "2026-12-05T19:00:00.000Z",
    event: { name: "DevFest Sucre 2026", date: "2026-11-28", slug: "devfest-26" },
    ...overrides,
  }
}

function makeHandler(certificate: CertificateToRender | undefined) {
  const requestedIds: string[] = []
  const handler = withAuth(
    createDownloadCertificateHandler(async id => {
      requestedIds.push(id)
      return certificate
    })
  )
  return { handler, requestedIds }
}

function makeContext(query: string): APIContext {
  const url = new URL(`http://localhost:4321/api/certificates/download?${query}`)
  return {
    url,
    request: new Request(url),
    cookies: { get: () => undefined },
  } as unknown as APIContext
}

describe("GET /api/certificates/download", () => {
  it("rejects unauthenticated requests with 401", async () => {
    currentUser = null
    const response = await GET(makeContext(`id=${CERTIFICATE_ID}`))
    expect(response.status).toBe(401)
  })

  it("rejects a missing or malformed id with 400 without looking anything up", async () => {
    currentUser = { id: OWNER }
    const { handler, requestedIds } = makeHandler(makeCertificate())

    for (const query of ["", "id=not-a-uuid", "id=../etc/passwd", "eventId=1&type=attendee"]) {
      const response = await handler(makeContext(query))
      expect(response.status).toBe(400)
    }
    expect(requestedIds).toHaveLength(0)
  })

  it("returns 404 when the certificate does not exist", async () => {
    currentUser = { id: OWNER }
    const { handler } = makeHandler(undefined)

    const response = await handler(makeContext(`id=${CERTIFICATE_ID}`))
    expect(response.status).toBe(404)
  })

  it("returns the same 404 for a certificate that belongs to someone else", async () => {
    currentUser = { id: STRANGER }
    const { handler } = makeHandler(makeCertificate({ profileId: OWNER }))

    const response = await handler(makeContext(`id=${CERTIFICATE_ID}`))
    expect(response.status).toBe(404)
    expect(response.headers.get("Content-Type")).not.toBe("application/pdf")
    expect(await response.json()).toEqual({ error: "Certificado no encontrado" })
  })

  it("resolves the certificate by id only and returns its PDF to the owner", async () => {
    currentUser = { id: OWNER }
    const { handler, requestedIds } = makeHandler(makeCertificate())

    const response = await handler(makeContext(`id=${CERTIFICATE_ID}`))

    expect(response.status).toBe(200)
    expect(requestedIds).toEqual([CERTIFICATE_ID])
    expect(response.headers.get("Content-Type")).toBe("application/pdf")
    expect(response.headers.get("Content-Disposition")).toBe(
      'attachment; filename="certificado-devfest-26-attendee.pdf"'
    )
    const bytes = new Uint8Array(await response.arrayBuffer())
    expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-")
  })

  it("names organizer certificates differently from attendee ones", async () => {
    currentUser = { id: OWNER }
    const { handler } = makeHandler(makeCertificate({ type: "organizer" }))

    const response = await handler(makeContext(`id=${CERTIFICATE_ID}`))

    expect(response.status).toBe(200)
    expect(response.headers.get("Content-Disposition")).toContain(
      "certificado-devfest-26-organizer.pdf"
    )
  })
})
