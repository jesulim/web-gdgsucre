import type { SupabaseClient } from "@supabase/supabase-js"

export interface NeonProfileSyncInput {
  id: string
  first_name: string
  last_name: string
  display_name?: string | null
  email?: string | null
  avatar_url?: string | null
  occupation?: string | null
  phone_number?: string | null
  share_data?: boolean | null
}

/** Upserts profile name and metadata fields into Neon so certificate snapshots stay current. */
export async function syncProfileToNeon(profile: NeonProfileSyncInput): Promise<void> {
  const [{ db }, { profiles }] = await Promise.all([import("@/db/client"), import("@/db/schema")])

  const updateFields: Partial<typeof profiles.$inferInsert> = {
    firstName: profile.first_name,
    lastName: profile.last_name,
    updatedAt: new Date().toISOString(),
  }

  if (profile.display_name !== undefined) updateFields.displayName = profile.display_name
  if (profile.email !== undefined) updateFields.email = profile.email
  if (profile.avatar_url !== undefined) updateFields.avatarUrl = profile.avatar_url
  if (profile.occupation !== undefined) updateFields.occupation = profile.occupation
  if (profile.phone_number !== undefined) updateFields.phoneNumber = profile.phone_number
  if (profile.share_data !== undefined && profile.share_data !== null) {
    updateFields.shareData = profile.share_data
  }

  await db
    .insert(profiles)
    .values({
      id: profile.id,
      firstName: profile.first_name,
      lastName: profile.last_name,
      displayName: profile.display_name ?? null,
      email: profile.email ?? null,
      avatarUrl: profile.avatar_url ?? null,
      occupation: profile.occupation ?? null,
      phoneNumber: profile.phone_number ?? null,
      shareData: profile.share_data ?? false,
    })
    .onConflictDoUpdate({
      target: profiles.id,
      set: updateFields,
    })
}

export async function getUser(supabase: SupabaseClient) {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return user
}

export async function getStaffRoles(
  supabase: SupabaseClient,
  userId: string
): Promise<Record<string, string>> {
  const staffRoles: Record<string, string> = {}

  if (!userId) return staffRoles

  const { data: rolesData, error } = await supabase
    .from("event_staff")
    .select("role, event_id, events(slug)")
    .eq("user_id", userId)

  if (error) {
    console.error("Error getting staff roles", error)
    return staffRoles
  }

  if (rolesData && rolesData.length > 0) {
    rolesData.forEach(row => {
      if (row.events?.slug) {
        staffRoles[row.events.slug] = row.role
      }
    })
  }

  return staffRoles
}

export async function getProfile(supabase: SupabaseClient) {
  const user = await getUser(supabase)
  if (!user) return null

  const { data: profile, error } = await supabase
    .from("profiles")
    .select(
      `id,
      first_name,
      last_name,
      avatar_url,
      is_admin,
      occupation,
      phone_number,
      display_name,
      share_data`
    )
    .eq("id", user.id)
    .maybeSingle()

  if (error) {
    console.error("Error getting profile", error)
  }

  if (!profile) {
    return {
      id: user.id,
      first_name: user.user_metadata?.full_name || user.user_metadata?.name || "",
      last_name: "",
      avatar_url: user?.user_metadata?.avatar_url,
      email: user?.user_metadata?.email,
      display_name: "",
      is_admin: false,
      share_data: false,
    }
  }

  return {
    ...profile,
    email: user?.user_metadata.email,
  }
}

export async function getProfileById(supabase: SupabaseClient, profileId: string) {
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, first_name, last_name, avatar_url, email")
    .eq("id", profileId)
    .maybeSingle()

  if (error) {
    console.error("No se encontro el profile", error)
    return null
  }

  return profile
}
export async function getProfileByEmail(supabase: SupabaseClient, email: string) {
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, first_name, last_name, avatar_url, email, phone_number")
    .eq("email", email)
    .maybeSingle()

  if (error) {
    console.error("No se encontro el profile", error)
    return null
  }

  return profile
}

