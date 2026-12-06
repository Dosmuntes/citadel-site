// En-tête des tableaux de bord (super admin, société) : cloche des nouveautés et « Mon profil »
// (taille du texte, couleur, mot de passe, numéro, déconnexion). Usage : import './compte.js';
import { db, normalizePhone, phoneToEmail } from './db.js';

const KEY = 'citadel.tableau.affichage';
// Les mêmes réglages que dans l'application (src/theme.ts) : [couleur pleine, la même éclaircie pour le texte].
const ACCENTS = {
  cerise: ['#C8102E', '#E8344F', 'Cerise'], corail: ['#D4372C', '#F0564B', 'Corail'], orange: ['#C6601F', '#E58A4B', 'Orange'],
  emeraude: ['#1E8E5A', '#4CC38A', 'Émeraude'], bleu: ['#2F6FB8', '#6AA5E6', 'Bleu'], violet: ['#6B4BC4', '#9C8CE0', 'Violet'],
};
const SCALES = { petit: [0.9, 'Petit'], normal: [1, 'Normal'], grand: [1.15, 'Grand'], tresGrand: [1.3, 'Très grand'] };
const prefs = { accent: 'cerise', size: 'normal', ...JSON.parse(localStorage.getItem(KEY) || '{}') };

function applyLook() {
  const [a, ink] = ACCENTS[prefs.accent] ?? ACCENTS.cerise;
  const r = document.documentElement.style;
  r.setProperty('--coral', a); r.setProperty('--coral-ink', ink);
  r.setProperty('--t', String((SCALES[prefs.size] ?? SCALES.normal)[0]));
}
function save(p) { Object.assign(prefs, p); localStorage.setItem(KEY, JSON.stringify(prefs)); applyLook(); draw(); }
applyLook();

const nav = document.querySelector('header.top nav');
const logout = document.getElementById('logout');
const bellIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
nav.insertAdjacentHTML('afterbegin', `
  <div class="acc-bell"><button type="button" class="btn btn-ghost acc-icon" id="acc-bell" aria-haspopup="true" aria-expanded="false" aria-label="Nouveautés">${bellIcon}<span class="count" id="acc-n" hidden></span></button>
    <div class="acc-pop box" id="acc-pop" hidden></div></div>
  <button type="button" class="btn btn-ghost" id="acc-open">Mon profil</button>`);
document.body.insertAdjacentHTML('beforeend', `
  <dialog class="acc box" id="acc" aria-labelledby="acc-title">
    <div class="acc-head"><h2 id="acc-title">Mon profil</h2><button type="button" class="btn btn-ghost acc-icon" id="acc-close" aria-label="Fermer">✕</button></div>
    <p class="acc-who" id="acc-who"></p>
    <h3>Taille du texte</h3><div class="acc-row" id="acc-size"></div>
    <h3>Couleur</h3><div class="acc-row" id="acc-color"></div>
    <h3>Changer mon mot de passe</h3>
    <form class="acc-form" id="acc-pw">
      <label>Mot de passe actuel <input type="password" name="old" autocomplete="current-password" required></label>
      <label>Nouveau mot de passe <input type="password" name="pw" autocomplete="new-password" minlength="6" required></label>
      <button class="btn" type="submit">Changer le mot de passe</button><p class="acc-msg" role="status"></p>
    </form>
    <h3>Changer mon numéro</h3>
    <form class="acc-form" id="acc-phone">
      <label>Nouveau numéro <input type="tel" name="phone" autocomplete="tel" placeholder="081 234 5678" required></label>
      <label>Mot de passe actuel <input type="password" name="old" autocomplete="current-password" required></label>
      <button class="btn" type="submit">Changer le numéro</button><p class="acc-msg" role="status"></p>
      <p class="muted acc-note">Ensuite, vous vous connectez avec le nouveau numéro et le même mot de passe.</p>
    </form>
    <div class="acc-foot" id="acc-foot"></div>
  </dialog>`);
const $ = (id) => document.getElementById(id);
$('acc-foot').append(logout);

function draw() {
  $('acc-size').innerHTML = Object.entries(SCALES).map(([k, [n, label]]) =>
    `<button type="button" class="acc-size" data-size="${k}" aria-pressed="${k === prefs.size}"><b style="font-size:${Math.round(15 * n)}px">A</b>${label}</button>`).join('');
  $('acc-color').innerHTML = Object.entries(ACCENTS).map(([k, [c, , label]]) =>
    `<button type="button" class="acc-dot" data-accent="${k}" aria-pressed="${k === prefs.accent}" aria-label="${label}" style="--c:${c}"></button>`).join('');
}
draw();
$('acc-size').onclick = (e) => { const b = e.target.closest('[data-size]'); if (b) save({ size: b.dataset.size }); };
$('acc-color').onclick = (e) => { const b = e.target.closest('[data-accent]'); if (b) save({ accent: b.dataset.accent }); };

