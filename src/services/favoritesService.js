import { db } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  deleteDoc,
  doc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

const favoritesRef = collection(db, "favorites");

// Agregar favorito para un usuario
export async function addFavorite(data) {
  // data: { userId, productKey, productName, market, lastPrice }
  await addDoc(favoritesRef, {
    ...data,
    createdAt: serverTimestamp(),
    lastCheckedAt: serverTimestamp(),
  });
}

// Obtener favoritos del usuario
export async function getFavoritesByUser(userId) {
  const q = query(favoritesRef, where("userId", "==", userId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Quitar favorito
export async function removeFavorite(favId) {
  await deleteDoc(doc(db, "favorites", favId));
}

// Actualizar último precio guardado
export async function updateFavoritePrice(favId, newPrice) {
  await updateDoc(doc(db, "favorites", favId), {
    lastPrice: newPrice,
    lastCheckedAt: serverTimestamp(),
  });
}
