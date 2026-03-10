function ProfileEditor({ profile, onChange, onSubmit, saving }) {
  return (
    <div className="card border-0 shadow-sm h-100">
      <div className="card-body p-4">
        <div className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <p className="eyebrow mb-2">Profil Bilgileri</p>
            <h2 className="section-title mb-0">Kartvizitini düzenle</h2>
          </div>
        </div>

        <form onSubmit={onSubmit} className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Ad Soyad</label>
            <input
              className="form-control"
              value={profile.full_name ?? ""}
              onChange={(event) => onChange("full_name", event.target.value)}
              placeholder="Ad Soyad"
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Unvan</label>
            <input
              className="form-control"
              value={profile.title ?? ""}
              onChange={(event) => onChange("title", event.target.value)}
              placeholder="Unvanını gir"
            />
          </div>

          <div className="col-12">
            <label className="form-label">Hakkımda</label>
            <textarea
              className="form-control"
              rows="5"
              value={profile.bio ?? ""}
              onChange={(event) => onChange("bio", event.target.value)}
              placeholder="Kendini ve uzmanlık alanlarını kısaca anlat"
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Telefon</label>
            <input
              className="form-control"
              value={profile.phone ?? ""}
              onChange={(event) => onChange("phone", event.target.value)}
              placeholder="Telefon numaranı gir"
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">E-posta</label>
            <input
              className="form-control"
              type="email"
              value={profile.email ?? ""}
              onChange={(event) => onChange("email", event.target.value)}
              placeholder="E-posta adresini gir"
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Website</label>
            <input
              className="form-control"
              value={profile.website ?? ""}
              onChange={(event) => onChange("website", event.target.value)}
              placeholder="Web sitesi adresini gir"
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Profil Fotoğrafı URL</label>
            <input
              className="form-control"
              value={profile.avatar_url ?? ""}
              onChange={(event) => onChange("avatar_url", event.target.value)}
              placeholder="Profil fotoğrafı bağlantısı ekle"
            />
          </div>

          <div className="col-12">
            <label className="form-label">Kartvizit Linki</label>
            <div className="input-group">
              <span className="input-group-text">/card/</span>
              <input className="form-control" value={profile.slug ?? ""} disabled />
            </div>
          </div>

          <div className="col-12 d-flex justify-content-end">
            <button className="btn btn-primary" disabled={saving} type="submit">
              {saving ? "Kaydediliyor..." : "Profili Kaydet"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProfileEditor;
