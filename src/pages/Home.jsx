import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();

  const slides = [
    { icon: "🌾", text: "Monitorea precios agrícolas" },
    { icon: "📈", text: "Detecta variaciones del mercado" },
    { icon: "🔔", text: "Recibe alertas automáticas" },
    { icon: "🌦️", text: "Consulta clima para tu zona" },
  ];

  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 2500);
    return () => clearInterval(id);
  }, []);

  return (
    <div>
      {/* HERO */}
      <section className="hero">
        <div>
          <div className="hero-badges">
            <span className="badge">Agricultura inteligente</span>
            <span className="badge">Precios en tiempo real</span>
            <span className="badge">Alertas automáticas</span>
          </div>

          <h1 className="hero-title">
            AgroSmart 🌱
            <br />
            Tu aliado para decisiones agrícolas
          </h1>

          <p className="hero-subtitle">
            Sigue productos como papa, maíz o cebolla, agrégalos a favoritos
            y recibe alertas cuando el precio suba o baje. Todo en un solo lugar.
          </p>

          {/* ✅ CTA cambia según sesión */}
          {!user ? (
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link to="/register">
                <button className="btn btn-primary">Crear cuenta gratis</button>
              </Link>
              <Link to="/login">
                <button className="btn btn-outline">Ya tengo cuenta</button>
              </Link>
            </div>
          ) : (
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link to="/dashboard">
                <button className="btn btn-primary">Ir a Dashboard</button>
              </Link>
              <Link to="/products">
                <button className="btn btn-outline">Ver Productos</button>
              </Link>
            </div>
          )}
        </div>

        {/* CAROUSEL */}
        <div className="carousel">
          {slides.map((s, i) => (
            <div
              key={i}
              className={`carousel-slide ${i === index ? "active" : ""}`}
            >
              <div>{s.icon}</div>
              <div className="carousel-caption">{s.text}</div>
            </div>
          ))}

          <div className="carousel-dots">
            {slides.map((_, i) => (
              <div
                key={i}
                className={`dot ${i === index ? "active" : ""}`}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="features">
        <div className="card feature-card">
          <h3>⭐ Favoritos</h3>
          <p>
            Elige productos agrícolas que te interesen y guárdalos para monitoreo continuo.
          </p>
        </div>

        <div className="card feature-card">
          <h3>📊 Variaciones</h3>
          <p>
            AgroSmart compara precios y calcula cambios diarios para ayudarte a decidir.
          </p>
        </div>

        <div className="card feature-card">
          <h3>🔔 Alertas</h3>
          <p>
            Cuando el precio sube o baja fuerte, te avisamos con detalle de la variación.
          </p>
        </div>

        <div className="card feature-card">
          <h3>🌦️ Clima</h3>
          <p>
            Consulta condiciones climáticas para planificar cosecha, riego o transporte.
          </p>
        </div>
      </section>

      {/* CTA abajo solo si NO hay sesión */}
      {!user && (
        <section className="cta">
          <div>
            <h2>Empieza hoy mismo 🚜</h2>
            <p>
              Crea tu cuenta y empieza a monitorear los productos que más te importan.
            </p>
          </div>

          <Link to="/register">
            <button
              className="btn btn-primary"
              style={{ background: "#fff", color: "#1f3d1f" }}
            >
              Registrarme ahora
            </button>
          </Link>
        </section>
      )}
    </div>
  );
}
