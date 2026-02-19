import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import "../style/dashboard.css";

export default function Stats() {
  const [stats, setStats] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError("");
      try {
        const token = localStorage.getItem("token");
        const res = await api.get("/wastes/stats/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setStats(res.data?.stats || []);
      } catch (err) {
        setError(err?.response?.data?.message || "Impossible de charger les statistiques");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const total = useMemo(() => stats.reduce((sum, s) => sum + Number(s.count || 0), 0), [stats]);

  if (loading) return <div style={{ padding: 20 }}>Chargement...</div>;

  return (
    <div style={{ padding: 20 }}>
      <h2>Statistiques (par catégorie)</h2>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      {stats.length === 0 ? (
        <p>Aucune donnée pour le moment. Ajoute des déchets, puis reviens ici 🙂</p>
      ) : (
        <>
          <p>Total déchets enregistrés : <strong>{total}</strong></p>

          <div style={{ maxWidth: 700 }}>
            {stats.map((s) => {
              const pct = total ? Math.round((Number(s.count) / total) * 100) : 0;
              return (
                <div
                  key={s.category}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "160px 1fr 60px",
                    gap: 12,
                    alignItems: "center",
                    marginBottom: 10,
                  }}
                >
                  <div style={{ fontWeight: 600 }}>{s.category}</div>

                  <div
                    style={{
                      background: "#e9ecef",
                      borderRadius: 999,
                      overflow: "hidden",
                      height: 12,
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: "100%",
                        background: "#2e7d32",
                      }}
                    />
                  </div>

                  <div style={{ textAlign: "right" }}>{s.count} ({pct}%)</div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
