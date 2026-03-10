import AuthForm from "../Components/AuthForm";

function AuthPage() {
  return (
    <div className="auth-page">
      <div className="container py-5">
        <div className="row align-items-center min-vh-100 gy-5">
          <div className="col-lg-6">
            <div className="auth-hero-card">
              <p className="eyebrow mb-3">Netlify + React + Supabase</p>
              <h1 className="hero-title">Dijital kartvizitini oluştur, QR ile paylaş.</h1>
              <p className="hero-text">
                Giriş yapan kullanıcılar profilini düzenler, sosyal medya bağlantılarını
                yönetir ve herkese açık kartvizit sayfasını anında paylaşır.
              </p>
              <div className="auth-hero-points">
                <div className="auth-hero-point">Kullanıcıya özel profil bağlantısı</div>
                <div className="auth-hero-point">QR ile girişsiz görüntüleme</div>
                <div className="auth-hero-point">Hızlı profil ve sosyal medya yönetimi</div>
              </div>
            </div>
          </div>
          <div className="col-lg-6">
            <AuthForm />
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthPage;
