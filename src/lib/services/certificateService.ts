import { and, eq } from "drizzle-orm"
import { certificateIdSchema } from "@/lib/validators/certificate"

export type CertificateType = "attendee" | "organizer"

export interface EventWithCertificateConfig {
  id: number
  name: string
  date: string | null
  slug: string | null
  enabled: boolean
  template_id: string
  custom_title: string | null
  hours: string | null
}

export interface ProfileNameRecord {
  id: string
  first_name: string
  last_name: string
  display_name: string | null
}

export interface CertificateDTO {
  id: string
  name: string
  type: CertificateType
  profile_id: string
  event_id: number
  file_url: string | null
  issued_at: string
  event_name: string
  event_date: string | null
  event_slug: string | null
  template_id: string
  custom_title: string | null
  hours: string | null
}

export interface PublicCertificateDTO {
  id: string
  name: string
  type: CertificateType
  issued_at: string
  event_name: string
  event_date: string | null
  event_slug: string | null
}

export interface EligibleCertificateDTO {
  event_id: number
  event_name: string
  event_date: string | null
  event_slug: string | null
  type: CertificateType
  custom_title: string | null
  hours: string | null
  certificate_id: string | null
  issued_at: string | null
}

export interface CertificateListingRepository {
  listEligibleAttendeeCertificates(profileId: string): Promise<EligibleCertificateDTO[]>
  listEligibleOrganizerCertificates(profileId: string): Promise<EligibleCertificateDTO[]>
}

export interface CreateCertificateInput {
  name: string
  type: CertificateType
  profile_id: string
  event_id: number
}

export interface CertificateRepository {
  getEventWithConfig(eventId: number): Promise<EventWithCertificateConfig | null>
  getProfile(profileId: string): Promise<ProfileNameRecord | null>
  hasCompletedCheckIn(profileId: string, eventId: number): Promise<boolean>
  isOrganizer(profileId: string, eventId: number): Promise<boolean>
  findCertificate(
    profileId: string,
    eventId: number,
    type: CertificateType
  ): Promise<CertificateDTO | null>
  createCertificate(input: CreateCertificateInput): Promise<CertificateDTO>
  findPublicCertificateById(id: string): Promise<PublicCertificateDTO | null>
}

export type CertificateIssueResult =
  | { ok: true; certificate: CertificateDTO }
  | { ok: false; status: 403 | 404; error: string }

export type CertificateVerificationResult =
  | { ok: true; status: 200; certificate: PublicCertificateDTO }
  | { ok: false; status: 404 }

function resolveRecipientName(profile: ProfileNameRecord): string {
  const fullName = [profile.first_name, profile.last_name]
    .map(part => part.trim())
    .filter(Boolean)
    .join(" ")

  if (fullName) return fullName

  const displayName = profile.display_name?.trim()
  return displayName || "Participante"
}

