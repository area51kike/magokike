// Envía un correo al mago vía EmailJS (REST). Si no está configurado, no hace nada.
import { EMAILJS } from './firebase-config.js';

export async function notificar(templateId, params) {
  if (!EMAILJS.publicKey || !EMAILJS.serviceId || !templateId) return;
  try {
    await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id:      EMAILJS.serviceId,
        template_id:     templateId,
        user_id:         EMAILJS.publicKey,
        template_params: params
      })
    });
  } catch (err) {
    console.error('Error enviando notificación:', err);
  }
}

// URL absoluta a una página del sitio (funciona en GitHub Pages con subcarpeta)
export function urlSitio(pagina) {
  return new URL(pagina, window.location.href).href;
}