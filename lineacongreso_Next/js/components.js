/* ===== COMPONENTES: cada función construye una pieza de la interfaz ===== */
const $ = (sel, root = document) => root.querySelector(sel);
function el(tag, cls = "", html = "") {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html) n.innerHTML = html;
  return n;
}
const ETIQUETA_TIPO = { conferencia: "Ponencia", magistral: "Conferencia magistral", taller: "Taller", demo: "Demostración", clausura: "Clausura" };
const esDestacado = ev => ev.tipo === "magistral" || ev.tipo === "clausura";
const FLOR = `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><ellipse cx="12" cy="6" rx="3.2" ry="5"/><ellipse cx="12" cy="18" rx="3.2" ry="5"/><ellipse cx="6" cy="12" rx="5" ry="3.2"/><ellipse cx="18" cy="12" rx="5" ry="3.2"/></g><circle cx="12" cy="12" r="2.6" fill="#fff"/></svg>`;

/* Componente: encabezado */
function Header(c) {
  // "Línea del tiempo · Congreso NEXT UTXJ 2026" → título en dos líneas, la primera en cursiva
  const [a, b] = c.titulo.split("·").map(s => s.trim());
  $("#titulo").innerHTML = b ? `<em>${a}</em><span>${b}</span>` : c.titulo;
  $("#subtitulo").textContent = c.subtitulo;
  $("#autor").innerHTML = `<span class="hero__eyebrow">Escrito por</span><strong>${c.autor.nombre}</strong><span class="hero__group">Grupo ${c.autor.grupo}</span>`;
}

/* Componente: botón de día en la barra flotante */
function DayNavItem(dia) {
  return el("button", "pill", `<span>${dia.etiqueta}</span><small>${dia.fecha}</small>`);
}

/* Componente: tarjeta de evento */
function EventCard(ev) {
  // Un <button> solo admite contenido en línea: por eso se usan <span> (no h2/p).
  const b = el("button", "card" + (esDestacado(ev) ? " card--key" : "") + ` card--${ev.tipo}` + (ev.participo ? " card--part" : ""));
  b.type = "button";
  b.innerHTML = `<span class="card__top"><span class="card__type">${esDestacado(ev) ? FLOR : ""}${ETIQUETA_TIPO[ev.tipo]}</span>${ev.participo ? `<span class="card__badge" title="Actividad en la que participé">✓ Participé</span>` : ""}</span>
    <span class="card__title">${ev.titulo}</span>
    <span class="card__speaker">${ev.ponente}</span>
    <span class="card__sum">${ev.resumen}</span>
    <span class="card__more">Leer más</span>`;
  return b;
}

/* Componente: evento (nodo + hora + tarjeta) */
function EventItem(ev, i, onOpen) {
  const it = el("div", `event reveal event--${i % 2 ? "down" : "up"}`);
  if (ev.tipo === "receso") {
    it.className = "event event--break reveal";
    it.innerHTML = `<span class="event__time">${ev.hora}</span><span class="event__node event__node--break">☕︎</span><span class="break-label">${ev.titulo}</span>`;
    return it;
  }
  const node = el("span", "event__node", FLOR);
  it.append(EventCard(ev), el("span", "event__time", ev.hora), node);
  it.querySelector(".card").addEventListener("click", () => onOpen(ev));
  return it;
}

/* Componente: panel de un día */
function DayPanel(dia, d, onOpen) {
  const s = el("section", "day");
  s.id = dia.id;
  s.append(el("header", "day__head", `
    <span class="day__num">${String(d + 1).padStart(2, "0")}</span>
    <span class="day__name">${dia.etiqueta}</span>
    <span class="day__meta">${dia.fecha}<i>✦</i>${dia.modalidad}</span>`));
  const row = el("div", "day__events");
  dia.eventos.forEach((ev, i) => row.append(EventItem(ev, i, onOpen)));
  s.append(row);
  return s;
}

/* Componente: galería de evidencia (solo se muestra si hay fotos en data.js) */
function Evidence(ev) {
  const g = el("div", "gallery");
  ev.evidencia.forEach(f => g.append(el("figure", "", `<img src="${f.src}" alt="${f.pie || ev.titulo}" loading="lazy"><figcaption>${f.pie || ""}</figcaption>`)));
  return g;
}

/* Componente: panel lateral de detalle
   Secciones de la actividad: Idea central · Puntos de interés · Conclusiones · Reto personal */
function Modal(ev) {
  const m = el("article", "m");
  m.innerHTML = `
    <button class="m__close" type="button" aria-label="Cerrar">✕</button>
    <header class="m__head">
      <span class="m__type">${ETIQUETA_TIPO[ev.tipo]}</span>
      <h2 class="m__title">${ev.titulo}</h2>
      <p class="m__who">${ev.ponente}</p>
      <p class="m__when"><span>${ev.hora}</span><span>${ev.lugar}</span>${ev.participo ? `<span class="m__part">✓ Participé</span>` : ""}</p>
    </header>
    <section><h3>Idea central</h3><p class="m__sum">${ev.resumen}</p></section>
    <section><h3>Puntos de interés</h3><ul class="m__list">${ev.puntos.map(p => `<li>${p}</li>`).join("")}</ul>
      <div class="m__tags">${ev.tags.map(t => `<span>${t}</span>`).join("")}</div></section>
    ${ev.conclusiones ? `<section class="m__journal"><h3>Conclusiones</h3><p class="m__note">${ev.conclusiones}</p></section>` : ""}
    ${ev.reto ? `<section><h3>Reto personal</h3><p class="m__reto">${FLOR}<span>${ev.reto}</span></p></section>` : ""}
    ${ev.evidencia && ev.evidencia.length ? `<section class="m__evidence"><h3>Evidencia</h3></section>` : ""}`;
  const evid = m.querySelector(".m__evidence");
  if (evid) evid.append(Evidence(ev));
  return m;
}
