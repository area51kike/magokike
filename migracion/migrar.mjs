// Migración Supabase → Firestore (se corre UNA vez, en tu compu)
// Conserva los mismos IDs, así los links viejos siguen sirviendo.
// Se puede correr varias veces sin duplicar.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

const { SUPABASE_URL, SUPABASE_SERVICE_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY || !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.error('Faltan variables: SUPABASE_URL, SUPABASE_SERVICE_KEY, GOOGLE_APPLICATION_CREDENTIALS');
  process.exit(1);
}

initializeApp({ credential: applicationDefault() });
const db = getFirestore();

async function leerTabla(tabla) {
  const filas = [];
  const paso = 1000;
  for (let desde = 0; ; desde += paso) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${tabla}?select=*&order=creado_at.asc`, {
      headers: {
        apikey: SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
        Range: `${desde}-${desde + paso - 1}`
      }
    });
    if (!res.ok) throw new Error(`Error leyendo ${tabla}: ${res.status} ${await res.text()}`);
    const lote = await res.json();
    filas.push(...lote);
    if (lote.length < paso) break;
  }
  return filas;
}

const ts = (v) => (v ? Timestamp.fromDate(new Date(v)) : Timestamp.now());

async function escribirEnLotes(ops) {
  for (let i = 0; i < ops.length; i += 400) {
    const batch = db.batch();
    ops.slice(i, i + 400).forEach(([ref, data]) => batch.set(ref, data));
    await batch.commit();
  }
}

// Reservas (+ horarios ocupados de las confirmadas)
const reservas = await leerTabla('reservas');
const opsReservas = [];
let confirmadas = 0;
for (const r of reservas) {
  const { id, ...resto } = r;
  opsReservas.push([db.collection('reservas').doc(id), {
    ...resto,
    duracion:     Number(r.duracion),
    precio_total: Number(r.precio_total),
    anticipo:     Number(r.anticipo),
    creado_at:    ts(r.creado_at)
  }]);
  if (r.estado === 'confirmado' || r.estado === 'confirmado_mago') {
    confirmadas++;
    opsReservas.push([db.collection('ocupados').doc(id), {
      fecha: r.fecha, hora_inicio: r.hora_inicio, duracion: Number(r.duracion)
    }]);
  }
}
await escribirEnLotes(opsReservas);
console.log(`✔ reservas: ${reservas.length} (confirmadas → ocupados: ${confirmadas})`);

// Testimonios
const testimonios = await leerTabla('testimonios');
await escribirEnLotes(testimonios.map(({ id, ...t }) => [
  db.collection('testimonios').doc(id),
  {
    ...t,
    aprobado:     t.aprobado === true,
    calificacion: Number(t.calificacion ?? 5),
    creado_at:    ts(t.creado_at)
  }
]));
console.log(`✔ testimonios: ${testimonios.length}`);
console.log('Migración terminada 🎩');