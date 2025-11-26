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

const alertsRef = collection(db, "alerts");

export async function addAlert(alert) {
  await addDoc(alertsRef, {
    ...alert,
    createdAt: serverTimestamp(),
  });
}

export async function getAlertsByUser(userId) {
  const q = query(alertsRef, where("userId", "==", userId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function toggleAlertStatus(id, active) {
  await updateDoc(doc(db, "alerts", id), { active });
}

export async function deleteAlert(id) {
  await deleteDoc(doc(db, "alerts", id));
}
