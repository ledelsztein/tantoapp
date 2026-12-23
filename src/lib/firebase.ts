import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth } from 'firebase/auth'
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore'

// Con VITE_FIREBASE_EMULATORS=1, `npm run dev` usa los emuladores locales
// de Auth (9099) y Firestore (8080) en vez del proyecto real.
const useEmulators = import.meta.env.DEV && import.meta.env.VITE_FIREBASE_EMULATORS === '1'

// Estos valores identifican al proyecto y son públicos: viajan en el bundle.
// La seguridad depende de los dominios autorizados y las reglas, no de ocultarlos.
const app = initializeApp({
  apiKey: useEmulators ? 'emulator' : 'AIzaSyAVDwMCL6iEAzZ-0r4NXKAcSzWI3ouosxo',
  authDomain: 'tantoapp-77ad5.firebaseapp.com',
  projectId: 'tantoapp-77ad5',
  appId: '1:747958815242:web:f5bed6fc88e47cc5a82df3',
})

export const auth = getAuth(app)
export const db = getFirestore(app)
auth.languageCode = 'es'

if (useEmulators) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}
