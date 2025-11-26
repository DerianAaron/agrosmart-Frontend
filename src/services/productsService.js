import { BASE_URL } from "../config/api";

// buscar (con filtros)
export async function searchProducts(query = "", market = "Arequipa") {
  const res = await fetch(
    `${BASE_URL}/products/search?query=${encodeURIComponent(query)}&market=${encodeURIComponent(market)}`
  );
  return await res.json();
}

// listar todos
export async function getAllProducts(market = "Arequipa") {
  const res = await fetch(
    `${BASE_URL}/products?market=${encodeURIComponent(market)}`
  );
  return await res.json();
}

// trending
export async function getTrending(market = "Arequipa") {
  const res = await fetch(
    `${BASE_URL}/products/trending?market=${encodeURIComponent(market)}`
  );
  return await res.json();
}

// categorías
export async function getCategories() {
  const res = await fetch(`${BASE_URL}/products/categories`);
  return await res.json();
}

// historial
export async function getHistory(productKey, market="Arequipa", period="30d") {
  const res = await fetch(
    `${BASE_URL}/products/${productKey}/history?market=${encodeURIComponent(market)}&period=${period}`
  );
  return await res.json();
}

// detalle
export async function getProductDetail(productKey) {
  const res = await fetch(`${BASE_URL}/products/${productKey}`);
  return await res.json();
}
