// Connexion à la base CITADEL, partagée par la page de connexion et le tableau de bord.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.120.0';

export const db = createClient(window.CITADEL.url, window.CITADEL.key, { auth: { persistSession: true, autoRefreshToken: true } });

/** Numéro congolais en 243XXXXXXXXX, ou null (même règle que l'application). */
export function normalizePhone(input) {
  let d = String(input).replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0')) d = '243' + d.slice(1);
  if (d.length === 9) d = '243' + d;
  return /^243[0-9]{9}$/.test(d) ? d : null;
}
export const phoneToEmail = (p) => `${p}@citadelle2.app`;

/** Vrai si le compte connecté est super administrateur (vérifié par la base). */
export async function isAdmin() {
  const { error } = await db.rpc('admin_users');
  return !error;
}

/** La société crée le compte de son agent (même règle que l'application) : mot de passe provisoire, ou null s'il avait déjà un compte. */
export async function createAccount(phone, fullName, commune) {
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
  const password = Array.from(crypto.getRandomValues(new Uint32Array(8)), (n) => abc[n % abc.length]).join('');
  const side = createClient(window.CITADEL.url, window.CITADEL.key, { auth: { persistSession: false, autoRefreshToken: false, storageKey: 'citadel-side' } });
  const { error } = await side.auth.signUp({ email: phoneToEmail(phone), password, options: { data: { full_name: fullName, phone, commune, temp_password: true } } });
  if (error) {
    if (/already registered|already exists|duplicate/i.test(error.message)) return null;
    throw error;
  }
  await side.auth.signOut();
  return password;
}

/** Nomme un responsable par son numéro avec la fonction rpc ; s'il n'a pas de compte, le crée d'abord.
 *  Renvoie le mot de passe provisoire (à montrer une fois), ou null s'il avait déjà un compte. */
export async function nameAdmin(rpc, args, phone, fullName, commune) {
  let password = null;
  let { data, error } = await db.rpc(rpc, args);
  if (!error && data === 'introuvable') {
    if (fullName.length < 2) throw new Error("Ce numéro n'a pas encore de compte : écrivez aussi le nom de la personne.");
    password = await createAccount(phone, fullName, commune);
    ({ data, error } = await db.rpc(rpc, args));
  }
  if (error || data !== 'ok') throw new Error('Une erreur est survenue. Réessayez dans quelques minutes.');
  return password;
}
