import { useEffect, useMemo, useState } from "react";
import Navbar from "../Components/Navbar";
import ProfileEditor from "../Components/ProfileEditor";
import SocialLinksEditor from "../Components/SocialLinksEditor";
import ProfilePreviewCard from "../Components/ProfilePreviewCard";
import QRPanel from "../Components/QRPanel";
import { supabase } from "../lib/supabase";
import { ensureProfileForUser } from "../lib/profile";
import { normalizeProfile } from "../lib/normalizeProfile";
import { withTimeout } from "../lib/withTimeout";
import { prepareProfilePayload, prepareSocialLinkPayload } from "../lib/validation";
import { defaultProfile } from "../Interfaces/defaultProfile";

function DashboardPage({ session }) {
  const [profile, setProfile] = useState(defaultProfile);
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingLinks, setSavingLinks] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const publicUrl = useMemo(
    () => (profile.slug ? `${window.location.origin}/card/${profile.slug}` : ""),
    [profile.slug],
  );

  useEffect(() => {
    let isActive = true;

    const loadDashboard = async () => {
      setLoading(true);
      setErrorMessage("");

      try {
        const [
          { data: profileData, error: profileError },
          { data: linksData, error: linksError },
        ] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", session.user.id).maybeSingle(),
          supabase
            .from("social_links")
            .select("*")
            .eq("profile_id", session.user.id)
            .order("created_at", { ascending: true }),
        ]);

        if (profileError) {
          throw profileError;
        }

        const resolvedProfile = profileData || (await ensureProfileForUser(session.user));

        if (isActive) {
          setProfile(normalizeProfile(resolvedProfile));
        }

        if (linksError) {
          if (isActive) {
            setErrorMessage(linksError.message || "Sosyal medya bağlantıları yüklenemedi.");
            setLinks([]);
          }
          return;
        }

        if (isActive) {
          setLinks(linksData || []);
        }
      } catch (error) {
        if (isActive) {
          setErrorMessage(error.message || "Panel verileri yüklenemedi.");
          setProfile(defaultProfile);
          setLinks([]);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      isActive = false;
    };
  }, [session.user.id]);

  const handleFieldChange = (field, value) => {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    setStatusMessage("");
    setErrorMessage("");

    try {
      const { payload, error: validationError } = prepareProfilePayload(profile);

      if (validationError) {
        throw new Error(validationError);
      }

      const { error } = await withTimeout(
        supabase.from("profiles").update(payload).eq("id", session.user.id),
        "Profil kayıt isteği zaman aşımına uğradı. Bağlantıyı kontrol edip tekrar dene.",
      );

      if (error) {
        throw error;
      }

      setProfile((current) => normalizeProfile({ ...current, ...payload }));
      setStatusMessage("Profil bilgileri güncellendi.");
    } catch (error) {
      setErrorMessage(error.message || "Profil kaydedilirken bir hata oluştu.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddLink = async (payload) => {
    setSavingLinks(true);
    setStatusMessage("");
    setErrorMessage("");

    try {
      const { payload: normalizedUrl, error: validationError } = prepareSocialLinkPayload(
        payload.url,
      );

      if (validationError) {
        throw new Error(validationError);
      }

      const { data, error } = await withTimeout(
        supabase
          .from("social_links")
          .insert({
            ...payload,
            url: normalizedUrl,
            profile_id: session.user.id,
          })
          .select("*")
          .single(),
        "Sosyal medya ekleme isteği zaman aşımına uğradı.",
      );

      if (error) {
        throw error;
      }

      setLinks((current) => [...current, data]);
      setStatusMessage("Sosyal medya bağlantısı eklendi.");
      return true;
    } catch (error) {
      setErrorMessage(error.message || "Sosyal medya bağlantısı eklenemedi.");
      return false;
    } finally {
      setSavingLinks(false);
    }
  };

  const handleUpdateLink = (id, value) => {
    setLinks((current) =>
      current.map((item) => (item.id === id ? { ...item, url: value } : item)),
    );
  };

  const handleSaveLink = async (id) => {
    setSavingLinks(true);
    setStatusMessage("");
    setErrorMessage("");

    try {
      const targetLink = links.find((link) => link.id === id);

      if (!targetLink) {
        return;
      }

      const { payload, error } = prepareSocialLinkPayload(targetLink.url);

      if (error) {
        throw new Error(`${targetLink.label}: ${error}`);
      }

      const { error: updateError } = await withTimeout(
        supabase.from("social_links").update({ url: payload }).eq("id", targetLink.id),
        "Sosyal medya güncelleme isteği zaman aşımına uğradı.",
      );

      if (updateError) {
        throw updateError;
      }

      setLinks((current) =>
        current.map((link) =>
          link.id === targetLink.id ? { ...link, url: payload || link.url } : link,
        ),
      );
      setStatusMessage("Sosyal medya bağlantısı güncellendi.");
    } catch (error) {
      setErrorMessage(error.message || "Sosyal medya bağlantısı güncellenirken bir hata oluştu.");
    } finally {
      setSavingLinks(false);
    }
  };

  const handleDeleteLink = async (id) => {
    setSavingLinks(true);
    setStatusMessage("");
    setErrorMessage("");

    try {
      const { error } = await withTimeout(
        supabase.from("social_links").delete().eq("id", id),
        "Sosyal medya silme isteği zaman aşımına uğradı.",
      );

      if (error) {
        throw error;
      }

      setLinks((current) => current.filter((item) => item.id !== id));
      setStatusMessage("Sosyal medya bağlantısı silindi.");
    } catch (error) {
      setErrorMessage(error.message || "Sosyal medya bağlantısı silinemedi.");
    } finally {
      setSavingLinks(false);
    }
  };

  if (loading) {
    return (
      <div className="app-loading">
        <div className="spinner-border text-light" role="status" />
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <Navbar email={session.user.email} />

      <div className="container py-4 py-lg-5">
        {statusMessage ? <div className="alert alert-success">{statusMessage}</div> : null}
        {errorMessage ? <div className="alert alert-danger">{errorMessage}</div> : null}

        <div className="row g-4">
          <div className="col-xl-7">
            <ProfileEditor
              profile={profile}
              onChange={handleFieldChange}
              onSubmit={handleProfileSubmit}
              saving={savingProfile}
            />
          </div>
          <div className="col-xl-5">
            <ProfilePreviewCard profile={profile} links={links} publicUrl={publicUrl} />
          </div>

          <div className="col-xl-8">
            <SocialLinksEditor
              links={links}
              onAdd={handleAddLink}
              onUpdate={handleUpdateLink}
              onDelete={handleDeleteLink}
              onSaveLink={handleSaveLink}
              saving={savingLinks}
            />
          </div>
          <div className="col-xl-4">
            <QRPanel url={publicUrl} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
