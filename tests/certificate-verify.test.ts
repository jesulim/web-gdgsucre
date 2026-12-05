import { describe, expect, it } from "bun:test"
import {
  type CertificateRepository,
  type PublicCertificateDTO,
  verifyCertificateById,
} from "@/lib/services/certificateService"

function createVerifyMockRepository(certificate: Record<string, unknown> | null = null) {
  let lookupCalls = 0

  const repo: Pick<CertificateRepository, "findPublicCertificateById"> = {
    async findPublicCertificateById() {
      lookupCalls += 1
      return certificate as PublicCertificateDTO | null
    },
  }

  return {
    repo,
    getLookupCalls: () => lookupCalls,
  }
}

describe("certificateService.verifyCertificateById", () => {
  it("rejects malformed UUIDs with 404 without querying the repository", async () => {
    const { repo, getLookupCalls } = createVerifyMockRepository()

    const malformedIds = [
      "not-a-uuid",
      "123",
      "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa",
      "../etc/passwd",
    ]
    for (const id of malformedIds) {
      const result = await verifyCertificateById(id, repo)
      expect(result).toEqual({ ok: false, status: 404 })
    }

    expect(getLookupCalls()).toBe(0)
  })

  it("returns 404 without enumeration hints when a valid UUID does not exist", async () => {
    const { repo, getLookupCalls } = createVerifyMockRepository(null)

    const result = await verifyCertificateById("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", repo)
    expect(result).toEqual({ ok: false, status: 404 })
    expect(getLookupCalls()).toBe(1)
  })

  it("returns only privacy-safe public fields for a valid certificate without exposing PII", async () => {
    const { repo, getLookupCalls } = createVerifyMockRepository({
      id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      name: "María José Peña Núñez",
      type: "attendee",
      issued_at: "2026-12-05T18:00:00.000Z",
      event_name: "DevFest Sucre 2026",
      event_date: "2026-11-15",
      event_slug: "devfest-26",
      email: "majo@example.com",
      phone_number: "+59170000000",
      profile_id: "11111111-1111-1111-1111-111111111111",
    })

    const result = await verifyCertificateById("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", repo)

    expect(getLookupCalls()).toBe(1)
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.status).toBe(200)
      expect(Object.keys(result.certificate).sort()).toEqual([
        "event_date",
        "event_name",
        "event_slug",
        "id",
        "issued_at",
        "name",
        "type",
      ])
      expect(result.certificate).toEqual({
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        name: "María José Peña Núñez",
        type: "attendee",
        issued_at: "2026-12-05T18:00:00.000Z",
        event_name: "DevFest Sucre 2026",
        event_date: "2026-11-15",
        event_slug: "devfest-26",
      })
    }
  })
})
