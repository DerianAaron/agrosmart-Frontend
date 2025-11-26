import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function PublicRoute({ children }) {
  const { user, loadingAuth } = useAuth();

  if (loadingAuth) {
    return <p style={{ marginTop: 20 }}>Cargando sesión...</p>;
  }

  // ✅ si ya está logueado, no debería ver login/register
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
