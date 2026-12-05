import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import { sql } from "drizzle-orm"
import { db } from "./client"
import {
  activities,
  events,
  organizers,
  profiles,
  registrationActivities,
  registrations,
} from "./schema"

export interface SupabaseProfileRow {
  id: string
  created_at: string
  updated_at: string
  first_name: string
  last_name: string
  email: string | null
  occupation: string | null
  phone_number: string | null
  avatar_url: string | null
  display_name: string | null
  share_data: boolean | null
  is_admin: boolean | null
}

export interface SupabaseEventRow {
  id: number
  created_at: string
  updated_at: string
  name: string
  date: string | null
  slug: string | null
  registration_open: boolean
}

export interface SupabaseActivityRow {
  id: number
  created_at: string
  updated_at: string
  event_id: number
  name: string | null
  label: string | null
}

export interface SupabaseRegistrationRow {
  id: number
  created_at: string
  updated_at: string
  event_id: number
  user_id: string
  responses: unknown
  status: string
  token: string | null
  qr_url: string | null
}

export interface SupabaseRegistrationActivityRow {
  created_at: string
  updated_at: string
  updated_by: string
  registration_id: number
  activity_id: number
  completed: boolean | null
}

export interface SupabaseOrganizerRow {
  id: number
  created_at: string
  updated_at: string
  profile_id: string
  event_id: number
  areas: string | null
}

export interface BackfillSource {
  fetchProfiles(): Promise<SupabaseProfileRow[]>
  fetchEvents(): Promise<SupabaseEventRow[]>
  fetchActivities(): Promise<SupabaseActivityRow[]>
  fetchRegistrations(): Promise<SupabaseRegistrationRow[]>
  fetchRegistrationActivities(): Promise<SupabaseRegistrationActivityRow[]>
  fetchOrganizers(): Promise<SupabaseOrganizerRow[]>
}

export interface BackfillTarget {
  upsertProfiles(rows: Array<typeof profiles.$inferInsert>): Promise<void>
  upsertEvents(rows: Array<typeof events.$inferInsert & { id: number }>): Promise<void>
  upsertActivities(rows: Array<typeof activities.$inferInsert & { id: number }>): Promise<void>
  upsertRegistrations(
    rows: Array<typeof registrations.$inferInsert & { id: number }>
  ): Promise<void>
  upsertRegistrationActivities(
    rows: Array<typeof registrationActivities.$inferInsert>
  ): Promise<void>
  upsertOrganizers(rows: Array<typeof organizers.$inferInsert & { id: number }>): Promise<void>
  resetSequence(tableName: "events" | "activities" | "registrations" | "organizers"): Promise<void>
}

export interface BackfillCounts {
  profiles: number
  events: number
  activities: number
  registrations: number
  registrationActivities: number
  organizers: number
}

const CHUNK_SIZE = 200
const SUPABASE_PAGE_SIZE = 1000

function chunk<T>(items: T[], size = CHUNK_SIZE): T[][] {
  const result: T[][] = []
  for (let i = 0; i < items.length; i += size) {
    result.push(items.slice(i, i + size))
  }
  return result
}

async function fetchAllPaginated<T>(
  supabase: SupabaseClient,
  table: string,
  columns: string,
  orderBy: string[]
): Promise<T[]> {
  const rows: T[] = []
  let from = 0

  while (true) {
    const to = from + SUPABASE_PAGE_SIZE - 1
    let query = supabase.from(table).select(columns)
    for (const column of orderBy) {
      query = query.order(column, { ascending: true })
    }
    const { data, error } = await query.range(from, to)

    if (error) {
      throw new Error(`Failed fetching ${table} from Supabase: ${error.message}`)
    }

    const batch = (data ?? []) as T[]
    rows.push(...batch)

    if (batch.length < SUPABASE_PAGE_SIZE) {
      break
    }
    from += SUPABASE_PAGE_SIZE
  }

  return rows
}

