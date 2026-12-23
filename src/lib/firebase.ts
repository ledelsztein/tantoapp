import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth } from 'firebase/auth'

// URL del emulador de Auth. Solo se usa en desarrollo.
const emulatorUrl = import.meta.env.DEV ? import.meta.env.VITE_AUTH_EMULATOR_URL : undefined

// Estos valores identifican al proyecto y son públicos: viajan en el bundle.
// La seguridad depende de los dominios autorizados y las reglas, no de ocultarlos.
const firebaseConfig = {
  apiKey: emulatorUrl ? 'emulator' : 'AIzaSyAVDwMCL6iEAzZ-0r4NXKAcSzWI3ouosxo',
  authDomain: 'tantoapp-77ad5.firebaseapp.com',
  projectId: 'tantoapp-77ad5',
  appId: '1:747958815242:web:f5bed6fc88e47cc5a82df3',
}

export const auth = getAuth(initializeApp(firebaseConfig))
auth.languageCode = 'es'
if (emulatorUrl) connectAuthEmulator(auth, emulatorUrl, { disableWarnings: true })
