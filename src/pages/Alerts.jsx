import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  getAlertsByUser,
  toggleAlertStatus,
  deleteAlert,
} from "../services/alertsService";

export default function Alerts() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadAlerts() {
    setLoading(true);
    const data = await getAlertsByUser(user.uid);

    data.sort((a, b) => {
      const da = a.createdAt?.seconds ?? 0;
      const db = b.createdAt?.seconds ?? 0;
      return db - da;
    });

    setAlerts(data);
    setLoading(false);
  }

  useEffect(() => {
    loadAlerts();
  }, []);

  const handleToggle = async (id, current) => {
    await toggleAlertStatus(id, !current);
    loadAlerts();
  };

  const handleDelete = async (id) => {
    await deleteAlert(id);
    loadAlerts();
  };

  return (
    <div>
      <h1>Alertas de precios 🔔</h1>
      <p>Aquí ves las variaciones detectadas en tus favoritos.</p>

      {loading ? (
        <p style={{ marginTop: 10 }}>Cargando alertas...</p>
      ) : alerts.length === 0 ? (
        <div className="card" style={{ marginTop: 12 }}>
          <h3 style={{ marginTop: 0 }}>Aún no tienes alertas</h3>
          <p>
            Agrega productos a favoritos y AgroSmart generará alertas cuando
            cambien sus precios.
          </p>
        </div>
      ) : (
        <div style={{ marginTop: 12, display: "grid", gap: 12 }}>
          {alerts.map((a) => {
            const isUp = a.type === "subio";
            const isDown = a.type === "bajo";

            return (
              <div key={a.id} className="card"
                   style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <h3 style={{ margin: 0 }}>
                      {a.productName || a.productKey}
                    </h3>

                    <span
                      className="badge"
                      style={{
                        background: isUp ? "#e8f7ee" : isDown ? "#fdecec" : "#eee",
                        color: isUp ? "#1b7f2a" : isDown ? "#b42318" : "#444",
                      }}
                    >
                      {isUp ? "SUBIÓ" : isDown ? "BAJÓ" : "SIN CAMBIO"}
                    </span>
                  </div>

                  <p style={{ marginTop: 6, marginBottom: 8, fontSize: 14, opacity: 0.8 }}>
                    Mercado: {a.market || "—"}
                  </p>

                  <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
                    <div>
                      <div style={{ fontSize: 12, opacity: 0.7 }}>Antes</div>
                      <div style={{ fontWeight: 800 }}>S/. {a.oldPrice}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: 12, opacity: 0.7 }}>Ahora</div>
                      <div style={{ fontWeight: 800 }}>S/. {a.newPrice}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: 12, opacity: 0.7 }}>Variación</div>
                      <div style={{
                        fontWeight: 800,
                        color: isUp ? "#1b7f2a" : isDown ? "#b42318" : "#333",
                      }}>
                        {a.variationPct}%
                      </div>
                    </div>
                  </div>

                  {a.createdAt?.seconds && (
                    <p style={{ marginTop: 8, fontSize: 12, opacity: 0.7 }}>
                      Fecha:{" "}
                      {new Date(a.createdAt.seconds * 1000).toLocaleString()}
                    </p>
                  )}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <button className="btn btn-outline" onClick={() => handleToggle(a.id, a.active)}>
                    {a.active ? "Desactivar" : "Activar"}
                  </button>
                  <button className="btn btn-outline" onClick={() => handleDelete(a.id)}>
                    Eliminar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