export async function createProfile(
  supabase: SupabaseClient,
  first_name: string,
  last_name: string,
  phone_number: string,
  syncToNeon: (profile: NeonProfileSyncInput) => Promise<void> = syncProfileToNeon
) {
  const user = await getUser(supabase)
  if (!user) {
    throw new Error("No se pudo crear el perfil: No se pudo obtener el usuario")
  }

  const { data, error: profileError } = await supabase
    .from("profiles")
    .insert([
      {
        first_name: first_name,
        last_name: last_name,
        phone_number: phone_number,
        email: user.user_metadata.email,
        avatar_url: user.user_metadata.avatar_url,
      },
    ])
    .select("id, first_name, last_name, email")

  if (profileError) {
    throw new Error(`No se pudo crear el perfil: ${profileError.message}`)
  }

  const createdId = data?.[0]?.id ?? user.id
  try {
    await syncToNeon({
      id: createdId,
      first_name,
      last_name,
      phone_number,
      email: user.user_metadata?.email ?? null,
      avatar_url: user.user_metadata?.avatar_url ?? null,
    })
  } catch (syncError) {
    console.error("Error syncing created profile to Neon", syncError)
  }

  return data
}

export async function setShareData(supabase: SupabaseClient, shareData: boolean) {
  const user = await getUser(supabase)
  if (!user) {
    throw new Error("No se pudo actualizar el perfil: No se pudo obtener el usuario")
  }

  const { error } = await supabase
    .from("profiles")
    .update({ share_data: shareData })
    .eq("id", user.id)

  if (error) {
    throw new Error(`No se pudo actualizar el perfil: ${error.message}`)
  }

  return { success: true }
}

export async function updateProfile(
  supabase: SupabaseClient,
  data: {
    first_name: string
    last_name: string
    occupation?: string | null
    phone_number?: string | null
    avatar_url?: string | null
    share_data?: boolean | null
    display_name?: string | null
  },
  syncToNeon: (profile: NeonProfileSyncInput) => Promise<void> = syncProfileToNeon
) {
  const user = await getUser(supabase)
  if (!user) {
    throw new Error("No se pudo actualizar el perfil: No se pudo obtener el usuario")
  }

  const avatarUrl = data.avatar_url || user.user_metadata.avatar_url
  const { error } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      email: user.user_metadata.email,
      avatar_url: avatarUrl,
      first_name: data.first_name,
      last_name: data.last_name,
      occupation: data.occupation,
      phone_number: data.phone_number,
      display_name: data.display_name,
      share_data: data.share_data,
    },
    { onConflict: "id" }
  )

  if (error) {
    throw new Error(`No se pudo actualizar el perfil: ${error.message}`)
  }

  try {
    await syncToNeon({
      id: user.id,
      first_name: data.first_name,
      last_name: data.last_name,
      display_name: data.display_name,
      email: user.user_metadata?.email ?? null,
      avatar_url: avatarUrl ?? null,
      occupation: data.occupation,
      phone_number: data.phone_number,
      share_data: data.share_data,
    })
  } catch (syncError) {
    console.error("Error syncing updated profile to Neon", syncError)
  }

  return { success: true }
}

export async function uploadProfileAvatar(
  supabase: SupabaseClient,
  profileId: string,
  file: File
): Promise<{ success: true; avatarUrl: string } | { success: false; error: string }> {
  const filePath = `profile_pics/${profileId}.webp`

  const { error: uploadError } = await supabase.storage
    .from("assets")
    .upload(filePath, file, { upsert: true, contentType: "image/webp" })

  if (uploadError) {
    return {
      success: false,
      error: `Error al subir la imagen: ${uploadError.message}`,
    }
  }

  const { data: publicUrlData } = supabase.storage.from("assets").getPublicUrl(filePath)
  const avatarUrl = `${publicUrlData.publicUrl}?t=${Date.now()}`

  const { error: updateError } = await supabase
    .from("profiles")
    .update({ avatar_url: avatarUrl })
    .eq("id", profileId)

  if (updateError) {
    return {
      success: false,
      error: `Error al actualizar el perfil: ${updateError.message}`,
    }
  }

  return { success: true, avatarUrl }
}
