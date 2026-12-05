import { describe, expect, it, mock } from "bun:test"
import type { APIContext } from "astro"
import type { CertificateDTO, CertificateRepository } from "@/lib/services/certificateService"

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

const { createDownloadCertificateHandler, GET } = await import("@/pages/api/certificates/download")
const { withAuth } = await import("@/lib/auth")

function createInMemoryCertificateRepo(options?: { enabled?: boolean; checkedIn?: boolean }): {
  repo: CertificateRepository
  certificates: CertificateDTO[]
} {
  const certificates: CertificateDTO[] = []
  const enabled = options?.enabled ?? true
  const checkedIn = options?.checkedIn ?? true

  const repo: CertificateRepository = {
    async getEventWithConfig(eventId) {
      if (eventId !== 1) return null
      return {
        id: 1,
        name: "DevFest Sucre 2026",
        date: "2026-11-15",
        slug: "devfest-26",
        enabled,
        template_id: "default",
        custom_title: null,
        hours: "8 horas",
      }
    },
    async getProfile(profileId) {
      return {
        id: profileId,
        first_name: "Sofía",
        last_name: "Álvarez",
        display_name: "sofi",
      }
    },
    async hasCompletedCheckIn() {
      return checkedIn
    },
    async findCertificate(profileId, eventId, type) {
      return (
        certificates.find(
          c => c.profile_id === profileId && c.event_id === eventId && c.type === type
        ) ?? null
      )
    },
    async createCertificate(input) {
      const cert: CertificateDTO = {
        id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        name: input.name,
        type: input.type,
        profile_id: input.profile_id,
        event_id: input.event_id,
        file_url: null,
        issued_at: "2026-12-05T19:00:00.000Z",
        event_name: "DevFest Sucre 2026",
        event_date: "2026-11-15",
        event_slug: "devfest-26",
        template_id: "default",
        custom_title: null,
        hours: "8 horas",
      }
      certificates.push(cert)
      return cert
    },
  }

  return { repo, certificates }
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
    const response = await GET(makeContext("eventId=1&type=attendee"))
    expect(response.status).toBe(401)
  })

  it("rejects invalid eventId with 400", async () => {
    currentUser = { id: "11111111-1111-1111-1111-111111111111" }
    const { repo } = createInMemoryCertificateRepo()
    const handler = withAuth(createDownloadCertificateHandler(repo))

    const response = await handler(makeContext("eventId=abc&type=attendee"))
    expect(response.status).toBe(400)
  })

  it("rejects requests for an event without certificate config with 404", async () => {
    currentUser = { id: "11111111-1111-1111-1111-111111111111" }
    const { repo } = createInMemoryCertificateRepo()
    const handler = withAuth(createDownloadCertificateHandler(repo))

    const response = await handler(makeContext("eventId=999&type=attendee"))
    expect(response.status).toBe(404)
  })

  it("rejects requests when event certificates are disabled", async () => {
    currentUser = { id: "11111111-1111-1111-1111-111111111111" }
    const { repo } = createInMemoryCertificateRepo({ enabled: false })
    const handler = withAuth(createDownloadCertificateHandler(repo))

    const response = await handler(makeContext("eventId=1&type=attendee"))
    expect(response.status).toBe(403)
  })

  it("rejects registered no-show attendees without completed check_in", async () => {
    currentUser = { id: "11111111-1111-1111-1111-111111111111" }
    const { repo, certificates } = createInMemoryCertificateRepo({ checkedIn: false })
    const handler = withAuth(createDownloadCertificateHandler(repo))

    const response = await handler(makeContext("eventId=1&type=attendee"))
    expect(response.status).toBe(403)
    expect(certificates.length).toBe(0)
  })

  it("lazily issues certificate and returns application/pdf for checked-in attendee", async () => {
    currentUser = { id: "11111111-1111-1111-1111-111111111111" }
    const { repo, certificates } = createInMemoryCertificateRepo({
      enabled: true,
      checkedIn: true,
    })
    const handler = withAuth(createDownloadCertificateHandler(repo))

    const first = await handler(makeContext("eventId=1&type=attendee"))
    expect(first.status).toBe(200)
    expect(first.headers.get("Content-Type")).toBe("application/pdf")
    expect(first.headers.get("Content-Disposition")).toContain("attachment;")
    expect(certificates.length).toBe(1)

    const bytes = new Uint8Array(await first.arrayBuffer())
    expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-")

    // Second download reuses existing certificate row
    const second = await handler(makeContext("eventId=1&type=attendee"))
    expect(second.status).toBe(200)
    expect(certificates.length).toBe(1)
  })
})
