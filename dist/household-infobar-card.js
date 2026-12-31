/* Household Infobar Card 0.4.1 – erzeugt mit build.py, bitte in src/ ändern */
/* Erstellt mit Unterstützung von Claude (KI-Assistent von Anthropic), Code überwiegend KI-generiert. */
(() => {
const I18N = {};
I18N.de = {
  "language.name": "Deutsch",
  "none": "Keine Meldungen",
  "description": "Meldungsleiste für alles im Haushalt",
  "auto": "Wie Home Assistant",
  "title": "Titel",
  "sprache": "Sprache",
  "darstellung": "Darstellung",
  "laufrichtung": "Laufrichtung",
  "trennzeichen": "Trennzeichen",
  "leer_text": "Text ohne Meldungen",
  "namen": "Textersetzungen",
  "meldungen": "Meldungen",
  "mehrzeilig": "Mehrzeilig",
  "einzeilig": "Einzeilig (Laufschrift)",
  "rechts_nach_links": "Von rechts nach links",
  "links_nach_rechts": "Von links nach rechts",
  "entity": "Entität",
  "text": "Text ({name}, {state}, {unit})",
  "geraet": "Gerätename in der Anzeige",
  "stufe": "Stufe",
  "state": "Zustand ist",
  "state_not": "Zustand ist nicht",
  "above": "größer als",
  "below": "kleiner als",
  "attribute": "Attribut",
  "gruppe": "Gruppe",
  "error": "Fehler",
  "warn": "Warnung",
  "ok": "OK",
  "info": "Info",
  "suchen": "Suchen",
  "durch": "Ersetzen durch"
};

I18N.en = {
  "language.name": "English",
  "none": "No messages",
  "description": "Message bar for everything in your home",
  "auto": "Same as Home Assistant",
  "title": "Title",
  "sprache": "Language",
  "darstellung": "Layout",
  "laufrichtung": "Scroll direction",
  "trennzeichen": "Separator",
  "leer_text": "Text without messages",
  "namen": "Text replacements",
  "meldungen": "Messages",
  "mehrzeilig": "Multiple lines",
  "einzeilig": "Single line (ticker)",
  "rechts_nach_links": "Right to left",
  "links_nach_rechts": "Left to right",
  "entity": "Entity",
  "text": "Text ({name}, {state}, {unit})",
  "geraet": "Device name shown",
  "stufe": "Level",
  "state": "State is",
  "state_not": "State is not",
  "above": "above",
  "below": "below",
  "attribute": "Attribute",
  "gruppe": "Group",
  "error": "Error",
  "warn": "Warning",
  "ok": "OK",
  "info": "Info",
  "suchen": "Search",
  "durch": "Replace with"
};

I18N.fr = {
  "language.name": "Français",
  "none": "Aucun message",
  "description": "Bandeau de messages pour toute la maison",
  "auto": "Comme Home Assistant",
  "title": "Titre",
  "sprache": "Langue",
  "darstellung": "Affichage",
  "laufrichtung": "Sens de défilement",
  "trennzeichen": "Séparateur",
  "leer_text": "Texte sans message",
  "namen": "Remplacements de texte",
  "meldungen": "Messages",
  "mehrzeilig": "Plusieurs lignes",
  "einzeilig": "Une ligne (défilante)",
  "rechts_nach_links": "De droite à gauche",
  "links_nach_rechts": "De gauche à droite",
  "entity": "Entité",
  "text": "Texte ({name}, {state}, {unit})",
  "geraet": "Nom d'appareil affiché",
  "stufe": "Niveau",
  "state": "L'état est",
  "state_not": "L'état n'est pas",
  "above": "supérieur à",
  "below": "inférieur à",
  "attribute": "Attribut",
  "gruppe": "Groupe",
  "error": "Erreur",
  "warn": "Avertissement",
  "ok": "OK",
  "info": "Info",
  "suchen": "Rechercher",
  "durch": "Remplacer par"
};

const RANK = { error: 0, warn: 1, ok: 2, info: 3 };
// Eigene Angabe "sprache" geht vor, sonst Home Assistant; unbekannte Sprachen: Deutsch
const language = (config, hass) => [config?.sprache, hass?.language?.slice(0, 2)].find((l) => Object.hasOwn(I18N, l ?? '')) ?? 'de';
const DEFAULTS = { darstellung: 'mehrzeilig', laufrichtung: 'rechts_nach_links', trennzeichen: '***' };
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Liste oder "a, b, c"; Groß- und Kleinschreibung ist egal
const list = (v) => (Array.isArray(v) ? v : String(v).split(',')).map((x) => String(x).trim().toLowerCase());
const given = (v) => v !== undefined && v !== null && v !== '';

// Prüft eine Regel. Ohne Bedingung gilt: Zustand "on".
function matches(rule, stateObj) {
  if (!stateObj) return false;
  const value = rule.attribute ? stateObj.attributes[rule.attribute] : stateObj.state;
  if (value === undefined || value === null) return false;
  const text = String(value);
  // Nicht verfügbare Entitäten melden nur, wenn ausdrücklich danach gefragt wird
  if ((text === 'unavailable' || text === 'unknown') && !(given(rule.state) && list(rule.state).includes(text.toLowerCase()))) return false;
  const conditions = [];
  if (given(rule.state)) conditions.push(list(rule.state).includes(text.toLowerCase()));
  if (given(rule.state_not)) conditions.push(!list(rule.state_not).includes(text.toLowerCase()));
  const n = text.trim() === '' ? NaN : Number(text);
  if (given(rule.above)) conditions.push(n > Number(rule.above));
  if (given(rule.below)) conditions.push(n < Number(rule.below));
  return conditions.length ? conditions.every(Boolean) : text === 'on';
}

// Gerätebezeichnungen durch verständliche Namen ersetzen
function rename(name, namen) {
  return (namen ?? []).reduce((out, n) => (n?.suchen && n.durch !== undefined ? out.split(n.suchen).join(n.durch) : out), String(name)).trim();
}

// Aktive Meldungen, nach Dringlichkeit sortiert. Je Gruppe nur die dringendste.
function collect(config, hass) {
  const found = [];
  // Gerät einer Entität; ein bei einer Meldung vergebener "geraet"-Name gilt für alle Meldungen des Geräts
  const deviceOf = (entity) => hass.entities?.[entity]?.device_id;
  const aliases = new Map(config.meldungen.filter((r) => r.geraet && deviceOf(r.entity)).map((r) => [deviceOf(r.entity), r.geraet]));
  for (const rule of config.meldungen) {
    const s = hass.states[rule.entity];
    if (!matches(rule, s)) continue;
    const vars = {
      name: rename(s.attributes.friendly_name ?? rule.entity, [
        { suchen: hass.devices?.[deviceOf(rule.entity)]?.name_by_user || hass.devices?.[deviceOf(rule.entity)]?.name,
          durch: aliases.get(deviceOf(rule.entity)) },
        ...(config.namen ?? []),
      ]),
      state: rule.attribute ? s.attributes[rule.attribute] : s.state,
      unit: s.attributes.unit_of_measurement ?? '',
    };
    // Ohne eigenen Text: bei reinen Meldezuständen genügt der Name
    const fallback = ['on', 'present', 'confirmed'].includes(String(vars.state).toLowerCase()) ? '{name}' : '{name}: {state} {unit}';
    const text = String(rule.text || fallback).replace(/\{(name|state|unit)\}/g, (_, k) => vars[k]).trim();
    found.push({ level: rule.stufe ?? 'info', text, group: rule.gruppe, entity: rule.entity });
  }
  found.sort((a, b) => RANK[a.level] - RANK[b.level]); // stabil: sonst Reihenfolge der Konfiguration
  const groups = new Set(), texts = new Set();
  return found.filter((m) => {
    if ((m.group && groups.has(m.group)) || texts.has(m.text)) return false;
    if (m.group) groups.add(m.group);
    texts.add(m.text);
    return true;
  });
}

function messageHtml(msgs, config) {
  const attr = (m) => (m.entity ? `data-e="${esc(m.entity)}" tabindex="0"` : '');
  if (config.darstellung !== 'einzeilig')
    return `<div class="msgs" role="status">${msgs.map((m) => `<div class="msg ${m.level}" ${attr(m)}>${esc(m.text)}</div>`).join('')}</div>`;
  const sep = `<span class="sep">${esc(config.trennzeichen)}</span>`;
  const line = sep.replace('"sep"', '"sep lead"') + msgs.map((m) => `<span class="t-${m.level}" ${attr(m)}>${esc(m.text)}</span>${sep}`).join('');
  return `<div class="msgs" role="status" data-n="${msgs.length}"><div class="msg ticker ${msgs[0].level}">
    <div class="copy">${line}</div><div class="copy" aria-hidden="true">${line.replace(/ tabindex="0"/g, '')}</div></div></div>`;
}

// Läuft bei mehreren Meldungen oder wenn der Text nicht in die Zeile passt
function startTicker(root, config) {
  const box = root.querySelector('.ticker');
  if (!box) return;
  box.classList.remove('run', 'rechts');
  const copy = box.querySelector('.copy');
  if (!(box.parentElement.dataset.n > 1) && copy.scrollWidth <= box.clientWidth) return;
  box.classList.add('run');
  if (config.laufrichtung === 'links_nach_rechts') box.classList.add('rechts');
  const seconds = copy.getBoundingClientRect().width / 60; // 60 Pixel pro Sekunde
  if (!seconds) return;
  box.style.setProperty('--dauer', `${seconds}s`);
  box.style.setProperty('--start', `-${(Date.now() / 1000) % seconds}s`);
}

const CSS = `
  :host([hidden]){display:none}
  ha-card{display:block;padding:8px;border-radius:var(--ha-card-border-radius,12px)}
  .head{margin:0 4px 6px;font-weight:600;color:var(--primary-text-color)}
  .msgs{border-radius:8px;overflow:hidden;font:14px/1.3 var(--primary-font-family,sans-serif)}
  .msg{text-align:center;padding:8px 12px;border-left:5px solid;border-right:5px solid;background:var(--secondary-background-color,#f2f2f2);color:var(--primary-text-color,#111)}
  [data-e]{cursor:pointer}
  .ticker{display:flex;overflow:hidden;white-space:nowrap;padding:8px 0;border-left:0;border-right:0;border-bottom:4px solid}
  .copy{flex:0 0 auto;min-width:100%;box-sizing:border-box;display:flex;justify-content:center;gap:.6em;padding:0 .3em}
  .copy+.copy{display:none}
  .run .copy+.copy{display:flex}
  .run .copy{animation:lauf var(--dauer) linear infinite;animation-delay:var(--start)}
  .run.rechts .copy{animation-direction:reverse}
  .run:hover .copy,.run:active .copy{animation-play-state:paused}
  @keyframes lauf{from{transform:translateX(0)}to{transform:translateX(-100%)}}
  .t-error{color:var(--error-color,#c62828);font-weight:600}.sep{opacity:.5}
  .run .lead{display:none}
  @media (prefers-reduced-motion:reduce){.ticker{white-space:normal}.run .copy{animation:none;flex-wrap:wrap;min-width:100%}.run .copy+.copy{display:none}}
  .error{border-color:#e53935}.warn{border-color:#ffa000}.ok{border-color:#43a047}.info{border-color:#1e88e5}
`;

class HouseholdInfobarCard extends HTMLElement {
  static getConfigElement() { return document.createElement('household-infobar-card-editor'); }
  static getStubConfig() { return { ...DEFAULTS, meldungen: [] }; }

  setConfig(config) {
    const c = { ...DEFAULTS, ...config, meldungen: config?.meldungen ?? [] };
    const check = (ok, message) => { if (!ok) throw new Error(message); };
    check(c.sprache === undefined || ['auto', ...Object.keys(I18N)].includes(c.sprache), `sprache: auto, ${Object.keys(I18N).join(', ')}`);
    check(['einzeilig', 'mehrzeilig'].includes(c.darstellung), 'darstellung: einzeilig, mehrzeilig');
    check(['rechts_nach_links', 'links_nach_rechts'].includes(c.laufrichtung), 'laufrichtung: rechts_nach_links, links_nach_rechts');
    check(Array.isArray(c.meldungen), 'meldungen: Liste erwartet');
    check(c.namen === undefined || Array.isArray(c.namen), 'namen: Liste mit suchen/durch erwartet');
    c.meldungen.forEach((r, i) => {
      check(r?.entity, `meldungen[${i}]: entity fehlt`);
      check(r.stufe === undefined || Object.hasOwn(RANK, r.stufe), `meldungen[${i}].stufe: error, warn, ok, info`);
    });
    this._config = c;
    this._sig = null;
    this._render();
  }
  getCardSize() { return 1; }
  getGridOptions() { return { columns: 'full' }; }
  connectedCallback() {
    this._resize = new ResizeObserver(() => { if (this.shadowRoot) startTicker(this.shadowRoot, this._config); });
    this._resize.observe(this);
  }
  disconnectedCallback() { this._resize?.disconnect(); }
  set hass(hass) { this._hass = hass; this._render(); }

  _render() {
    if (!this._hass || !this._config) return;
    const c = this._config;
    let msgs = collect(c, this._hass);
    const none = c.leer_text ?? I18N[language(c, this._hass)].none;
    if (!msgs.length && none) msgs = [{ level: 'ok', text: none }];
    const sig = JSON.stringify([msgs, c]);
    if (sig === this._sig) return;
    this._sig = sig;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' });
      const open = (ev) => {
        const el = ev.target.closest('[data-e]');
        if (el) this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: el.dataset.e }, bubbles: true, composed: true }));
      };
      this.shadowRoot.addEventListener('click', open);
      this.shadowRoot.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') open(ev); });
    }
    // Ohne Meldungen und mit leer_text: "" verschwindet die Karte
    this.toggleAttribute('hidden', !msgs.length);
    this.shadowRoot.innerHTML = !msgs.length ? '' : `<style>${CSS}</style><ha-card>
      ${c.title ? `<div class="head">${esc(c.title)}</div>` : ''}${messageHtml(msgs, c)}</ha-card>`;
    startTicker(this.shadowRoot, c);
  }
}

