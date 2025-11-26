import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { logoutUser } from "../services/authService";

export default function Navbar() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutUser();
    navigate("/"); // ✅ al cerrar sesión vuelve a Inicio
  };

  // estilo dinámico para links activos
  const linkStyle = ({ isActive }) => ({
    ...styles.link,
    background: isActive ? "rgba(255,255,255,0.15)" : "transparent",
    borderBottom: isActive ? "2px solid #b9e3b9" : "2px solid transparent",
  });

  // ✅ estilo especial para Perfil (más llamativo pero elegante)
  const profileStyle = ({ isActive }) => ({
    ...linkStyle({ isActive }),
    background: isActive
      ? "rgba(255,255,255,0.22)"
      : "rgba(76,175,80,0.18)",
    border: "1px solid rgba(185,227,185,0.8)",
    fontWeight: "800",
  });

  return (
    <nav style={styles.nav}>
      <h2 style={styles.logo}>AgroSmart</h2>

      <div style={styles.links}>
        {/* siempre visible */}
        <NavLink style={linkStyle} to="/">Inicio</NavLink>

        {!user ? (
          <>
            <NavLink style={linkStyle} to="/login">Login</NavLink>
            <NavLink style={linkStyle} to="/register">Registro</NavLink>
          </>
        ) : (
          <>
            <NavLink style={linkStyle} to="/dashboard">Dashboard</NavLink>
            <NavLink style={linkStyle} to="/products">Productos</NavLink>
            <NavLink style={linkStyle} to="/alerts">Alertas</NavLink>
            <NavLink style={linkStyle} to="/clima">Clima</NavLink>

            {/* ✅ Perfil destacado */}
            <NavLink style={profileStyle} to="/profile">👤 Perfil</NavLink>

            <span style={styles.userText}>
              Hola, {user.email}
            </span>

            <button onClick={handleLogout} style={styles.btn}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    width: "100%",
    background: "#1f3d1f",
    padding: "12px 20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    color: "white",
    borderRadius: "12px",
  },
  logo: {
    margin: 0,
    fontWeight: "bold",
    letterSpacing: "1px",
    fontSize: "20px",
  },
  links: {
    display: "flex",
    gap: "10px",
    alignItems: "center",
    flexWrap: "wrap",
  },
  link: {
    color: "white",
    textDecoration: "none",
    fontWeight: "600",
    padding: "6px 10px",
    borderRadius: "8px",
    transition: "0.2s",
  },
  userText: {
    color: "white",
    fontSize: "14px",
    opacity: 0.9,
    marginLeft: 4,
    marginRight: 4,
  },
  btn: {
    background: "#4caf50",
    border: "none",
    padding: "6px 10px",
    borderRadius: "6px",
    cursor: "pointer",
    color: "white",
    fontWeight: "700",
  },
};
