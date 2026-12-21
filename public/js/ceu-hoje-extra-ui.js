window.CeuHojeExtraUI = (() => {
  const local = {
    cacheKey: null,
    dados: null,
    loading: false,
    dataCustomIso: "",
    filtroHora: "todas", // todas | beneficas | mercurio_sol | lua_lentos
    abaHoras: "diurnas", // diurnas | noturnas | todas
    bound: false
  };

  function getCtx() {
    const tab = document.querySelector(".tab-btn.active")?.dataset.tab;
    const mapaId = document.getElementById("select-mapa-ativo")?.value;
    const inputDt = document.getElementById("input-data-hoje")?.value || "";
    const dataIso = local.dataCustomIso || (inputDt ? new Date(inputDt).toISOString() : "");
    return { tab, mapaId, dataIso };
  }

  function ensureHost() {
    const main = document.getElementById("main-content");
    if (!main) return null;
    let host = document.getElementById("hoje-extra-host");
    if (!host) {
      host = document.createElement("div");
      host.id = "hoje-extra-host";
      host.style.display = "contents";
      main.appendChild(host);
    }
    return host;
  }

  async function carregar(mapaId, dataIso) {
    const key = `${mapaId}_${dataIso || "now"}`;
    if (local.cacheKey === key && (local.dados || local.loading)) return;
    local.cacheKey = key;
    local.loading = true;
    renderIntoHost();
    try {
      const q = dataIso ? `?data=${encodeURIComponent(dataIso)}` : "";
      const res = await fetch(`/api/mapas/${mapaId}/ceu-hoje-extra${q}`);
      local.dados = res.ok ? await res.json() : null;
    } catch (_) {
      local.dados = null;
    }
    local.loading = false;
    renderIntoHost();
  }

  function renderIntoHost() {
    const { tab, mapaId } = getCtx();
    if (tab !== "hoje" || !mapaId) return;
    const host = ensureHost();
    if (!host) return;

    if (local.loading) {
      host.innerHTML = `<section class="card col-12"><p class="muted">Carregando boletim em tempo real (24 Horas Planetárias, Relógio da Lua 24h e Trânsitos Priorizados)...</p></section>`;
      return;
    }

    const d = local.dados;
    if (!d) return;

    const ha = d.horaAtual || {};
    const cl = d.climaLunar || {};
    const horasFonte = local.abaHoras === "diurnas"
      ? (d.horasDiurnas || [])
      : local.abaHoras === "noturnas"
        ? (d.horasNoturnas || [])
        : [...(d.horasDiurnas || []), ...(d.horasNoturnas || [])];

    const horasFiltradas = horasFonte.filter((h) => {
      if (local.filtroHora === "beneficas") return ["Vênus", "Júpiter"].includes(h.planeta);
      if (local.filtroHora === "mercurio_sol") return ["Mercúrio", "Sol"].includes(h.planeta);
      if (local.filtroHora === "lua_lentos") return ["Lua", "Saturno", "Marte"].includes(h.planeta);
      return true;
    });

    host.innerHTML = `
      <div id="hoje-extra-root" style="display:contents;">
        <!-- BLOCO 1 & 2: CONTROLE RÁPIDO + 4 CARDS ESTADO DO CÉU AGORA -->
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">BOLETIM METEOROLÓGICO CELESTE · AL-ʿUBŪR WA-L-SĀʿĀT</span>
              <h2 class="serif-title">Estado do Céu Agora — ${d.dataLocal} (${d.localizacao.cidade})</h2>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn-sm btn-ghost" data-hj-shift="-1">← −1 Dia</button>
              <button type="button" class="btn btn-sm btn-primary" data-hj-shift="0">⏱ Agora (Tempo Real)</button>
              <button type="button" class="btn btn-sm btn-ghost" data-hj-shift="1">+1 Dia →</button>
            </div>
          </div>

          <div class="angles-grid" style="margin-bottom:12px;">
            <div class="angle-box">
              <span class="kicker">1. DIA &amp; HORA PLANETÁRIA</span>
              <strong>Dia de ${d.regenteDia} · Hora de ${ha.planeta || "—"}</strong>
              <span class="muted" style="font-size:0.75rem;">${ha.inicio || "—"}–${ha.fim || "—"} · Próxima: ${d.proximaHora?.planeta || "—"}</span>
              <div style="height:6px; background:var(--bg-elevated); border-radius:99px; overflow:hidden; margin-top:6px; border:1px solid var(--border);">
                <div style="width:${ha.progressoPct || 50}%; height:100%; background:var(--accent);"></div>
              </div>
            </div>

            <div class="angle-box">
              <span class="kicker">2. CLIMA LUNAR &amp; MANSÃO</span>
              <strong>${cl.fase} (${cl.iluminacaoPct}%) · ${cl.posicao}</strong>
              <span class="muted" style="font-size:0.75rem;">Mansão #${cl.mansao?.numero} ${cl.mansao?.nome}</span>
              <div style="font-size:0.74rem; margin-top:4px;">${cl.statusBadge?.texto || ""}</div>
            </div>

            <div class="angle-box">
              <span class="kicker">3. DIGNIDADES &amp; ALERTAS (AL-AḤWĀL)</span>
              <div style="font-size:0.77rem; margin-top:2px;"><strong>Fortes:</strong> ${(d.condicoesDia?.fortesHoje || []).join(", ") || "Nenhum"}</div>
              <div style="font-size:0.76rem; color:var(--danger); margin-top:3px;"><strong>Alertas:</strong> ${(d.condicoesDia?.alertasHoje || []).join(" · ") || "Sem retrógrados/combustos"}</div>
            </div>

            <div class="angle-box">
              <span class="kicker">4. MANSÃO #${cl.mansao?.numero} · GUIA RÁPIDO</span>
              <div style="font-size:0.77rem;"><strong>Favorece:</strong> ${cl.mansao?.favorece}</div>
              <div style="font-size:0.76rem; margin-top:3px;" class="muted"><strong>Evitar:</strong> ${cl.mansao?.evitar}</div>
            </div>
          </div>

          <div class="guide-note" style="margin:0; color:var(--text-primary);">
            <strong>Clima Geral do Dia:</strong> ${d.sinteseDia}
          </div>
        </section>

        <!-- BLOCO 3: TABELA FILTRÁVEL DAS 24 HORAS PLANETÁRIAS -->
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">AL-SĀʿĀT AL-FALAKIYYA · SOL ${d.nascerSol}–${d.porSol}</span>
              <h2 class="serif-title">24 Horas Planetárias do Dia (Filtro por Objetivo)</h2>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn-sm ${local.abaHoras === "diurnas" ? "btn-primary" : "btn-ghost"}" data-hj-hper="diurnas">12 Diurnas</button>
              <button type="button" class="btn btn-sm ${local.abaHoras === "noturnas" ? "btn-primary" : "btn-ghost"}" data-hj-hper="noturnas">12 Noturnas</button>
              <button type="button" class="btn btn-sm ${local.abaHoras === "todas" ? "btn-primary" : "btn-ghost"}" data-hj-hper="todas">Todas (24h)</button>
              <select id="hj-filtro-planeta" style="padding:4px 8px; font-size:0.8rem;">
                <option value="todas" ${local.filtroHora === "todas" ? "selected" : ""}>Todos os Planetas</option>
                <option value="beneficas" ${local.filtroHora === "beneficas" ? "selected" : ""}>Apenas Vênus &amp; Júpiter (Afeto/Finanças)</option>
                <option value="mercurio_sol" ${local.filtroHora === "mercurio_sol" ? "selected" : ""}>Apenas Mercúrio &amp; Sol (Mensagens/Carreira)</option>
                <option value="lua_lentos" ${local.filtroHora === "lua_lentos" ? "selected" : ""}>Lua, Saturno &amp; Marte</option>
              </select>
            </div>
          </div>

          <div class="table-wrap card-scroll" style="max-height:300px;">
            <table class="data-table">
              <thead><tr><th>Hora</th><th>Início – Fim</th><th>Regente</th><th>Dignidade Hoje</th><th>Atividades Favorecidas</th></tr></thead>
              <tbody>
                ${horasFiltradas.map((h) => `
                  <tr style="${h.active ? "background:var(--accent-soft); border-left:3px solid var(--accent); font-weight:700;" : ""}">
                    <td>${h.numero}ª (${h.periodo})</td>
                    <td>${h.inicio} – ${h.fim}</td>
                    <td>${h.planeta} ${h.active ? `<span class="pill pill-ok">HORA ATUAL</span>` : ""}</td>
                    <td><span class="pill">${h.dignidadeHoje}</span></td>
                    <td style="font-size:0.79rem;">${h.recomendacao}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </section>

        <!-- BLOCO 4: TRÂNSITOS PESSOAIS PRIORIZADOS (APLICATIVO VS SEPARATIVO) -->
        <section class="card col-7">
          <div class="card-header">
            <div>
              <span class="kicker">PRIORIDADE TRADICIONAL · SENHOR DO ANO (${d.senhorAno || "—"}) &amp; ALMUTEN (${d.almutenFiguris || "—"})</span>
              <h2 class="serif-title">Trânsitos Pessoais Hoje (${(d.transitosPessoais || []).length})</h2>
            </div>
          </div>
          <div class="card-scroll" style="max-height:340px;">
            ${(d.transitosPessoais || []).length ? d.transitosPessoais.map((t) => `
              <div class="aspect-row" style="align-items:flex-start;">
                <div>
                  <strong>${t.planetaTransito} (C.${t.casaNatalTransito} natal) ${t.glyph} ${t.aspecto} ${t.alvoNatal}</strong>
                  <div class="muted" style="font-size:0.76rem; margin-top:2px;">
                    ${t.movimento} · Orbe ${t.orbe}°
                    ${t.tagsDestaque.length ? ` · ${t.tagsDestaque.map((tg) => `<span class="pill ${tg.includes("COMANDANTE") || tg.includes("Partil") ? "pill-ok" : ""}">${tg}</span>`).join(" ")}` : ""}
                  </div>
                </div>
                <span class="pill ${t.aplicativo ? "pill-ok" : ""}">${t.aplicativo ? "↑ Aplic." : "↓ Separ."}</span>
              </div>`).join("") : `<p class="muted">Nenhum trânsito exato (≤ 1.2° rápidos / ≤ 2.2° lentos) sobre seus pontos natais neste instante.</p>`}
          </div>
        </section>

        <!-- BLOCO 5: RELÓGIO DA LUA 24H & ASPECTOS MUNDANOS -->
        <section class="card col-5">
          <div class="card-header">
            <div>
              <span class="kicker">RELÓGIO DO DIA · PRÓXIMAS 24 HORAS</span>
              <h2 class="serif-title">Aspectos da Lua (24h) &amp; Céu Mundano</h2>
            </div>
          </div>
          <h3 class="qe-heading">Próximos Aspectos da Lua (24h)</h3>
          <div class="card-scroll" style="max-height:150px; margin-bottom:10px;">
            ${(cl.eventos24h || []).length ? cl.eventos24h.map((e) => `
              <div class="aspect-row">
                <span><strong>Lua ${e.glyph} ${e.aspecto} ${e.planeta}</strong> <span class="muted">(${e.grauEncontro})</span></span>
                <span class="pill">em ${e.emHoras}h</span>
              </div>`).join("") : `<p class="muted" style="font-size:0.8rem;">Sem aspectos ptolomaicos exatos da Lua nas próximas 24 horas.</p>`}
          </div>

          <h3 class="qe-heading">Aspectos entre Planetas no Céu Hoje</h3>
          <div class="card-scroll" style="max-height:150px;">
            ${(d.aspectosMundanos || []).length ? d.aspectosMundanos.map((a) => `
              <div class="aspect-row">
                <span><strong>${a.p1}</strong> ${a.glyph} ${a.aspecto} <strong>${a.p2}</strong></span>
                <span class="pill ${a.tipo === "tens" ? "pill-warn" : "pill-ok"}">${a.orbe}°</span>
              </div>`).join("") : `<p class="muted" style="font-size:0.8rem;">Sem aspectos mundanos estreitos (≤ 3°) hoje.</p>`}
          </div>
        </section>

        <!-- BLOCO 6: CALENDÁRIO ANUAL MUNDANO (ABŪ MAʿSHAR) -->
        ${d.calendarioMundanoAnual ? `
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">ABŪ MAʿSHAR · DE MAGNIS CONIUNCTIONIBUS · ANO ${d.calendarioMundanoAnual.ano}</span>
              <h2 class="serif-title">Calendário Anual Mundano: Retrogradações, 4 Ingressos &amp; Grande Conjunção</h2>
            </div>
            <span class="pill">Júpiter–Saturno: ${d.calendarioMundanoAnual.grandeConjuncao.distanciaAtual}</span>
          </div>
          <div class="guide-note" style="color:var(--text-primary); margin-bottom:12px;">
            <strong>Ciclo da Grande Conjunção:</strong> ${d.calendarioMundanoAnual.grandeConjuncao.cicloVigente} · <strong>Fase atual:</strong> ${d.calendarioMundanoAnual.grandeConjuncao.faseCiclo} · <strong>Próxima:</strong> ${d.calendarioMundanoAnual.grandeConjuncao.proximaConjuncao}.
          </div>
          <div class="qe-grid-2">
            <div>
              <h3 class="qe-heading">Janelas de Retrogradação em ${d.calendarioMundanoAnual.ano} (Mercúrio, Vênus e Marte)</h3>
              <div class="table-wrap">
                <table class="data-table" style="font-size:0.79rem;">
                  <thead><tr><th>Planeta</th><th>Início</th><th>Fim</th><th>Signos</th></tr></thead>
                  <tbody>
                    ${(d.calendarioMundanoAnual.retrogradacoes || []).length
                      ? d.calendarioMundanoAnual.retrogradacoes.map((r) => `
                        <tr>
                          <td><strong>${r.planeta} ℞</strong></td>
                          <td style="white-space:nowrap;">${r.inicioBR}</td>
                          <td style="white-space:nowrap;">${r.fimBR}</td>
                          <td>${r.signos}</td>
                        </tr>`).join("")
                      : `<tr><td colspan="4" class="muted">Sem janelas registradas neste ano.</td></tr>`}
                  </tbody>
                </table>
              </div>
            </div>
            <div>
              <h3 class="qe-heading">Os 4 Ingressos Sazonais do Sol (${d.calendarioMundanoAnual.ano})</h3>
              <div class="table-wrap">
                <table class="data-table" style="font-size:0.79rem;">
                  <thead><tr><th>Ingresso Sazonal</th><th>Data</th><th>Hora (UTC)</th></tr></thead>
                  <tbody>
                    ${(d.calendarioMundanoAnual.ingressos || []).map((ig) => `
                      <tr>
                        <td><strong>${ig.nome}</strong></td>
                        <td style="white-space:nowrap;">${ig.dataBR}</td>
                        <td style="white-space:nowrap;">${ig.horaUtc}</td>
                      </tr>`).join("")}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>` : ""}
      </div>`;
  }

  function init() {
    if (local.bound) return;
    local.bound = true;

    document.addEventListener("change", (e) => {
      if (e.target.id === "hj-filtro-planeta") {
        local.filtroHora = e.target.value;
        renderIntoHost();
      }
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest("#hoje-extra-root")) return;

      const perBtn = e.target.closest("[data-hj-hper]");
      if (perBtn) {
        local.abaHoras = perBtn.dataset.hjHper;
        renderIntoHost();
        return;
      }

      const shiftBtn = e.target.closest("[data-hj-shift]");
      if (shiftBtn) {
        const delta = Number(shiftBtn.dataset.hjShift);
        const { mapaId } = getCtx();
        if (delta === 0) {
          local.dataCustomIso = "";
        } else {
          const base = local.dataCustomIso ? new Date(local.dataCustomIso) : new Date();
          local.dataCustomIso = new Date(base.getTime() + delta * 86400000).toISOString();
        }
        local.cacheKey = null;
        if (mapaId) carregar(mapaId, local.dataCustomIso);
      }
    });

    const main = document.getElementById("main-content");
    if (!main) return;
    const obs = new MutationObserver(() => {
      const { tab, mapaId, dataIso } = getCtx();
      if (tab === "hoje" && mapaId && !document.getElementById("hoje-extra-host")) {
        carregar(mapaId, dataIso);
        renderIntoHost();
      }
    });
    obs.observe(main, { childList: true });
  }

  window.addEventListener("DOMContentLoaded", init);
  return { refresh: () => { local.cacheKey = null; const c = getCtx(); if (c.mapaId) carregar(c.mapaId, c.dataIso); } };
})();