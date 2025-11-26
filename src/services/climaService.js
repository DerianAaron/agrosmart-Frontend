import { BASE_URL } from "../config/api";

/**
 * ✅ Clima actual (aplanado para tu Clima.jsx)
 * GET /clima?city=Arequipa
 */
export async function getClima(city = "Arequipa") {
  const res = await fetch(
    `${BASE_URL}/clima?city=${encodeURIComponent(city)}`
  );

  if (!res.ok) {
    throw new Error("No se pudo obtener clima");
  }

  const data = await res.json();

  // Aplanamos para que tu componente use:
  // c.temp, c.humidity, c.wind, c.condition
  return {
    city: data.city,
    temp: data.current?.temp ?? 0,
    humidity: data.current?.humidity ?? 0,
    wind: data.current?.wind ?? 0,
    precipitation: data.current?.precipitation ?? 0,
    condition: data.current?.condition ?? "Desconocido",
    isDay: data.current?.isDay ?? true,

    today: data.today ?? null, // min, max, sunrise, sunset
    coords: data.coords ?? null,

    updatedAt: data.updatedAt,
    source: data.source,
    cached: data.cached ?? false,
  };
}

/**
 * ✅ Pronóstico diario N días
 * GET /clima/forecast?city=Arequipa&days=7
 *
 * Devuelve:
 * {
 *   city,
 *   days: [{date,min,max,precipitationProb,windMax,condition}]
 * }
 */
export async function getForecast(city = "Arequipa", days = 7) {
  const res = await fetch(
    `${BASE_URL}/clima/forecast?city=${encodeURIComponent(city)}&days=${days}`
  );

  if (!res.ok) {
    throw new Error("No se pudo obtener el pronóstico");
  }

  return await res.json();
}

/**
 * ✅ Alertas climáticas simples (helada, lluvia fuerte, viento)
 * GET /clima/alerts?city=Arequipa
 *
 * Devuelve:
 * {
 *   city,
 *   alerts: [{type, level, message}]
 * }
 */
export async function getClimateAlerts(city = "Arequipa") {
  const res = await fetch(
    `${BASE_URL}/clima/alerts?city=${encodeURIComponent(city)}`
  );

  if (!res.ok) {
    throw new Error("No se pudieron obtener alertas climáticas");
  }

  return await res.json();
}
