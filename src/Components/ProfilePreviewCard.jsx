import { normalizeExternalUrl } from "../lib/validation";

function ProfilePreviewCard({ profile, links, publicUrl }) {
  const avatarUrl = normalizeExternalUrl(profile.avatar_url);
  const websiteUrl = normalizeExternalUrl(profile.website);

  return (
    <div className="preview-card h-100">
      {avatarUrl ? (
        <div className="preview-photo-wrap">
          <img className="preview-photo" src={avatarUrl} alt={profile.full_name} />
        </div>
      ) : null}

      <div className="preview-body">
        <h2 className="preview-name">{profile.full_name || "Ad Soyad"}</h2>
        <p className="preview-title">{profile.title || "Unvan"}</p>
        <p className="preview-bio">{profile.bio || "Henüz açıklama eklenmedi."}</p>

        <div className="preview-contact">
          {profile.phone ? <span>{profile.phone}</span> : null}
          {profile.email ? <span>{profile.email}</span> : null}
          {websiteUrl ? (
            <a href={websiteUrl} target="_blank" rel="noreferrer">
              {profile.website}
            </a>
          ) : null}
        </div>

        <div className="preview-socials">
          {links.map((link) => {
            const href = normalizeExternalUrl(link.url);

            return href ? (
              <a
                key={link.id}
                href={href}
                target="_blank"
                rel="noreferrer"
                className="preview-social-link"
                title={link.label}
              >
                <img src={link.icon_url} alt={link.label} />
              </a>
            ) : null;
          })}
        </div>

        <div className="preview-footer">
          <span>Paylaşım linki</span>
          {publicUrl ? (
            <a href={publicUrl} target="_blank" rel="noreferrer">
              {publicUrl}
            </a>
          ) : (
            <span>Profil hazırlanıyor...</span>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProfilePreviewCard;
