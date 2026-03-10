import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import PublicCard from "../Components/PublicCard";
import { supabase } from "../lib/supabase";
import { withTimeout } from "../lib/withTimeout";

function PublicCardPage() {
  const { slug } = useParams();
  const [profile, setProfile] = useState(null);
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    const loadPublicProfile = async () => {
      setLoading(true);
      setError("");

      try {
        const { data: profileData, error: profileError } = await withTimeout(
          supabase.from("profiles").select("*").eq("slug", slug).maybeSingle(),
          "Kartvizit yüklenirken zaman aşımı oluştu.",
        );

        if (profileError || !profileData) {
          throw new Error("Bu kartvizit bulunamadı.");
        }

        if (isActive) {
          setProfile(profileData);
        }

        const { data: linksData, error: linksError } = await withTimeout(
          supabase
            .from("social_links")
            .select("*")
            .eq("profile_id", profileData.id)
            .order("created_at", { ascending: true }),
          "Sosyal medya bağlantıları yüklenirken zaman aşımı oluştu.",
        );

        if (linksError) {
          throw new Error("Sosyal medya bağlantıları yüklenemedi.");
        }

        if (isActive) {
          setLinks(linksData || []);
        }
      } catch (fetchError) {
        if (isActive) {
          setError(fetchError.message || "Kartvizit görüntülenemedi.");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadPublicProfile();

    return () => {
      isActive = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="app-loading">
        <div className="spinner-border text-light" role="status" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="simple-state-page">
        <div className="container py-5 text-center">
          <h1 className="mb-3">Kartvizit görüntülenemedi</h1>
          <p className="text-secondary mb-0">{error}</p>
        </div>
      </div>
    );
  }

  return <PublicCard profile={profile} links={links} />;
}

export default PublicCardPage;
