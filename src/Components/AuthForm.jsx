import { useState } from "react";
import {
  readRememberPreference,
  setRememberPreference,
  supabase,
} from "../lib/supabase";
import { isSlugAvailable } from "../lib/profile";
import { normalizeSlug, validateSlug } from "../lib/validation";

function AuthForm() {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [fullName, setFullName] = useState("");
  const [slug, setSlug] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(readRememberPreference());
  const [slugMessage, setSlugMessage] = useState("");
  const [slugState, setSlugState] = useState("idle");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const checkSlugAvailability = async (rawSlug) => {
    const validation = validateSlug(rawSlug);

    if (!validation.valid) {
      setSlugState("error");
      setSlugMessage(validation.message);
      return null;
    }

    try {
      setSlugState("checking");
      setSlugMessage("Slug kontrol ediliyor...");
      const available = await isSlugAvailable(validation.slug);

      if (!available) {
        setSlugState("error");
        setSlugMessage("Bu isim başkası tarafından alınmış.");
        return null;
      }

      setSlugState("success");
      setSlugMessage("Bu slug kullanılabilir.");
      return validation.slug;
    } catch {
      setSlugState("error");
      setSlugMessage("Slug kontrolü sırasında bir hata oluştu.");
      return null;
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      setRememberPreference(rememberMe);

      if (isRegisterMode) {
        const availableSlug = await checkSlugAvailability(slug);

        if (!availableSlug) {
          throw new Error("Lütfen kullanılabilir bir slug seç.");
        }

        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              slug: availableSlug,
            },
          },
        });

        if (signUpError) {
          throw signUpError;
        }

        setMessage(
          "Kayıt işlemi başarılı. E-posta doğrulaması açıksa gelen kutunu kontrol et.",
        );
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) {
          throw signInError;
        }
      }
    } catch (authError) {
      setError(authError.message || "Kimlik doğrulama sırasında bir hata oluştu.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-card card shadow-lg border-0">
      <div className="card-body p-4 p-lg-5">
        <p className="eyebrow mb-2">KartvizitApp</p>
        <h1 className="auth-title">
          {isRegisterMode ? "Hesabını oluştur" : "Kartvizitini yönet"}
        </h1>
        <p className="text-secondary mb-4">
          Giriş yapan kullanıcılar kendi kartvizitini düzenler. Herkes QR veya
          açık link ile kartviziti görüntüleyebilir.
        </p>

        <form onSubmit={handleSubmit} className="d-grid gap-3">
          {isRegisterMode ? (
            <>
              <div>
                <label className="form-label">Ad Soyad</label>
                <input
                  className="form-control form-control-lg"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Ad Soyad"
                  required
                />
              </div>

              <div>
                <label className="form-label">Profil Slug</label>
                <div className="input-group input-group-lg">
                  <span className="input-group-text">/card/</span>
                  <input
                    className="form-control"
                    value={slug}
                    onChange={(event) => {
                      const nextSlug = normalizeSlug(event.target.value);
                      setSlug(nextSlug);
                      setSlugState("idle");
                      setSlugMessage(
                        nextSlug ? "Küçük harf, rakam ve tire kullanabilirsin." : "",
                      );
                    }}
                    onBlur={() => {
                      if (slug) {
                        checkSlugAvailability(slug);
                      }
                    }}
                    placeholder="profil-adin"
                    required
                  />
                </div>
                {slugMessage ? (
                  <div
                    className={`form-text ${
                      slugState === "error"
                        ? "text-danger"
                        : slugState === "success"
                          ? "text-success"
                          : ""
                    }`}
                  >
                    {slugMessage}
                  </div>
                ) : null}
              </div>
            </>
          ) : null}

          <div>
            <label className="form-label">E-posta</label>
            <input
              className="form-control form-control-lg"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="E-posta adresin"
              required
            />
          </div>

          <div>
            <label className="form-label">Şifre</label>
            <div className="input-group input-group-lg">
              <input
                className="form-control"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Şifren"
                minLength={6}
                required
              />
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setShowPassword((current) => !current)}
              >
                {showPassword ? "Gizle" : "Göster"}
              </button>
            </div>
          </div>

          <label className="remember-card" htmlFor="remember-me">
            <div className="form-check m-0">
              <input
                id="remember-me"
                className="form-check-input"
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
              />
            </div>
            <div>
              <div className="remember-title">Beni hatırla</div>
              <div className="remember-text">
                İşaretlenmezse oturum sadece bu sekme açıkken kalır.
              </div>
            </div>
          </label>

          {error ? <div className="alert alert-danger mb-0">{error}</div> : null}
          {message ? <div className="alert alert-success mb-0">{message}</div> : null}

          <button className="btn btn-primary btn-lg" disabled={busy} type="submit">
            {busy ? "Bekleniyor..." : isRegisterMode ? "Kayıt Ol" : "Giriş Yap"}
          </button>
        </form>

        <button
          type="button"
          className="btn btn-link px-0 mt-3"
          onClick={() => {
            setIsRegisterMode((current) => !current);
            setError("");
            setMessage("");
          }}
        >
          {isRegisterMode
            ? "Zaten hesabın var mı? Giriş yap"
            : "Hesabın yok mu? Kayıt ol"}
        </button>
      </div>
    </div>
  );
}

export default AuthForm;
