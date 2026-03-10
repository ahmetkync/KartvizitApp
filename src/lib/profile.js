import { supabase } from "./supabase";
import { normalizeSlug } from "./validation";

export function createSlug(seed = "") {
  const normalized = normalizeSlug(seed).slice(0, 18);
  const suffix = crypto.randomUUID().split("-")[0];

  return normalized ? `${normalized}-${suffix}` : `card-${suffix}`;
}

async function buildAvailableSlug(preferredSlug, fallbackSeed) {
  const normalizedPreferred = normalizeSlug(preferredSlug);

  if (normalizedPreferred) {
    const preferredAvailable = await isSlugAvailable(normalizedPreferred);

    if (preferredAvailable) {
      return normalizedPreferred;
    }
  }

  let attempts = 0;

  while (attempts < 5) {
    const candidate = createSlug(fallbackSeed);
    const available = await isSlugAvailable(candidate);

    if (available) {
      return candidate;
    }

    attempts += 1;
  }

  return createSlug(fallbackSeed);
}

export async function isSlugAvailable(slug, excludeUserId = "") {
  const normalizedSlug = normalizeSlug(slug);

  if (!normalizedSlug) {
    return false;
  }

  let query = supabase.from("profiles").select("id").eq("slug", normalizedSlug).maybeSingle();

  if (excludeUserId) {
    query = query.neq("id", excludeUserId);
  }

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return !data;
}

export async function ensureProfileForUser(user) {
  const { data: existingProfile, error: selectError } = await supabase
    .from("profiles")
    .select("id, slug")
    .eq("id", user.id)
    .maybeSingle();

  if (selectError) {
    throw selectError;
  }

  if (existingProfile) {
    return existingProfile;
  }

  const preferredSlug = await buildAvailableSlug(
    user.user_metadata?.slug || "",
    user.email || user.id,
  );

  const payload = {
    id: user.id,
    full_name: user.user_metadata?.full_name || user.email?.split("@")[0] || "",
    title: "Dijital Kartvizit Sahibi",
    bio: "Kendini tanıtmak için profilini düzenlemeye başla.",
    email: user.email,
    avatar_url: "",
    phone: "",
    website: "",
    slug: preferredSlug,
  };

  const { data, error } = await supabase
    .from("profiles")
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    if (error.code === "23503") {
      throw new Error(
        "Bu oturumdaki kullanıcı Supabase Auth tablosunda bulunamadı. Çıkış yapıp yeniden kayıt ol veya tekrar giriş yap.",
      );
    }

    if (error.code === "23505") {
      const { data: conflictedProfile, error: conflictSelectError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (conflictSelectError) {
        throw conflictSelectError;
      }

      if (conflictedProfile) {
        return conflictedProfile;
      }
    }

    throw error;
  }

  return data;
}
