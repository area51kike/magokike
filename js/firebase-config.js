// ============================================================
// CONFIGURACIÓN — Mago Kike
// Estos datos son públicos: la seguridad la dan las reglas de Firestore.
// ============================================================

export const FIREBASE_CONFIG = {
  apiKey:            'AIzaSyBBUOE7l8S7qw8JnEAbyBoraUBhnmzHoEk',
  authDomain:        'magokike-82811.firebaseapp.com',
  projectId:         'magokike-82811',
  storageBucket:     'magokike-82811.firebasestorage.app',
  messagingSenderId: '700177323613',
  appId:             '1:700177323613:web:5fc8a7bbae0025134e5fb4',
  measurementId:     'G-1NJ55SXPDF'
};

// Correo de Google con el que vas a confirmar reservas y aprobar testimonios.
// Debe ser EL MISMO que pongas en firestore.rules.
export const ADMIN_EMAILS = ['magiciankike@gmail.com', 'jacobodavid831@gmail.com'];

// Avisos por correo con EmailJS (opcional).
// Si dejas publicKey vacío, simplemente no se envían correos.
export const EMAILJS = {
  publicKey:          'Ki7psYt2kjxWOOpAe',
  serviceId:          'service_e6j6ktm',
  templateReserva:    'template_7fkmn6k',
  templateTestimonio: 'template_vskf6en'
};