/** Creates a paginated Supabase source for backfilling into Neon. */
export function createSupabaseBackfillSource(supabase: SupabaseClient): BackfillSource {
  return {
    fetchProfiles: () =>
      fetchAllPaginated<SupabaseProfileRow>(
        supabase,
        "profiles",
        "id, created_at, updated_at, first_name, last_name, email, occupation, phone_number, avatar_url, display_name, share_data, is_admin",
        ["id"]
      ),
    fetchEvents: () =>
      fetchAllPaginated<SupabaseEventRow>(
        supabase,
        "events",
        "id, created_at, updated_at, name, date, slug, registration_open",
        ["id"]
      ),
    fetchActivities: () =>
      fetchAllPaginated<SupabaseActivityRow>(
        supabase,
        "activities",
        "id, created_at, updated_at, event_id, name, label",
        ["id"]
      ),
    fetchRegistrations: () =>
      fetchAllPaginated<SupabaseRegistrationRow>(
        supabase,
        "registrations",
        "id, created_at, updated_at, event_id, user_id, responses, status, token, qr_url",
        ["id"]
      ),
    fetchRegistrationActivities: () =>
      fetchAllPaginated<SupabaseRegistrationActivityRow>(
        supabase,
        "registration_activities",
        "created_at, updated_at, updated_by, registration_id, activity_id, completed",
        ["registration_id", "activity_id"]
      ),
    fetchOrganizers: () =>
      fetchAllPaginated<SupabaseOrganizerRow>(
        supabase,
        "organizers",
        "id, created_at, updated_at, profile_id, event_id, areas",
        ["id"]
      ),
  }
}

/** Creates a Drizzle/Neon target that performs idempotent upserts and sequence resets. */
export function createDrizzleBackfillTarget(targetDb = db): BackfillTarget {
  return {
    async upsertProfiles(rows) {
      for (const batch of chunk(rows)) {
        await targetDb
          .insert(profiles)
          .values(batch)
          .onConflictDoUpdate({
            target: profiles.id,
            set: {
              updatedAt: sql`excluded.updated_at`,
              firstName: sql`excluded.first_name`,
              lastName: sql`excluded.last_name`,
              email: sql`excluded.email`,
              occupation: sql`excluded.occupation`,
              phoneNumber: sql`excluded.phone_number`,
              avatarUrl: sql`excluded.avatar_url`,
              displayName: sql`excluded.display_name`,
              shareData: sql`excluded.share_data`,
              isAdmin: sql`excluded.is_admin`,
            },
          })
      }
    },

    async upsertEvents(rows) {
      for (const batch of chunk(rows)) {
        await targetDb
          .insert(events)
          .values(batch)
          .onConflictDoUpdate({
            target: events.id,
            set: {
              updatedAt: sql`excluded.updated_at`,
              name: sql`excluded.name`,
              date: sql`excluded.date`,
              slug: sql`excluded.slug`,
              registrationOpen: sql`excluded.registration_open`,
            },
          })
      }
    },

    async upsertActivities(rows) {
      for (const batch of chunk(rows)) {
        await targetDb
          .insert(activities)
          .values(batch)
          .onConflictDoUpdate({
            target: activities.id,
            set: {
              updatedAt: sql`excluded.updated_at`,
              eventId: sql`excluded.event_id`,
              name: sql`excluded.name`,
              label: sql`excluded.label`,
            },
          })
      }
    },

    async upsertRegistrations(rows) {
      for (const batch of chunk(rows)) {
        await targetDb
          .insert(registrations)
          .values(batch)
          .onConflictDoUpdate({
            target: registrations.id,
            set: {
              updatedAt: sql`excluded.updated_at`,
              eventId: sql`excluded.event_id`,
              profileId: sql`excluded.profile_id`,
              responses: sql`excluded.responses`,
              status: sql`excluded.status`,
              token: sql`excluded.token`,
              qrUrl: sql`excluded.qr_url`,
            },
          })
      }
    },

    async upsertRegistrationActivities(rows) {
      for (const batch of chunk(rows)) {
        await targetDb
          .insert(registrationActivities)
          .values(batch)
          .onConflictDoUpdate({
            target: [registrationActivities.registrationId, registrationActivities.activityId],
            set: {
              updatedAt: sql`excluded.updated_at`,
              updatedBy: sql`excluded.updated_by`,
              completed: sql`excluded.completed`,
            },
          })
      }
    },

    async upsertOrganizers(rows) {
      for (const batch of chunk(rows)) {
        await targetDb
          .insert(organizers)
          .values(batch)
          .onConflictDoUpdate({
            target: organizers.id,
            set: {
              updatedAt: sql`excluded.updated_at`,
              profileId: sql`excluded.profile_id`,
              eventId: sql`excluded.event_id`,
              areas: sql`excluded.areas`,
            },
          })
      }
    },

    async resetSequence(tableName) {
      await targetDb.execute(
        sql.raw(
          `SELECT setval(pg_get_serial_sequence('${tableName}', 'id'), COALESCE((SELECT MAX(id) FROM "${tableName}"), 1), (SELECT COUNT(*) > 0 FROM "${tableName}"))`
        )
      )
    },
  }
}

