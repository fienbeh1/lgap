const state = {subjects: [], filter: {q: "", semester: "", module: ""}};
const el = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function md(src) {
  const lines = esc(src || "").split(/\r?\n/);
  const out = [];
  let list = false;
  const close = () => { if (list) { out.push("</ul>"); list = false; } };
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { close(); continue; }
    let m = line.match(/^(#{1,4})\s+(.*)$/);
    if (m) { close(); const lvl = Math.min(6, m[1].length + 2); out.push(`<h${lvl}>${m[2]}</h${lvl}>`); continue; }
    if (line.startsWith("|")) { close(); out.push(`<div class="mdrow">${line}</div>`); continue; }
    if (line.startsWith("- ") || line.startsWith("* ")) {
      if (!list) { out.push("<ul>"); list = true; }
      out.push(`<li>${line.slice(2).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")}</li>`);
      continue;
    }
    close();
    out.push(`<p>${line.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")}</p>`);
  }
  close();
  return out.join("");
}

async function init() {
  const res = await fetch("data/subjects.json");
  state.subjects = await res.json();
  const semesters = [...new Set(state.subjects.map(s => s.semester))].sort((a,b)=>a-b);
  const modules = [...new Set(state.subjects.map(s => s.module))].sort((a,b)=>a-b);
  semesters.forEach(n => el("semester").insertAdjacentHTML("beforeend", `<option value="${n}">Semestre ${n}</option>`));
  modules.forEach(n => el("module").insertAdjacentHTML("beforeend", `<option value="${n}">Módulo ${n}</option>`));
  el("stats").innerHTML = `<div><b>${state.subjects.length}</b><span>asignaturas</span></div>
    <div><b>${state.subjects.reduce((a,s)=>a+s.units.length,0)}</b><span>unidades</span></div>
    <div><b>${state.subjects.reduce((a,s)=>a+s.units.reduce((b,u)=>b+u.homework.length,0),0)}</b><span>actividades</span></div>`;
  ["search","semester","module"].forEach(id => el(id).addEventListener("input", render));
  render();
}

function render() {
  const q = el("search").value.toLowerCase().trim();
  const sem = el("semester").value, mod = el("module").value;
  const list = state.subjects.filter(s => {
    const hay = `${s.name} ${s.key} ${s.siglas} ${s.units.map(u => u.title + " " + u.topics.map(t=>t.title).join(" ")).join(" ")}`.toLowerCase();
    return (!q || hay.includes(q)) && (!sem || String(s.semester) === sem) && (!mod || String(s.module) === mod);
  });
  el("subjects").innerHTML = list.map(s => `
    <article class="card" data-key="${esc(s.key)}">
      <div class="card-top"><span class="pill">Sem ${s.semester} · M${s.module}</span><span class="code">${esc(s.key)}</span></div>
      <h2>${esc(s.name)}</h2>
      <p class="siglas">${esc(s.siglas)} · ${s.credits} créditos · ${s.units.length} unidades</p>
      <ul>${s.units.map(u => `<li><b>U${u.number}</b> ${esc(u.title)}</li>`).join("")}</ul>
      <button data-open="${esc(s.key)}">Ver plan y tareas →</button>
    </article>`).join("");
  document.querySelectorAll("[data-open]").forEach(b => b.onclick = () => openSubject(b.dataset.open));
}

function openSubject(key) {
  const s = state.subjects.find(x => x.key === key);
  if (!s) return;
  el("detail-body").innerHTML = `
    <p class="eyebrow">${esc(s.key)} · ${esc(s.siglas)} · Semestre ${s.semester} · Módulo ${s.module}</p>
    <h2>${esc(s.name)}</h2>
    <p>${esc(s.competency)}</p>
    <p class="muted">Libros: ${esc((s.books||[]).join("; ") || "sin libro base")}</p>
    ${s.units.map(u => `
      <section class="unit">
        <h3>Unidad ${u.number}. ${esc(u.title)}</h3>
        <p class="muted">${esc(u.specific_competency)}</p>
        <ol>${u.topics.map(t => `<li><b>${t.number}</b> ${esc(t.title)}</li>`).join("")}</ol>
        ${["A1","A2","EA","ATR"].map(k => { const h=u.homework[k]; return `
          <div class="task"><span class="tag">${k}</span><b>${esc(h.title)}</b>
          <p>${esc(h.purpose)}</p><p class="muted">${esc(h.technique)} · ${esc(h.deliverable)} · ${esc(h.due)} · ${esc(h.nomenclature)}</p></div>`; }).join("")}
        ${u.content_markdown ? `<details><summary>Contenido desarrollado de la unidad</summary><div class="content">${md(u.content_markdown)}</div></details>` : ""}
      </section>`).join("")}
    <p class="muted"><a href="subjects/${esc(s.key)}.md" target="_blank" rel="noopener">Descargar plan completo (.md)</a></p>`;
  el("detail").showModal();
}
el("close").onclick = () => el("detail").close();
init();