const text = { selector: { text: {} } };
const number = { selector: { number: { mode: 'box', step: 'any' } } };
const select = (name, values, t) => ({ name, selector: { select: { mode: 'dropdown', options: values.map((v) => ({ value: v, label: t(v) })) } } });
const ruleFields = (t) => Object.fromEntries(Object.entries({
  entity: { selector: { entity: {} } }, text, geraet: text,
  stufe: { selector: { select: { options: Object.keys(RANK).map((v) => ({ value: v, label: t(v) })) } } },
  state: text, state_not: text, above: number, below: number, attribute: text, gruppe: text,
}).map(([key, field]) => [key, { label: t(key), ...field }]));

class HouseholdInfobarCardEditor extends HTMLElement {
  setConfig(config) { this._config = config; this._render(); }
  set hass(hass) { this._hass = hass; this._render(); }
  _render() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement('ha-form');
      this._form.addEventListener('value-changed', (ev) => {
        ev.stopPropagation();
        this._config = { ...ev.detail.value };
        if (!this._config.title) delete this._config.title;
        this._render();
        this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: this._config }, bubbles: true, composed: true }));
      });
      this.append(this._form);
    }
    const data = { sprache: 'auto', ...DEFAULTS, ...this._config };
    const lang = language(data, this._hass);
    const t = (key) => I18N[lang][key] ?? key;
    this._form.hass = this._hass;
    this._form.data = data;
    this._form.computeLabel = (f) => t(f.name);
    this._form.schema = [
      { name: 'title', ...text },
      select('sprache', ['auto', ...Object.keys(I18N)], (v) => (v === 'auto' ? t(v) : I18N[v]['language.name'])),
      select('darstellung', ['mehrzeilig', 'einzeilig'], t),
      select('laufrichtung', ['rechts_nach_links', 'links_nach_rechts'], t),
      { name: 'trennzeichen', ...text },
      { name: 'leer_text', ...text },
      { name: 'namen', selector: { object: { multiple: true, label_field: 'suchen', description_field: 'durch',
        fields: { suchen: { label: t('suchen'), ...text }, durch: { label: t('durch'), ...text } } } } },
      { name: 'meldungen', selector: { object: { multiple: true, label_field: 'text', description_field: 'entity', fields: ruleFields(t) } } },
    ];
  }
}

customElements.define('household-infobar-card-editor', HouseholdInfobarCardEditor);
customElements.define('household-infobar-card', HouseholdInfobarCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: 'household-infobar-card', name: 'xAHAx · HouseHolder Infobar',
  description: I18N[language({ sprache: navigator.language?.slice(0, 2) })].description });

})();