/** Copies snapshot tables from Supabase into Neon in FK dependency order without duplicating rows. */
export async function backfillSupabaseToNeon(
  source: BackfillSource,
  target: BackfillTarget
): Promise<BackfillCounts> {
  const [
    profileRows,
    eventRows,
    activityRows,
    registrationRows,
    registrationActivityRows,
    organizerRows,
  ] = await Promise.all([
    source.fetchProfiles(),
    source.fetchEvents(),
    source.fetchActivities(),
    source.fetchRegistrations(),
    source.fetchRegistrationActivities(),
    source.fetchOrganizers(),
  ])

  if (profileRows.length > 0) {
    await target.upsertProfiles(
      profileRows.map(row => ({
        id: row.id,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        firstName: row.first_name,
        lastName: row.last_name,
        email: row.email,
        occupation: row.occupation,
        phoneNumber: row.phone_number,
        avatarUrl: row.avatar_url,
        displayName: row.display_name,
        shareData: row.share_data ?? false,
        isAdmin: row.is_admin ?? false,
      }))
    )
  }

  if (eventRows.length > 0) {
    await target.upsertEvents(
      eventRows.map(row => ({
        id: row.id,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        name: row.name,
        date: row.date,
        slug: row.slug,
        registrationOpen: row.registration_open,
      }))
    )
    await target.resetSequence("events")
  }

  const validActivities = activityRows.filter(
    (row): row is SupabaseActivityRow & { name: string } => typeof row.name === "string"
  )
  if (validActivities.length > 0) {
    await target.upsertActivities(
      validActivities.map(row => ({
        id: row.id,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        eventId: row.event_id,
        name: row.name,
        label: row.label,
      }))
    )
    await target.resetSequence("activities")
  }

  if (registrationRows.length > 0) {
    await target.upsertRegistrations(
      registrationRows.map(row => ({
        id: row.id,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        eventId: row.event_id,
        profileId: row.user_id,
        responses: row.responses,
        status: row.status,
        token: row.token,
        qrUrl: row.qr_url,
      }))
    )
    await target.resetSequence("registrations")
  }

  const validActivityIds = new Set(validActivities.map(row => row.id))
  const validRegistrationActivities = registrationActivityRows.filter(row =>
    validActivityIds.has(row.activity_id)
  )

  if (validRegistrationActivities.length > 0) {
    await target.upsertRegistrationActivities(
      validRegistrationActivities.map(row => ({
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        updatedBy: row.updated_by,
        registrationId: row.registration_id,
        activityId: row.activity_id,
        completed: row.completed ?? false,
      }))
    )
  }

  if (organizerRows.length > 0) {
    await target.upsertOrganizers(
      organizerRows.map(row => ({
        id: row.id,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        profileId: row.profile_id,
        eventId: row.event_id,
        areas: row.areas,
      }))
    )
    await target.resetSequence("organizers")
  }

  return {
    profiles: profileRows.length,
    events: eventRows.length,
    activities: validActivities.length,
    registrations: registrationRows.length,
    registrationActivities: validRegistrationActivities.length,
    organizers: organizerRows.length,
  }
}

async function runCli() {
  const supabaseUrl = process.env.SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_ANON_KEY) must be configured"
    )
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false },
  })

  const counts = await backfillSupabaseToNeon(
    createSupabaseBackfillSource(supabase),
    createDrizzleBackfillTarget(db)
  )

  console.log("Backfill complete:", counts)
}

if (import.meta.main) {
  runCli().catch(error => {
    console.error("Backfill failed:", error)
    process.exit(1)
  })
}
