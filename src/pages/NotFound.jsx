import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NotFound() {
  const { user } = useAuth();

  return (
    <div style={styles.wrap}>
      <div className="card" style={styles.card}>
        <div style={styles.icon}>🌿</div>

        <h1 style={styles.title}>Ups... esta ruta no existe</h1>
        <p style={styles.text}>
          Parece que escribiste una dirección incorrecta o esta página fue movida.
        </p>

        <div style={styles.actions}>
          <Link to="/">
            <button className="btn btn-primary">Ir a Inicio</button>
          </Link>

          {user ? (
            <Link to="/dashboard">
              <button className="btn btn-outline">Ir a Dashboard</button>
            </Link>
          ) : (
            <Link to="/register">
              <button className="btn btn-outline">Registrarme</button>
            </Link>
          )}
        </div>

        <p style={styles.small}>
          Si crees que esto es un error, vuelve al inicio y navega desde el menú.
        </p>
      </div>
    </div>
  );
}

const styles = {
  wrap: {
    minHeight: "70vh",
    display: "grid",
    placeItems: "center",
    padding: "20px 0",
  },
  card: {
    maxWidth: 520,
    width: "100%",
    textAlign: "center",
    padding: 24,
  },
  icon: {
    fontSize: 64,
    marginBottom: 6,
  },
  title: {
    margin: "0 0 8px 0",
    color: "var(--green-dark)",
    fontSize: 28,
  },
  text: {
    margin: "0 0 16px 0",
    color: "var(--muted)",
    fontSize: 15,
    lineHeight: 1.5,
  },
  actions: {
    display: "flex",
    justifyContent: "center",
    gap: 10,
    flexWrap: "wrap",
    marginBottom: 12,
  },
  small: {
    fontSize: 12,
    opacity: 0.7,
    margin: 0,
  },
};
