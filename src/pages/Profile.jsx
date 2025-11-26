import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getUserProfile, updateUserProfile } from "../services/profileService";
import { getFavoritesByUser } from "../services/favoritesService";
import { getAlertsByUser } from "../services/alertsService";

export default function Profile() {
  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  // formulario editable
  const [form, setForm] = useState({
    name: "",
    city: "",
    mainCrop: "",
    alertThreshold: 5,
  });

  async function loadAll() {
    setLoading(true);

    const p = await getUserProfile(user.uid);
    const favs = await getFavoritesByUser(user.uid);
    const als = await getAlertsByUser(user.uid);

    // alerts recientes primero
    als.sort((a, b) => {
      const da = a.createdAt?.seconds ?? 0;
      const db = b.createdAt?.seconds ?? 0;
      return db - da;
    });

    setProfile(p);
    setFavorites(favs);
    setAlerts(als);

    setForm({
      name: p?.name || user.displayName || "",
      city: p?.city || "Arequipa",
      mainCrop: p?.mainCrop || "",
      alertThreshold: p?.alertThreshold ?? 5,
    });

    setLoading(false);
  }

  useEffect(() => {
    loadAll();
  }, []);

  const activeAlertsCount = useMemo(
    () => alerts.filter((a) => a.active).length,
    [alerts]
  );

  const topFavorites = useMemo(() => favorites.slice(0, 3), [favorites]);
  const recentAlerts = useMemo(() => alerts.slice(0, 5), [alerts]);

  const level = useMemo(() => {
    const n = favorites.length;
    if (n <= 2) return { name: "Explorador", icon: "🌱" };
    if (n <= 5) return { name: "Productor Activo", icon: "🌿" };
    return { name: "AgroPro", icon: "🚜" };
  }, [favorites.length]);

  const tips = useMemo(
    () => getPersonalTips({ ...form, favorites, alerts }),
    [form, favorites, alerts]
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        name === "alertThreshold" ? Number(value) : value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg("Guardando cambios...");

    try {
      await updateUserProfile(user.uid, form);
      setMsg("✅ Perfil actualizado");
      loadAll();
    } catch (err) {
      setMsg("Error: " + err.message);
    }

    setSaving(false);
  };

  if (loading) return <p>Cargando perfil...</p>;

  return (
    <div>
      <h1>Mi Perfil 👨‍🌾</h1>
      <p>Tu panel personal de AgroSmart.</p>

      {/* Header del perfil */}
      <div className="card" style={styles.headerCard}>
        <div style={styles.avatar}>🌾</div>
        <div>
          <h2 style={{ margin: 0 }}>{form.name || "Agricultor/a"}</h2>
          <p style={styles.small}>{user.email}</p>
          <p style={styles.small}>
            Ciudad principal: <b>{form.city}</b>
          </p>
        </div>

        <div style={styles.levelBox}>
          <div style={{ fontSize: 20 }}>{level.icon}</div>
          <div style={{ fontWeight: 800 }}>{level.name}</div>
          <div style={styles.small}>Nivel según uso</div>
        </div>
      </div>

      {/* Stats */}
      <div style={styles.statsGrid}>
        <div className="card">
          <h3>⭐ Favoritos</h3>
          <p style={styles.bigNum}>{favorites.length}</p>
        </div>

        <div className="card">
          <h3>🔔 Alertas activas</h3>
          <p style={styles.bigNum}>{activeAlertsCount}</p>
        </div>

        <div className="card">
          <h3>📍 Ciudad</h3>
          <p style={{ fontWeight: 700 }}>{form.city}</p>
        </div>

        <div className="card">
          <h3>🎯 Umbral alerta</h3>
          <p style={{ fontWeight: 700 }}>{form.alertThreshold}%</p>
        </div>
      </div>

      {/* Form editable */}
      <div className="card" style={{ marginTop: 18 }}>
        <h3 style={{ marginTop: 0 }}>Mis datos y preferencias</h3>

        <form onSubmit={handleSave} style={styles.formGrid}>
          <div>
            <label style={styles.label}>Nombre</label>
            <input
              className="input"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Tu nombre"
              required
            />
          </div>

          <div>
            <label style={styles.label}>Ciudad principal</label>
            <input
              className="input"
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="Ej: Arequipa"
              required
            />
          </div>

          <div>
            <label style={styles.label}>Cultivo principal (opcional)</label>
            <input
              className="input"
              name="mainCrop"
              value={form.mainCrop}
              onChange={handleChange}
              placeholder="Ej: Papa, maíz, cebolla..."
            />
          </div>

          <div>
            <label style={styles.label}>Umbral de alerta (%)</label>
            <input
              className="input"
              type="number"
              name="alertThreshold"
              min="1"
              max="50"
              value={form.alertThreshold}
              onChange={handleChange}
            />
            <p style={styles.small}>
              Te avisamos si el precio cambia más del {form.alertThreshold}%.
            </p>
          </div>

          <button
            className="btn btn-primary"
            type="submit"
            disabled={saving}
            style={{ gridColumn: "1/-1" }}
          >
            {saving ? "Guardando..." : "Guardar cambios"}
          </button>
        </form>

        {msg && <p className="auth-msg">{msg}</p>}
      </div>

      {/* Top favoritos */}
      <div className="card" style={{ marginTop: 18 }}>
        <h3 style={{ marginTop: 0 }}>Mis productos más seguidos ⭐</h3>

        {favorites.length === 0 ? (
          <p>No tienes favoritos aún.</p>
        ) : (
          <div style={{ display: "grid", gap: 8 }}>
            {topFavorites.map((f) => (
              <div key={f.id} style={styles.row}>
                <div>
                  <strong>{f.productName}</strong>
                  <p style={styles.small}>Mercado: {f.market}</p>
                </div>
                <div style={{ fontWeight: 800 }}>S/. {f.lastPrice}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Actividad reciente */}
      <div style={styles.activityGrid}>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Últimas alertas 🔔</h3>

          {recentAlerts.length === 0 ? (
            <p>No hay alertas aún.</p>
          ) : (
            <div style={{ display: "grid", gap: 8 }}>
              {recentAlerts.map((a) => (
                <div key={a.id} style={styles.row}>
                  <div>
                    <strong>{a.productName || a.productKey}</strong>
                    <p style={styles.small}>
                      {a.type === "subio" ? "Subió" : "Bajó"} {a.variationPct}%
                    </p>
                  </div>
                  <div
                    style={{
                      fontWeight: 800,
                      color: a.type === "subio" ? "#1b7f2a" : "#b42318",
                    }}
                  >
                    S/. {a.newPrice}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Consejos para ti 👇</h3>
          <ul style={styles.tipList}>
            {tips.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ======================
   Consejos personalizados
   ====================== */
function getPersonalTips({ city, mainCrop, favorites, alerts, alertThreshold }) {
  const tips = [];

  if (city) {
    tips.push(`Tu zona principal es ${city}. Revisa clima diario antes de cosechar.`);
  }

  if (mainCrop) {
    tips.push(`Como sigues ${mainCrop}, te recomendamos monitorear precios 2–3 veces por semana.`);
  } else {
    tips.push("Añade tu cultivo principal para recibir recomendaciones más precisas.");
  }

  if (favorites.length === 0) {
    tips.push("No tienes favoritos aún: agrega productos para activar monitoreo automático.");
  } else if (favorites.length < 3) {
    tips.push("Sigue algunos productos más para tener una visión completa del mercado.");
  } else {
    tips.push("Buen trabajo: ya tienes un monitoreo activo del mercado.");
  }

  const last = alerts[0];
  if (last) {
    tips.push(
      `La última alerta fue por ${last.productName}: variación de ${last.variationPct}%.`
    );
  } else {
    tips.push("Aún no hay alertas, se activarán cuando haya variaciones fuertes.");
  }

  tips.push(
    `Tu umbral está en ${alertThreshold}%. Si quieres más alertas, baja el porcentaje.`
  );

  return tips.slice(0, 5);
}

const styles = {
  headerCard: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    marginTop: 12,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: "50%",
    background: "rgba(47,107,47,0.12)",
    display: "grid",
    placeItems: "center",
    fontSize: 36,
  },
  levelBox: {
    marginLeft: "auto",
    textAlign: "center",
    padding: 12,
    background: "rgba(47,107,47,0.08)",
    borderRadius: 12,
    minWidth: 130,
  },
  statsGrid: {
    marginTop: 14,
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px,1fr))",
    gap: 12,
  },
  bigNum: {
    fontSize: 26,
    fontWeight: 900,
    marginTop: 6,
    color: "var(--green-dark)",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px,1fr))",
    gap: 12,
    marginTop: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: 700,
  },
  small: {
    fontSize: 12,
    opacity: 0.75,
    margin: "4px 0 0 0",
  },
  row: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "8px 10px",
    borderRadius: 10,
    background: "rgba(0,0,0,0.03)",
  },
  activityGrid: {
    marginTop: 18,
    display: "grid",
    gridTemplateColumns: "1.2fr 0.8fr",
    gap: 12,
  },
  tipList: {
    margin: 0,
    paddingLeft: 18,
    display: "grid",
    gap: 8,
    fontSize: 14,
  },
};
