import { describe, expect, it } from "bun:test"
import type { SupabaseClient } from "@supabase/supabase-js"
import {
  createProfile,
  type NeonProfileSyncInput,
  updateProfile,
} from "@/lib/services/profileService"

function createMockSupabase(options?: {
  upsertError?: string
  insertError?: string
  insertedId?: string
}) {
  const user = {
    id: "22222222-2222-2222-2222-222222222222",
    user_metadata: {
      email: "user@example.com",
      avatar_url: "https://example.com/avatar.webp",
    },
  }

  return {
    auth: {
      async getUser() {
        return { data: { user } }
      },
    },
    from() {
      return {
        async upsert() {
          return {
            error: options?.upsertError ? { message: options.upsertError } : null,
          }
        },
        insert() {
          return {
            async select() {
              if (options?.insertError) {
                return { data: null, error: { message: options.insertError } }
              }
              return {
                data: [
                  {
                    id: options?.insertedId ?? user.id,
                    first_name: "Carlos",
                    last_name: "Mendoza",
                    email: user.user_metadata.email,
                  },
                ],
                error: null,
              }
            },
          }
        },
      }
    },
  } as unknown as SupabaseClient
}

describe("profileService Neon sync", () => {
  it("syncs first_name, last_name, and display_name to Neon after updateProfile succeeds", async () => {
    const synced: NeonProfileSyncInput[] = []
    const supabase = createMockSupabase()

    const result = await updateProfile(
      supabase,
      {
        first_name: "María",
        last_name: "López",
        display_name: "mlopez",
        occupation: "Ingeniera",
        phone_number: "71234567",
        share_data: true,
      },
      async payload => {
        synced.push(payload)
      }
    )

    expect(result).toEqual({ success: true })
    expect(synced).toEqual([
      {
        id: "22222222-2222-2222-2222-222222222222",
        first_name: "María",
        last_name: "López",
        display_name: "mlopez",
        email: "user@example.com",
        avatar_url: "https://example.com/avatar.webp",
        occupation: "Ingeniera",
        phone_number: "71234567",
        share_data: true,
      },
    ])
  })

  it("does not sync to Neon when Supabase updateProfile fails", async () => {
    const synced: NeonProfileSyncInput[] = []
    const supabase = createMockSupabase({ upsertError: "db error" })

    await expect(
      updateProfile(
        supabase,
        {
          first_name: "María",
          last_name: "López",
          display_name: "mlopez",
        },
        async payload => {
          synced.push(payload)
        }
      )
    ).rejects.toThrow("No se pudo actualizar el perfil: db error")

    expect(synced).toHaveLength(0)
  })

  it("still succeeds when Neon sync fails after Supabase updateProfile succeeds", async () => {
    const supabase = createMockSupabase()

    const result = await updateProfile(
      supabase,
      {
        first_name: "María",
        last_name: "López",
        display_name: "mlopez",
      },
      async () => {
        throw new Error("Neon unreachable")
      }
    )

    expect(result).toEqual({ success: true })
  })

  it("syncs newly created profile to Neon after createProfile succeeds", async () => {
    const synced: NeonProfileSyncInput[] = []
    const supabase = createMockSupabase()

    const data = await createProfile(supabase, "Carlos", "Mendoza", "70011223", async payload => {
      synced.push(payload)
    })

    expect(data).toHaveLength(1)
    expect(synced).toEqual([
      {
        id: "22222222-2222-2222-2222-222222222222",
        first_name: "Carlos",
        last_name: "Mendoza",
        phone_number: "70011223",
        email: "user@example.com",
        avatar_url: "https://example.com/avatar.webp",
      },
    ])
  })
})
