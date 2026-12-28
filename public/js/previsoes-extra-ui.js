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
      const res = await fetch(`/api/mapas/${encodeURIComponent(mapaId)}/previsoes-extra?data=${encodeURIComponent(dataRef)}`);
      local.dados = res.ok ? await res.json() : null;
    } catch (err) {
      console.error("[PrevisoesExtraUI] Erro ao carregar extras:", err);
      local.dados = null;
    }
    local.loading = false;
    renderIntoHost();
  }

  async function exportarBoletimPDF() {
    const { mapaId, dataRef } = getActiveContext();
    if (!mapaId) return;

    const btn = document.getElementById("btn-exportar-boletim-pdf");
    const prevTxt = btn ? btn.textContent : "";
    if (btn) {
      btn.disabled = true;
      btn.textContent = "⏳ Gerando Boletim PDF...";
    }

    // Abre a aba sincronamente dentro do clique para evitar bloqueio de pop-up
    const win = window.open("", "_blank");
    if (win) {
      win.document.open();
      win.document.write(`<!DOCTYPE html><html lang="pt-BR"><body style="font-family:Georgia,serif;padding:40px;background:#faf6ec;color:#241d15;"><h3>Gerando Boletim Preditivo em PDF...</h3><p>Aguarde alguns instantes enquanto os relógios temporais são compilados.</p></body></html>`);
      win.document.close();
    }

    try {
      const theme = document.documentElement.getAttribute("data-theme") || window.State?.theme || "dark";
      const url = `/api/mapas/${encodeURIComponent(mapaId)}/boletim-preditivo?data=${encodeURIComponent(dataRef)}&theme=${encodeURIComponent(theme)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const html = await res.text();

      if (win && !win.closed) {
        win.document.open();
        win.document.write(html);
        win.document.close();
      } else {
        // Fallback caso o navegador tenha bloqueado pop-ups: baixa o boletim pronto para impressão
        const blob = new Blob([html], { type: "text/html;charset=utf-8" });
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = `boletim-preditivo-${dataRef}.html`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
      }
    } catch (err) {
      console.error("[PrevisoesExtraUI] Erro ao exportar boletim:", err);
      if (win && !win.closed) {
        win.document.open();
        win.document.write(`<!DOCTYPE html><html lang="pt-BR"><body style="font-family:system-ui,sans-serif;padding:32px;"><h3>Não foi possível gerar o Boletim Preditivo</h3><p>Detalhe: ${String(err.message || err)}</p></body></html>`);
        win.document.close();
      } else {
        alert("Não foi possível gerar o Boletim Preditivo. Verifique se o servidor está ativo.");
      }
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = prevTxt || "📄 Exportar Previsão do Período (PDF)";
      }
    }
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
    const { tab, mapaId } = getActiveContext();
    if (tab !== "previsoes" || !mapaId) return;
    const host = ensureHost();
    if (!host) return;

    if (local.loading) {
      host.innerHTML = `<section class="card col-12"><p class="muted">Calculando Profecções Múltiplas, Liberação Zodiacal (Níveis 1–3), Eclipses e Selos de Convergência...</p></section>`;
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
    const intros = d.introducoes || {};
    const subTab = window.State?.previsoesSubTab || "visao";
    const mesesDin = d.mesesDinamicos || [];

    const renderZRBlock = (titulo, subtitulo, zr) => `
      <div class="qe-card" style="background:var(--bg-elevated);">
        <span class="kicker">${subtitulo}</span>
        <h4 style="margin-top:4px; font-size:0.96rem; color:var(--text-primary);">${titulo}</h4>
        ${zr.leituraPratica ? `<p style="margin-top:6px; color:var(--text-primary); line-height:1.58;">${zr.leituraPratica}</p>` : ""}
        <div class="angles-grid" style="margin-top:10px;">
          <div class="angle-box" style="background:var(--bg-card);">
            <span class="kicker">Nível 1 (Anos)</span>
            <strong>${zr.l1Ativo ? `${zr.l1Ativo.signo} (${zr.l1Ativo.regente})` : "—"}</strong>
            <span class="muted" style="font-size:0.74rem;">${zr.l1Ativo ? `${zr.l1Ativo.inicioBR} a ${zr.l1Ativo.fimBR}` : ""}${zr.l1Ativo?.culminacao ? " · ★ Pico" : ""}</span>
          </div>
          <div class="angle-box" style="background:var(--bg-card);">
            <span class="kicker">Nível 2 (Meses)</span>
            <strong>${zr.l2Ativo ? `${zr.l2Ativo.signo} (${zr.l2Ativo.regente})` : "—"}</strong>
            <span class="muted" style="font-size:0.74rem;">${zr.l2Ativo ? `${zr.l2Ativo.inicioBR} a ${zr.l2Ativo.fimBR}` : ""}${zr.l2Ativo?.culminacao ? " · ★ Pico" : ""}${zr.l2Ativo?.loosingOfBond ? " · ⚡ LB" : ""}</span>
          </div>
          <div class="angle-box" style="background:var(--bg-card);">
            <span class="kicker">Nível 3 (Semanas)</span>
            <strong>${zr.l3Ativo ? `${zr.l3Ativo.signo} (${zr.l3Ativo.regente})` : "—"}</strong>
            <span class="muted" style="font-size:0.74rem;">${zr.l3Ativo ? `${zr.l3Ativo.inicioBR} a ${zr.l3Ativo.fimBR}` : ""}</span>
          </div>
        </div>

        <div class="table-wrap" style="margin-top:10px;">
          <table class="data-table">
            <thead><tr><th>Nível 2 (Signo / Reg.)</th><th>Casa Natal</th><th>Período</th><th>Marco</th></tr></thead>
            <tbody>
              ${(zr.l2Proximos || []).map((l2) => `
                <tr style="${l2.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}">
                  <td><strong>${l2.signo}</strong> (${l2.regente})</td>
                  <td>Casa ${l2.casaNatal}</td>
                  <td style="white-space:nowrap;">${l2.inicioBR} – ${l2.fimBR}</td>
                  <td>${l2.loosingOfBond ? `<span class="pill pill-warn">⚡ Afrouxamento</span>` : l2.culminacao ? `<span class="pill pill-ok">★ Pico (C.${l2.casaFortuna} Fort.)</span>` : l2.ativo ? `<span class="pill">Ativo</span>` : "—"}</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>

        ${(zr.l3Proximos || []).length ? `
          <details style="margin-top:8px;">
            <summary style="cursor:pointer; font-size:0.78rem; color:var(--accent-strong); font-weight:600;">⏱ Ver subperíodos finos de Nível 3 (${zr.l3Proximos.length} janelas) ▾</summary>
            <div class="table-wrap" style="margin-top:6px;">
              <table class="data-table" style="font-size:0.77rem;">
                <thead><tr><th>Nível 3</th><th>Início</th><th>Fim</th><th>Marco</th></tr></thead>
                <tbody>
                  ${zr.l3Proximos.map((l3) => `
                    <tr style="${l3.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}">
                      <td>${l3.signo} (${l3.regente})</td>
                      <td>${l3.inicioBR}</td>
                      <td>${l3.fimBR}</td>
                      <td>${l3.loosingOfBond ? "⚡ LB" : l3.culminacao ? "★ Pico" : "—"}</td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </details>` : ""}
      </div>`;

    host.innerHTML = `
      <!-- SÍNTESE INTEGRADA + SELOS DE CONVERGÊNCIA + SEITA RS × NATAL + BOLETIM PDF -->
      <section class="card col-12" style="${subTab === "visao" ? "" : "display:none;"}">
        <div class="card-header">
          <div>
            <span class="kicker">MÓDULO AVANÇADO · CONVERGÊNCIA, SEITA RS × NATAL &amp; BOLETIM</span>
            <h2 class="serif-title">Síntese Preditiva, Selos de Testemunho &amp; Sobreposições da Revolução Solar</h2>
          </div>
          <button type="button" id="btn-exportar-boletim-pdf" class="btn btn-sm btn-primary">📄 Exportar Previsão do Período (PDF)</button>
        </div>

        ${intros.convergencia ? `
          <div class="guide-note" style="color:var(--text-primary); margin-bottom:12px;">
            <strong>Como interpretar este módulo:</strong> ${intros.convergencia}
          </div>` : ""}

        ${(d.sinteseNarrativa || []).length ? `
          <div class="interp-item" style="margin-bottom:14px; border-left-width:4px;">
            <strong>Leitura Sequencial Integrada (${d.dataReferenciaBR || d.dataReferencia} · ${d.idade} anos)</strong>
            ${d.sinteseNarrativa.map((p) => `<p style="margin-top:6px; color:var(--text-primary); line-height:1.62;">${p}</p>`).join("")}
          </div>` : ""}

        ${d.alertaSeitaRS ? `
          <div class="guide-note" style="color:var(--text-primary); background:var(--bg-elevated); padding:12px 14px; border-radius:10px; border-left-color:${d.alertaSeitaRS.divergente ? "var(--accent)" : "var(--success)"}; margin-bottom:14px;">
            <strong>${d.alertaSeitaRS.titulo}:</strong> ${d.alertaSeitaRS.texto}
          </div>` : ""}

        <div class="qe-grid-2">
          <div class="qe-card" style="background:var(--bg-elevated);">
            <h4>Selos de Alta Probabilidade — Regra da Repetição (${(d.selosTestemunho || []).length})</h4>
            ${(d.selosTestemunho || []).length ? d.selosTestemunho.map((s) => `
              <div style="margin-top:10px; padding-top:8px; border-top:1px dashed var(--border);">
                <span class="pill ${s.nivel >= 3 ? "pill-ok" : ""}">${s.selo}</span> <strong>${s.planeta} (Casa ${s.casaNatal} · ${s.signoNatal})</strong>
                <p style="font-size:0.82rem; margin-top:4px; color:var(--text-primary); line-height:1.55;">${s.explicacao}</p>
              </div>`).join("") : `<p class="muted" style="font-size:0.82rem; margin-top:6px;">Nenhum planeta repete-se em duas ou mais camadas nesta data.</p>`}
          </div>

          <div class="qe-card" style="background:var(--bg-elevated);">
            <h4>Sobreposições Críticas (Revolução Solar × Mapa Natal)</h4>
            ${(d.sobreposicoesRS || []).length ? d.sobreposicoesRS.map((sb) => `
              <div style="margin-top:10px; padding-top:8px; border-top:1px dashed var(--border);">
                <strong style="${sb.destaque ? "color:var(--accent-strong);" : "color:var(--text-primary);"}">${sb.titulo}</strong>
                <p style="font-size:0.82rem; margin-top:3px; color:var(--text-primary); line-height:1.52;">${sb.detalhe}</p>
              </div>`).join("") : `<p class="muted" style="font-size:0.82rem; margin-top:6px;">Sem sobreposições exatas aos ângulos ou luminares natais nesta revolução.</p>`}
          </div>
        </div>
      </section>

      <!-- PROFECÇÕES MÚLTIPLAS (ASC, FORTUNA, ESPÍRITO E CASAMENTO) -->
      <section class="card col-12" style="${subTab === "direcoes" ? "" : "display:none;"}">
        <div class="card-header">
          <div>
            <span class="kicker">PROFECÇÕES SIMULTÂNEAS DOS 4 PILARES · IDADE ${d.idade} ANOS</span>
            <h2 class="serif-title">Profecção do Ascendente, Fortuna, Espírito e Casamento</h2>
          </div>
        </div>

        ${intros.profeccoesLotes ? `
          <div class="guide-note" style="color:var(--text-primary); margin-bottom:14px;">
            <strong>Fundamento Clássico (Abū Maʿshar &amp; Valens):</strong> ${intros.profeccoesLotes}
          </div>` : ""}

        <div class="qe-grid-2">
          ${[pm.ascendente, pm.fortuna, pm.espirito, pm.casamento].filter(Boolean).map((v) => `
            <div class="qe-card" style="background:var(--bg-elevated); border-left:3.5px solid var(--accent);">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                <span class="kicker">${v.titulo}</span>
                <span class="pill pill-ok">Regente: ${v.regente} (C.${v.regenteCasaNatal})</span>
              </div>
              <h4 style="margin-top:5px; font-size:0.95rem; color:var(--text-primary);">${v.signo} · Casa ${v.casaNatal} natal</h4>
              <p class="muted" style="font-size:0.76rem; margin-top:2px;">Origem natal: ${v.origemNatal} · ${v.focoUso}</p>
              <p style="margin-top:6px; color:var(--text-primary); line-height:1.56;">${v.interpretacao}</p>
            </div>`).join("")}
        </div>
      </section>

      <!-- LIBERAÇÃO ZODIACAL (ZODIACAL RELEASING) -->
      <section class="card col-12" style="${subTab === "ciclos" ? "" : "display:none;"}">
        <div class="card-header">
          <div>
            <span class="kicker">AL-INTIHĀʾ AL-BURŪJĪ · LIBERAÇÃO ZODIACAL (VETTIUS VALENS)</span>
            <h2 class="serif-title">Ciclos do Lote do Espírito (Carreira) &amp; Lote da Fortuna (Saúde/Finanças)</h2>
          </div>
        </div>

        ${intros.liberacaoZodiacal ? `
          <div class="guide-note" style="color:var(--text-primary); margin-bottom:14px;">
            <strong>Fundamento e Como Ler (Níveis 1, 2 e 3):</strong> ${intros.liberacaoZodiacal}
          </div>` : ""}

        <div class="qe-grid-2">
          ${renderZRBlock("Lote do Espírito — Carreira, Vocação & Ações", `ORIGEM: ${zrEsp.origemSigno || "—"}`, zrEsp)}
          ${renderZRBlock("Lote da Fortuna — Saúde Física & Finanças", `ORIGEM: ${zrFort.origemSigno || "—"}`, zrFort)}
        </div>
      </section>

      <!-- ECLIPSES E LUNAÇÕES SOBRE O MAPA NATAL -->
      <section class="card col-12" style="${subTab === "visao" ? "" : "display:none;"}">
        <div class="card-header">
          <div>
            <span class="kicker">SYZYGIAE · PRÓXIMOS 12 MESES (ORBE ≤ 3°)</span>
            <h2 class="serif-title">Calendário de Eclipses, Luas Novas e Luas Cheias no Mapa Natal (${(d.lunacoesEclipses || []).length})</h2>
          </div>
        </div>

        ${intros.syzygiae ? `
          <div class="guide-note" style="color:var(--text-primary); margin-bottom:14px;">
            <strong>Fundamento Clássico (Syzygiae &amp; Eclipses):</strong> ${intros.syzygiae}
          </div>` : ""}

        <div class="table-wrap card-scroll" style="max-height:360px;">
          <table class="data-table">
            <thead><tr><th>Data</th><th>Evento &amp; Duração</th><th>Posição &amp; Casa</th><th>Ativação Natal</th><th>Orientação Prática</th></tr></thead>
            <tbody>
              ${(d.lunacoesEclipses || []).length ? d.lunacoesEclipses.map((l) => `
                <tr style="${l.isEclipse ? "background:rgba(229,107,96,0.12);" : ""}">
                  <td style="white-space:nowrap;"><strong>${l.dataBR}</strong></td>
                  <td>
                    <span class="pill ${l.isEclipse ? "pill-warn" : ""}">${l.tipo}</span>
                    <div class="muted" style="font-size:0.72rem; margin-top:2px;">${l.duracao || ""}</div>
                  </td>
                  <td style="white-space:nowrap;"><strong>${l.posicao}</strong><div class="muted" style="font-size:0.73rem;">Casa ${l.casaNatal} (${l.regenteSigno || ""})</div></td>
                  <td style="font-size:0.8rem;"><strong>${l.contatos.join("; ")}</strong></td>
                  <td style="font-size:0.79rem; line-height:1.45;">${l.efeito}</td>
                </tr>`).join("") : `<tr><td colspan="5" class="muted">Nenhuma lunação ou eclipse com contato estreito nos próximos 12 meses.</td></tr>`}
            </tbody>
          </table>
        </div>
      </section>

      <!-- VISÃO TEMÁTICA DINÂMICA DOS 12 MESES (LENTOS VS RÁPIDOS) -->
      <section class="card col-12" style="${subTab === "anual" ? "" : "display:none;"}">
        <div class="card-header">
          <div>
            <span class="kicker">VISÃO TEMÁTICA DINÂMICA · CLIMA REAL DO MÊS (LENTOS VS. GATILHOS RÁPIDOS)</span>
            <h2 class="serif-title">Resumo Dinâmico por Foco Temático (12 Meses)</h2>
          </div>
          <div class="subtabs">
            ${[
        ["todos", "Todos"],
        ["carreira", "Carreira & Finanças"],
        ["relacionamentos", "Relacionamentos"],
        ["saude", "Saúde & Rotina"]
      ].map(([k, lbl]) => `<button type="button" class="btn btn-sm ${local.temaFiltro === k ? "btn-primary" : "btn-ghost"}" data-prev-tema="${k}">${lbl}</button>`).join("")}
          </div>
        </div>

        <div class="guide-note" style="color:var(--text-primary); margin-bottom:12px;">
          <strong>Como usar este filtro:</strong> Planetas <strong>Lentos</strong> (Saturno, Júpiter e Nodos) definem o clima estrutural de fundo do mês, enquanto os <strong>Rápidos</strong> (Sol, Vênus, Marte e Mercúrio) apontam as semanas exatas em que as conversas, decisões e encontros acontecem.
        </div>

        <div class="qe-grid-3">
          ${mesesDin.map((m) => {
        const lista = (m.aspectosEnriquecidos || []).filter((a) => local.temaFiltro === "todos" || a.tema === local.temaFiltro);
        const lentos = lista.filter((a) => a.velocidade === "lento").slice(0, 3);
        const rapidos = lista.filter((a) => a.velocidade === "rapido").slice(0, 4);
        return `
              <div class="guide-note" style="margin:0; padding:12px 14px; background:var(--bg-elevated); border-radius:10px; color:var(--text-primary);">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border); padding-bottom:6px; margin-bottom:6px; gap:6px;">
                  <strong style="color:var(--accent-strong);">${m.rotuloMes}</strong>
                  <span class="pill">${m.etiqueta}</span>
                </div>
                <p style="font-size:0.82rem; margin:0 0 8px; line-height:1.5;">${m.climaDinamico}</p>
                ${lentos.length ? `<div style="font-size:0.79rem; margin-bottom:6px;"><strong>Clima Lento:</strong>${lentos.map((a) => `<div style="margin-top:2px;">• ${a.transito} ${a.glyph} ${a.natal} (${a.faixa})</div>`).join("")}</div>` : ""}
                ${rapidos.length ? `<div style="font-size:0.79rem;"><strong>Gatilhos Rápidos:</strong>${rapidos.map((a) => `<div style="margin-top:2px;">• ${a.transito} ${a.glyph} ${a.natal} (${a.faixa})</div>`).join("")}</div>` : `<div class="muted" style="font-size:0.78rem;">Sem gatilhos rápidos neste filtro temático.</div>`}
              </div>`;
      }).join("")}
        </div>
      </section>`;
  }

  function init() {
    if (local.bound) return;
    local.bound = true;

    document.addEventListener("click", (e) => {
      if (e.target.id === "btn-exportar-boletim-pdf" || e.target.closest("#btn-exportar-boletim-pdf")) {
        e.preventDefault();
        exportarBoletimPDF();
        return;
      }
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