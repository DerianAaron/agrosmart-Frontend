import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getFavoritesByUser } from "../services/favoritesService";
import { getAlertsByUser } from "../services/alertsService";

export default function Dashboard() {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);

    const favs = await getFavoritesByUser(user.uid);
    const als = await getAlertsByUser(user.uid);

    // ordenar alerts recientes
    als.sort((a, b) => {
      const da = a.createdAt?.seconds ?? 0;
      const db = b.createdAt?.seconds ?? 0;
      return db - da;
    });

    setFavorites(favs);
    setAlerts(als.slice(0, 5)); // solo 5 últimas
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  if (loading) return <p>Cargando dashboard...</p>;

  return (
    <div>
      <h1>Dashboard 🌿</h1>
      <p>Resumen rápido de tus mercados monitoreados.</p>

      {/* STATS */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <h3>Favoritos</h3>
          <p style={styles.bigNumber}>{favorites.length}</p>
        </div>

        <div style={styles.statCard}>
          <h3>Alertas recientes</h3>
          <p style={styles.bigNumber}>{alerts.length}</p>
        </div>

        <div style={styles.statCard}>
          <h3>Usuario</h3>
          <p style={{ fontWeight: 600 }}>{user.email}</p>
        </div>
      </div>

      {/* FAVORITOS LIST */}
      <div style={{ marginTop: 25 }}>
        <h3>Mis favoritos 🌾</h3>

        {favorites.length === 0 ? (
          <p>No tienes favoritos aún. Ve a Productos para agregar.</p>
        ) : (
          <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
            {favorites.map((f) => (
              <div key={f.id} style={styles.rowCard}>
                <div>
                  <strong>{f.productName}</strong>
                  <p style={styles.smallText}>Mercado: {f.market}</p>
                </div>

                <div style={{ textAlign: "right" }}>
                  <p style={styles.smallText}>Último precio</p>
                  <p style={styles.price}>S/. {f.lastPrice}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ALERTAS LIST */}
      <div style={{ marginTop: 25 }}>
        <h3>Últimas alertas 🔔</h3>

        {alerts.length === 0 ? (
          <p>Aún no hay alertas. Se generan al variar precios.</p>
        ) : (
          <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
            {alerts.map((a) => (
              <div key={a.id} style={styles.rowCard}>
                <div>
                  <strong>{a.productName || a.productKey}</strong>
                  <p style={styles.smallText}>
                    {a.type === "subio" ? "Subió" : "Bajó"} {a.variationPct}%
                  </p>
                </div>

                <div style={{ textAlign: "right" }}>
                  <p style={styles.smallText}>Ahora</p>
                  <p
                    style={{
                      ...styles.price,
                      color: a.type === "subio" ? "#1b7f2a" : "#b42318",
                    }}
                  >
                    S/. {a.newPrice}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 12,
    marginTop: 15,
  },
  statCard: {
    background: "white",
    padding: 14,
    borderRadius: 12,
    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
  },
  bigNumber: {
    fontSize: 28,
    fontWeight: 800,
    marginTop: 8,
    color: "#1f3d1f",
  },
  rowCard: {
    background: "white",
    padding: 12,
    borderRadius: 12,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  },
  smallText: {
    fontSize: 12,
    opacity: 0.75,
    margin: 0,
  },
  price: {
    margin: 0,
    fontWeight: 800,
    fontSize: 16,
  },
};
