// Dashboard part "launch week": the owner gives the 100 spots after checking the screenshot. Uses the dashboard's own login.
export const SPOTS_HTML='<section id="spots"><h2>Gratis-Woche, erste 100</h2><p class="note">Erst Screenshot prüfen, dann Platz geben. 1 Woche Plus startet beim ersten App-Öffnen nach der Start-Mail. In der App muss dieselbe E-Mail benutzt werden.</p><p class="open"><b id="sp-n">0</b> von 100 Plätzen vergeben</p><input id="sp-find" type="search" placeholder="E-Mail suchen" aria-label="E-Mail für Gratis-Woche suchen"><div class="scroll" tabindex="0" role="region" aria-label="Plätze"><table><thead><tr><th>E-Mail</th><th>Status</th><th><span class="vh">Platz</span></th></tr></thead><tbody id="sp-rows"></tbody></table></div><p class="msg" role="status" id="sp-msg"></p></section>';
export const addSpots=h=>h.replace('<section><div class="lh"><h2>Alle Anmeldungen',m=>SPOTS_HTML+m).replace('</head>','<script src="/spots.js" defer></script></head>');
export const SPOTS_JS=`(() => {
  const $ = s => document.querySelector(s), board = $('#board'), root = $('.adm'); if (!board || !$('#spots')) return;
  const TXT = { login: 'Bitte neu anmelden.', full: 'Alle 100 Plätze sind vergeben.', used: 'Läuft schon, geht nicht mehr zurück.', open: 'Adresse ist noch nicht bestätigt.', gone: 'Eintrag gibt es nicht mehr.' };
  let rows = [];
  const api = async (action, body) => {
    let key = ''; try { key = sessionStorage.getItem('beta') || ''; } catch {}
    const r = await fetch(root.dataset.api + '-spot', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key }, body: JSON.stringify({ action, ...body }) });
    const d = await r.json().catch(() => ({})); if (!r.ok) throw d.error || 'server'; return d;
  };
  const say = e => { $('#sp-msg').textContent = e ? TXT[e] || 'Keine Verbindung. Bitte noch mal versuchen.' : ''; };
  const td = (text, c) => { const x = document.createElement('td'); x.textContent = text; if (c) x.className = c; return x; };
  const draw = () => {
    $('#sp-n').textContent = rows.filter(r => r.spot_at).length;
    const q = $('#sp-find').value.trim().toLowerCase(), list = rows.filter(r => r.email.includes(q)).sort((a, b) => !!a.spot_at - !!b.spot_at);
    $('#sp-rows').replaceChildren(...list.slice(0, 50).map(r => {
      const tr = document.createElement('tr'), last = td(''), b = document.createElement('button');
      b.type = 'button'; b.className = 'txt'; b.textContent = r.spot_at ? 'Zurücknehmen' : 'Platz geben'; b.setAttribute('aria-label', r.email + ': ' + b.textContent);
      b.onclick = async () => { b.disabled = true; say(); try { await api('set', { id: r.id, on: !r.spot_at }); await load(); } catch (e) { say(e); b.disabled = false; } };
      if (!r.spot_used_at) last.append(b);
      tr.append(td(r.email, 'name'), td((r.spot_used_at ? 'Gestartet' : r.spot_at ? 'Platz sicher' : 'Kein Platz') + (r.spot_plan === 'pro' ? ', Monat Pro' : ''), r.spot_at ? 'ok' : ''), last); return tr;
    }));
    if (list.length > 50) $('#sp-msg').textContent = '50 von ' + list.length + ' gezeigt. Suche die E-Mail.';
  };
  const load = async () => { rows = (await api('list')).rows; draw(); };
  const start = () => { if (!board.hidden) load().catch(say); };
  $('#sp-find').oninput = () => { say(); draw(); };
  new MutationObserver(start).observe(board, { attributes: true, attributeFilter: ['hidden'] });
  start();
})();
`;
