import { describe, expect, it } from "bun:test"
import {
  type CertificateDTO,
  type CertificateRepository,
  issueOrGetAttendeeCertificate,
} from "@/lib/services/certificateService"

interface MockState {
  event?: {
    id: number
    name: string
    date: string | null
    slug: string | null
    enabled: boolean
    template_id: string
    custom_title: string | null
    hours: string | null
  } | null
  profile?: {
    id: string
    first_name: string
    last_name: string
    display_name: string | null
  } | null
  checkedIn: boolean
  certificates: CertificateDTO[]
  insertCalls: number
}

function createMockRepository(initial: Partial<MockState> = {}): {
  repo: CertificateRepository
  state: MockState
} {
  const state: MockState = {
    event: {
      id: 1,
      name: "DevFest Sucre 2026",
      date: "2026-11-15",
      slug: "devfest-26",
      enabled: true,
      template_id: "default",
      custom_title: null,
      hours: "8 horas",
    },
    profile: {
      id: "11111111-1111-1111-1111-111111111111",
      first_name: "María José",
      last_name: "Peña Núñez",
      display_name: "majo_dev",
    },
    checkedIn: true,
    certificates: [],
    insertCalls: 0,
    ...initial,
  }

  const repo: CertificateRepository = {
    async getEventWithConfig(eventId) {
      if (!state.event || state.event.id !== eventId) return null
      return state.event
    },
    async getProfile(profileId) {
      if (!state.profile || state.profile.id !== profileId) return null
      return state.profile
    },
    async hasCompletedCheckIn(profileId, eventId) {
      return state.checkedIn && state.profile?.id === profileId && state.event?.id === eventId
    },
    async findCertificate(profileId, eventId, type) {
      return (
        state.certificates.find(
          cert => cert.profile_id === profileId && cert.event_id === eventId && cert.type === type
        ) ?? null
      )
    },
    async createCertificate(input) {
      state.insertCalls += 1
      const existing = state.certificates.find(
        cert =>
          cert.profile_id === input.profile_id &&
          cert.event_id === input.event_id &&
          cert.type === input.type
      )
      if (existing) return existing

      const created: CertificateDTO = {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        name: input.name,
        type: input.type,
        profile_id: input.profile_id,
        event_id: input.event_id,
        file_url: null,
        issued_at: "2026-12-05T18:00:00.000Z",
        event_name: state.event?.name ?? "",
        event_date: state.event?.date ?? null,
        event_slug: state.event?.slug ?? null,
        template_id: state.event?.template_id ?? "default",
        custom_title: state.event?.custom_title ?? null,
        hours: state.event?.hours ?? null,
      }
      state.certificates.push(created)
      return created
    },
    async findPublicCertificateById(id) {
      const cert = state.certificates.find(item => item.id === id)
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

  return { repo, state }
}

describe("certificateService.issueOrGetAttendeeCertificate", () => {
  const profileId = "11111111-1111-1111-1111-111111111111"
  const eventId = 1

  it("rejects when event does not exist or certificate config is missing", async () => {
    const { repo } = createMockRepository({ event: null })
    const result = await issueOrGetAttendeeCertificate(profileId, eventId, repo)

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.status).toBe(404)
    }
  })

  it("rejects when event_certificate_configs.enabled is false", async () => {
    const { repo } = createMockRepository({
      event: {
        id: 1,
        name: "DevFest Sucre 2026",
        date: "2026-11-15",
        slug: "devfest-26",
        enabled: false,
        template_id: "default",
        custom_title: null,
        hours: null,
      },
    })
    const result = await issueOrGetAttendeeCertificate(profileId, eventId, repo)

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.status).toBe(403)
    }
  })

  it("rejects registered user who has not completed check_in", async () => {
    const { repo, state } = createMockRepository({ checkedIn: false })
    const result = await issueOrGetAttendeeCertificate(profileId, eventId, repo)

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.status).toBe(403)
    }
    expect(state.insertCalls).toBe(0)
  })

  it("lazily inserts a certificate on first download with full name snapshot and reuses it on subsequent downloads", async () => {
    const { repo, state } = createMockRepository()

    const first = await issueOrGetAttendeeCertificate(profileId, eventId, repo)
    expect(first.ok).toBe(true)
    if (first.ok) {
      expect(first.certificate).toEqual({
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        name: "María José Peña Núñez",
        type: "attendee",
        profile_id: profileId,
        event_id: eventId,
        file_url: null,
        issued_at: "2026-12-05T18:00:00.000Z",
        event_name: "DevFest Sucre 2026",
        event_date: "2026-11-15",
        event_slug: "devfest-26",
        template_id: "default",
        custom_title: null,
        hours: "8 horas",
      })
    }
    expect(state.insertCalls).toBe(1)

    const second = await issueOrGetAttendeeCertificate(profileId, eventId, repo)
    expect(second.ok).toBe(true)
    expect(state.insertCalls).toBe(1)
  })

  it("falls back to display_name when first_name and last_name are empty", async () => {
    const { repo } = createMockRepository({
      profile: {
        id: profileId,
        first_name: "   ",
        last_name: "",
        display_name: "DinoHacker",
      },
    })

    const result = await issueOrGetAttendeeCertificate(profileId, eventId, repo)
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.certificate.name).toBe("DinoHacker")
    }
  })
})