export async function createDrizzleCertificateRepository(): Promise<CertificateRepository> {
  const [{ db }, schema] = await Promise.all([import("@/db/client"), import("@/db/schema")])
  const {
    activities,
    certificates,
    eventCertificateConfigs,
    events,
    organizers,
    profiles,
    registrationActivities,
    registrations,
  } = schema

  async function getEventWithConfig(eventId: number): Promise<EventWithCertificateConfig | null> {
    const [row] = await db
      .select({
        id: events.id,
        name: events.name,
        date: events.date,
        slug: events.slug,
        enabled: eventCertificateConfigs.enabled,
        template_id: eventCertificateConfigs.templateId,
        custom_title: eventCertificateConfigs.customTitle,
        hours: eventCertificateConfigs.hours,
      })
      .from(events)
      .innerJoin(eventCertificateConfigs, eq(eventCertificateConfigs.eventId, events.id))
      .where(eq(events.id, eventId))
      .limit(1)

    return row ?? null
  }

  async function getProfile(profileId: string): Promise<ProfileNameRecord | null> {
    const [row] = await db
      .select({
        id: profiles.id,
        first_name: profiles.firstName,
        last_name: profiles.lastName,
        display_name: profiles.displayName,
      })
      .from(profiles)
      .where(eq(profiles.id, profileId))
      .limit(1)

    return row ?? null
  }

  async function hasCompletedCheckIn(profileId: string, eventId: number): Promise<boolean> {
    const [row] = await db
      .select({ registration_id: registrations.id })
      .from(registrations)
      .innerJoin(
        registrationActivities,
        eq(registrationActivities.registrationId, registrations.id)
      )
      .innerJoin(activities, eq(activities.id, registrationActivities.activityId))
      .where(
        and(
          eq(registrations.profileId, profileId),
          eq(registrations.eventId, eventId),
          eq(activities.eventId, eventId),
          eq(activities.name, "check_in"),
          eq(registrationActivities.completed, true)
        )
      )
      .limit(1)

    return Boolean(row)
  }

  async function isOrganizer(profileId: string, eventId: number): Promise<boolean> {
    const [row] = await db
      .select({ id: organizers.id })
      .from(organizers)
      .where(and(eq(organizers.profileId, profileId), eq(organizers.eventId, eventId)))
      .limit(1)

    return Boolean(row)
  }

  async function findCertificate(
    profileId: string,
    eventId: number,
    type: CertificateType
  ): Promise<CertificateDTO | null> {
    const [row] = await db
      .select({
        id: certificates.id,
        name: certificates.name,
        type: certificates.type,
        profile_id: certificates.profileId,
        event_id: certificates.eventId,
        file_url: certificates.fileUrl,
        issued_at: certificates.issuedAt,
        event_name: events.name,
        event_date: events.date,
        event_slug: events.slug,
        template_id: eventCertificateConfigs.templateId,
        custom_title: eventCertificateConfigs.customTitle,
        hours: eventCertificateConfigs.hours,
      })
      .from(certificates)
      .innerJoin(events, eq(events.id, certificates.eventId))
      .innerJoin(eventCertificateConfigs, eq(eventCertificateConfigs.eventId, events.id))
      .where(
        and(
          eq(certificates.profileId, profileId),
          eq(certificates.eventId, eventId),
          eq(certificates.type, type)
        )
      )
      .limit(1)

    if (!row) return null

    return {
      ...row,
      type: row.type as CertificateType,
    }
  }

  async function createCertificate(input: CreateCertificateInput): Promise<CertificateDTO> {
    await db
      .insert(certificates)
      .values({
        name: input.name,
        type: input.type,
        profileId: input.profile_id,
        eventId: input.event_id,
        fileUrl: null,
      })
      .onConflictDoNothing({
        target: [certificates.profileId, certificates.eventId, certificates.type],
      })

    const created = await findCertificate(input.profile_id, input.event_id, input.type)
    if (!created) {
      throw new Error("No se pudo crear o recuperar el certificado")
    }

    return created
  }

  async function findPublicCertificateById(id: string): Promise<PublicCertificateDTO | null> {
    const [row] = await db
      .select({
        id: certificates.id,
        name: certificates.name,
        type: certificates.type,
        issued_at: certificates.issuedAt,
        event_name: events.name,
        event_date: events.date,
        event_slug: events.slug,
      })
      .from(certificates)
      .innerJoin(events, eq(events.id, certificates.eventId))
      .leftJoin(eventCertificateConfigs, eq(eventCertificateConfigs.eventId, events.id))
      .where(eq(certificates.id, id))
      .limit(1)

    if (!row) return null

    return {
      id: row.id,
      name: row.name,
      type: row.type as CertificateType,
      issued_at: row.issued_at,
      event_name: row.event_name,
      event_date: row.event_date,
      event_slug: row.event_slug,
    }
  }

  return {
    getEventWithConfig,
    getProfile,
    hasCompletedCheckIn,
    isOrganizer,
    findCertificate,
    createCertificate,
    findPublicCertificateById,
  }
}

export async function issueOrGetCertificate(
  profileId: string,
  eventId: number,
  type: CertificateType,
  repository?: CertificateRepository
): Promise<CertificateIssueResult> {
  const repo = repository ?? (await createDrizzleCertificateRepository())

  const event = await repo.getEventWithConfig(eventId)
  if (!event) {
    return { ok: false, status: 404, error: "Certificados no disponibles para este evento" }
  }

  if (!event.enabled) {
    return {
      ok: false,
      status: 403,
      error: "Los certificados no están habilitados para este evento",
    }
  }

  if (type === "organizer") {
    const organizer = await repo.isOrganizer(profileId, eventId)
    if (!organizer) {
      return {
        ok: false,
        status: 403,
        error: "No figuras como organizador de este evento",
      }
    }
  } else {
    const checkedIn = await repo.hasCompletedCheckIn(profileId, eventId)
    if (!checkedIn) {
      return {
        ok: false,
        status: 403,
        error: "Debes haber completado el check-in del evento para descargar tu certificado",
      }
    }
  }

  const existing = await repo.findCertificate(profileId, eventId, type)
  if (existing) {
    return { ok: true, certificate: existing }
  }

  const profile = await repo.getProfile(profileId)
  if (!profile) {
    return { ok: false, status: 404, error: "Perfil no encontrado" }
  }

  const certificate = await repo.createCertificate({
    name: resolveRecipientName(profile),
    type,
    profile_id: profileId,
    event_id: eventId,
  })

  return { ok: true, certificate }
}

export async function issueOrGetAttendeeCertificate(
  profileId: string,
  eventId: number,
  repository?: CertificateRepository
): Promise<CertificateIssueResult> {
  return issueOrGetCertificate(profileId, eventId, "attendee", repository)
}

