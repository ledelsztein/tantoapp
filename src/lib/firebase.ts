import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth } from 'firebase/auth'

// URL del emulador de Auth. Solo se usa en desarrollo.
const emulatorUrl = import.meta.env.DEV ? import.meta.env.VITE_AUTH_EMULATOR_URL : undefined

// Estos valores identifican al proyecto y son públicos: viajan en el bundle.
// La seguridad depende de los dominios autorizados y las reglas, no de ocultarlos.
// Completar con: Consola de Firebase → Configuración del proyecto → Tus apps → Web.
const firebaseConfig = {
  apiKey: emulatorUrl ? 'emulator' : '',
  authDomain: 'tantoapp-77ad5.firebaseapp.com',
  projectId: 'tantoapp-77ad5',
  appId: '',
}

// Sin apiKey el SDK lanza al inicializar, así que la pantalla lo consulta antes.
export const auth = firebaseConfig.apiKey ? getAuth(initializeApp(firebaseConfig)) : null

if (auth) {
  auth.languageCode = 'es'
  if (emulatorUrl) connectAuthEmulator(auth, emulatorUrl, { disableWarnings: true })
}
