window.RevolucaoLunarUI = (() => {
  const local = {
    cacheKey: null,
    dados: null,
    loading: false,
    viewMode: "roda", // roda | dupla
    offsetDays: 0,
    host: null,
    mapaId: null,
    baseDate: null
  };

  function shiftIsoDate(iso, days) {
    const d = new Date(`${iso || new Date().toISOString().slice(0, 10)}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  }

  async function fetchLunarReturn(mapaId, dateStr) {
    const key = `${mapaId}_${dateStr}`;
    if (local.cacheKey === key && (local.dados || local.loading)) {
      draw();
      return;
    }
    local.cacheKey = key;
    local.loading = true;
    draw();
    try {
      const res = await fetch(`/api/mapas/${encodeURIComponent(mapaId)}/revolucao-lunar?data=${encodeURIComponent(dateStr)}`);
      const json = await res.json();
      local.dados = res.ok && json.ok ? json : { erro: json.error || "Erro ao calcular Revolução Lunar." };
    } catch (err) {
      local.dados = { erro: err.message };
    }
    local.loading = false;
    draw();
  }

  function draw() {
    const el = local.host;
    if (!el) return;

    if (local.loading) {
      el.innerHTML = `<section class="card col-12"><p class="muted">Calculando Revolução Lunar Mensal (al-Taḥwīl al-Shahrī)...</p></section>`;
      return;
    }
    if (!local.dados || local.dados.erro) {
      el.innerHTML = `<section class="card col-12"><p style="color:var(--danger);">${local.dados?.erro || "Sem dados de Revolução Lunar."}</p></section>`;
      return;
    }

    const d = local.dados;
    const theme = window.State?.theme || "dark";
    let svgHtml = "";
    if (window.ChartWheel) {
      svgHtml = local.viewMode === "dupla"
        ? window.ChartWheel.buildBiWheelSVG(d.chartNatal, d.chartRL, { theme, size: 390 })
        : window.ChartWheel.buildWholeSignDiagramSVG({ ...d.chartRL, nomeMapa: `RL ${d.dataInicioBR}` }, { theme });
    }

    el.innerHTML = `
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">AL-TAḤWĪL AL-SHAHRĪ · RETORNO LUNAR MENSAL (~27,3 DIAS)</span>
            <h2 class="serif-title">Revolução Lunar Mensal (${d.dataInicioBR} a ${d.dataFimBR})</h2>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            <button type="button" class="btn btn-sm btn-ghost" id="btn-rl-prev">← Ciclo Anterior</button>
            <button type="button" class="btn btn-sm btn-ghost" id="btn-rl-atual">Ciclo da Data</button>
            <button type="button" class="btn btn-sm btn-ghost" id="btn-rl-next">Próximo Ciclo →</button>
            <span class="pill pill-ok">Seita ${d.seitaRL}</span>
          </div>
        </div>

        <div class="guide-note module-intro-box">
          <strong>Síntese do Mês Lunar (${d.dataInicioBR} às ${d.horaInicioBR}):</strong> ${d.sinteseMensal}
        </div>

        ${(d.ordemPrioridade || []).length ? `
          <div class="interp-item" style="margin-bottom:14px; border-left:3px solid var(--accent);">
            <strong style="color:var(--accent-strong);">Ordem de Prioridade na Revolução Lunar (Os 4 Fatores que Mandam no Mês)</strong>
            ${d.ordemPrioridade.map((f) => `<p style="margin-top:5px; font-size:0.81rem; line-height:1.46;"><strong>${f.ordem}. ${f.titulo}:</strong> ${f.texto}</p>`).join("")}
          </div>` : ""}

        <div class="angles-grid" style="margin-bottom:14px;">
          <div class="angle-box"><span class="kicker">ASC da Revolução Lunar</span><strong>${d.ascRL} (Casa ${d.ascRLNaCasaNatal} natal)</strong></div>
          <div class="angle-box"><span class="kicker">Regente do Mês Lunar</span><strong>${d.regenteAscRL} (Casa ${d.regenteAscRLCasa} RL)</strong></div>
          <div class="angle-box"><span class="kicker">Senhor do Ano na RL</span><strong>${d.senhorAno} · ${d.senhorAnoPosRL} (C.${d.senhorAnoCasaRL} RL)</strong></div>
          <div class="angle-box"><span class="kicker">Lua no Retorno</span><strong>${d.luaRLPos} (Casa ${d.luaRLCasa} RL)</strong></div>
        </div>

        <div class="qe-grid-2" style="align-items:start;">
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <span class="kicker">MAPA DA REVOLUÇÃO LUNAR</span>
              <div class="subtabs">
                <button type="button" class="btn btn-sm ${local.viewMode === "roda" ? "btn-primary" : "btn-ghost"}" data-rl-view="roda">Signos Inteiros</button>
                <button type="button" class="btn btn-sm ${local.viewMode === "dupla" ? "btn-primary" : "btn-ghost"}" data-rl-view="dupla">Roda Dupla (RL × Natal)</button>
              </div>
            </div>
            <div style="max-width:440px; margin:0 auto;">${svgHtml}</div>
          </div>

          <div>
            <h3 class="qe-heading" style="margin-top:0;">Planetas na Revolução Lunar (Casa RL / Casa Natal)</h3>
            <div class="table-wrap">
              <table class="data-table" style="font-size:0.8rem;">
                <thead><tr><th>Planeta</th><th>Posição RL</th><th>Casa RL / Natal</th><th>Dignidades</th></tr></thead>
                <tbody>
                  ${(d.planetasRL || []).map((p) => `
                    <tr style="${p.angularRL ? "background:var(--accent-soft);" : ""}">
                      <td><strong>${p.nome}</strong>${p.angularRL ? " ★" : ""}</td>
                      <td style="white-space:nowrap;">${p.formatado}${p.retrograde ? " ℞" : ""}</td>
                      <td>C.${p.casaRL} / C.${p.casaNoNatal}</td>
                      <td>${p.dignidades}</td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>

            ${d.luaRetornoAnalise ? `
              <div class="interp-item" style="margin-top:12px;">
                <strong>1. Posição da Lua de Retorno (Casa ${d.luaRetornoAnalise.casaRL} RL · Dignidade Natal: ${d.luaRetornoAnalise.dignidadeNatal})</strong>
                <p style="margin-top:4px; font-size:0.81rem; line-height:1.48;">${d.luaRetornoAnalise.resumoInterpretativo || `A Lua retorna ao grau natal mantendo sua dignidade essencial, ativando a Casa ${d.luaRetornoAnalise.casaRL} da RL (${d.luaRetornoAnalise.temaCasaRL}).`}</p>
                ${(d.luaRetornoAnalise.separativos || []).length ? `
                  <div style="margin-top:8px;">
                    <strong style="font-size:0.79rem; color:var(--accent-strong);">Aspectos Separativos (impulso recente já em curso):</strong>
                    ${d.luaRetornoAnalise.separativos.map((a) => `<div style="margin-top:4px; font-size:0.8rem; line-height:1.45;">• <strong>${a.titulo || a.planeta}:</strong> ${a.interpretacao || a.texto}</div>`).join("")}
                  </div>` : ""}
                ${(d.luaRetornoAnalise.aplicativos || []).length ? `
                  <div style="margin-top:8px;">
                    <strong style="font-size:0.79rem; color:var(--accent-strong);">Aspectos Aplicativos (o que se desenrola nas próximas semanas):</strong>
                    ${d.luaRetornoAnalise.aplicativos.map((a) => `<div style="margin-top:4px; font-size:0.8rem; line-height:1.45;">• <strong>${a.titulo || a.planeta}:</strong> ${a.interpretacao || a.texto}</div>`).join("")}
                  </div>` : ""}
              </div>` : ""}

            ${d.destaquesAngulares ? `
              <div class="interp-item" style="margin-top:10px;">
                <strong>2. Senhor do Ano &amp; Planetas nos Ângulos (Casas 1, 10, 7, 4)</strong>
                <p style="margin-top:4px; font-size:0.81rem;"><strong>Senhor do Ano (${d.destaquesAngulares.senhorAno}):</strong> atua na <strong>Casa ${d.destaquesAngulares.senhorAnoCasaRL} da RL</strong> (${d.destaquesAngulares.senhorAnoTema})${d.destaquesAngulares.senhorAnoAngular ? " — em casa angular de alto destaque!" : "."}${d.destaquesAngulares.regenteRS ? ` · <strong>Regente da RS (${d.destaquesAngulares.regenteRS}):</strong> Casa ${d.destaquesAngulares.regenteRSCasaRL} da RL.` : ""}</p>
                ${(d.destaquesAngulares.angulares || []).length ? `<p style="margin-top:4px; font-size:0.8rem;"><strong>Agentes Angulares na RL:</strong> ${d.destaquesAngulares.angulares.map((p) => `${p.nome} (C.${p.casaRL}${p.pertoCuspide ? `, junto ao ${p.anguloProximo}` : ""})`).join(" · ")}</p>` : ""}
              </div>` : ""}

            ${(d.sobreposicoes || []).length ? `
              <div class="interp-item" style="margin-top:10px;">
                <strong>3. Sobreposições Exatas (RL × Natal &amp; Revolução Solar · orbe ≤ 2°–3°)</strong>
                ${d.sobreposicoes.map((s) => `<p style="margin-top:4px; font-size:0.81rem;">★ ${s}</p>`).join("")}
              </div>` : ""}
          </div>
        </div>

        ${(d.cronologiaInterna || []).length ? `
          <div style="margin-top:16px; padding-top:14px; border-top:1px solid var(--border);">
            <span class="kicker">CRONOLOGIA INTERNA DO MÊS (~27,3 DIAS)</span>
            <h3 class="qe-heading" style="margin:2px 0 6px;">Movimento da Lua na Revolução Lunar (${d.cronologiaInterna.length} gatilhos)</h3>
            <p class="muted" style="font-size:0.8rem; margin:0 0 10px;">Datas exatas em que a Lua em trânsito cruza os ângulos da Revolução Lunar (ASC, MC, DSC, IC) ou ativa por conjunção, quadratura ou oposição os planetas em destaque do mês.</p>
            <div class="table-wrap card-scroll" style="max-height:320px;">
              <table class="data-table" style="font-size:0.79rem;">
                <thead><tr><th>Data &amp; Hora</th><th>Lua em Trânsito</th><th>Gatilho</th><th>Destaque</th><th>Leitura Prática</th></tr></thead>
                <tbody>
                  ${d.cronologiaInterna.map((ev) => `
                    <tr style="${ev.tipo === "angulo" ? "background:var(--accent-soft);" : ""}">
                      <td style="white-space:nowrap;"><strong>${ev.dataBR}</strong> <span class="muted">${ev.horaBR}</span></td>
                      <td style="white-space:nowrap;">${ev.luaPos}</td>
                      <td style="white-space:nowrap;"><strong>${ev.simbolo} ${ev.alvo}</strong></td>
                      <td><span class="pill ${ev.prioridade === "alta" ? "pill-ok" : (ev.prioridade === "cautela" ? "pill-warn" : "")}">${ev.prioridadeLabel || ev.papel}</span><div class="muted" style="font-size:0.71rem; margin-top:2px;">${ev.papel}</div></td>
                      <td>${window.sanitizeAstroText ? window.sanitizeAstroText(ev.descricao) : ev.descricao}</td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>` : ""}
      </section>
    `;

    el.querySelector("#btn-rl-prev")?.addEventListener("click", () => {
      local.offsetDays -= 28;
      fetchLunarReturn(local.mapaId, shiftIsoDate(local.baseDate, local.offsetDays));
    });
    el.querySelector("#btn-rl-atual")?.addEventListener("click", () => {
      local.offsetDays = 0;
      fetchLunarReturn(local.mapaId, local.baseDate);
    });
    el.querySelector("#btn-rl-next")?.addEventListener("click", () => {
      local.offsetDays += 28;
      fetchLunarReturn(local.mapaId, shiftIsoDate(local.baseDate, local.offsetDays));
    });
    el.querySelectorAll("[data-rl-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        local.viewMode = btn.dataset.rlView;
        draw();
      });
    });
  }

  function mount(hostEl, mapaId, dataRef) {
    if (!hostEl || !mapaId) return;
    local.host = hostEl;
    const base = dataRef || new Date().toISOString().slice(0, 10);
    if (local.mapaId !== mapaId || local.baseDate !== base) {
      local.mapaId = mapaId;
      local.baseDate = base;
      local.offsetDays = 0;
    }
    fetchLunarReturn(mapaId, shiftIsoDate(local.baseDate, local.offsetDays));
  }

  return { mount };
})();
