import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { clearStoredAuth, supabase } from "./lib/supabase";
import AuthPage from "./Pages/AuthPage";
import DashboardPage from "./Pages/DashboardPage";
import PublicCardPage from "./Pages/PublicCardPage";
import NotFoundPage from "./Pages/NotFoundPage";

function App() {
  const location = useLocation();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [appError, setAppError] = useState("");
  const [timedOut, setTimedOut] = useState(false);
  const isPublicCardRoute = location.pathname.startsWith("/card/");

  useEffect(() => {
    let mounted = true;

    if (isPublicCardRoute) {
      setLoading(false);
      setAppError("");
      setTimedOut(false);
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      if (!mounted) {
        return;
      }

      setTimedOut(true);
      setAppError(
        "Supabase yanıtı gecikti. Oturumu temizleyip tekrar giriş yapmayı deneyebilirsin.",
      );
      setLoading(false);
    }, 8000);

    const initializeSession = async () => {
      try {
        setAppError("");
        setTimedOut(false);

        const {
          data: { session: currentSession },
        } = await supabase.auth.getSession();

        if (!mounted) {
          return;
        }

        setSession(currentSession);
      } catch (error) {
        if (mounted) {
          setAppError(error.message || "Uygulama başlatılırken bir hata oluştu.");
        }
      } finally {
        if (mounted) {
          window.clearTimeout(timeoutId);
          setLoading(false);
        }
      }
    };

    initializeSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      try {
        setAppError("");
        setTimedOut(false);
        setSession(currentSession);
      } catch (error) {
        setAppError(error.message || "Oturum yenilenirken bir hata oluştu.");
      } finally {
        window.clearTimeout(timeoutId);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      window.clearTimeout(timeoutId);
      subscription.unsubscribe();
    };
  }, [isPublicCardRoute]);

  const handleResetSession = async () => {
    await supabase.auth.signOut();
    clearStoredAuth();
    window.location.href = "/kayit-ol";
  };

  if (loading) {
    return (
      <div className="app-loading">
        <div className="spinner-border text-light" role="status" />
        <p className="mt-3 mb-0">Kartvizit uygulaması hazırlanıyor...</p>
      </div>
    );
  }

  return (
    <>
      {appError ? (
        <div className="app-error-banner">
          <div className="container py-2 text-center d-flex justify-content-center align-items-center gap-3 flex-wrap">
            <span>{appError}</span>
            {timedOut || appError.includes("Supabase Auth tablosunda bulunamadı") ? (
              <button className="btn btn-sm btn-light" onClick={handleResetSession}>
                Oturumu Temizle
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
      <Routes>
        <Route
          path="/"
          element={<Navigate to={session ? "/dashboard" : "/kayit-ol"} replace />}
        />
        <Route
          path="/kayit-ol"
          element={session ? <Navigate to="/dashboard" replace /> : <AuthPage />}
        />
        <Route path="/auth" element={<Navigate to="/kayit-ol" replace />} />
        <Route
          path="/dashboard"
          element={
            session ? (
              <DashboardPage session={session} />
            ) : (
              <Navigate to="/kayit-ol" replace />
            )
          }
        />
        <Route path="/card/:slug" element={<PublicCardPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

export default App;
