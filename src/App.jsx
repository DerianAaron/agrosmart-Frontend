import Navbar from "./components/Navbar";
import AppRoutes from "./routes/AppRoutes";
import "./styles/ui.css";

export default function App() {
  return (
    <div className="page-wrap">
      <div className="container">
        <Navbar />
        <div style={{ marginTop: 20 }}>
          <AppRoutes />
        </div>
      </div>
    </div>
  );
}
