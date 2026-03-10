function normalizeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function normalizeSlug(value) {
  return normalizeText(value)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function validateSlug(value) {
  const slug = normalizeSlug(value);

  if (!slug) {
    return {
      valid: false,
      message: "Slug alanı zorunludur.",
    };
  }

  if (slug.length < 3 || slug.length > 24) {
    return {
      valid: false,
      message: "Slug 3 ile 24 karakter arasında olmalıdır.",
    };
  }

  if (!/^[a-z0-9-]+$/.test(slug)) {
    return {
      valid: false,
      message: "Slug sadece küçük harf, rakam ve tire içerebilir.",
    };
  }

  return {
    valid: true,
    slug,
  };
}

export function normalizeExternalUrl(value) {
  const trimmed = normalizeText(value);

  if (!trimmed) {
    return "";
  }

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    return new URL(withProtocol).toString();
  } catch {
    return null;
  }
}

export function validateEmail(value) {
  const trimmed = normalizeText(value);

  if (!trimmed) {
    return true;
  }

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function prepareProfilePayload(profile) {
  const fullName = normalizeText(profile.full_name);
  const title = normalizeText(profile.title);
  const bio = normalizeText(profile.bio);
  const phone = normalizeText(profile.phone);
  const email = normalizeText(profile.email);
  const website = normalizeExternalUrl(profile.website);
  const avatarUrl = normalizeExternalUrl(profile.avatar_url);

  if (!fullName) {
    return {
      error: "Ad Soyad alanı zorunludur.",
    };
  }

  if (!validateEmail(email)) {
    return {
      error: "E-posta formatı geçerli değil.",
    };
  }

  if (website === null) {
    return {
      error: "Website adresi geçerli bir URL olmalı.",
    };
  }

  if (avatarUrl === null) {
    return {
      error: "Profil fotoğrafı adresi geçerli bir URL olmalı.",
    };
  }

  return {
    payload: {
      full_name: fullName,
      title,
      bio,
      phone,
      email,
      website,
      avatar_url: avatarUrl,
    },
  };
}

export function prepareSocialLinkPayload(url) {
  const normalizedUrl = normalizeExternalUrl(url);

  if (!normalizedUrl) {
    return {
      error: "Sosyal medya bağlantısı geçerli bir URL olmalı.",
    };
  }

  return {
    payload: normalizedUrl,
  };
}