export async function verifyCertificateById(
  id: string,
  repository?: Pick<CertificateRepository, "findPublicCertificateById">
): Promise<CertificateVerificationResult> {
  const parsed = certificateIdSchema.safeParse(id)
  if (!parsed.success) {
    return { ok: false, status: 404 }
  }

  const repo = repository ?? (await createDrizzleCertificateRepository())
  const row = await repo.findPublicCertificateById(parsed.data)
  if (!row) {
    return { ok: false, status: 404 }
  }

  return {
    ok: true,
    status: 200,
    certificate: {
      id: row.id,
      name: row.name,
      type: row.type,
      issued_at: row.issued_at,
      event_name: row.event_name,
      event_date: row.event_date,
      event_slug: row.event_slug,
    },
  }
}

export async function createDrizzleCertificateListingRepository(): Promise<CertificateListingRepository> {
  const [{ db }, schema] = await Promise.all([import("@/db/client"), import("@/db/schema")])
  const {
    activities,
    certificates,
    eventCertificateConfigs,
    events,
    organizers,
    registrationActivities,
    registrations,
  } = schema

  const eligibleSelect = {
    event_id: events.id,
    event_name: events.name,
    event_date: events.date,
    event_slug: events.slug,
    custom_title: eventCertificateConfigs.customTitle,
    hours: eventCertificateConfigs.hours,
    certificate_id: certificates.id,
    issued_at: certificates.issuedAt,
  }

  async function listEligibleAttendeeCertificates(
    profileId: string
  ): Promise<EligibleCertificateDTO[]> {
    const rows = await db
      .select(eligibleSelect)
      .from(events)
      .innerJoin(eventCertificateConfigs, eq(eventCertificateConfigs.eventId, events.id))
      .innerJoin(registrations, eq(registrations.eventId, events.id))
      .innerJoin(
        registrationActivities,
        eq(registrationActivities.registrationId, registrations.id)
      )
      .innerJoin(activities, eq(activities.id, registrationActivities.activityId))
      .leftJoin(
        certificates,
        and(
          eq(certificates.eventId, events.id),
          eq(certificates.profileId, profileId),
          eq(certificates.type, "attendee")
        )
      )
      .where(
        and(
          eq(eventCertificateConfigs.enabled, true),
          eq(registrations.profileId, profileId),
          eq(activities.eventId, events.id),
          eq(activities.name, "check_in"),
          eq(registrationActivities.completed, true)
        )
      )

    return rows.map(row => ({
      ...row,
      type: "attendee" as const,
    }))
  }

  async function listEligibleOrganizerCertificates(
    profileId: string
  ): Promise<EligibleCertificateDTO[]> {
    const rows = await db
      .select(eligibleSelect)
      .from(events)
      .innerJoin(eventCertificateConfigs, eq(eventCertificateConfigs.eventId, events.id))
      .innerJoin(organizers, eq(organizers.eventId, events.id))
      .leftJoin(
        certificates,
        and(
          eq(certificates.eventId, events.id),
          eq(certificates.profileId, profileId),
          eq(certificates.type, "organizer")
        )
      )
      .where(and(eq(eventCertificateConfigs.enabled, true), eq(organizers.profileId, profileId)))

    return rows.map(row => ({
      ...row,
      type: "organizer" as const,
    }))
  }

  return {
    listEligibleAttendeeCertificates,
    listEligibleOrganizerCertificates,
  }
}

export function buildCertificateDownloadUrl(eventId: number, type: CertificateType): string {
  return `/api/certificates/download?eventId=${eventId}&type=${type}`
}

function mergeAndSortEligibleCertificates(
  attendee: EligibleCertificateDTO[],
  organizer: EligibleCertificateDTO[]
): EligibleCertificateDTO[] {
  const byKey = new Map<string, EligibleCertificateDTO>()
  for (const item of [...attendee, ...organizer]) {
    byKey.set(`${item.event_id}:${item.type}`, item)
  }

  return [...byKey.values()].sort((a, b) => {
    const dateA = a.event_date ?? ""
    const dateB = b.event_date ?? ""
    if (dateA !== dateB) return dateB.localeCompare(dateA)
    if (a.event_id !== b.event_id) return b.event_id - a.event_id
    return a.type.localeCompare(b.type)
  })
}

export async function listEligibleCertificatesForProfile(
  profileId: string,
  repository?: CertificateListingRepository
): Promise<EligibleCertificateDTO[]> {
  if (!profileId.trim()) return []

  const repo = repository ?? (await createDrizzleCertificateListingRepository())
  const [attendee, organizer] = await Promise.all([
    repo.listEligibleAttendeeCertificates(profileId),
    repo.listEligibleOrganizerCertificates(profileId),
  ])

  return mergeAndSortEligibleCertificates(attendee, organizer)
}
