window.PrevisoesExtraUI = (() => {
  const local = {
    cacheKey: null,
    dados: null,
    loading: false,
    temaFiltro: "todos", // todos | carreira | relacionamentos | saude
    bound: false
  };

  function getActiveContext() {
    const tab = document.querySelector(".tab-btn.active")?.dataset.tab;
    const mapaId = document.getElementById("select-mapa-ativo")?.value;
    const dataRef = document.getElementById("input-data-previsoes")?.value || new Date().toISOString().slice(0, 10);
    return { tab, mapaId, dataRef };
  }

  async function fetchExtra(mapaId, dataRef) {
    const key = `${mapaId}_${dataRef}`;
    if (local.cacheKey === key && (local.dados || local.loading)) return;
    local.cacheKey = key;
    local.loading = true;
    renderIntoHost();
    try {
      const res = await fetch(`/api/mapas/${mapaId}/previsoes-extra?data=${encodeURIComponent(dataRef)}`);
      local.dados = res.ok ? await res.json() : null;
    } catch (_) {
      local.dados = null;
    }
    local.loading = false;
    renderIntoHost();
  }

  function ensureHost() {
    const main = document.getElementById("main-content");
    if (!main) return null;
    let host = document.getElementById("prev-extra-host");
    if (!host) {
      host = document.createElement("div");
      host.id = "prev-extra-host";
      host.style.display = "contents";
      main.appendChild(host);
    }
    return host;
  }

  function renderIntoHost() {
    const { tab, mapaId, dataRef } = getActiveContext();
    if (tab !== "previsoes" || !mapaId) return;
    const host = ensureHost();
    if (!host) return;

    if (local.loading) {
      host.innerHTML = `<section class="card col-12"><p class="muted">Carregando Profecções Múltiplas, Liberação Zodiacal, Eclipses e Selos de Convergência...</p></section>`;
      return;
    }

    const d = local.dados;
    if (!d) {
      host.innerHTML = "";
      return;
    }

    const pm = d.profeccoesMultiplas || {};
    const zrEsp = d.liberacaoZodiacal?.espirito || {};
    const zrFort = d.liberacaoZodiacal?.fortuna || {};

    const renderZRBlock = (titulo, zr) => `
      <div class="qe-card">
        <h4>${titulo}</h4>
        <p style="font-size:0.82rem;">
          <strong>Nível 1 (Anos):</strong> ${zr.l1Ativo ? `${zr.l1Ativo.signo} (${zr.l1Ativo.regente}) · ${zr.l1Ativo.inicio} a ${zr.l1Ativo.fim}${zr.l1Ativo.culminacao ? " · ★ Culminação" : ""}` : "—"}
        </p>
        <p style="font-size:0.82rem; margin-top:4px;">
          <strong>Nível 2 (Meses):</strong> ${zr.l2Ativo ? `${zr.l2Ativo.signo} (${zr.l2Ativo.regente}) · ${zr.l2Ativo.inicio} a ${zr.l2Ativo.fim}${zr.l2Ativo.culminacao ? " · ★ Culminação" : ""}${zr.l2Ativo.loosingOfBond ? " · 🔓 Afrouxamento de Vínculos" : ""}` : "—"}
        </p>
        <div class="table-wrap" style="margin-top:8px;">
          <table class="data-table">
            <thead><tr><th>Nível 2</th><th>Início</th><th>Fim</th><th>Marco</th></tr></thead>
            <tbody>
              ${(zr.l2Proximos || []).map((l2) => `
                <tr style="${l2.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}">
                  <td>${l2.signo} (${l2.regente})</td>
                  <td>${l2.inicio}</td>
                  <td>${l2.fim}</td>
                  <td>${l2.loosingOfBond ? `<span class="pill pill-warn">Loosing of Bond</span>` : l2.culminacao ? `<span class="pill pill-ok">★ Culminação</span>` : l2.ativo ? `<span class="pill">Ativo</span>` : "—"}</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>`;

    const mesesDin = d.mesesDinamicos || [];

    host.innerHTML = `
      <!-- SELOS DE DUPLO/TRIPLO TESTEMUNHO + ALERTA SEITA RS + BOLETIM PDF -->
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">MÓDULO AVANÇADO · CONVERGÊNCIA, SEITA RS × NATAL &amp; BOLETIM</span>
            <h2 class="serif-title">Selos de Duplo/Triplo Testemunho &amp; Sobreposições da Revolução Solar</h2>
          </div>
          <a href="/api/mapas/${mapaId}/boletim-preditivo?data=${encodeURIComponent(dataRef)}" target="_blank" class="btn btn-sm btn-primary">📄 Exportar Previsão do Período (PDF)</a>
        </div>

        ${d.alertaSeitaRS ? `
          <div class="guide-note" style="color:var(--text-primary); border-left-color:${d.alertaSeitaRS.divergente ? "var(--accent)" : "var(--success)"}; margin-bottom:12px;">
            <strong>${d.alertaSeitaRS.titulo}:</strong> ${d.alertaSeitaRS.texto}
          </div>` : ""}

        <div class="qe-grid-2">
          <div class="qe-card">
            <h4>Selos de Alta Probabilidade (${(d.selosTestemunho || []).length})</h4>
            ${(d.selosTestemunho || []).length ? d.selosTestemunho.map((s) => `
              <div style="margin-top:8px; padding-top:6px; border-top:1px dashed var(--border);">
                <span class="pill ${s.nivel >= 3 ? "pill-ok" : ""}">${s.selo}</span> <strong>${s.planeta} (Casa ${s.casaNatal})</strong>
                <p style="font-size:0.8rem; margin-top:3px;">${s.explicacao}</p>
              </div>`).join("") : `<p class="muted" style="font-size:0.82rem;">Nenhum planeta repete-se em duas ou mais camadas nesta data.</p>`}
          </div>

          <div class="qe-card">
            <h4>Sobreposições Críticas (Revolução Solar × Mapa Natal)</h4>
            ${(d.sobreposicoesRS || []).length ? d.sobreposicoesRS.map((sb) => `
              <div style="margin-top:8px; padding-top:6px; border-top:1px dashed var(--border);">
                <strong style="${sb.destaque ? "color:var(--accent-strong);" : ""}">${sb.titulo}</strong>
                <p style="font-size:0.8rem; margin-top:2px;">${sb.detalhe}</p>
              </div>`).join("") : `<p class="muted" style="font-size:0.82rem;">Sem sobreposições exatas aos ângulos ou luminares natais nesta revolução.</p>`}
          </div>
        </div>
      </section>

      <!-- PROFECÇÕES MÚLTIPLAS (ASC, FORTUNA, ESPÍRITO E CASAMENTO) -->
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">PROFECÇÕES SIMULTÂNEAS DOS LOTES · IDADE ${d.idade} ANOS</span>
            <h2 class="serif-title">Profecção do Ascendente, Fortuna, Espírito e Casamento</h2>
          </div>
        </div>
        <div class="angles-grid">
          ${[
            ["Ascendente", pm.ascendente],
            ["Lote da Fortuna", pm.fortuna],
            ["Lote do Espírito", pm.espirito],
            ["Lote do Casamento", pm.casamento]
          ].filter(([, v]) => Boolean(v)).map(([nome, v]) => `
            <div class="angle-box">
              <span class="kicker">${nome.toUpperCase()}</span>
              <strong>${v.signo} · Casa ${v.casaNatal} natal</strong>
              <span class="muted" style="font-size:0.75rem;">Regente: ${v.regente} · ${v.tema}</span>
            </div>`).join("")}
        </div>
      </section>

      <!-- LIBERAÇÃO ZODIACAL (ZODIACAL RELEASING) -->
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">AL-INTIHĀʾ AL-BURŪJĪ · LIBERAÇÃO ZODIACAL</span>
            <h2 class="serif-title">Ciclos do Lote do Espírito (Carreira) &amp; Lote da Fortuna (Saúde/Finanças)</h2>
          </div>
        </div>
        <div class="qe-grid-2">
          ${renderZRBlock("Lote do Espírito — Carreira & Ações", zrEsp)}
          ${renderZRBlock("Lote da Fortuna — Saúde & Finanças", zrFort)}
        </div>
      </section>

      <!-- ECLIPSES E LUNAÇÕES SOBRE O MAPA NATAL -->
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">SYZYGIAE · PRÓXIMOS 12 MESES (ORBE ≤ 3°)</span>
            <h2 class="serif-title">Calendário de Eclipses, Luas Novas e Luas Cheias no Mapa Natal (${(d.lunacoesEclipses || []).length})</h2>
          </div>
        </div>
        <div class="table-wrap card-scroll" style="max-height:320px;">
          <table class="data-table">
            <thead><tr><th>Data</th><th>Evento</th><th>Posição &amp; Casa</th><th>Ativação Natal</th><th>Efeito Prático</th></tr></thead>
            <tbody>
              ${(d.lunacoesEclipses || []).length ? d.lunacoesEclipses.map((l) => `
                <tr style="${l.isEclipse ? "background:rgba(239,68,68,0.10); font-weight:700;" : ""}">
                  <td>${l.dataBR}</td>
                  <td><span class="pill ${l.isEclipse ? "pill-warn" : ""}">${l.tipo}</span></td>
                  <td>${l.posicao} (C.${l.casaNatal})</td>
                  <td style="font-size:0.8rem;">${l.contatos.join("; ")}</td>
                  <td style="font-size:0.78rem;">${l.efeito}</td>
                </tr>`).join("") : `<tr><td colspan="5" class="muted">Nenhuma lunação ou eclipse com contato estreito nos próximos 12 meses.</td></tr>`}
            </tbody>
          </table>
        </div>
      </section>

      <!-- VISÃO TEMÁTICA DINÂMICA DOS 12 MESES (LENTOS VS RÁPIDOS) -->
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">VISÃO TEMÁTICA DINÂMICA · CLIMA REAL DO MÊS (LENTOS VS. GATILHOS RÁPIDOS)</span>
            <h2 class="serif-title">Resumo Dinâmico por Foco Temático (12 Meses)</h2>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${[
              ["todos", "Todos"],
              ["carreira", "Carreira & Finanças"],
              ["relacionamentos", "Relacionamentos"],
              ["saude", "Saúde & Rotina"]
            ].map(([k, lbl]) => `<button type="button" class="btn btn-sm ${local.temaFiltro === k ? "btn-primary" : "btn-ghost"}" data-prev-tema="${k}">${lbl}</button>`).join("")}
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(340px, 1fr)); gap:12px;">
          ${mesesDin.map((m) => {
            const lista = (m.aspectosEnriquecidos || []).filter((a) => local.temaFiltro === "todos" || a.tema === local.temaFiltro);
            const lentos = lista.filter((a) => a.velocidade === "lento").slice(0, 3);
            const rapidos = lista.filter((a) => a.velocidade === "rapido").slice(0, 4);
            return `
              <div class="guide-note" style="margin:0; padding:12px; color:var(--text-primary);">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border); padding-bottom:5px; margin-bottom:6px;">
                  <strong style="color:var(--accent-strong);">${m.rotuloMes}</strong>
                  <span class="pill">${m.etiqueta}</span>
                </div>
                <p style="font-size:0.82rem; margin:0 0 8px;">${m.climaDinamico}</p>
                ${lentos.length ? `<div style="font-size:0.79rem; margin-bottom:6px;"><strong>Clima Lento:</strong>${lentos.map((a) => `<div>• ${a.transito} ${a.glyph} ${a.natal} (${a.faixa})</div>`).join("")}</div>` : ""}
                ${rapidos.length ? `<div style="font-size:0.79rem;"><strong>Gatilhos Rápidos:</strong>${rapidos.map((a) => `<div>• ${a.transito} ${a.glyph} ${a.natal} (${a.faixa})</div>`).join("")}</div>` : `<div class="muted" style="font-size:0.78rem;">Sem gatilhos rápidos neste filtro temático.</div>`}
              </div>`;
          }).join("")}
        </div>
      </section>`;
  }

  function init() {
    if (local.bound) return;
    local.bound = true;

    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-prev-tema]");
      if (btn) {
        local.temaFiltro = btn.dataset.prevTema;
        renderIntoHost();
      }
    });

    const main = document.getElementById("main-content");
    if (!main) return;
    const obs = new MutationObserver(() => {
      const { tab, mapaId, dataRef } = getActiveContext();
      if (tab === "previsoes" && mapaId && !document.getElementById("prev-extra-host")) {
        fetchExtra(mapaId, dataRef);
        renderIntoHost();
      }
    });
    obs.observe(main, { childList: true });
  }

  window.addEventListener("DOMContentLoaded", init);
  return { refresh: () => { const c = getActiveContext(); if (c.mapaId) fetchExtra(c.mapaId, c.dataRef); } };
})();