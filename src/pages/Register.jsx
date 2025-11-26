import { useState } from "react";
import { registerUser } from "../services/authService";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("Registrando...");

    try {
      await registerUser(name, email, password);

      setMsg("Registro exitoso ✅");
      // ✅ directo al servicio (dashboard)
      navigate("/dashboard");
    } catch (err) {
      setMsg("Error: " + err.message);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <h1 className="auth-title">Registro</h1>
        <p className="auth-subtitle">
          Crea tu cuenta y empieza a monitorear precios agrícolas.
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <input
            className="input"
            type="text"
            placeholder="Nombre completo"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            className="input"
            type="email"
            placeholder="Correo"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            className="input"
            type="password"
            placeholder="Contraseña (mínimo 6)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button className="btn btn-primary" type="submit">
            Registrarme
          </button>
        </form>

        {msg && <p className="auth-msg">{msg}</p>}

        <p className="auth-footer">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}
