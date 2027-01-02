// TRAPHSE 8.0 add-on: adds pages without editing existing code
const $ = id => document.getElementById(id);
const links = list => list.map(([name, url, note]) =>
  `<p style="margin-bottom:8px"><a href="${url}" target="_blank" rel="noopener" style="color:var(--primary);font-weight:700">${name}</a><br>${note}</p>`).join('');
const card = (title, body) => `<div class="card"><h2>${title}</h2>${body}</div>`;

const pages = {
  village: ['🌐 Global Village',
    card('💱 Currency Exchange',
      `<input id="gvAmount" type="number" value="1" min="0" aria-label="Amount">
       <div class="grid-2"><select id="gvFrom" aria-label="From"></select><select id="gvTo" aria-label="To"></select></div>
       <div class="grid-2"><button class="secondary" id="gvSwap">Swap</button><button class="primary" id="gvRefresh">Refresh rates</button></div>
       <h3 id="gvResult">Loading rates…</h3><p id="gvStamp"></p>
       <p>Indicative rates only, not bank or money-transfer rates. <a href="https://www.exchangerate-api.com" target="_blank">Rates By Exchange Rate API</a></p>`) +
    card('🛰️ GIS Learning Hub', links([
      ['Esri Training', 'https://www.esri.com/training/', 'ArcGIS courses, free and paid.'],
      ['QGIS documentation', 'https://docs.qgis.org/', 'Free official manuals.'],
      ['Google Earth Engine guides', 'https://developers.google.com/earth-engine', 'Cloud remote sensing.'],
      ['NASA ARSET', 'https://appliedsciences.nasa.gov/arset', 'Free remote sensing training.'],
      ['NASA Earthdata', 'https://www.earthdata.nasa.gov/', 'Earth observation data.'],
      ['USGS EarthExplorer', 'https://earthexplorer.usgs.gov/', 'Satellite imagery downloads.']])) +
    card('📚 Research Hub', links([
      ['Google Scholar', 'https://scholar.google.com/', 'Free search; some full texts are paid.'],
      ['OpenAlex', 'https://openalex.org/', 'Open research catalogue.'],
      ['DOAJ', 'https://doaj.org/', 'Open-access journals.'],
      ['CORE', 'https://core.ac.uk/', 'Open-access papers.'],
      ['Zotero', 'https://www.zotero.org/', 'Free reference manager.']]))],
  ride: ['🚕 Global Ride',
    card('🚕 Global Ride',
      `<p style="margin-bottom:8px">Booking, fares and availability are handled by each provider. TRAPHSE does not book rides.</p>` +
      links([
        ['Uber', 'https://www.uber.com/', 'Open Uber’s official site.'],
        ['Bolt', 'https://bolt.eu/', 'Open Bolt’s official site.'],
        ['inDrive', 'https://indrive.com/', 'Open inDrive’s official site.']]))]
};

for (const [id, [label, html]] of Object.entries(pages)) {
  const div = document.createElement('div');
  div.id = 'page-' + id;
  div.className = 'container hidden';
  div.innerHTML = html;
  document.querySelector('footer.site-footer').before(div);

  const btn = document.createElement('button');
  btn.textContent = label;
  btn.onclick = () => window.go(id);
  $('sideDrawer').append(btn);
  window.CMD_ITEMS.push({ label, action: () => window.go(id) });
}

const nav = document.createElement('button');
nav.id = 'nav-village';
nav.innerHTML = '🌐<span>Village</span>';
nav.onclick = () => window.go('village');
document.querySelector('nav.bottom').append(nav);

// Extend navigation
const oldGo = window.go;
window.go = page => {
  oldGo(page);
  for (const id in pages) $('page-' + id).classList.toggle('hidden', id !== page);
  nav.classList.toggle('active', page === 'village');
  if (page === 'village' && !rates) loadRates();
};

// Currency (rates are based on GHS)
let rates = null;
async function loadRates() {
  $('gvResult').textContent = 'Loading rates…';
  try {
    const data = await (await fetch('https://open.er-api.com/v6/latest/GHS')).json();
    if (data.result !== 'success') throw new Error();
    const from = $('gvFrom').value || 'GHS', to = $('gvTo').value || 'USD';
    rates = data.rates;
    const options = Object.keys(rates).map(c => `<option>${c}</option>`).join('');
    $('gvFrom').innerHTML = $('gvTo').innerHTML = options;
    $('gvFrom').value = from;
    $('gvTo').value = to;
    $('gvStamp').textContent = 'Rates updated: ' + data.time_last_update_utc;
    convert();
  } catch {
    $('gvResult').textContent = 'Rates unavailable. Check your connection and refresh.';
  }
}
function convert() {
  if (!rates) return;
  const amount = Number($('gvAmount').value), from = $('gvFrom').value, to = $('gvTo').value;
  const value = amount / rates[from] * rates[to];
  $('gvResult').textContent = `${amount} ${from} = ${value.toLocaleString(undefined, { maximumFractionDigits: 4 })} ${to}`;
}
['gvAmount', 'gvFrom', 'gvTo'].forEach(id => $(id).oninput = convert);
$('gvSwap').onclick = () => {
  [$('gvFrom').value, $('gvTo').value] = [$('gvTo').value, $('gvFrom').value];
  convert();
};
$('gvRefresh').onclick = loadRates;

// Link the full founder page
const bio = document.createElement('a');
bio.href = 'founder.html';
bio.textContent = 'Read my full biography';
bio.style.cssText = 'display:block;margin-top:10px;color:var(--primary);font-weight:700';
document.querySelector('#page-founder .card').append(bio);

// Video: open Jitsi in a new tab (embedded public calls are cut off after 5 minutes)
window.joinJitsi = () => {
  const room = $('roomName').value.replace(/[^a-zA-Z0-9]/g, '') || 'TraphseStudyRoom';
  window.open('https://meet.jit.si/' + room, '_blank');
};
