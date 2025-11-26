import { BASE_URL } from "../config/api";

export async function getAllMarketProducts(market = "Arequipa") {
  const res = await fetch(
    `${BASE_URL}/products?market=${encodeURIComponent(market)}`
  );
  if (!res.ok) throw new Error("Error cargando productos del mercado");
  return await res.json();
}

// Buscar productos en mercado (usa /products/search)
export async function searchMarketProducts(query, market = "Arequipa") {
  const res = await fetch(
    `${BASE_URL}/products/search?query=${encodeURIComponent(query)}&market=${encodeURIComponent(market)}`
  );
  if (!res.ok) throw new Error("Error buscando productos");
  return await res.json();
}

// Obtener precio actual de un producto en un mercado
export async function getCurrentMarketPrice(productKey, market = "Arequipa") {
  // sacamos info desde /products/:productKey y filtramos el mercado
  const res = await fetch(`${BASE_URL}/products/${productKey}`);
  if (!res.ok) throw new Error("Producto no encontrado");

  const data = await res.json();

  // busca el mercado pedido dentro del detalle
  const m = data.markets?.find(
    (x) => x.market.toLowerCase() === market.toLowerCase()
  );

  // fallback si no encuentra mercado
  return {
    productKey: data.productKey,
    productName: data.productName,
    market,
    price: m?.price ?? 0,
    currency: "PEN",
  };
}
