window.RetificacaoExtraUI = (() => {
  const local = {
    mapaId: null,
    diag: null,
    reversa: null,
    zoom: null,
    subMetodo: "combinado",
    horaCentro: "",
    eventosTeste: [
      { id: 1, ativo: true, data: "", descricao: "Evento marcante 1" }
    ],
    loading: false,
    bound: false
  };

  const STORAGE_KEY_EVENTOS = "pegasus_diario_eventos_v1";

  function readDiarioEventos(mapaId) {
    if (!mapaId) return [];
    try {
      const all = JSON.parse(localStorage.getItem(STORAGE_KEY_EVENTOS) || "{}");
      return Array.isArray(all[mapaId]) ? all[mapaId] : [];
    } catch (_) {
      return [];
    }
  }

  function inferCategoriaFromTitle(titulo = "") {
    const s = String(titulo).toLowerCase();
    if (/casam|noivad|namor|união|uniao|parcer|divórc|divorc/.test(s)) return "casamento";
    if (/mudan|casa|imóv|imov|cidad|apartam/.test(s)) return "mudanca";
    if (/format|faculd|curso|vestib|mestrad|doutor|viagem|interc/.test(s)) return "estudos";
    if (/cirurg|saúd|saud|acident|hospit|doenç|doenc/.test(s)) return "saude";
    if (/luto|falec|morte|perda|enterr/.test(s)) return "luto";
    return "carreira";
  }

  function getActiveContext() {
    const tab = document.querySelector(".tab-btn.active")?.dataset.tab;
    const mapaId = document.getElementById("select-mapa-ativo")?.value;
    return { tab, mapaId };
  }

  function ensureHost() {
    const main = document.getElementById("main-content");
    if (!main) return null;
    let host = document.getElementById("ret-extra-host");
    if (!host) {
      host = document.createElement("div");
      host.id = "ret-extra-host";
      host.style.display = "contents";
      main.appendChild(host);
    }
    return host;
  }

  async function carregarDiagnostico(mapaId) {
    local.mapaId = mapaId;
    local.reversa = null;
    local.zoom = null;
    try {
      const res = await fetch(`/api/mapas/${mapaId}/retificacao-extra/diagnostico`);
      local.diag = res.ok ? await res.json() : null;
      local.horaCentro = local.diag?.horaAtual && local.diag.horaAtual !== "—" ? local.diag.horaAtual : "12:00:00";
    } catch (_) {
      local.diag = null;
    }
    renderIntoHost();
  }

  async function executarReversa() {
    const { mapaId } = getActiveContext();
    const dataEvento = document.getElementById("ret-rev-data")?.value;
    const categoria = document.getElementById("ret-rev-cat")?.value || "carreira";
    const chave = document.getElementById("ret-rev-chave")?.value || "Naibod";
    if (!mapaId || !dataEvento) return alert("Informe a data do evento biográfico.");

    local.loading = true;
    renderIntoHost();
    try {
      const res = await fetch(`/api/mapas/${mapaId}/retificacao-extra/reversa`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataEvento, categoria, chave })
      });
      local.reversa = res.ok ? await res.json() : null;
    } catch (_) {
      local.reversa = null;
    }
    local.loading = false;
    renderIntoHost();
  }

  async function executarZoom() {
    const { mapaId } = getActiveContext();
    const horaCentro = document.getElementById("ret-zoom-hora")?.value || local.horaCentro || "12:00:00";
    const subMetodo = document.getElementById("ret-zoom-submetodo")?.value || "combinado";
    local.horaCentro = horaCentro;
    local.subMetodo = subMetodo;

    const eventos = local.eventosTeste.filter((e) => e.ativo && e.data);
    local.loading = true;
    renderIntoHost();
    try {
      const res = await fetch(`/api/mapas/${mapaId}/retificacao-extra/zoom`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ horaCentro, subMetodo, eventos })
      });
      local.zoom = res.ok ? await res.json() : null;
    } catch (_) {
      local.zoom = null;
    }
    local.loading = false;
    renderIntoHost();
  }

  async function aplicarHorario(horaRetificada) {
    const { mapaId } = getActiveContext();
    if (!mapaId || !horaRetificada) return;
    if (!confirm(`Aplicar o horário retificado ${horaRetificada} ao mapa natal ativo?`)) return;
    const res = await fetch(`/api/mapas/${mapaId}/retificacao-extra/aplicar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ horaRetificada })
    });
    if (res.ok) {
      alert(`Horário atualizado para ${horaRetificada}! Recarregando o mapa...`);
      location.reload();
    } else {
      alert("Não foi possível aplicar o horário retificado.");
    }
  }

  function renderIntoHost() {
    const { tab, mapaId } = getActiveContext();
    if (tab !== "retificacao" || !mapaId) return;
    const host = ensureHost();
    if (!host) return;

    const dg = local.diag;
    const an = dg?.animodar;

    host.innerHTML = `
      <div id="ret-extra-root" style="display:contents;">
        <!-- DIAGNÓSTICO: 3 SUB-MÉTODOS DE ANIMODAR + ESTRELAS PARTIS NOS ÂNGULOS -->
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">EXPANSÃO CLÁSSICA · PTOLOMEU, AL-BĪRŪNĪ &amp; BONATTI</span>
              <h2 class="serif-title">Sub-métodos de Animodar &amp; Estrelas Fixas Partis nos Ângulos (≤ 1°00')</h2>
            </div>
            <span class="pill">Hora Atual: ${dg?.horaAtual || "—"}</span>
          </div>

          ${an ? `
            <div class="angles-grid" style="margin-bottom:12px;">
              <div class="angle-box"><span class="kicker">Animodar Ptolomeu (Sizígia)</span><strong>${an.ptolomeu.score}%</strong><span class="muted" style="font-size:0.75rem;">Reg. ${an.ptolomeu.regente} · Orbe ${an.ptolomeu.orb}°</span></div>
              <div class="angle-box"><span class="kicker">Animodar Al-Bīrūnī (Lua/Fortuna)</span><strong>${an.alBiruni.score}%</strong><span class="muted" style="font-size:0.75rem;">${an.alBiruni.ponto} · Orbe ${an.alBiruni.orb}°</span></div>
              <div class="angle-box"><span class="kicker">Animodar Bonatti (Marte–Saturno)</span><strong>${an.bonatti.score}%</strong><span class="muted" style="font-size:0.75rem;">Reg. ${an.bonatti.regente} · Orbe ${an.bonatti.orb}°</span></div>
              <div class="angle-box"><span class="kicker">Score Combinado</span><strong>${an.combinado}%</strong><span class="muted" style="font-size:0.75rem;">Ptolomeu + Al-Bīrūnī + Bonatti</span></div>
            </div>` : `<p class="muted">Carregando diagnóstico dos sub-métodos...</p>`}

          <div class="guide-note" style="margin:0; color:var(--text-primary);">
            <strong>Estrelas Fixas Partis nos Ângulos (≤ 1°00'):</strong>
            ${(dg?.estrelasAngulos || []).length
              ? dg.estrelasAngulos.map((s) => `<span class="pill pill-ok">★ ${s.estrela} ☌ ${s.angulo} (${s.orb}°)</span>`).join(" ")
              : `<span class="muted">Nenhuma estrela fixa em conjunção partil aos 4 ângulos no horário atual.</span>`}
          </div>
        </section>

        <!-- ENGENHARIA REVERSA DE EVENTO BIOGRÁFICO -->
        <section class="card col-6">
          <div class="card-header">
            <div>
              <span class="kicker">DIREÇÃO PRIMÁRIA INVERSA</span>
              <h2 class="serif-title">Engenharia Reversa de Evento</h2>
            </div>
            <button type="button" class="btn btn-sm btn-ghost" id="btn-ret-puxar-diario-rev" title="Importar evento salvo no Diário Biográfico deste mapa">📥 Puxar do Diário Biográfico</button>
          </div>
          ${(() => {
            const evDiario = readDiarioEventos(mapaId);
            if (!evDiario.length) return "";
            return `
              <div style="display:flex; gap:6px; align-items:center; margin-bottom:10px; flex-wrap:wrap;">
                <select id="ret-diario-picker" style="flex:1; min-width:190px; padding:5px 8px; font-size:0.8rem;">
                  <option value="">— Escolher evento do Diário Biográfico (${evDiario.length}) —</option>
                  ${evDiario.map((ev) => `<option value="${ev.id}">${ev.data} · ${ev.titulo}</option>`).join("")}
                </select>
              </div>`;
          })()}
          <div class="form-grid">
            <div class="field"><label for="ret-rev-data">Data do Evento</label><input type="date" id="ret-rev-data" /></div>
            <div class="field"><label for="ret-rev-chave">Chave de Arco</label><select id="ret-rev-chave"><option value="Naibod">Naibod (0°59'08")</option><option value="Ptolomeu">Ptolomeu (1°00')</option></select></div>
            <div class="field field-full">
              <label for="ret-rev-cat">Categoria do Evento</label>
              <select id="ret-rev-cat">
                <option value="carreira">Carreira, Promoção, Concurso ou Honras (MC)</option>
                <option value="casamento">Casamento, Noivado ou União (DSC)</option>
                <option value="mudanca">Mudança de Cidade, Residência ou Imóvel (ASC)</option>
                <option value="estudos">Faculdade, Formatura ou Viagem Longa (MC)</option>
                <option value="saude">Cirurgia, Saúde ou Acidente (ASC)</option>
                <option value="luto">Luto Familiar ou Encerramento (IC)</option>
              </select>
            </div>
            <div class="field field-full"><button type="button" class="btn btn-primary" id="btn-ret-exec-reversa">⚙ Ver Horário Ideal deste Evento</button></div>
          </div>

          ${local.reversa ? `
            <div style="margin-top:12px;">
              <p class="muted" style="font-size:0.8rem; margin-bottom:6px;">Idade exata: <strong>${local.reversa.idadeExata} anos</strong> · Arco esperado: <strong>${local.reversa.arcoEsperado}°</strong></p>
              ${local.reversa.sugestoes.length ? local.reversa.sugestoes.map((s) => `
                <div class="aspect-row">
                  <div>
                    <strong>${s.horaSugerida}</strong> <span class="muted">(${s.deltaMinutos >= 0 ? `+${s.deltaMinutos}` : s.deltaMinutos} min)</span>
                    <div class="muted" style="font-size:0.75rem;">${s.aspectoExato} · ${s.angulo} ideal: ${s.grauNatalIdeal}</div>
                  </div>
                  <button type="button" class="btn btn-sm btn-ghost" data-ret-use-hora="${s.horaSugerida}">Usar no Zoom ▸</button>
                </div>`).join("") : `<p class="muted" style="font-size:0.82rem;">Nenhum aspecto partil encontrado dentro de ±15° do horário atual.</p>`}
            </div>` : ""}
        </section>

        <!-- ZOOM DE PRECISÃO EM SEGUNDOS (±2 MIN · PASSO 5S) + TOGGLE DE EVENTOS -->
        <section class="card col-6">
          <div class="card-header">
            <div>
              <span class="kicker">REFINAMENTO FINO · ±2 MINUTOS A CADA 5 SEGUNDOS</span>
              <h2 class="serif-title">Zoom de Precisão em Segundos</h2>
            </div>
          </div>
          <div class="form-grid">
            <div class="field"><label for="ret-zoom-hora">Horário Base (HH:MM:SS)</label><input type="text" id="ret-zoom-hora" value="${local.horaCentro}" placeholder="09:05:01" /></div>
            <div class="field">
              <label for="ret-zoom-submetodo">Sub-método de Animodar</label>
              <select id="ret-zoom-submetodo">
                <option value="combinado" ${local.subMetodo === "combinado" ? "selected" : ""}>Combinado (Ptolomeu + Al-Bīrūnī + Bonatti)</option>
                <option value="ptolomeu" ${local.subMetodo === "ptolomeu" ? "selected" : ""}>Apenas Ptolomeu (Sizígia)</option>
                <option value="alBiruni" ${local.subMetodo === "alBiruni" ? "selected" : ""}>Apenas Al-Bīrūnī (Lua / Fortuna)</option>
                <option value="bonatti" ${local.subMetodo === "bonatti" ? "selected" : ""}>Apenas Bonatti (Marte–Saturno)</option>
              </select>
            </div>
          </div>

          <div style="margin-top:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
              <strong style="font-size:0.82rem;">Eventos para Auditoria (marque/desmarque para testar):</strong>
              <div style="display:flex; gap:5px; flex-wrap:wrap;">
                <button type="button" class="btn btn-sm btn-ghost" id="btn-ret-puxar-diario-zoom" title="Importar todas as datas do Diário Biográfico">📥 Puxar do Diário</button>
                <button type="button" class="btn btn-sm btn-ghost" id="btn-ret-add-ev">+ Evento</button>
              </div>
            </div>
            ${local.eventosTeste.map((ev, i) => `
              <div style="display:grid; grid-template-columns:22px 135px 1fr; gap:6px; align-items:center; margin-bottom:6px;">
                <input type="checkbox" data-ret-ev-chk="${i}" ${ev.ativo ? "checked" : ""} />
                <input type="date" data-ret-ev-data="${i}" value="${ev.data}" style="padding:4px 6px; font-size:0.78rem;" />
                <input type="text" data-ret-ev-desc="${i}" value="${ev.descricao}" placeholder="Descrição do evento" style="padding:4px 6px; font-size:0.78rem;" />
              </div>`).join("")}
            <button type="button" class="btn btn-primary" style="margin-top:6px; width:100%;" id="btn-ret-exec-zoom">🔍 Rodar Zoom em Segundos (±2 min)</button>
          </div>
        </section>

        ${local.loading ? `<section class="card col-12"><p class="muted">Processando varredura fina em segundos...</p></section>` : ""}

        ${local.zoom ? `
          <section class="card col-12">
            <div class="card-header">
              <div>
                <span class="kicker">RESULTADO DO ZOOM FINO · CONSISTÊNCIA ${local.zoom.auditoriaEventos.taxaConsistencia}%</span>
                <h2 class="serif-title">Top 5 Horários em Segundos &amp; Comparativo Antes vs. Depois</h2>
              </div>
              ${local.zoom.top5[0] ? `<button type="button" class="btn btn-sm btn-primary" data-ret-aplicar="${local.zoom.top5[0].hora}">✓ Aplicar ${local.zoom.top5[0].hora} ao Mapa Natal</button>` : ""}
            </div>

            <div class="table-wrap" style="margin-bottom:14px;">
              <table class="data-table">
                <thead><tr><th>Horário</th><th>Score</th><th>ASC / Termo</th><th>MC</th><th>Almuten</th><th>Estrelas nos Ângulos</th><th>Ação</th></tr></thead>
                <tbody>
                  ${local.zoom.top5.map((c, idx) => `
                    <tr style="${idx === 0 ? "background:var(--accent-soft); font-weight:700;" : ""}">
                      <td><strong>${c.hora}</strong></td>
                      <td><span class="pill pill-ok">${c.scoreTotal}%</span></td>
                      <td>${c.asc} (Termo ${c.termoAsc})</td>
                      <td>${c.mc}</td>
                      <td>${c.almuten}</td>
                      <td style="font-size:0.76rem;">${c.estrelasAngulos.join(", ") || "—"}</td>
                      <td><button type="button" class="btn btn-sm btn-ghost" data-ret-aplicar="${c.hora}">Aplicar</button></td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>

            ${local.zoom.auditoriaEventos.divergentes.length ? `
              <div class="guide-note" style="border-left-color:var(--danger); color:var(--text-primary); margin-bottom:12px;">
                <strong>⚠ Auditoria de Outliers:</strong>
                ${local.zoom.auditoriaEventos.divergentes.map((dv) => `<div style="font-size:0.8rem; margin-top:3px;">• <strong>${dv.evento}</strong> (score ${dv.score}%): ${dv.sugestao}</div>`).join("")}
              </div>` : ""}

            ${local.zoom.comparativo ? `
              <h3 class="qe-heading">Comparativo Antes vs. Depois (${local.zoom.comparativo.original.hora} → ${local.zoom.comparativo.retificado.hora})</h3>
              <div class="table-wrap">
                <table class="data-table">
                  <thead><tr><th>Parâmetro</th><th>Horário Original</th><th>Horário Retificado</th></tr></thead>
                  <tbody>
                    ${local.zoom.comparativo.tabela.map((r) => `
                      <tr style="${r.mudou ? "background:rgba(16,185,129,0.10);" : ""}">
                        <td><strong>${r.parametro}</strong></td>
                        <td>${r.original}</td>
                        <td><strong>${r.retificado}</strong> ${r.mudou ? `<span class="pill pill-ok">Mudou</span>` : ""}</td>
                      </tr>`).join("")}
                  </tbody>
                </table>
              </div>` : ""}
          </section>` : ""}
      </div>`;
  }

  function init() {
    if (local.bound) return;
    local.bound = true;

    document.addEventListener("change", (e) => {
      if (!e.target.closest("#ret-extra-root")) return;
      if (e.target.id === "ret-diario-picker") {
        const { mapaId } = getActiveContext();
        const found = readDiarioEventos(mapaId).find((ev) => String(ev.id) === String(e.target.value));
        if (found) {
          const inpData = document.getElementById("ret-rev-data");
          const inpCat = document.getElementById("ret-rev-cat");
          if (inpData) inpData.value = found.data;
          if (inpCat) inpCat.value = inferCategoriaFromTitle(found.titulo);
        }
        return;
      }
      if (e.target.dataset.retEvChk !== undefined) local.eventosTeste[Number(e.target.dataset.retEvChk)].ativo = e.target.checked;
      if (e.target.dataset.retEvData !== undefined) local.eventosTeste[Number(e.target.dataset.retEvData)].data = e.target.value;
      if (e.target.dataset.retEvDesc !== undefined) local.eventosTeste[Number(e.target.dataset.retEvDesc)].descricao = e.target.value;
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest("#ret-extra-root")) return;
      if (e.target.id === "btn-ret-exec-reversa") { executarReversa(); return; }
      if (e.target.id === "btn-ret-exec-zoom") { executarZoom(); return; }
      if (e.target.id === "btn-ret-puxar-diario-rev" || e.target.id === "btn-ret-puxar-diario-zoom") {
        const { mapaId } = getActiveContext();
        const evs = readDiarioEventos(mapaId);
        if (!evs.length) {
          alert("Nenhum evento salvo no Diário Biográfico para este mapa. Abra ⏳ Horária → 📅 Diário Biográfico para cadastrar datas marcantes.");
          return;
        }
        if (e.target.id === "btn-ret-puxar-diario-rev") {
          const primeiro = evs[0];
          const inpData = document.getElementById("ret-rev-data");
          const inpCat = document.getElementById("ret-rev-cat");
          const picker = document.getElementById("ret-diario-picker");
          if (inpData) inpData.value = primeiro.data;
          if (inpCat) inpCat.value = inferCategoriaFromTitle(primeiro.titulo);
          if (picker) picker.value = primeiro.id;
        }
        // Importa todos para a lista de auditoria do Zoom sem duplicar datas+títulos
        const existentes = new Set(local.eventosTeste.map((x) => `${x.data}__${x.descricao}`));
        const limpos = local.eventosTeste.filter((x) => x.data);
        let importados = 0;
        for (const ev of evs) {
          const k = `${ev.data}__${ev.titulo}`;
          if (!existentes.has(k)) {
            limpos.push({ id: ev.id || Date.now() + importados, ativo: true, data: ev.data, descricao: ev.titulo });
            importados++;
          }
        }
        if (limpos.length) local.eventosTeste = limpos;
        renderIntoHost();
        if (e.target.id === "btn-ret-puxar-diario-rev") {
          const primeiro = evs[0];
          const inpData = document.getElementById("ret-rev-data");
          const inpCat = document.getElementById("ret-rev-cat");
          const picker = document.getElementById("ret-diario-picker");
          if (inpData) inpData.value = primeiro.data;
          if (inpCat) inpCat.value = inferCategoriaFromTitle(primeiro.titulo);
          if (picker) picker.value = primeiro.id;
        }
        return;
      }
      if (e.target.id === "btn-ret-add-ev") {
        local.eventosTeste.push({ id: Date.now(), ativo: true, data: "", descricao: `Evento ${local.eventosTeste.length + 1}` });
        renderIntoHost();
        return;
      }
      const btnUse = e.target.closest("[data-ret-use-hora]");
      if (btnUse) {
        local.horaCentro = btnUse.dataset.retUseHora;
        renderIntoHost();
        return;
      }
      const btnAp = e.target.closest("[data-ret-aplicar]");
      if (btnAp) { aplicarHorario(btnAp.dataset.retAplicar); }
    });

    const main = document.getElementById("main-content");
    if (!main) return;
    const obs = new MutationObserver(() => {
      const { tab, mapaId } = getActiveContext();
      if (tab === "retificacao" && mapaId && !document.getElementById("ret-extra-host")) {
        if (local.mapaId !== mapaId || !local.diag) carregarDiagnostico(mapaId);
        else renderIntoHost();
      }
    });
    obs.observe(main, { childList: true });
  }

  window.addEventListener("DOMContentLoaded", init);
  return { refresh: () => { const c = getActiveContext(); if (c.mapaId) carregarDiagnostico(c.mapaId); } };
})();