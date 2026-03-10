import { defaultProfile } from "../Interfaces/defaultProfile";

export function normalizeProfile(profile = {}) {
  return {
    ...defaultProfile,
    ...profile,
    id: profile.id ?? "",
    full_name: profile.full_name ?? "",
    title: profile.title ?? "",
    bio: profile.bio ?? "",
    email: profile.email ?? "",
    phone: profile.phone ?? "",
    website: profile.website ?? "",
    avatar_url: profile.avatar_url ?? "",
    slug: profile.slug ?? "",
  };
}
