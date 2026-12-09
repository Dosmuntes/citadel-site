// Parcours d'un compte : réservé à la police et au super administrateur. La base note chaque consultation (qui, quand, quel compte).
import { db, normalizePhone } from './db.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const when = (s) => new Date(s).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(' ', ' à ');
const phoneFr = (p) => (p ? `+${p.slice(0, 3)} ${p.slice(3, 6)} ${p.slice(6, 9)} ${p.slice(9)}` : '');

let leaflet;
function loadLeaflet() {
  if (window.L) return Promise.resolve();
  leaflet ??= new Promise((ok, ko) => {
    const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css' });
    const js = Object.assign(document.createElement('script'), { src: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', onload: ok, onerror: ko });
    document.head.append(css, js);
  });
  return leaflet;
}

const style = document.createElement('style');
style.textContent = `
  .trk-form { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .trk-form input, .trk-form select { flex: 1 1 200px; min-height: 42px; padding: 0 12px; border-radius: var(--r-m); border: 1px solid var(--line); background: var(--night); color: var(--text); font: 400 calc(15px * var(--t, 1)) Outfit, sans-serif; }
  .trk-form select { flex: 0 1 200px; font-weight: 600; }
  .trk-form input:focus, .trk-form select:focus { outline: none; border-color: var(--coral); }
  .trk-map { height: 380px; border-radius: 6px; margin-top: 14px; border: 1px solid var(--line); }
  .trk-map .leaflet-tile-pane { filter: invert(1) grayscale(1) brightness(.8) contrast(.92); }
  .trk-row { display: grid; grid-template-columns: 1fr auto; gap: 2px 12px; padding: 10px 0; border-top: 1px solid var(--line); }
  .trk-row small { color: var(--muted); }
  .trk-row .tag { justify-self: start; }
  .trk-warn { color: var(--muted); font-size: 14px; margin: 4px 0 8px; }
`;
document.head.append(style);

const rows = (list) => (list.length
  ? list.map((x) => `<div class="trk-row"><span><b>${esc(x.name ?? 'Compte sans nom')}</b>${x.phone ? ` · <a href="tel:+${esc(x.phone)}">${phoneFr(x.phone)}</a>` : ''}${x.last ? ' <span class="tag">Au dernier point</span>' : ''}</span><b>à ${x.dist} m</b><small>le ${when(x.at)}</small></div>`).join('')
  : '<p class="empty">Aucun autre compte CITADEL à moins de 100 mètres.</p>');

/** Monte la recherche de parcours dans box ; renvoie show(phone) pour l'ouvrir sur un numéro. seen : appelé après chaque consultation. */
export function mountTrack(box, seen) {
  box.innerHTML = `
    <form class="trk-form">
      <input type="tel" name="phone" placeholder="Numéro de téléphone du compte, ex. 0990 000 000" aria-label="Numéro de téléphone du compte" required>
      <select name="hours" aria-label="Période">
        <option value="24">Dernières 24 heures</option><option value="168">7 derniers jours</option><option value="720">30 derniers jours</option><option value="0">Tout le parcours</option>
      </select>
      <button class="btn btn-coral" type="submit">Voir le parcours</button>
    </form>
    <p class="trk-warn">Chaque consultation est enregistrée à votre nom.</p>
    <p class="msg" role="status"></p>
    <div class="trk-out"></div>`;
  const form = box.querySelector('form');
  const msg = box.querySelector('.msg');
  const out = box.querySelector('.trk-out');
  let map;

  form.onsubmit = async (e) => {
    e.preventDefault();
    const phone = normalizePhone(form.phone.value);
    if (!phone) return (msg.textContent = 'Ce numéro n’est pas valable.');
    msg.textContent = 'Recherche…';
    const { data, error } = await db.rpc('track_view', { p_phone: phone, p_hours: Number(form.hours.value) });
    if (error) return (msg.textContent = 'Une erreur est survenue. Réessayez.');
    seen?.();
    if (!data.found) { out.innerHTML = ''; return (msg.textContent = 'Aucun compte CITADEL avec ce numéro.'); }
    msg.textContent = '';
    const pts = data.points.map(([lat, lng]) => [lat, lng]);
    const last = data.last;
    out.innerHTML = `
      <h3>${esc(data.name)} · ${phoneFr(data.phone)}</h3>
      ${(data.gone ?? []).map((g) => `<p class="trk-warn">Compte supprimé le ${when(g.at)} (${esc(g.name ?? 'sans nom')}) : son parcours est gardé et montré ici.</p>`).join('')}
      <p>${last ? `Dernier point : le ${when(last.at)} · <a href="https://www.openstreetmap.org/?mlat=${last.lat}&mlon=${last.lng}#map=17/${last.lat}/${last.lng}" target="_blank" rel="noopener">voir ce lieu</a>` : 'Aucune position connue.'}
        ${pts.length ? ` · ${pts.length} points sur la période` : ' · aucun déplacement enregistré sur la période'}</p>
      ${last || pts.length ? '<div class="trk-map" role="img" aria-label="Carte du parcours"></div>' : ''}
      <h3>Comptes CITADEL proches : pistes à vérifier</h3>
      <p class="trk-warn">Passés à moins de 100 m, à 5 minutes près. Le GPS se trompe de 5 à 30 m : être près n’est pas une preuve.</p>
      ${rows(data.near)}
      ${data.kept.map((k) => `<h3>Liste gardée lors de l’alerte du ${when(k.at)}</h3><p class="trk-warn">« ${esc(k.message)} » · trajet commencé le ${when(k.since)}</p>${rows(k.near)}`).join('')}`;
    if (!last && !pts.length) return;
    await loadLeaflet();
    map?.remove();
    map = L.map(out.querySelector('.trk-map'));
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
    const line = pts.length ? L.polyline(pts, { color: '#D4372C', weight: 4 }).addTo(map) : null;
    if (pts.length) L.circleMarker(pts[0], { radius: 6, color: '#EDE6D8', fillOpacity: 1 }).bindTooltip('Début de la période').addTo(map);
    if (last) L.circleMarker([last.lat, last.lng], { radius: 9, color: '#D4372C', fillOpacity: 1 }).bindTooltip(`Dernier point · ${when(last.at)}`).addTo(map);
    if (line && pts.length > 1) map.fitBounds(line.getBounds().extend(last ? [last.lat, last.lng] : pts[0]), { padding: [24, 24] });
    else map.setView(last ? [last.lat, last.lng] : pts[0], 16);
  };

  return (phone) => {
    form.phone.value = phone ?? '';
    if (phone) form.requestSubmit();
  };
}
