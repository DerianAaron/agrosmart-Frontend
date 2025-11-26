import { useEffect, useState } from "react";
import { getClima, getForecast, getClimateAlerts } from "../services/climaService";

export default function Clima() {
  const [cities, setCities] = useState([
    "Arequipa",
    "Cusco",
    "Lima",
    "Puno",
    "Piura",
  ]);

  const [newCity, setNewCity] = useState("");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadAllClimas() {
    setLoading(true);

    const results = await Promise.all(
      cities.map(async (city) => {
        const current = await getClima(city);
        const forecast = await getForecast(city, 7);
        const alerts = await getClimateAlerts(city);

        return {
          ...current,
          forecast: forecast.days || [],
          alerts: alerts.alerts || [],
        };
      })
    );

    setData(results);
    setLoading(false);
  }

  useEffect(() => {
    loadAllClimas();
    // eslint-disable-next-line
  }, []);

  const handleAddCity = (e) => {
    e.preventDefault();
    if (!newCity.trim()) return;

    const exists = cities.some(
      (c) => c.toLowerCase() === newCity.trim().toLowerCase()
    );
    if (exists) {
      setNewCity("");
      return;
    }

    setCities((prev) => [...prev, newCity.trim()]);
    setNewCity("");
  };

  useEffect(() => {
    loadAllClimas();
    // eslint-disable-next-line
  }, [cities]);

  const handleRemoveCity = (city) => {
    setCities((prev) => prev.filter((c) => c !== city));
  };

  return (
    <div>
      <h1>Clima 🌦️</h1>
      <p>
        Consulta información climática por ciudad y recibe recomendaciones agrícolas.
      </p>

      {/* ADD CITY */}
      <form
        onSubmit={handleAddCity}
        style={{ display: "flex", gap: 8, marginTop: 12, maxWidth: 420 }}
      >
        <input
          className="input"
          placeholder="Añadir ciudad (Ej: Juliaca)"
          value={newCity}
          onChange={(e) => setNewCity(e.target.value)}
        />
        <button className="btn btn-primary" type="submit">
          Añadir
        </button>
      </form>

      {loading ? (
        <p style={{ marginTop: 12 }}>Cargando climas...</p>
      ) : (
        <div
          style={{
            marginTop: 15,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))",
            gap: 12,
          }}
        >
          {data.map((c) => (
            <div key={c.city} className="card">
              {/* HEADER */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "start",
                  gap: 8,
                }}
              >
                <h2 style={{ marginTop: 0 }}>{c.city}</h2>
                {cities.length > 1 && (
                  <button
                    className="btn btn-outline"
                    style={{ padding: "4px 8px", fontSize: 12 }}
                    onClick={() => handleRemoveCity(c.city)}
                  >
                    Quitar
                  </button>
                )}
              </div>

              {/* CURRENT */}
              <p style={styles.row}>
                🌡️ Temp actual: <strong>{c.temp}°C</strong>
              </p>
              <p style={styles.row}>
                💧 Humedad: <strong>{c.humidity}%</strong>
              </p>
              <p style={styles.row}>
                💨 Viento: <strong>{c.wind} km/h</strong>
              </p>
              <p style={styles.row}>
                🌧️ Lluvia: <strong>{c.precipitation ?? 0} mm</strong>
              </p>
              <p style={styles.row}>
                ⛅ Condición: <strong>{c.condition}</strong>
              </p>

              {/* TODAY EXTRA */}
              {c.today && (
                <div style={styles.todayBox}>
                  <p style={{ margin: 0 }}>
                    📌 Hoy: <b>{c.today.min}°</b> / <b>{c.today.max}°</b>
                  </p>
                  <p style={{ margin: 0, fontSize: 13, opacity: 0.8 }}>
                    🌅 {formatHour(c.today.sunrise)} — 🌇 {formatHour(c.today.sunset)}
                  </p>
                </div>
              )}

              {/* ALERTAS */}
              <div style={styles.alertsBox}>
                <h4 style={{ marginTop: 0 }}>Alertas climáticas ⚠️</h4>
                {c.alerts.length === 0 ? (
                  <p style={{ margin: 0, fontSize: 14, opacity: 0.8 }}>
                    No hay alertas por ahora ✅
                  </p>
                ) : (
                  <ul style={styles.alertList}>
                    {c.alerts.map((a, i) => (
                      <li key={i}>
                        <b>{a.type.replace("_", " ")}</b> — {a.message}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* FORECAST 7D (FIXED) */}
              <div style={styles.forecastBox}>
                <h4 style={{ marginTop: 0 }}>Pronóstico 7 días 📅</h4>

                <div style={{ display: "grid", gap: 6 }}>
                  {c.forecast.map((d) => (
                    <div key={d.date} style={styles.forecastRow}>
                      <span style={{ fontWeight: 600 }}>
                        {formatDate(d.date)}
                      </span>

                      <span>
                        {d.min}° / {d.max}°
                      </span>

                      <span style={{ fontSize: 13, opacity: 0.9 }}>
                        🌧️ {d.precipitationProb}% • 💨 {d.windMax}km/h
                      </span>

                      {/* ✅ condición abajo ocupando todo el ancho */}
                      <span style={styles.forecastCondition}>
                        {d.condition}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* CONSEJOS */}
              <div style={styles.tipsBox}>
                <h4 style={{ marginTop: 0 }}>Consejos para el agricultor 👨‍🌾</h4>
                <ul style={styles.tipsList}>
                  {getAgroTips(c).map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>

              {c.updatedAt && (
                <p style={styles.time}>
                  Actualizado: {new Date(c.updatedAt).toLocaleString()}
                  {c.cached && (
                    <span style={{ marginLeft: 6, fontSize: 11 }}>
                      (cache)
                    </span>
                  )}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      <button
        className="btn btn-outline"
        onClick={loadAllClimas}
        style={{ marginTop: 14 }}
      >
        🔄 Actualizar todos
      </button>
    </div>
  );
}

/* --------- CONSEJOS AGRÍCOLAS --------- */
function getAgroTips(c) {
  const tips = [];

  if (c.temp >= 28) {
    tips.push("Hace calor fuerte: riega temprano (5–8am) o tarde (5–7pm).");
    tips.push("Evita fumigar al mediodía para no quemar hojas.");
  } else if (c.temp <= 12) {
    tips.push("Temperatura baja: protege cultivos sensibles con cobertura.");
    tips.push("Siembra en horas de más sol para mejorar germinación.");
  } else {
    tips.push("Temperatura estable: buen momento para siembra y labores generales.");
  }

  if (c.humidity >= 75) {
    tips.push("Humedad alta: aumenta ventilación y vigila hongos (mildiu, roya).");
    tips.push("Evita riego excesivo para no saturar suelo.");
  } else if (c.humidity <= 35) {
    tips.push("Humedad baja: incrementa riego y usa mulch para conservar agua.");
  }

  if (c.wind >= 18) {
    tips.push("Viento fuerte: evita fumigación, se dispersa y baja efectividad.");
    tips.push("Refuerza tutores o mallas para cultivos altos.");
  }

  const cond = (c.condition || "").toLowerCase();
  if (cond.includes("lluv") || cond.includes("tormenta")) {
    tips.push("Probables lluvias: limpia canales y retrasa riego.");
    tips.push("Cosecha antes de lluvia si el cultivo ya está listo.");
  }
  if (cond.includes("sole") || cond.includes("caluro")) {
    tips.push("Días soleados: ideal para secado natural y cosecha.");
  }
  if (cond.includes("nublado") || cond.includes("niebla")) {
    tips.push("Nublado/húmedo: monitorea plagas y enfermedades foliares.");
  }

  return tips;
}

/* --------- HELPERS --------- */
function formatDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("es-PE", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  } catch {
    return iso;
  }
}

function formatHour(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString("es-PE", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

/* --------- STYLES --------- */
const styles = {
  row: {
    margin: "6px 0",
    fontSize: 15,
  },
  todayBox: {
    marginTop: 8,
    padding: "8px 10px",
    background: "rgba(0,0,0,0.04)",
    borderRadius: 8,
    fontSize: 14,
  },
  alertsBox: {
    marginTop: 10,
    background: "rgba(255,165,0,0.08)",
    padding: 10,
    borderRadius: 10,
  },
  alertList: {
    margin: 0,
    paddingLeft: 18,
    display: "grid",
    gap: 6,
    fontSize: 14,
  },
  forecastBox: {
    marginTop: 10,
    background: "rgba(47,107,47,0.08)",
    padding: 10,
    borderRadius: 10,
  },

  // ✅ FIX FINAL: 3 columnas arriba y condición abajo
  forecastRow: {
    display: "grid",
    gridTemplateColumns: "90px 80px 1fr",
    gap: 6,
    alignItems: "center",
    fontSize: 13,
    padding: "6px 0",
    borderBottom: "1px dashed rgba(0,0,0,0.08)",
  },

  forecastCondition: {
    gridColumn: "1 / -1",
    fontSize: 13,
    opacity: 0.9,
    marginTop: 2,
    whiteSpace: "normal",
    wordBreak: "break-word",
  },

  tipsBox: {
    marginTop: 10,
    background: "rgba(47,107,47,0.08)",
    padding: 10,
    borderRadius: 10,
  },
  tipsList: {
    margin: 0,
    paddingLeft: 18,
    display: "grid",
    gap: 6,
    fontSize: 14,
  },
  time: {
    fontSize: 12,
    opacity: 0.7,
    marginTop: 10,
  },
};
