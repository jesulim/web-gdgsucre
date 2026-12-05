import { describe, expect, it } from "bun:test"
import { type BackfillSource, type BackfillTarget, backfillSupabaseToNeon } from "@/db/backfill"

function createInMemoryTarget(): BackfillTarget & {
  tables: {
    profiles: Map<string, Record<string, unknown>>
    events: Map<number, Record<string, unknown>>
    activities: Map<number, Record<string, unknown>>
    registrations: Map<number, Record<string, unknown>>
    registrationActivities: Map<string, Record<string, unknown>>
    organizers: Map<number, Record<string, unknown>>
  }
  sequenceResets: string[]
} {
  const tables = {
    profiles: new Map<string, Record<string, unknown>>(),
    events: new Map<number, Record<string, unknown>>(),
    activities: new Map<number, Record<string, unknown>>(),
    registrations: new Map<number, Record<string, unknown>>(),
    registrationActivities: new Map<string, Record<string, unknown>>(),
    organizers: new Map<number, Record<string, unknown>>(),
  }
  const sequenceResets: string[] = []

  return {
    tables,
    sequenceResets,
    async upsertProfiles(rows) {
      for (const row of rows) {
        tables.profiles.set(row.id, { ...row })
      }
    },
    async upsertEvents(rows) {
      for (const row of rows) {
        tables.events.set(row.id, { ...row })
      }
    },
    async upsertActivities(rows) {
      for (const row of rows) {
        tables.activities.set(row.id, { ...row })
      }
    },
    async upsertRegistrations(rows) {
      for (const row of rows) {
        tables.registrations.set(row.id, { ...row })
      }
    },
    async upsertRegistrationActivities(rows) {
      for (const row of rows) {
        tables.registrationActivities.set(`${row.registrationId}:${row.activityId}`, { ...row })
      }
    },
    async upsertOrganizers(rows) {
      for (const row of rows) {
        tables.organizers.set(row.id, { ...row })
      }
    },
    async resetSequence(tableName) {
      sequenceResets.push(tableName)
    },
  }
}

function createMockSource(): BackfillSource {
  return {
    async fetchProfiles() {
      return [
        {
          id: "11111111-1111-1111-1111-111111111111",
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
          first_name: "Ana",
          last_name: "Pérez",
          email: "ana@example.com",
          occupation: "Dev",
          phone_number: "70000000",
          avatar_url: null,
          display_name: "anap",
          share_data: true,
          is_admin: false,
        },
      ]
    },
    async fetchEvents() {
      return [
        {
          id: 10,
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
          name: "DevFest Sucre 2026",
          date: "2026-10-10",
          slug: "devfest-26",
          registration_open: true,
        },
      ]
    },
    async fetchActivities() {
      return [
        {
          id: 20,
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
          event_id: 10,
          name: "check_in",
          label: "Check-in",
        },
      ]
    },
    async fetchRegistrations() {
      return [
        {
          id: 30,
          created_at: "2026-01-02T00:00:00Z",
          updated_at: "2026-01-02T00:00:00Z",
          event_id: 10,
          user_id: "11111111-1111-1111-1111-111111111111",
          responses: { tshirt: "M" },
          status: "confirmed",
          token: "tok-1",
          qr_url: null,
        },
      ]
    },
    async fetchRegistrationActivities() {
      return [
        {
          created_at: "2026-01-03T00:00:00Z",
          updated_at: "2026-01-03T00:00:00Z",
          updated_by: "11111111-1111-1111-1111-111111111111",
          registration_id: 30,
          activity_id: 20,
          completed: true,
        },
      ]
    },
    async fetchOrganizers() {
      return [
        {
          id: 40,
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
          profile_id: "11111111-1111-1111-1111-111111111111",
          event_id: 10,
          areas: "Logística",
        },
      ]
    },
  }
}

describe("backfillSupabaseToNeon", () => {
  it("copies all six tables mapping registrations.user_id to profileId and is idempotent on re-run", async () => {
    const source = createMockSource()
    const target = createInMemoryTarget()

    const firstRun = await backfillSupabaseToNeon(source, target)
    expect(firstRun).toEqual({
      profiles: 1,
      events: 1,
      activities: 1,
      registrations: 1,
      registrationActivities: 1,
      organizers: 1,
    })

    expect(target.tables.registrations.get(30)).toMatchObject({
      id: 30,
      eventId: 10,
      profileId: "11111111-1111-1111-1111-111111111111",
      status: "confirmed",
    })
    expect(target.tables.registrationActivities.get("30:20")).toMatchObject({
      registrationId: 30,
      activityId: 20,
      completed: true,
    })
    expect(target.sequenceResets).toEqual(["events", "activities", "registrations", "organizers"])

    // Re-run should not duplicate rows
    const secondRun = await backfillSupabaseToNeon(source, target)
    expect(secondRun).toEqual(firstRun)
    expect(target.tables.profiles.size).toBe(1)
    expect(target.tables.events.size).toBe(1)
    expect(target.tables.activities.size).toBe(1)
    expect(target.tables.registrations.size).toBe(1)
    expect(target.tables.registrationActivities.size).toBe(1)
    expect(target.tables.organizers.size).toBe(1)
  })
})
