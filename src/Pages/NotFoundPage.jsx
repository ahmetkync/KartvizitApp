import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <div className="simple-state-page">
      <div className="container py-5 text-center">
        <h1 className="mb-3">Sayfa bulunamadı</h1>
        <p className="text-secondary">Bağlantıyı kontrol edip tekrar deneyebilirsin.</p>
        <Link to="/" className="btn btn-primary">
          Ana Sayfaya Dön
        </Link>
      </div>
    </div>
  );
}

export default NotFoundPage;
