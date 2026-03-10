import { useMemo, useState } from "react";
import { socialPlatforms } from "../Interfaces/socialPlatforms";

function SocialLinksEditor({ links, onAdd, onUpdate, onDelete, onSaveLink, saving }) {
  const [platform, setPlatform] = useState(socialPlatforms[0].value);
  const [url, setUrl] = useState("");

  const currentPlatform = useMemo(
    () => socialPlatforms.find((item) => item.value === platform) || socialPlatforms[0],
    [platform],
  );

  const handleAdd = async (event) => {
    event.preventDefault();

    if (!url) {
      return;
    }

    const wasSaved = await onAdd({
      platform,
      label: currentPlatform.label,
      icon_url: currentPlatform.icon,
      url,
    });

    if (wasSaved) {
      setUrl("");
      setPlatform(socialPlatforms[0].value);
    }
  };

  return (
    <div className="card border-0 shadow-sm h-100">
      <div className="card-body p-4">
        <p className="eyebrow mb-2">Sosyal Medya</p>
        <h2 className="section-title mb-4">İkonları istediğin kadar ekle</h2>

        <form className="row g-3 mb-4" onSubmit={handleAdd}>
          <div className="col-md-4">
            <label className="form-label">Platform</label>
            <select
              className="form-select"
              value={platform}
              onChange={(event) => setPlatform(event.target.value)}
            >
              {socialPlatforms.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-8">
            <label className="form-label">Link</label>
            <input
              className="form-control"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder={currentPlatform.placeholder}
              required
            />
          </div>

          <div className="col-12 d-flex justify-content-end">
            <button className="btn btn-dark" disabled={saving} type="submit">
              Sosyal Medya Ekle
            </button>
          </div>
        </form>

        <div className="d-grid gap-3">
          {links.length ? null : (
            <div className="alert alert-secondary mb-0">
              Henüz sosyal medya eklenmedi.
            </div>
          )}

          {links.map((link) => (
            <div
              key={link.id}
              className="social-edit-row d-flex align-items-center gap-3"
            >
              <img className="social-edit-icon" src={link.icon_url} alt={link.label} />
              <div className="flex-grow-1">
                <div className="fw-semibold">{link.label}</div>
                <input
                  className="form-control mt-2"
                  value={link.url}
                  onChange={(event) => onUpdate(link.id, event.target.value)}
                  onBlur={() => onSaveLink(link.id)}
                />
              </div>
              <button
                className="btn btn-outline-danger"
                type="button"
                onClick={() => onDelete(link.id)}
              >
                Sil
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default SocialLinksEditor;
