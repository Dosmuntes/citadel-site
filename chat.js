// Messages du tableau de bord : la liste des discussions à gauche, la discussion ouverte à droite.
import { db } from './db.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hour = (iso) => { const d = new Date(iso); return Date.now() - d < 86400000 ? d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); };
export const dmRoom = (a, b) => `dm:${[a, b].sort().join(':')}`;

/** rooms : [{ room, title, sub }]. Renvoie { setRooms } ; onUnread(total) reçoit le nombre de messages non lus. */
export function mountChat(el, me, names, onUnread = () => {}) {
  let rooms = [], info = {}, current = null, msgs = [];
  el.innerHTML = `<div class="chat">
    <div class="chat-list" role="list"></div>
    <div class="chat-thread">
      <p class="chat-head"></p>
      <div class="chat-msgs" aria-live="polite"></div>
      <form class="chat-form" novalidate hidden>
        <input maxlength="1000" placeholder="Écrire un message" aria-label="Message" autocomplete="off">
        <button class="btn btn-coral" type="submit">Envoyer</button>
      </form>
    </div>
  </div>`;
  const $ = (s) => el.querySelector(s);

  async function refresh() {
    const { data } = await db.rpc('my_rooms');
    info = Object.fromEntries((data ?? []).map((r) => [r.room, r]));
    onUnread(rooms.reduce((t, r) => t + (r.room === current ? 0 : info[r.room]?.unread ?? 0), 0));
    drawList();
  }
  function drawList() {
    const sorted = [...rooms].sort((a, b) => (info[b.room]?.last_at ?? '').localeCompare(info[a.room]?.last_at ?? ''));
    $('.chat-list').innerHTML = sorted.map((r) => {
      const i = info[r.room], n = r.room === current ? 0 : i?.unread ?? 0;
      return `<button type="button" role="listitem" data-room="${esc(r.room)}" ${r.room === current ? 'aria-current="true"' : ''}>
        <b>${esc(r.title)}</b>${i?.last_at ? `<time>${hour(i.last_at)}</time>` : ''}
        <small>${esc(i?.last_body ?? r.sub ?? '')}</small>${n ? `<span class="count">${n}</span>` : ''}</button>`;
    }).join('') || '<p class="empty">Aucune discussion pour le moment.</p>';
  }
  function drawMsgs() {
    const box = $('.chat-msgs');
    box.innerHTML = msgs.map((m) => `<div class="bubble ${m.user_id === me ? 'me' : ''}">${m.user_id === me ? '' : `<b>${esc(names()[m.user_id] ?? '')}</b>`}<p>${esc(m.body)}</p><time>${hour(m.created_at)}</time></div>`).join('')
      || '<p class="empty">Pas encore de message. Écrivez le premier.</p>';
    box.scrollTop = box.scrollHeight;
  }
  async function open(room) {
    current = room;
    const r = rooms.find((x) => x.room === room);
    $('.chat-head').textContent = r ? r.title : '';
    $('.chat-form').hidden = false;
    const { data } = await db.from('messages').select('id, user_id, body, created_at').eq('room', room).order('created_at', { ascending: false }).limit(100);
    if (room !== current) return;
    msgs = (data ?? []).reverse();
    drawMsgs();
    await db.from('room_reads').upsert({ user_id: me, room, read_at: new Date().toISOString() });
    refresh();
  }

  $('.chat-list').onclick = (e) => { const b = e.target.closest('[data-room]'); if (b) open(b.dataset.room); };
  $('.chat-form').onsubmit = async (e) => {
    e.preventDefault();
    const input = $('.chat-form input'), body = input.value.trim();
    if (!body || !current) return;
    input.value = '';
    const { error } = await db.from('messages').insert({ room: current, body });
    if (error) { input.value = body; $('.chat-head').textContent = "Le message n'est pas parti. Réessayez."; return; }
    open(current);
  };
  db.channel('chat-' + me).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (m) => {
    if (m.new.room === current && !msgs.some((x) => x.id === m.new.id)) { msgs.push(m.new); drawMsgs(); db.from('room_reads').upsert({ user_id: me, room: current, read_at: new Date().toISOString() }); }
    refresh();
  }).subscribe();

  $('.chat-head').textContent = 'Choisissez une discussion à gauche.';
  return { setRooms(list) { rooms = list; refresh(); } };
}
