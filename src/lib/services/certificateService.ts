import { db } from "@/db/client"

export async function getCertificateById(id: string) {
  return await db.query.certificates.findFirst({
    where: { id },
    columns: {
      id: true,
      name: true,
      type: true,
      profileId: true,
      issuedAt: true,
    },
    with: {
      event: {
        columns: {
          name: true,
          date: true,
          slug: true,
        },
      },
    },
  })
}

export type CertificateToRender = NonNullable<Awaited<ReturnType<typeof getCertificateById>>>

export async function verifyCertificateById(id: string) {
  return await db.query.certificates.findFirst({
    where: { id: id },
    columns: {
      id: true,
      name: true,
      type: true,
      issuedAt: true,
      eventId: true,
    },
    with: {
      event: {
        columns: {
          name: true,
          date: true,
          slug: true,
        },
      },
    },
  })
}

export async function listAllCertificates(profileId: string) {
  return await db.query.certificates.findMany({
    columns: {
      id: true,
      type: true,
      eventId: true,
      issuedAt: true,
    },
    where: { profileId: profileId },
    with: {
      event: {
        columns: {
          name: true,
          date: true,
          slug: true,
        },
      },
    },
    orderBy: { issuedAt: "desc" },
  })
}
