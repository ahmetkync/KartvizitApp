import { normalizeExternalUrl } from "../lib/validation";

function PublicCard({ profile, links }) {
  const avatarUrl = normalizeExternalUrl(profile.avatar_url);
  const websiteUrl = normalizeExternalUrl(profile.website);

  return (
    <main className="public-card-shell">
      <section className="public-card">
        {avatarUrl ? (
          <div className="public-card-photo">
            <img src={avatarUrl} alt={profile.full_name} />
          </div>
        ) : null}
        <div className="public-card-content">
          <h1 className="public-card-name">{profile.full_name}</h1>
          <p className="public-card-title">{profile.title}</p>
          <p className="public-card-bio">{profile.bio}</p>

          <div className="public-card-contact">
            {profile.phone ? <span>{profile.phone}</span> : null}
            {profile.email ? <span>{profile.email}</span> : null}
            {websiteUrl ? (
              <a href={websiteUrl} target="_blank" rel="noreferrer">
                {profile.website}
              </a>
            ) : null}
          </div>

          <div className="public-card-socials">
            {links.map((link) => {
              const href = normalizeExternalUrl(link.url);

              return href ? (
                <a
                  key={link.id}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  title={link.label}
                  className="public-card-social-link"
                >
                  <img src={link.icon_url} alt={link.label} />
                </a>
              ) : null;
            })}
          </div>
        </div>
      </section>
    </main>
  );
}

export default PublicCard;
