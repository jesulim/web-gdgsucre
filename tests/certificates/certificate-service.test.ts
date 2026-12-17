import { beforeEach, describe, expect, it } from "bun:test"
import { fakeDb } from "./mockCertificateDb"

const { getCertificateById, listAllCertificates, verifyCertificateById } = await import(
  "@/lib/services/certificateService"
)

const certificateId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"
const profileId = "11111111-1111-1111-1111-111111111111"

beforeEach(() => {
  fakeDb.findFirstArgs = []
  fakeDb.findManyArgs = []
  fakeDb.findFirstResult = undefined
  fakeDb.findManyResult = []
})

describe("certificateService", () => {
  it("getCertificateById looks up only that id and selects the owner for the download check", async () => {
    fakeDb.findFirstResult = { id: certificateId, profileId }

    const result = await getCertificateById(certificateId)

    expect(result).toEqual({ id: certificateId, profileId })
    expect(fakeDb.findFirstArgs).toHaveLength(1)
    const args = fakeDb.findFirstArgs[0] as { where: unknown; columns: Record<string, boolean> }
    expect(args.where).toEqual({ id: certificateId })
    expect(args.columns.profileId).toBe(true)
  })

  it("verifyCertificateById does not expose who owns the certificate", async () => {
    await verifyCertificateById(certificateId)

    const args = fakeDb.findFirstArgs[0] as { where: unknown; columns: Record<string, boolean> }
    expect(args.where).toEqual({ id: certificateId })
    expect(Object.keys(args.columns).sort()).toEqual(["eventId", "id", "issuedAt", "name", "type"])
  })

  it("listAllCertificates only asks for the given profile, newest first", async () => {
    fakeDb.findManyResult = [{ id: certificateId }]

    const result = await listAllCertificates(profileId)

    expect(result).toEqual([{ id: certificateId }] as never)
    const args = fakeDb.findManyArgs[0] as { where: unknown; orderBy: unknown }
    expect(args.where).toEqual({ profileId })
    expect(args.orderBy).toEqual({ issuedAt: "desc" })
  })
})
