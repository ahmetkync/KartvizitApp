import { QRCodeSVG } from "qrcode.react";

function QRPanel({ url }) {
  const isReady = Boolean(url);

  return (
    <div className="card border-0 shadow-sm h-100">
      <div className="card-body p-4 text-center">
        <p className="eyebrow mb-2">Benzersiz QR</p>
        <h2 className="section-title mb-3">Kartını girişsiz paylaş</h2>
        <p className="text-secondary">
          QR okutulduğunda kullanıcılar doğrudan herkese açık kartvizit sayfanı
          görür.
        </p>
        <div className="qr-frame">
          <QRCodeSVG value={url || "Kartvizit hazırlanıyor"} size={180} />
        </div>
        {isReady ? (
          <a
            className="btn btn-outline-dark w-100"
            href={url}
            target="_blank"
            rel="noreferrer"
          >
            Public Sayfayı Aç
          </a>
        ) : (
          <button className="btn btn-outline-secondary w-100" type="button" disabled>
            Önce profil bağlantısı hazırlansın
          </button>
        )}
      </div>
    </div>
  );
}

export default QRPanel;