let myPhone = null;
$('acc-open').onclick = async () => {
  $('acc').showModal();
  const { data: s } = await db.auth.getSession();
  const uid = s.session?.user.id;
  const [{ data: p }, { data: ph }] = await Promise.all([db.from('profiles').select('full_name').eq('id', uid).maybeSingle(), db.rpc('my_phone')]);
  myPhone = ph || null;
  $('acc-who').textContent = [p?.full_name, myPhone && `+${myPhone}`].filter(Boolean).join(' · ');
};
$('acc-close').onclick = () => $('acc').close();
$('acc').addEventListener('click', (e) => { if (e.target === $('acc')) $('acc').close(); });

/** Vérifie le mot de passe actuel en se reconnectant avec lui. */
async function checkPassword(old) {
  if (!myPhone) return false;
  const { error } = await db.auth.signInWithPassword({ email: phoneToEmail(myPhone), password: old });
  return !error;
}
function formDone(form, text, ok) {
  const m = form.querySelector('.acc-msg'); m.textContent = text; m.classList.toggle('ok', ok);
  form.querySelector('button').disabled = false;
  if (ok) form.reset();
}
$('acc-pw').onsubmit = async (e) => {
  e.preventDefault(); const f = e.target; const old = f.old.value; const pw = f.pw.value;
  if (pw.length < 6) return formDone(f, 'Au moins 6 caractères.', false);
  f.querySelector('button').disabled = true;
  if (!(await checkPassword(old))) return formDone(f, 'Le mot de passe actuel est faux.', false);
  const { error } = await db.auth.updateUser({ password: pw });
  formDone(f, error ? 'Une erreur est survenue. Réessayez dans quelques minutes.' : 'Mot de passe changé.', !error);
};
$('acc-phone').onsubmit = async (e) => {
  e.preventDefault(); const f = e.target; const p = normalizePhone(f.phone.value);
  if (!p) return formDone(f, 'Numéro invalide. Exemple : 081 234 5678.', false);
  if (p === myPhone) return formDone(f, "C'est déjà votre numéro.", false);
  f.querySelector('button').disabled = true;
  const old = f.old.value;
  if (!(await checkPassword(old))) return formDone(f, 'Le mot de passe actuel est faux.', false);
  const { data, error } = await db.rpc('change_my_phone', { p });
  if (error || data !== 'ok') return formDone(f, data === 'pris' ? 'Ce numéro a déjà un compte CITADEL.' : 'Une erreur est survenue. Réessayez dans quelques minutes.', false);
  await db.auth.signInWithPassword({ email: phoneToEmail(p), password: old });
  myPhone = p; $('acc-who').textContent = $('acc-who').textContent.replace(/\+\d+/, `+${p}`);
  formDone(f, 'Numéro changé.', true);
};

// Cloche : les compteurs déjà affichés dans le menu de gauche (SOS en cours, messages non lus…).
function bellItems() {
  return [...document.querySelectorAll('.side button')].map((b) => [b, b.querySelector('.count')]).filter(([, c]) => c && !c.hidden && +c.textContent > 0);
}
function drawBell() {
  const items = bellItems(); const n = items.reduce((t, [, c]) => t + +c.textContent, 0);
  $('acc-n').hidden = !n; $('acc-n').textContent = n;
  $('acc-pop').innerHTML = items.length
    ? items.map(([b, c], i) => `<button type="button" data-i="${i}"><b>${c.textContent}</b> ${b.querySelector('span').textContent}</button>`).join('')
    : '<p class="muted">Rien de nouveau.</p>';
  $('acc-pop').querySelectorAll('[data-i]').forEach((x) => { x.onclick = () => { items[+x.dataset.i][0].click(); closeBell(); }; });
}
function closeBell() { $('acc-pop').hidden = true; $('acc-bell').setAttribute('aria-expanded', 'false'); }
$('acc-bell').onclick = () => { drawBell(); const open = $('acc-pop').hidden; $('acc-pop').hidden = !open; $('acc-bell').setAttribute('aria-expanded', String(open)); };
document.addEventListener('click', (e) => { if (!e.target.closest('.acc-bell')) closeBell(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeBell(); });
new MutationObserver(drawBell).observe(document.querySelector('.side') ?? document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
drawBell();
