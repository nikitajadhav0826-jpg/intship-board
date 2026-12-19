/* Browser code for the internship board. filter.js is loaded first and gives us window.Board.
   Open the page through a local server, not by double-clicking the file (fetch() does not work on file://):
     npx serve .        or        python -m http.server 8080        or VS Code "Live Server". */
'use strict';

const els = {
  form: document.querySelector('.filters'),
  q: document.getElementById('q'),
  domain: document.getElementById('domain'),
  count: document.getElementById('count'),
  state: document.getElementById('state'),
  list: document.getElementById('list'),
  template: document.getElementById('card-template'),
  dialog: document.getElementById('details'),
};

let all = [];
let lastOpener = null; // the button that opened the dialog, so focus can go back to it
let debounceTimer;

async function loadInternships() {
  showState('loading');
  try {
    const response = await fetch('data/internships.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const body = await response.json();
    all = body.internships;
    if (els.domain.options.length === 1) fillDomainOptions(all);
    update();
  } catch (error) {
    console.error('Could not load internships:', error.message);
    els.count.textContent = '';
    showState('error');
  }
}

function fillDomainOptions(list) {
  for (const domain of Board.uniqueValues(list, 'domain')) {
    els.domain.add(new Option(domain, domain));
  }
}

function currentFilters() {
  return { query: els.q.value, domain: els.domain.value, mode: els.form.elements.mode.value };
}

function update() {
  const shown = Board.filterInternships(all, currentFilters());
  els.count.textContent = Board.countLabel(shown.length);
  if (shown.length === 0) showState('empty');
  else { showState(null); render(shown); }
}

function makeButton(label, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'state-btn';
  b.textContent = label;
  b.addEventListener('click', onClick);
  return b;
}

function clearFilters() {
  els.form.reset(); // resets the search box, the select and the radios ("Any" is the default)
  update();
  els.q.focus();
}

/** state: 'loading' | 'empty' | 'error' | null (hide the message). */
function showState(state) {
  els.state.hidden = state === null;
  els.list.setAttribute('aria-busy', state === 'loading' ? 'true' : 'false');
  if (state) els.list.replaceChildren();
  els.state.replaceChildren();
  els.state.removeAttribute('role');
  if (state === 'loading') {
    els.state.textContent = 'Loading internships...';
  } else if (state === 'empty') {
    const msg = document.createElement('p');
    msg.textContent = 'No internships match. Try a different word or ';
    els.state.append(msg, makeButton('Clear filters', clearFilters));
  } else if (state === 'error') {
    els.state.setAttribute('role', 'alert');
    const msg = document.createElement('p');
    msg.textContent = 'We could not load internships. Check your connection and try again.';
    els.state.append(msg, makeButton('Retry', loadInternships));
  }
}

function formatDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function fillChips(ul, skills) {
  ul.replaceChildren(
    ...skills.map((s) => {
      const li = document.createElement('li');
      li.textContent = s;
      return li;
    })
  );
}

function render(list) {
  const cards = list.map((item) => {
    const node = els.template.content.firstElementChild.cloneNode(true);
    node.querySelector('.card-title').textContent = item.title;
    node.querySelector('.domain').textContent = item.domain;
    node.querySelector('.mode').textContent = item.mode;
    node.querySelector('.location').textContent = item.location;
    fillChips(node.querySelector('.chips'), item.skills);
    node.querySelector('.openings').textContent = `${item.openings} ${item.openings === 1 ? 'opening' : 'openings'}`;
    const time = node.querySelector('.apply-by');
    time.textContent = formatDate(item.apply_by);
    time.dateTime = item.apply_by;
    const btn = node.querySelector('.details-btn');
    btn.setAttribute('aria-label', `View details: ${item.title}`);
    btn.addEventListener('click', () => openDetails(item, btn));
    return node;
  });
  els.list.replaceChildren(...cards);
}

function addFact(dl, term, value) {
  const dt = document.createElement('dt');
  const dd = document.createElement('dd');
  dt.textContent = term;
  dd.textContent = value;
  dl.append(dt, dd);
}

function openDetails(item, opener) {
  lastOpener = opener;
  const d = els.dialog;
  d.querySelector('#details-title').textContent = item.title;
  d.querySelector('.dialog-sub').textContent = `${item.organisation} · ${item.team}`;
  d.querySelector('.dialog-summary').textContent = item.summary;
  const dl = d.querySelector('.dialog-facts');
  dl.replaceChildren();
  addFact(dl, 'Domain', item.domain);
  addFact(dl, 'Work mode', item.mode);
  addFact(dl, 'Location', item.location);
  addFact(dl, 'Duration', `${item.duration_weeks} weeks`);
  addFact(dl, 'Openings', String(item.openings));
  addFact(dl, 'Apply by', formatDate(item.apply_by));
  addFact(dl, 'Applications', item.applications_open ? 'Open' : 'Closed');
  fillChips(d.querySelector('#details-skills'), item.skills);
  d.showModal(); // traps focus, Esc closes it
  d.querySelector('.close-btn').focus();
}

els.dialog.querySelector('.close-btn').addEventListener('click', () => els.dialog.close());
// Clicking the dark backdrop closes the dialog too.
els.dialog.addEventListener('click', (e) => { if (e.target === els.dialog) els.dialog.close(); });
// Runs for Close button, Esc and backdrop: send focus back to the opener.
els.dialog.addEventListener('close', () => { if (lastOpener) lastOpener.focus(); });

els.q.addEventListener('input', () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(update, 150);
});
// The search box is handled by 'input' above. Ignore its 'change' (fires when you Tab away),
// otherwise the cards are re-rendered and keyboard focus is lost from the button you just reached.
els.form.addEventListener('change', (e) => { if (e.target !== els.q) update(); });
els.form.addEventListener('submit', (e) => e.preventDefault()); // Enter in the search box must not reload

loadInternships();
