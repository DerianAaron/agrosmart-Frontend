import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";

import {
  searchMarketProducts,
  getCurrentMarketPrice,
  getAllMarketProducts,
} from "../services/marketService";

import {
  addFavorite,
  getFavoritesByUser,
  removeFavorite,
  updateFavoritePrice,
} from "../services/favoritesService";

import { addAlert } from "../services/alertsService";
import { getUserProfile } from "../services/profileService"; // ✅ nuevo import

export default function Products() {
  const { user } = useAuth();

  const [queryText, setQueryText] = useState("");
  const [market, setMarket] = useState("Arequipa");

  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const [favorites, setFavorites] = useState([]);
  const [loadingFavs, setLoadingFavs] = useState(true);

  const [refreshingPrices, setRefreshingPrices] = useState(false);
  const hasRefreshedOnce = useRef(false);

  const [msg, setMsg] = useState("");

  // ✅ umbral real del usuario (default 5)
  const [threshold, setThreshold] = useState(5);

  // sugeridos base
  const BASE_SUGGESTED = [
    { productKey: "papa_yungay", productName: "Papa Yungay" },
    { productKey: "maiz_choclo", productName: "Maíz Choclo" },
    { productKey: "cebolla_roja", productName: "Cebolla Roja" },
    { productKey: "tomate", productName: "Tomate" },
  ];

  const [suggestedProducts, setSuggestedProducts] = useState([]);

  async function loadSuggestedPrices(selectedMarket) {
    try {
      const withPrices = await Promise.all(
        BASE_SUGGESTED.map(async (p) => {
          const current = await getCurrentMarketPrice(
            p.productKey,
            selectedMarket
          );
          return {
            ...p,
            market: selectedMarket,
            price: current.price,
          };
        })
      );
      setSuggestedProducts(withPrices);
    } catch (e) {
      console.log("Error cargando sugeridos:", e.message);
    }
  }

  async function loadFavorites() {
    if (!user) return;
    setLoadingFavs(true);
    const data = await getFavoritesByUser(user.uid);
    setFavorites(data);
    setLoadingFavs(false);
  }

  // ✅ cargar umbral desde perfil
  async function loadUserThreshold() {
    if (!user) return;
    const p = await getUserProfile(user.uid);
    const t = p?.alertThreshold ?? 5;
    setThreshold(t);
  }

  useEffect(() => {
    loadFavorites();
    loadSuggestedPrices(market);
    loadUserThreshold(); // ✅ nuevo
    // eslint-disable-next-line
  }, [user]);

  useEffect(() => {
    loadSuggestedPrices(market);
    // eslint-disable-next-line
  }, [market]);

  useEffect(() => {
    if (!loadingFavs && favorites.length > 0 && !hasRefreshedOnce.current) {
      hasRefreshedOnce.current = true;
      refreshFavoritePrices();
    }
    // eslint-disable-next-line
  }, [loadingFavs]);

  async function refreshFavoritePrices() {
    setRefreshingPrices(true);

    // ✅ usa el umbral real del perfil
    const THRESHOLD = threshold;

    for (const fav of favorites) {
      const current = await getCurrentMarketPrice(fav.productKey, fav.market);
      const newPrice = current.price;

      const oldPrice = fav.lastPrice ?? newPrice;
      const variationPct =
        oldPrice === 0 ? 0 : ((newPrice - oldPrice) / oldPrice) * 100;

      if (Math.abs(variationPct) >= THRESHOLD) {
        await addAlert({
          userId: user.uid,
          productKey: fav.productKey,
          productName: fav.productName,
          market: fav.market,
          oldPrice,
          newPrice,
          variationPct: Number(variationPct.toFixed(2)),
          type: variationPct > 0 ? "subio" : "bajo",
          active: true,
        });
      }

      await updateFavoritePrice(fav.id, newPrice);
    }

    await loadFavorites();
    setRefreshingPrices(false);
  }

  const handleSearch = async (e) => {
    e.preventDefault();
    setSearching(true);
    setMsg("");

    let data = [];

    if (!queryText.trim()) {
      data = await getAllMarketProducts(market);
      if (data.length === 0) setMsg("No hay productos para ese mercado aún.");
    } else {
      data = await searchMarketProducts(queryText, market);
      if (data.length === 0)
        setMsg("No se encontraron productos con ese nombre.");
    }

    setResults(data);
    setSearching(false);
  };

  const handleAddFavorite = async (p) => {
    setMsg("Agregando favorito...");

    const exists = favorites.some(
      (f) => f.productKey === p.productKey && f.market === p.market
    );
    if (exists) {
      setMsg("Ese producto ya está en favoritos.");
      return;
    }

    await addFavorite({
      userId: user.uid,
      productKey: p.productKey,
      productName: p.productName,
      market: p.market,
      lastPrice: p.price,
    });

    setMsg("✅ Favorito agregado");
    await loadFavorites();
  };

  const handleRemoveFavorite = async (favId) => {
    await removeFavorite(favId);
    await loadFavorites();
  };

  return (
    <div>
      <h1>Mercados / Favoritos 🌾</h1>
      <p>Busca productos agrícolas y agrégalos para monitorear precios.</p>

      {/* ✅ mostrar umbral actual */}
      <p style={{ fontSize: 14, marginTop: 6, opacity: 0.85 }}>
        🔔 Umbral de alerta activo: <b>{threshold}%</b> (ajústalo en tu Perfil)
      </p>

      {/* BUSCADOR */}
      <form
        onSubmit={handleSearch}
        style={{ display: "flex", gap: 8, marginTop: 12, maxWidth: 520 }}
      >
        <input
          className="input"
          placeholder="Ej: papa, maíz... (opcional)"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
        />

        <select
          className="input"
          value={market}
          onChange={(e) => setMarket(e.target.value)}
        >
          <option>Arequipa</option>
          <option>Lima</option>
          <option>Cusco</option>
          <option>Puno</option>
        </select>

        <button className="btn btn-primary" type="submit" disabled={searching}>
          {searching ? "Buscando..." : "Buscar"}
        </button>
      </form>

      {/* RESULTADOS */}
      {results.length > 0 && (
        <div style={{ marginTop: 15 }}>
          <h3>Resultados:</h3>
          <div style={{ display: "grid", gap: 10, marginTop: 8 }}>
            {results.map((p) => (
              <div
                key={p.productKey + p.market}
                className="card"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <strong>{p.productName}</strong>
                  <p style={{ margin: 0, opacity: 0.8 }}>
                    Mercado: {p.market}
                  </p>
                  <p style={{ margin: 0 }}>
                    Precio actual: <b>S/. {p.price}</b>
                  </p>
                </div>

                <button
                  className="btn btn-outline"
                  onClick={() => handleAddFavorite(p)}
                  disabled={refreshingPrices}
                >
                  ⭐ Añadir
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FAVORITOS */}
      <div style={{ marginTop: 25 }}>
        <h3 style={{ display: "flex", alignItems: "center", gap: 10 }}>
          Mis favoritos
          {refreshingPrices && (
            <span style={{ fontSize: 13, opacity: 0.7 }}>
              Actualizando precios...
            </span>
          )}
        </h3>

        {loadingFavs ? (
          <p>Cargando favoritos...</p>
        ) : favorites.length === 0 ? (
          <>
            <p>No tienes favoritos aún.</p>

            <div style={{ marginTop: 12 }}>
              <h4>Te podría interesar 🌱</h4>
              <div style={{ display: "grid", gap: 10, marginTop: 8 }}>
                {suggestedProducts.map((p) => (
                  <div
                    key={p.productKey + p.market}
                    className="card"
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <strong>{p.productName}</strong>
                      <p style={{ margin: 0, opacity: 0.8 }}>
                        Mercado: {p.market}
                      </p>
                      <p style={{ margin: 0 }}>
                        Precio actual:{" "}
                        <b>{p.price ? `S/. ${p.price}` : "Cargando..."}</b>
                      </p>
                    </div>

                    <button
                      className="btn btn-outline"
                      onClick={() => handleAddFavorite(p)}
                      disabled={refreshingPrices || !p.price}
                    >
                      ⭐ Añadir
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div style={{ display: "grid", gap: 10, marginTop: 8 }}>
            {favorites.map((f) => (
              <div
                key={f.id}
                className="card"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <strong>{f.productName}</strong>
                  <p style={{ margin: 0, opacity: 0.8 }}>
                    Mercado: {f.market}
                  </p>
                  <p style={{ margin: 0 }}>
                    Último precio: <b>S/. {f.lastPrice}</b>
                  </p>
                </div>

                <button
                  className="btn btn-outline"
                  onClick={() => handleRemoveFavorite(f.id)}
                  disabled={refreshingPrices}
                >
                  Quitar
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {msg && <p className="auth-msg">{msg}</p>}
    </div>
  );
}
