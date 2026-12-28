/**
 * public/js/vitalidade.js
 * Aba "Vitalidade" Reorganizada (Prioridade Vettius Valens + Tasyīr Medieval + Medicina Humoral)
 * - Cabeçalho Fixo: 4 Cards Executivos (Epikratetor/Hyleg, Dispositor/Alcocoden, Anaereta, Constituição Al-Mizāj)
 * - Sub-aba 1 (Ativa por Padrão): Aphesis de Valens (Epikratetor, Triplicidades, Termos Egípcios, Radar 7º/9º, ZR Fortuna, Linha do Tempo & Radar Mensal)
 * - Sub-aba 2: Tasyīr Medieval (Auditoria Hyleg/Alcocoden, Divisor Ativo, Anareta/Lotes/Casas 4 e 8, Arcos Equatoriais)
 * - Sub-aba 3: Medicina Astrológica Humoral (Al-Mizāj, Anatomia Astrológica, Protocolo das 6 Coisas Não-Naturais)
 */

window.VitalidadeUI = (() => {
  const local = {
    mapaId: null,
    dados: null,
    loading: false,
    erro: null,
    dataRef: new Date().toISOString().slice(0, 10),
    activeSubTab: "valens", // valens | tasyir | humoral
    aphesisPonto: "asc",    // asc | epikratetor
    radarOnlyCritical: true,
    filtroDir: "todos",
    bioRange: "atual",
    selectedAge: null,
    bound: false
  };

  async function carregar(mapaId) {
    local.loading = true;
    local.erro = null;
    draw();
    try {
      const res = await fetch(`/api/mapas/${encodeURIComponent(mapaId)}/vitalidade?data=${encodeURIComponent(local.dataRef)}`);
      const json = await res.json();
      if (!res.ok || json.ok === false || json.error) throw new Error(json.error || "Erro ao calcular módulo de Vitalidade.");
      local.dados = json;
      local.selectedAge = json.mapa?.idadeAtual ?? 0;
    } catch (err) {
      local.erro = err.message;
    } finally {
      local.loading = false;
      draw();
    }
  }

  function buildHealthTimelineSVG(lista = [], selectedAge = 0) {
    if (!lista.length) return "";
    const W = 760, H = 185, padL = 34, padR = 14, padT = 18, padB = 34;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const step = plotW / Math.max(1, lista.length);
    const yOf = (v) => padT + plotH - (Math.max(0, Math.min(100, v)) / 100) * plotH;

    const bars = lista.map((item, idx) => {
      const x = padL + idx * step;
      const bw = Math.max(4, Math.min(18, step * 0.68));
      const bx = x + (step - bw) / 2;
      const y = yOf(item.indiceVigilancia);
      const bh = Math.max(4, padT + plotH - y);
      const isSel = item.idade === selectedAge;
      const fill = item.indiceVigilancia >= 55
        ? "#ef4444"
        : item.indiceVigilancia >= 30
          ? "#f59e0b"
          : "#10b981";
      const showLbl = lista.length <= 25 || idx % Math.ceil(lista.length / 18) === 0 || isSel;
      return `
        <g data-vit-age="${item.idade}" style="cursor:pointer;">
          <rect x="${bx}" y="${y}" width="${bw}" height="${bh}" rx="3" fill="${fill}" opacity="${isSel ? 1 : 0.78}" stroke="${isSel ? "var(--text-primary)" : "none"}" stroke-width="${isSel ? 1.8 : 0}" />
          ${item.isClimaterico || item.isCriticoValens ? `<circle cx="${bx + bw / 2}" cy="${Math.max(8, y - 6)}" r="2.8" fill="#f59e0b" />` : ""}
          ${item.temEscudoBenefico ? `<circle cx="${bx + bw / 2}" cy="${Math.max(8, y - 12)}" r="2.5" fill="#10b981" />` : ""}
          ${showLbl ? `<text x="${bx + bw / 2}" y="${H - 12}" text-anchor="middle" font-size="9.5" fill="${isSel ? "var(--accent-strong)" : "var(--text-muted)"}" font-weight="${isSel ? 700 : 400}">${item.idade}a</text>` : ""}
        </g>`;
    }).join("");

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; max-width:100%; height:auto; display:block;">
        ${[0, 30, 55, 100].map((v) => `
          <line x1="${padL}" y1="${yOf(v)}" x2="${W - padR}" y2="${yOf(v)}" stroke="var(--border)" stroke-dasharray="${v === 0 ? "none" : "3 3"}" />
          <text x="${padL - 5}" y="${yOf(v) + 3}" text-anchor="end" font-size="9" fill="var(--text-muted)">${v}%</text>`).join("")}
        ${bars}
      </svg>`;
  }

  function draw() {
    const container = local.container;
    if (!container) return;

    if (local.loading) {
      container.innerHTML = `<section class="card col-12"><p class="muted">Calculando Aphesis de Valens, Tasyīr Medieval e Medicina Astrológica Humoral...</p></section>`;
      return;
    }
    if (local.erro) {
      container.innerHTML = `<section class="card col-12"><p style="color:var(--danger);">${local.erro}</p></section>`;
      return;
    }
    const d = local.dados;
    if (!d) return;

    const h = d.hyleg;
    const alc = d.alcocoden;
    const an = d.anareta;
    const val = d.confirmacaoValens;
    const aph = d.aphesisValens;
    const hum = d.medicinaHumoral;

    const hist = d.historicoVitalidade || [];
    const idadeAt = d.mapa?.idadeAtual ?? 0;
    const alvoHist = local.bioRange === "atual"
      ? hist.filter((x) => x.idade >= Math.max(0, idadeAt - 6) && x.idade <= Math.min(90, idadeAt + 14))
      : local.bioRange === "0_19" ? hist.filter((x) => x.idade <= 19)
      : local.bioRange === "20_39" ? hist.filter((x) => x.idade >= 20 && x.idade <= 39)
      : local.bioRange === "40_59" ? hist.filter((x) => x.idade >= 40 && x.idade <= 59)
      : local.bioRange === "60_79" ? hist.filter((x) => x.idade >= 60 && x.idade <= 79)
      : local.bioRange === "80_90" ? hist.filter((x) => x.idade >= 80)
      : hist;

    const anoSel = hist.find((x) => x.idade === local.selectedAge) || hist.find((x) => x.atual) || alvoHist[0];
    const dirsAll = d.direcoesHyleg || [];
    const dirs = local.filtroDir === "critico" ? dirsAll.filter((x) => x.critico)
      : local.filtroDir === "malefico" ? dirsAll.filter((x) => x.natureza === "malefico")
      : local.filtroDir === "benefico" ? dirsAll.filter((x) => x.natureza === "benefico")
      : dirsAll;

    const aphesisLista = local.aphesisPonto === "epikratetor" ? (aph?.aphesisEpikratetor || []) : (aph?.aphesisAscendente || []);
    const radarValensFull = aph?.radarCrises7e9 || [];
    const radarValensLista = local.radarOnlyCritical
      ? radarValensFull.filter((r) => r.nivel !== "NORMAL" || r.idade === idadeAt)
      : radarValensFull;

    container.innerHTML = `
      <div id="vitalidade-root" style="display:contents;">
        <!-- CABEÇALHO FIXO · RESUMO EXECUTIVO (PRIORIDADE HELENÍSTICA) -->
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">VETTIUS VALENS (APHESIS) · AL-HILĀJ WA-L-KADKHUDĀH · AL-MIZĀJ</span>
              <h2 class="serif-title">Vitalidade, Longevidade e Ciclos de Saúde — ${d.mapa.nome}</h2>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
              <input type="date" id="vit-data-ref" value="${local.dataRef}" style="padding:5px 8px; font-size:0.8rem;" />
              <button type="button" class="btn btn-sm btn-primary" id="btn-vit-atualizar-data">Recalcular Data</button>
              <button type="button" class="btn btn-sm btn-ghost" id="btn-vit-hoje">Hoje</button>
            </div>
          </div>

          <div class="angles-grid" style="margin-bottom:14px;">
            <div class="angle-box" style="border-left:3.5px solid var(--accent);">
              <span class="kicker">1. DOADOR DA VIDA (EPIKRATETOR / HYLEG)</span>
              <strong>${h.encontrado ? `${h.eleito.nome} (${h.eleito.posicao})` : "Sem Hyleg Eleito"}</strong>
              <span class="muted" style="font-size:0.75rem;">${h.encontrado ? `Casa ${h.eleito.casa} · ${val?.diagnosticoSeitaFortuna?.luminarSeita?.planeta === h.eleito.nome ? "Luminar de seita em lugar operativo" : `Seita ${h.seita}`}` : "Análise via Ascendente e Fortuna"}</span>
            </div>
            <div class="angle-box" style="border-left:3.5px solid var(--success);">
              <span class="kicker">2. REGENTE DO TEMPO &amp; RESERVA (ALCOCODEN)</span>
              <strong>${alc.encontrado ? `${alc.planeta} · ${alc.anosReservaVital} anos` : "Não Aplicável"}</strong>
              <span class="muted" style="font-size:0.75rem;">${alc.encontrado ? `Base ${alc.anosBase}a · Cascata ${alc.anosReservaVital}a (${alc.categoriaBase})` : "Sem aspecto ptolomaico"}</span>
            </div>
            <div class="angle-box" style="border-left:3.5px solid var(--danger);">
              <span class="kicker" style="color:var(--danger);">3. DESTRUIDOR / PONTO DE CRISE (ANAERETA)</span>
              <strong>${an.planeta} (${an.posicao})</strong>
              <span class="muted" style="font-size:0.75rem;">Casa ${an.casa} · ${val?.diagnosticoSeitaFortuna?.maleficoEmSeita?.planeta === an.planeta ? "Atenuado por seita" : an.origem}</span>
            </div>
            <div class="angle-box">
              <span class="kicker">4. CONSTITUIÇÃO (AL-MIZĀJ)</span>
              <strong>${hum?.resumoCompacto || d.mapa.temperamento}</strong>
              <span class="muted" style="font-size:0.75rem;">Idade de referência: ${d.mapa.idadeAtual} anos · Seita ${d.mapa.seita}</span>
            </div>
          </div>

          <!-- NAVEGAÇÃO DAS 3 SUB-ABAS -->
          <div style="display:flex; gap:8px; flex-wrap:wrap; border-top:1px solid var(--border); padding-top:12px;">
            <button type="button" class="btn btn-sm ${local.activeSubTab === "valens" ? "btn-primary" : "btn-ghost"}" data-vit-subtab="valens">1. Aphesis de Valens (Prioridade)</button>
            <button type="button" class="btn btn-sm ${local.activeSubTab === "tasyir" ? "btn-primary" : "btn-ghost"}" data-vit-subtab="tasyir">2. Tasyīr Medieval (Divisores &amp; Direções)</button>
            <button type="button" class="btn btn-sm ${local.activeSubTab === "humoral" ? "btn-primary" : "btn-ghost"}" data-vit-subtab="humoral">3. Medicina Astrológica Humoral</button>
          </div>
        </section>

        ${local.activeSubTab === "valens" ? `
        <!-- ================================================================
             SUB-ABA 1 (PRIORIDADE): APHESIS DE VALENS
             ================================================================ -->

        <!-- BLOCO A: EPIKRATETOR, SEITA & REGENTES DE TRIPLICIDADE -->
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">SUB-ABA 1 · BLOCO A · ANTOLOGIA DE VETTIUS VALENS (LIVROS II E III)</span>
              <h2 class="serif-title">Epikratetor, Fortuna Corporal &amp; Regentes de Triplicidade (3 Fases da Vida)</h2>
            </div>
            <span class="pill pill-ok">Prioridade Helenística</span>
          </div>
          <div class="qe-grid-2" style="margin-bottom:12px;">
            <div class="interp-item">
              <span class="kicker">SEITA, EPIKRATETOR &amp; FORTUNA CORPORAL</span>
              <p style="font-size:0.81rem; line-height:1.5; margin:6px 0 8px;">${val?.diagnosticoSeitaFortuna?.resumo || ""}</p>
              <div style="display:flex; gap:6px; flex-wrap:wrap; font-size:0.75rem;">
                <span class="pill">Luminar de Seita: ${val?.diagnosticoSeitaFortuna?.luminarSeita?.planeta} (C.${val?.diagnosticoSeitaFortuna?.luminarSeita?.casa})</span>
                <span class="pill">Fortuna: ${val?.diagnosticoSeitaFortuna?.fortunaCorporal?.posicao} (C.${val?.diagnosticoSeitaFortuna?.fortunaCorporal?.casa})</span>
                <span class="pill">8º da Fortuna: ${val?.diagnosticoSeitaFortuna?.oitavoDaFortuna?.signo}</span>
                <span class="pill pill-warn">Maléfico Fora de Seita: ${val?.diagnosticoSeitaFortuna?.maleficoForaSeita?.planeta} (C.${val?.diagnosticoSeitaFortuna?.maleficoForaSeita?.casa})</span>
              </div>
            </div>
            <div class="interp-item">
              <span class="kicker">3 GRANDES FASES DA VIDA (TRIPLICIDADE DO LUMINAR · VALENS / DOROTEU)</span>
              <div class="table-wrap" style="margin-top:6px;">
                <table class="data-table" style="font-size:0.78rem;">
                  <thead><tr><th>Fase da Vida</th><th>Regente</th><th>Posição</th><th>Condição</th></tr></thead>
                  <tbody>
                    ${(aph?.triplicidadeFases || []).map((f) => `
                      <tr>
                        <td><strong>${f.fase}</strong></td>
                        <td><strong>${f.regente}</strong></td>
                        <td style="white-space:nowrap;">${f.posicao}</td>
                        <td><span class="pill ${f.condicao.startsWith("Forte") ? "pill-ok" : f.condicao.startsWith("Atenção") ? "pill-warn" : ""}">${f.condicao}</span></td>
                      </tr>`).join("")}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          ${val?.zrFortuna ? `
          <div class="interp-item">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
              <div>
                <span class="kicker">LIBERAÇÃO ZODIACAL DA FORTUNA · CONSTITUIÇÃO CORPORAL (VALENS IV.4)</span>
                <h4 style="margin:2px 0 0;">Capítulo Atual: ${val.zrFortuna.l1Ativo?.signo || "—"} (L1) / ${val.zrFortuna.l2Ativo?.signo || "—"} (L2)</h4>
              </div>
              <span class="pill ${val.zrFortuna.l2Ativo?.isVigilancia ? "pill-warn" : val.zrFortuna.l2Ativo?.isSuporte ? "pill-ok" : ""}">${val.zrFortuna.l2Ativo?.status || "Fluxo Regular"}</span>
            </div>
            <p style="font-size:0.8rem; margin:0 0 8px;">${val.zrFortuna.resumo}</p>
            <div class="table-wrap card-scroll" style="max-height:220px;">
              <table class="data-table" style="font-size:0.77rem;">
                <thead><tr><th>Subcapítulo L2</th><th>Regente</th><th>Período</th><th>Leitura Corporal</th></tr></thead>
                <tbody>
                  ${(val.zrFortuna.l2Lista || []).map((p) => `
                    <tr style="${p.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}">
                      <td>${p.signo}${p.isLB ? " (LB ⚡)" : ""}</td>
                      <td>${p.regente}</td>
                      <td style="white-space:nowrap;">${p.inicioBR} – ${p.fimBR}</td>
                      <td><span class="pill ${p.isVigilancia ? "pill-warn" : p.isSuporte ? "pill-ok" : ""}">${p.status}${p.ativo ? " · ATUAL" : ""}</span></td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>` : ""}
        </section>

        <!-- BLOCO B: LIBERAÇÃO PELOS TERMOS EGÍPCIOS (APHESIS) & TEMPOS ASCENSIONAIS -->
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">SUB-ABA 1 · BLOCO B · CIRCUNAMBULAÇÃO PELOS TERMOS EGÍPCIOS (ASCENSÃO OBLÍQUA LOCAL)</span>
              <h2 class="serif-title">Liberação pelos Termos Egípcios (Aphesis) — Lat ${Number(aph?.latLocal ?? 0).toFixed(2)}°</h2>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn-sm ${local.aphesisPonto === "asc" ? "btn-primary" : "btn-ghost"}" data-vit-aph="asc">Ascendente</button>
              <button type="button" class="btn btn-sm ${local.aphesisPonto === "epikratetor" ? "btn-primary" : "btn-ghost"}" data-vit-aph="epikratetor">Epikratetor (${h.encontrado ? h.eleito.nome : "Sol/Lua"})</button>
            </div>
          </div>
          <p class="muted" style="font-size:0.79rem; margin:0 0 10px;">
            Acompanha o avanço do <strong>${local.aphesisPonto === "asc" ? "Ascendente" : "Epikratetor"}</strong> pelos Termos Egípcios usando a Ascensão Oblíqua exata do local de nascimento (1° = 1 ano). A linha destacada indica o <strong>Cronocrator do Termo Atual</strong> aos <strong>${aph?.idadeDecimal ?? idadeAt} anos</strong>.
          </p>
          <div class="table-wrap card-scroll" style="max-height:300px;">
            <table class="data-table" style="font-size:0.78rem;">
              <thead><tr><th>Signo &amp; Graus</th><th>Cronocrator do Termo</th><th>Natureza</th><th>Faixa de Idade</th><th>Duração</th></tr></thead>
              <tbody>
                ${aphesisLista.map((t) => `
                  <tr style="${t.ativoNaIdadeAtual ? "background:var(--accent-soft); font-weight:700;" : ""}">
                    <td><strong>${t.signoNome}</strong> <span class="muted">${t.grauInicioFormatado} – ${t.grauFimFormatado}</span></td>
                    <td><strong>${t.regenteTermo}</strong>${t.ativoNaIdadeAtual ? ` <span class="pill pill-ok">ATUAL</span>` : ""}</td>
                    <td><span class="pill ${t.naturezaRegente === "BENEFICO" ? "pill-ok" : t.naturezaRegente === "MALEFICO" ? "pill-warn" : ""}">${t.naturezaRegente === "BENEFICO" ? "Benéfico" : t.naturezaRegente === "MALEFICO" ? "Maléfico" : "Mutável"}</span></td>
                    <td style="white-space:nowrap;">${t.idadeInicio.toFixed(2)} – ${t.idadeFim.toFixed(2)} anos</td>
                    <td>${t.duracaoAnos.toFixed(2)}a</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </section>

        <!-- BLOCO C: RADAR DE ANOS CRÍTICOS (7º/9º + CLIMATÉRICOS) + LINHA DO TEMPO + RADAR MENSAL -->
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">SUB-ABA 1 · BLOCO C · CRISES DO 7º/9º + ANOS CLIMATÉRICOS (VALENS III &amp; IV)</span>
              <h2 class="serif-title">Radar de Anos Críticos de Valens (${radarValensLista.length} anos exibidos)</h2>
            </div>
            <button type="button" class="btn btn-sm ${local.radarOnlyCritical ? "btn-primary" : "btn-ghost"}" id="btn-vit-toggle-crit">${local.radarOnlyCritical ? "Mostrando Apenas Críticos e Climatéricos" : "Mostrando Todos (0–85a)"}</button>
          </div>
          <div class="table-wrap card-scroll" style="max-height:300px; margin-bottom:14px;">
            <table class="data-table" style="font-size:0.78rem;">
              <thead><tr><th>Idade</th><th>Prof. Asc / Epikratetor</th><th>Regente</th><th>Nível &amp; Score</th><th>Convergência Detectada</th></tr></thead>
              <tbody>
                ${radarValensLista.map((r) => `
                  <tr style="${r.idade === idadeAt ? "background:var(--accent-soft); font-weight:700;" : r.nivel === "CRITICO_ALTO" ? "background:rgba(239,68,68,0.10);" : ""}">
                    <td style="white-space:nowrap;"><strong>${r.idade} anos</strong>${r.idade === idadeAt ? ` <span class="pill pill-ok">ATUAL</span>` : ""}</td>
                    <td>${r.profecaoAscSigno} / ${r.profecaoEpikratetorSigno}</td>
                    <td>${r.regenteAnualAsc}</td>
                    <td style="white-space:nowrap;"><span class="pill ${r.nivel === "CRITICO_ALTO" ? "pill-warn" : r.nivel === "NORMAL" ? "pill-ok" : ""}">${r.nivel.replace(/_/g, " ")} (${r.scoreRisco})</span></td>
                    <td style="font-size:0.77rem;">${r.sintese}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </section>

        <!-- LINHA DO TEMPO BIOGRÁFICA DE SAÚDE (0 A 90 ANOS) -->
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">HISTÓRICO BIOGRÁFICO DA SAÚDE (0 A 90 ANOS) · PROFECÇÃO, FIRDARIA, CLIMATÉRICOS &amp; VALENS</span>
              <h2 class="serif-title">Linha do Tempo de Vitalidade e Ciclos Preventivos</h2>
            </div>
            <div style="display:flex; gap:5px; flex-wrap:wrap;">
              ${[["atual", "Momento Atual"], ["0_19", "0–19a"], ["20_39", "20–39a"], ["40_59", "40–59a"], ["60_79", "60–79a"], ["80_90", "80–90a"], ["todos", "0–90a"]]
                .map(([k, lbl]) => `<button type="button" class="btn btn-sm ${local.bioRange === k ? "btn-primary" : "btn-ghost"}" data-vit-range="${k}">${lbl}</button>`).join("")}
            </div>
          </div>
          ${buildHealthTimelineSVG(alvoHist, anoSel?.idade)}
          ${anoSel ? `
          <div class="interp-item" style="margin-top:12px; border-left:3.5px solid ${anoSel.indiceVigilancia >= 55 ? "var(--danger)" : anoSel.indiceVigilancia >= 30 ? "var(--accent)" : "var(--success)"};">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <strong>${anoSel.idade} anos (${anoSel.periodo}) — ${anoSel.statusVitalidade}</strong>
              <div>
                ${anoSel.atual ? `<span class="pill pill-ok">ANO ATUAL</span>` : ""}
                ${anoSel.isClimaterico ? `<span class="pill pill-warn">Ano Climatérico</span>` : ""}
                ${anoSel.isCriticoValens ? `<span class="pill pill-warn">Valens (Ano Crítico)</span>` : ""}
                ${anoSel.temEscudoBenefico ? `<span class="pill pill-ok">🛡 Proteção Benéfica</span>` : ""}
                <span class="pill">Vigilância: ${anoSel.indiceVigilancia}%</span>
              </div>
            </div>
            <p class="muted" style="font-size:0.8rem; margin-top:4px;">
              Profecção: Casa ${anoSel.casaProfeccao} (${anoSel.signoProfeccao} · Senhor do Ano: ${anoSel.senhorAno}) · Firdaria: ${anoSel.firdaria}${anoSel.divisorTermo ? ` · Divisor (al-Qāsim): <strong>${anoSel.divisorTermo}</strong> (${anoSel.hylegDirFmt})` : ""}
            </p>
            ${anoSel.alertasPreventivos.length ? `<div style="margin-top:6px;"><strong>Pontos de Atenção Preventiva:</strong>${anoSel.alertasPreventivos.map((al) => `<div style="font-size:0.82rem; margin-top:2px;">• ${al}</div>`).join("")}</div>` : ""}
            ${anoSel.fatoresProtecao.length ? `<div style="margin-top:6px; color:var(--success);"><strong>Fatores de Proteção e Recuperação:</strong>${anoSel.fatoresProtecao.map((pr) => `<div style="font-size:0.82rem; margin-top:2px;">✓ ${pr}</div>`).join("")}</div>` : ""}
            ${(() => {
              const anoInicio = Number(String(d.mapa.dataNascimento || "1995-01-01").slice(0, 4)) + (anoSel.idade || 0);
              return `<div style="margin-top:10px;"><button type="button" class="btn btn-sm btn-primary" data-vit-jump-year="${anoInicio}">Abrir Radar Mensal de Saúde em ${anoInicio} (${anoSel.idade} anos)</button></div>`;
            })()}
          </div>` : ""}
        </section>

        <!-- RADAR MENSAL DE SAÚDE (12 MESES) -->
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">RADAR MENSAL DE SAÚDE · PRÓXIMOS 12 MESES (VARREDURA DIÁRIA)</span>
              <h2 class="serif-title">Períodos de Recuperação vs. Vigilância Preventiva</h2>
            </div>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:10px;">
            ${(d.radarSaude12Meses || []).map((m) => `
              <div class="guide-note" style="margin:0; padding:10px 12px; color:var(--text-primary); border-left-color:${m.estado.includes("Vigilância") ? "var(--danger)" : m.estado.includes("Recuperação") ? "var(--success)" : "var(--border-strong)"};">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px; gap:6px; flex-wrap:wrap;">
                  <strong>${m.rotuloCompleto}</strong>
                  <span class="pill ${m.estado.includes("Vigilância") ? "pill-warn" : m.estado.includes("Recuperação") ? "pill-ok" : ""}">${m.estado}</span>
                </div>
                <div class="muted" style="font-size:0.72rem; margin-bottom:5px;">Vigilância: ${m.scoreVigilancia}% · Recuperação: ${m.scoreRecuperacao}% · ${m.eventos.length} gatilho(s)</div>
                ${m.eventos.length
                  ? m.eventos.map((e) => `<div style="font-size:0.78rem; margin-top:4px; line-height:1.42; ${e.isForte ? "padding:5px 7px; border-radius:6px; background:var(--bg-card); font-weight:500;" : ""}">${e.isForte ? "★ " : ""}${e.tipo === "recuperacao" ? "🛡" : "⚠"} ${e.texto}</div>`).join("")
                  : `<div class="muted" style="font-size:0.77rem;">Mês de ritmo estável, sem trânsitos estreitos sobre Hyleg, Alcocoden ou Regentes C6/C8.</div>`}
              </div>`).join("")}
          </div>
        </section>
        ` : local.activeSubTab === "tasyir" ? `
        <!-- ================================================================
             SUB-ABA 2: TASYĪR MEDIEVAL (DIVISORES & DIREÇÕES PRIMÁRIAS)
             ================================================================ -->
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">SUB-ABA 2 · BLOCO A · MĀSHĀʾALLĀH, ABŪ MAʿSHAR, AL-BĪRŪNĪ &amp; GUIDO BONATTI</span>
              <h2 class="serif-title">Auditoria de Hyleg, Alcocoden &amp; Cascata de Modificadores</h2>
            </div>
            <span class="pill">${h.aprovadosCount ?? h.auditoria.filter((x) => x.aprovado).length}/${h.auditoria.length} aprovados</span>
          </div>
          <div class="guide-note" style="margin-bottom:10px; font-size:0.8rem; color:var(--text-primary);">
            <strong>Divisor Ativo (al-Qāsim / Algebutar) em ${local.dataRef.split("-").reverse().join("/")}:</strong>
            ${anoSel?.divisorTermo ? `Termo de <strong>${anoSel.divisorTermo}</strong> (Hyleg dirigido em ${anoSel.hylegDirFmt}).` : (h.divisorTermoHyleg ? `Termo natal de <strong>${h.divisorTermoHyleg}</strong>.` : "Calculado pelo arco equatorial do Hyleg.")}
          </div>
          ${alc.encontrado ? `
            <div class="interp-item" style="margin-bottom:10px;">
              <strong>Modificadores do Alcocoden (${alc.planeta} · Base ${alc.anosBase} → ${alc.anosReservaVital} anos${alc.auditoriaResumo ? ` · Δ ${alc.auditoriaResumo.deltaModificadores >= 0 ? "+" : ""}${alc.auditoriaResumo.deltaModificadores}a` : ""})</strong>
              ${alc.modificadores.length
                ? alc.modificadores.map((m) => `<div style="margin-top:4px; font-size:0.81rem;">• ${m.fator} → <strong style="color:${m.deltaAnos > 0 ? "var(--success)" : m.deltaAnos < 0 ? "var(--danger)" : "var(--text-secondary)"};">${m.rotulo}</strong></div>`).join("")
                : `<p class="muted" style="font-size:0.8rem; margin-top:4px;">Sem modificadores partil/aplicativos adicionais.</p>`}
            </div>` : ""}
          <details class="interp-item" open>
            <summary style="cursor:pointer; font-weight:600; font-size:0.83rem;">Cascata Completa do Hyleg (${h.seita} · ${h.sanTipo}) ▾</summary>
            <div class="table-wrap" style="margin-top:8px;">
              <table class="data-table">
                <thead><tr><th>Candidato</th><th>Posição</th><th>Status</th><th>Diagnóstico</th></tr></thead>
                <tbody>
                  ${h.auditoria.map((a, idx) => `
                    <tr style="${a.aprovado ? "background:var(--accent-soft); font-weight:700;" : ""}">
                      <td>${idx + 1}º ${a.candidato}</td>
                      <td>${a.posicao} (C.${a.casa})</td>
                      <td><span class="pill ${a.aprovado ? "pill-ok" : ""}">${a.aprovado ? "Aprovado" : "Descartado"}</span></td>
                      <td style="font-size:0.76rem;">${a.motivo}</td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </details>
        </section>

        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">SUB-ABA 2 · BLOCO B · QĀṬIʿ, 4 LOTES FINAIS &amp; CASAS 4 E 8</span>
              <h2 class="serif-title">Anareta, Lotes de Vitalidade e Análise das Casas 4 e 8</h2>
            </div>
          </div>
          <div class="qe-grid-3" style="margin-bottom:14px;">
            <div class="qe-card" style="border-color:var(--danger);">
              <h4 style="color:var(--danger);">Anareta (Qāṭiʿ): ${an.planeta}</h4>
              <p style="font-size:0.81rem;">${an.detalhe}</p>
              <p style="margin-top:6px; font-size:0.82rem;"><strong>Prevenção:</strong> ${an.orientacaoPreventiva}</p>
            </div>
            <div class="qe-card">
              <h4>Casa 8 — Crises e Transições (${d.analiseCasa8.signo})</h4>
              <p style="font-size:0.82rem;">${d.analiseCasa8.leitura}</p>
            </div>
            <div class="qe-card">
              <h4>Casa 4 — Velhice e Legado (${d.analiseCasa4.signo})</h4>
              <p style="font-size:0.82rem;">${d.analiseCasa4.leitura}</p>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Lote Árabe</th><th>Posição &amp; Casa</th><th>Dispositor</th><th>Fórmula</th><th>Significado</th></tr></thead>
              <tbody>
                ${d.lotesFinais.map((l) => `
                  <tr>
                    <td><strong>${l.nome}</strong><div class="muted" style="font-size:0.72rem;">${l.arabe}</div></td>
                    <td>${l.formatado} (C.${l.casa})</td>
                    <td>${l.regente} (C.${l.regenteCasa})</td>
                    <td style="font-size:0.75rem;">${l.formula}</td>
                    <td style="font-size:0.8rem;">${l.significado}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </section>

        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">SUB-ABA 2 · BLOCO C · TASYĪR (ARCOS EQUATORIAIS &amp; INTERCEPÇÃO BENÉFICA)</span>
              <h2 class="serif-title">Cronograma de Direções Primárias do Hyleg (${dirs.length})</h2>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn-sm ${local.filtroDir === "todos" ? "btn-primary" : "btn-ghost"}" data-vit-dir="todos">Todos</button>
              <button type="button" class="btn btn-sm ${local.filtroDir === "critico" ? "btn-primary" : "btn-ghost"}" data-vit-dir="critico">Faixa do Alcocoden</button>
              <button type="button" class="btn btn-sm ${local.filtroDir === "malefico" ? "btn-primary" : "btn-ghost"}" data-vit-dir="malefico">Testes / Maléficos</button>
              <button type="button" class="btn btn-sm ${local.filtroDir === "benefico" ? "btn-primary" : "btn-ghost"}" data-vit-dir="benefico">Proteções Benéficas</button>
            </div>
          </div>
          <div class="table-wrap card-scroll" style="max-height:420px;">
            <table class="data-table">
              <thead><tr><th>Idade / Ano</th><th>Direção (Arco)</th><th>Classificação &amp; Leitura Contextual</th></tr></thead>
              <tbody>
                ${dirs.length ? dirs.map((ev) => `
                  <tr style="${ev.critico ? "background:rgba(239,68,68,0.12);" : ev.natureza === "benefico" ? "background:rgba(16,185,129,0.08);" : ""}">
                    <td style="white-space:nowrap;"><strong>${ev.idade} anos</strong><div class="muted" style="font-size:0.74rem;">~${ev.anoAprox} · ${ev.sentido}</div></td>
                    <td><strong>${ev.significador} → ${ev.glyph} ${ev.promissor}</strong><div class="muted" style="font-size:0.74rem;">${ev.aspecto} · arco ${ev.arco}°</div></td>
                    <td style="font-size:0.79rem; line-height:1.42;">
                      <span class="pill ${ev.critico ? "pill-warn" : ev.natureza === "benefico" ? "pill-ok" : ""}">${ev.interceptadoPorBenefico ? "🛡 " : ""}${ev.classificacao}</span>
                      ${ev.significadoDetalhado ? `<div style="margin-top:4px;">${ev.significadoDetalhado}</div>` : ""}
                    </td>
                  </tr>`).join("") : `<tr><td colspan="3" class="muted">Nenhum arco para o filtro selecionado.</td></tr>`}
              </tbody>
            </table>
          </div>
        </section>

        ${(d.estrelasFixasDirigidas || []).length ? `
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">SUB-ABA 2 · BLOCO D · ESTRELAS FIXAS NOS PONTOS DIRIGIDOS (PRECESÃO ${String(d.mapa.dataNascimento || "1995").slice(0, 4)} · AL-BĪRŪNĪ / BONATTI)</span>
              <h2 class="serif-title">Contatos do Hyleg e Ascendente Dirigidos com Estrelas Fixas (${d.estrelasFixasDirigidas.length})</h2>
            </div>
            <span class="pill">Orbe ±1° Equatorial (~±1 ano)</span>
          </div>
          <p class="muted" style="font-size:0.79rem; margin:0 0 10px;">
            Verifica conjunções diretas por Ascensão Oblíqua local do <strong>Hyleg</strong> e do <strong>Ascendente</strong> com as 4 Estrelas Reais (Aldebaran, Regulus, Antares, Fomalhaut) e estrelas clássicas de sustentação ou alerta (Algol, Scheat, Spica, Rigel, Sirius), ajustadas pela precessão de 50,29"/ano para o ano de nascimento.
          </p>
          <div class="table-wrap card-scroll" style="max-height:360px;">
            <table class="data-table" style="font-size:0.78rem;">
              <thead><tr><th>Idade / Janela</th><th>Ponto → Estrela Fixa</th><th>Classificação</th><th>Leitura na Vitalidade</th></tr></thead>
              <tbody>
                ${d.estrelasFixasDirigidas.map((st) => `
                  <tr style="${Math.abs(st.idadeExata - idadeAt) <= 1.2 ? "background:var(--accent-soft); font-weight:700;" : st.categoriaVital === "CRISE_ANARETA" ? "background:rgba(239,68,68,0.09);" : st.categoriaVital === "ESTABILIDADE_REAL" ? "background:rgba(16,185,129,0.07);" : ""}">
                    <td style="white-space:nowrap;"><strong>~${st.idadeExata} anos</strong>${Math.abs(st.idadeExata - idadeAt) <= 1.2 ? ` <span class="pill pill-ok">JANELA ATUAL</span>` : ""}<div class="muted" style="font-size:0.72rem;">~${st.anoAprox} · ${st.janelaAtuacao.inicio}–${st.janelaAtuacao.fim}a</div></td>
                    <td><strong>${st.pontoDirigido} → ★ ${st.estrela}</strong><div class="muted" style="font-size:0.72rem;">${st.longitudeNatalAjustada} (${st.constelacao} · ${st.natureza}) · arco ${st.arcoGraus}°</div></td>
                    <td><span class="pill ${st.categoriaVital === "ESTABILIDADE_REAL" ? "pill-ok" : st.categoriaVital === "CRISE_ANARETA" ? "pill-warn" : ""}">${st.categoriaVital === "ESTABILIDADE_REAL" ? "★ Estrela Real / Suporte" : st.categoriaVital === "CRISE_ANARETA" ? "⚠ Alerta / Anareta" : "Atenção Moderada"}</span></td>
                    <td style="font-size:0.78rem; line-height:1.42;">${st.efeitoVitalidade}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </section>` : ""}
        ` : `
        <!-- ================================================================
             SUB-ABA 3: MEDICINA ASTROLÓGICA HUMORAL (GALENO, IBN SĪNĀ & IBN EZRA)
             ================================================================ -->
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">SUB-ABA 3 · BLOCO A · AL-MIZĀJ (GALENO, IBN SĪNĀ &amp; IBN EZRA)</span>
              <h2 class="serif-title">Balanço das 4 Qualidades Primitivas — ${hum?.resumoCompacto || d.mapa.temperamento}</h2>
            </div>
            <span class="pill pill-ok">Primário: ${hum?.temperamentoPrimario || d.mapa.temperamento} · Secundário: ${hum?.temperamentoSecundario || "—"}</span>
          </div>
          <div class="angles-grid" style="margin-bottom:12px;">
            <div class="angle-box"><span class="kicker">QUENTE (CALOR)</span><strong>${hum?.qualidadesTotais?.quente ?? 0} pts</strong></div>
            <div class="angle-box"><span class="kicker">ÚMIDO (UMIDADE)</span><strong>${hum?.qualidadesTotais?.umido ?? 0} pts</strong></div>
            <div class="angle-box"><span class="kicker">FRIO (FRIEZA)</span><strong>${hum?.qualidadesTotais?.frio ?? 0} pts</strong></div>
            <div class="angle-box"><span class="kicker">SECO (SECURA)</span><strong>${hum?.qualidadesTotais?.seco ?? 0} pts</strong></div>
          </div>
          <div class="table-wrap">
            <table class="data-table" style="font-size:0.79rem;">
              <thead><tr><th>Testemunho Clássico</th><th>Descrição no Mapa</th><th>Q</th><th>U</th><th>F</th><th>S</th></tr></thead>
              <tbody>
                ${(hum?.auditoriaFatores || []).map((f) => `
                  <tr>
                    <td><strong>${f.fator}</strong></td>
                    <td>${f.descricao}</td>
                    <td>${f.qualidades.quente || "—"}</td>
                    <td>${f.qualidades.umido || "—"}</td>
                    <td>${f.qualidades.frio || "—"}</td>
                    <td>${f.qualidades.seco || "—"}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </section>

        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">SUB-ABA 3 · BLOCO B · ANATOMIA ASTROLÓGICA &amp; 5 EIXOS VITAIS</span>
              <h2 class="serif-title">Mapa Preventivo do Organismo (Casa 1, Casa 6 &amp; Gatilhos Agudos)</h2>
            </div>
          </div>
          <div class="qe-grid-2" style="margin-bottom:12px;">
            <div class="interp-item">
              <strong>Casa 1 (${hum?.anatomiaVulnerabilidades?.signoCasa1 || "—"} — Constituição Base):</strong>
              <p style="font-size:0.81rem; margin:4px 0 0;">${hum?.anatomiaVulnerabilidades?.sistemasCasa1 || "—"}</p>
            </div>
            <div class="interp-item">
              <strong>Casa 6 (${hum?.anatomiaVulnerabilidades?.signoCasa6 || "—"} — Rotina &amp; Saúde):</strong>
              <p style="font-size:0.81rem; margin:4px 0 0;">${hum?.anatomiaVulnerabilidades?.sistemasCasa6 || "—"}</p>
            </div>
          </div>
          ${(hum?.anatomiaVulnerabilidades?.gatilhosAgudos || []).length ? `
            <div class="guide-note" style="margin-bottom:12px; border-left-color:var(--danger); color:var(--text-primary);">
              <strong>Gatilhos Agudos ao Horizonte:</strong>
              ${hum.anatomiaVulnerabilidades.gatilhosAgudos.map((g) => `<div style="font-size:0.8rem; margin-top:3px;">⚠ ${g}</div>`).join("")}
            </div>` : ""}
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Eixo Vital</th><th>Signo</th><th>Sistemas Orgânicos Sensíveis</th></tr></thead>
              <tbody>
                ${(d.mapaAnatomico || []).map((m) => `
                  <tr>
                    <td><strong>${m.eixo}</strong></td>
                    <td><span class="pill">${m.signo}</span></td>
                    <td style="font-size:0.8rem;">${m.sistemas}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </section>

        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">SUB-ABA 3 · BLOCO C · REGIME DE SAÚDE POR ANTIPATIA &amp; SIMPATIA</span>
              <h2 class="serif-title">Protocolo de Qualidade de Vida (As 6 Coisas Não-Naturais)</h2>
            </div>
          </div>
          <div class="qe-grid-2" style="gap:10px;">
            ${[
              ["1. Alimentação & Hidratação", hum?.seisCoisasNaoNaturais?.alimentacaoHidratacao],
              ["2. Exercício & Movimento", hum?.seisCoisasNaoNaturais?.exercicioMovimento],
              ["3. Sono & Vigília", hum?.seisCoisasNaoNaturais?.sonoVigilia],
              ["4. Ar, Clima & Ambiente", hum?.seisCoisasNaoNaturais?.arClimaAmbiente],
              ["5. Excreção & Metabolismo", hum?.seisCoisasNaoNaturais?.excrecaoMetabolismo],
              ["6. Paixões da Alma & Mente", hum?.seisCoisasNaoNaturais?.paixoesAlmaMente]
            ].map(([tit, txt]) => `
              <div class="interp-item">
                <strong style="color:var(--accent-strong);">${tit}</strong>
                <p style="font-size:0.8rem; line-height:1.48; margin:4px 0 0;">${txt || "—"}</p>
              </div>`).join("")}
          </div>
        </section>
        `}

        <!-- RODAPÉ ÉTICO TRADICIONAL -->
        <section class="card col-12" style="padding:12px 18px;">
          <p class="muted" style="font-size:0.79rem; margin:0; text-align:center;">
            <strong>Nota Ética Tradicional:</strong> ${d.notaEtica}
          </p>
        </section>
      </div>`;
  }

  function bindOnce() {
    if (local.bound) return;
    local.bound = true;
    document.addEventListener("change", (e) => {
      if (!e.target.closest("#vitalidade-root")) return;
      if (e.target.id === "vit-data-ref") {
        local.dataRef = e.target.value || new Date().toISOString().slice(0, 10);
      }
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest("#vitalidade-root")) return;
      if (e.target.id === "btn-vit-atualizar-data") {
        const inp = document.getElementById("vit-data-ref");
        if (inp?.value) local.dataRef = inp.value;
        if (local.mapaId) carregar(local.mapaId);
        return;
      }
      if (e.target.id === "btn-vit-hoje") {
        local.dataRef = new Date().toISOString().slice(0, 10);
        if (local.mapaId) carregar(local.mapaId);
        return;
      }
      const subBtn = e.target.closest("[data-vit-subtab]");
      if (subBtn) {
        local.activeSubTab = subBtn.dataset.vitSubtab;
        draw();
        return;
      }
      const aphBtn = e.target.closest("[data-vit-aph]");
      if (aphBtn) {
        local.aphesisPonto = aphBtn.dataset.vitAph;
        draw();
        return;
      }
      if (e.target.id === "btn-vit-toggle-crit") {
        local.radarOnlyCritical = !local.radarOnlyCritical;
        draw();
        return;
      }
      const btnJump = e.target.closest("[data-vit-jump-year]");
      if (btnJump) {
        const targetY = btnJump.dataset.vitJumpYear;
        if (targetY && local.mapaId) {
          local.dataRef = `${targetY}-01-01`;
          carregar(local.mapaId);
        }
        return;
      }
      const dirBtn = e.target.closest("[data-vit-dir]");
      if (dirBtn) {
        local.filtroDir = dirBtn.dataset.vitDir;
        draw();
        return;
      }
      const rangeBtn = e.target.closest("[data-vit-range]");
      if (rangeBtn) {
        local.bioRange = rangeBtn.dataset.vitRange;
        draw();
        return;
      }
      const ageEl = e.target.closest("[data-vit-age]");
      if (ageEl) {
        local.selectedAge = Number(ageEl.dataset.vitAge);
        draw();
      }
    });
  }

  function render(container, mapa) {
    bindOnce();
    local.container = container;
    if (!mapa || !mapa.id) {
      container.innerHTML = `<section class="card col-12"><p class="muted">Selecione um mapa para abrir o módulo de Vitalidade.</p></section>`;
      return;
    }
    if (local.mapaId !== mapa.id || !local.dados) {
      local.mapaId = mapa.id;
      carregar(mapa.id);
    } else {
      draw();
    }
  }

  return { render };
})();
