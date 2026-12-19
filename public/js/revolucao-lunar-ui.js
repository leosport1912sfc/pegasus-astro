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

            ${(d.sobreposicoes || []).length ? `
              <div class="interp-item" style="margin-top:12px;">
                <strong>Sobreposições Exatas (RL × Mapa Natal)</strong>
                ${d.sobreposicoes.map((s) => `<p style="margin-top:4px; font-size:0.81rem;">★ ${s}</p>`).join("")}
              </div>` : ""}
          </div>
        </div>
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
