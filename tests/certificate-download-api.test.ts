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

function createInMemoryCertificateRepo(options?: {
  enabled?: boolean
  checkedIn?: boolean
  isOrganizer?: boolean
}): {
  repo: CertificateRepository
  certificates: CertificateDTO[]
} {
  const certificates: CertificateDTO[] = []
  const enabled = options?.enabled ?? true
  const checkedIn = options?.checkedIn ?? true
  const organizer = options?.isOrganizer ?? false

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
    async isOrganizer() {
      return organizer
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
        id:
          input.type === "organizer"
            ? "cccccccc-cccc-4ccc-8ccc-cccccccccccc"
            : "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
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
    async findPublicCertificateById(id) {
      const cert = certificates.find(c => c.id === id)
      if (!cert) return null
      return {
        id: cert.id,
        name: cert.name,
        type: cert.type,
        issued_at: cert.issued_at,
        event_name: cert.event_name,
        event_date: cert.event_date,
        event_slug: cert.event_slug,
      }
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

  it("issues organizer certificate without registration when user is in organizers", async () => {
    currentUser = { id: "11111111-1111-1111-1111-111111111111" }
    const { repo, certificates } = createInMemoryCertificateRepo({
      enabled: true,
      checkedIn: false,
      isOrganizer: true,
    })
    const handler = withAuth(createDownloadCertificateHandler(repo))

    const response = await handler(makeContext("eventId=1&type=organizer"))
    expect(response.status).toBe(200)
    expect(response.headers.get("Content-Type")).toBe("application/pdf")
    expect(response.headers.get("Content-Disposition")).toContain(
      "certificado-devfest-26-organizer.pdf"
    )
    expect(certificates).toHaveLength(1)
    expect(certificates[0]?.type).toBe("organizer")

    const bytes = new Uint8Array(await response.arrayBuffer())
    expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-")
  })

  it("rejects organizer certificate request for non-organizer (e.g. event_staff-only)", async () => {
    currentUser = { id: "11111111-1111-1111-1111-111111111111" }
    const { repo, certificates } = createInMemoryCertificateRepo({
      enabled: true,
      checkedIn: true,
      isOrganizer: false,
    })
    const handler = withAuth(createDownloadCertificateHandler(repo))

    const response = await handler(makeContext("eventId=1&type=organizer"))
    expect(response.status).toBe(403)
    expect(certificates).toHaveLength(0)
  })

  it("allows dual-role user (organizer + checked-in attendee) to download both certificates independently", async () => {
    currentUser = { id: "11111111-1111-1111-1111-111111111111" }
    const { repo, certificates } = createInMemoryCertificateRepo({
      enabled: true,
      checkedIn: true,
      isOrganizer: true,
    })
    const handler = withAuth(createDownloadCertificateHandler(repo))

    const attendeeResponse = await handler(makeContext("eventId=1&type=attendee"))
    const organizerResponse = await handler(makeContext("eventId=1&type=organizer"))

    expect(attendeeResponse.status).toBe(200)
    expect(organizerResponse.status).toBe(200)
    expect(attendeeResponse.headers.get("Content-Disposition")).toContain(
      "certificado-devfest-26-attendee.pdf"
    )
    expect(organizerResponse.headers.get("Content-Disposition")).toContain(
      "certificado-devfest-26-organizer.pdf"
    )
    expect(certificates).toHaveLength(2)
    expect(certificates.map(c => c.type).sort()).toEqual(["attendee", "organizer"])
  })
})
