import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loadingAuth } = useAuth();
  const location = useLocation();

  // ✅ mientras Firebase aún no decide, no redirijas
  if (loadingAuth) {
    return <p style={{ marginTop: 20 }}>Cargando sesión...</p>;
  }

  // ✅ si ya terminó loading y no hay user -> recién redirige
  if (!user) {
    return <Navigate to="/register" replace state={{ from: location }} />;
  }

  return children;
}
