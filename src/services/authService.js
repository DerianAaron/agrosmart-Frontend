import { auth, db } from "./firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

// ✅ REGISTRAR (esto deja logueado al user automáticamente)
export async function registerUser(name, email, password) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);

  // opcional: guardar nombre en Auth
  await updateProfile(cred.user, { displayName: name });

  // guardar en Firestore (colección users)
  await setDoc(doc(db, "users", cred.user.uid), {
    name,
    email,
    createdAt: serverTimestamp(),
  });

  return cred.user; // importante devolver user
}

// ✅ LOGIN
export async function loginUser(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

// ✅ LOGOUT
export async function logoutUser() {
  await signOut(auth);
}
