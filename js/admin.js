// Login de administrador con Google para confirmar.html y gestionar-testimonio.html
import { app } from './firebase.js';
import { ADMIN_EMAILS } from './firebase-config.js';
import {
  getAuth, onAuthStateChanged, signInWithPopup, signOut, GoogleAuthProvider
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

export const auth = getAuth(app);

// Ejecuta `accion` cuando haya un admin logueado; si no, muestra el botón de login.
export function conAdmin(contenido, accion) {
  let ejecutado = false;
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      contenido.innerHTML = `
        <div class="mk-simbolo">✦</div>
        <h1>Acceso del mago</h1>
        <div class="mk-divider"></div>
        <p class="mk-info">Inicia sesión con tu cuenta de Google para continuar.</p>
        <button class="mk-btn-login" id="btnLogin">Iniciar sesión con Google</button>`;
      document.getElementById('btnLogin').addEventListener('click', async () => {
        try {
          await signInWithPopup(auth, new GoogleAuthProvider());
        } catch (err) {
          console.error(err);
          contenido.insertAdjacentHTML('beforeend',
            '<p class="mk-error" style="margin-top:16px">No se pudo iniciar sesión.</p>');
        }
      });
      return;
    }
        if (!ADMIN_EMAILS.includes(user.email)) {
      contenido.innerHTML = `
        <p class="mk-error">La cuenta ${user.email} no tiene permiso.</p>
        <button class="mk-btn-login" id="btnSalir" style="margin-top:24px">Cambiar de cuenta</button>`;
      document.getElementById('btnSalir').addEventListener('click', () => signOut(auth));
      return;
    }
    if (ejecutado) return;
    ejecutado = true;
    contenido.innerHTML = '<p class="mk-loading">Procesando...</p>';
    await accion(user);
  });
}

export const ESTILO_LOGIN = `
  .mk-btn-login {
    display:block; width:100%; background:#1a1a1a; color:#fff; border:none;
    font-family:'Jost',sans-serif; font-size:11px; font-weight:500; letter-spacing:.15em;
    text-transform:uppercase; padding:15px 32px; cursor:pointer; margin-top:24px;
  }
  .mk-btn-login:hover { background:#D4AF37; }
`;