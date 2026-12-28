window.VitalidadeUI = (() => {
  const local = {
    mapaId: null,
    dataRef: new Date().toISOString().slice(0, 10),
    dados: null,
    loading: false,
    bioRange: "atual", // atual | 0_19 | 20_39 | 40_59 | 60_79 | 80_90 | todos
    selectedAge: null,
    filtroDir: "todos",
    container: null,
    bound: false
  };

  async function carregar(mapaId) {
    local.loading = true;
    draw();
    try {
      const res = await fetch(`/api/mapas/${encodeURIComponent(mapaId)}/vitalidade?data=${encodeURIComponent(local.dataRef)}`);
      local.dados = res.ok ? await res.json() : null;
      local.selectedAge = local.dados?.mapa?.idadeAtual ?? 30;
    } catch (_) {
      local.dados = null;
    }
    local.loading = false;
    draw();
  }

  function buildHealthTimelineSVG(lista = [], selectedAge = 0) {
    if (!lista.length) return "";
    const W = 820, H = 195, padL = 24, padR = 12, padT = 18, padB = 34;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const slotW = plotW / lista.length;
    const barW = Math.max(4, Math.min(20, slotW * 0.72));
    const step = lista.length > 45 ? 5 : lista.length > 22 ? 2 : 1;

    const bars = lista.map((item, idx) => {
      const cx = padL + idx * slotW + slotW / 2;
      const val = Math.max(8, item.indiceVigilancia);
      const h = (val / 100) * plotH;
      const isSel = item.idade === selectedAge;
      const fill = item.indiceVigilancia >= 55
        ? "#ef4444"
        : item.indiceVigilancia >= 30
          ? "#f59e0b"
          : item.fatoresProtecao.length > 0
            ? "#10b981"
            : "var(--border-strong)";

      return `
        <g data-vit-age="${item.idade}" style="cursor:pointer;">
          <rect x="${(padL + idx * slotW).toFixed(1)}" y="${padT - 4}" width="${slotW.toFixed(1)}" height="${plotH + 28}" fill="${isSel ? "var(--accent-soft)" : "transparent"}" rx="3" />
          <rect x="${(cx - barW / 2).toFixed(1)}" y="${(padT + plotH - h).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(4, h).toFixed(1)}" rx="2" fill="${fill}" stroke="${item.atual ? "#ffffff" : "none"}" stroke-width="${item.atual ? "1.4" : "0"}" />
          ${item.isClimaterico ? `<circle cx="${cx.toFixed(1)}" cy="${Math.max(8, padT + plotH - h - 6).toFixed(1)}" r="2.6" fill="#e2b85c" />` : ""}
          ${(item.lotesBloco3Ativados && item.lotesBloco3Ativados.length) ? `<circle cx="${cx.toFixed(1)}" cy="${Math.max(4, padT + plotH - h - (item.isClimaterico ? 12 : 6)).toFixed(1)}" r="2.3" fill="#a855f7" />` : ""}
          ${(idx % step === 0 || isSel || item.atual) ? `<text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="8.5" font-weight="${isSel || item.atual ? "700" : "500"}" fill="var(--text-primary)">${item.idade}a</text>` : ""}
        </g>`;
    }).join("");

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" role="img" aria-label="Linha do Tempo Biográfica de Saúde">
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--border-strong)" stroke-width="1" />
        ${bars}
      </svg>
      <div style="display:flex; gap:14px; justify-content:center; font-size:0.76rem; margin-top:4px; flex-wrap:wrap;">
        <span><span style="display:inline-block; width:10px; height:10px; border-radius:2px; background:#ef4444; margin-right:4px;"></span>Alta Vigilância (≥ 55%)</span>
        <span><span style="display:inline-block; width:10px; height:10px; border-radius:2px; background:#f59e0b; margin-right:4px;"></span>Atenção Moderada (30–54%)</span>
        <span><span style="display:inline-block; width:10px; height:10px; border-radius:2px; background:#10b981; margin-right:4px;"></span>Vitalidade Protegida</span>
        <span><span style="display:inline-block; width:8px; height:8px; border-radius:50%; background:#e2b85c; margin-right:4px;"></span>Ano Climatérico (7 / 9)</span>
        <span><span style="display:inline-block; width:8px; height:8px; border-radius:50%; background:#a855f7; margin-right:4px;"></span>Lote Árabe (Bloco 3)</span>
      </div>`;
  }

  function draw() {
    if (!local.container) return;
    if (local.loading) {
      local.container.innerHTML = `<section class="card col-12"><p class="muted">A calcular Hyleg, Alcocoden, Anareta, Histórico 0–90 anos e Direções Primárias...</p></section>`;
      return;
    }
    const d = local.dados;
    if (!d) {
      local.container.innerHTML = `<section class="card col-12"><p class="muted">Não foi possível carregar o módulo de Vitalidade e Longevidade.</p></section>`;
      return;
    }

    const h = d.hyleg;
    const alc = d.alcocoden;
    const an = d.anareta;
    const idadeAtual = d.mapa?.idadeAtual ?? 30;
    const histAll = d.historicoVitalidade || [];

    const histFiltrado = histAll.filter((x) => {
      if (local.bioRange === "atual") return x.idade >= Math.max(0, idadeAtual - 5) && x.idade <= Math.min(90, idadeAtual + 15);
      if (local.bioRange === "0_19") return x.idade <= 19;
      if (local.bioRange === "20_39") return x.idade >= 20 && x.idade <= 39;
      if (local.bioRange === "40_59") return x.idade >= 40 && x.idade <= 59;
      if (local.bioRange === "60_79") return x.idade >= 60 && x.idade <= 79;
      if (local.bioRange === "80_90") return x.idade >= 80;
      return true;
    });

    const alvoHist = histFiltrado.length ? histFiltrado : histAll;
    const anoSel = histAll.find((x) => x.idade === local.selectedAge) || alvoHist[0];

    const dirsAll = d.direcoesHyleg || [];
    const dirs = dirsAll.filter((ev) => {
      if (local.filtroDir === "malefico") return ev.natureza === "malefico";
      if (local.filtroDir === "benefico") return ev.natureza === "benefico";
      if (local.filtroDir === "critico") return ev.critico;
      return true;
    });

    local.container.innerHTML = `
      <div id="vitalidade-root" style="display:contents;">
        <!-- PAINEL SUPERIOR: OS 4 PILARES VITAIS -->
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">AL-HILĀJ WA-L-KADKHUDĀH · MEDICINA HUMORAL &amp; LONGEVIDADE</span>
              <h2 class="serif-title">Vitalidade, Longevidade e Ciclos de Saúde — ${d.mapa.nome}</h2>
            </div>
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <span class="pill">Seita ${d.mapa.seita} · ${idadeAtual} anos · Naibod 0°59'08"</span>
              <label for="vit-data-ref" style="font-size:0.78rem; color:var(--text-secondary);">Data:</label>
              <input type="date" id="vit-data-ref" name="vitDataRef" value="${local.dataRef}" style="padding:5px 8px; font-size:0.8rem;" />
              <button type="button" class="btn btn-sm btn-primary" id="btn-vit-atualizar-data">Atualizar</button>
              <button type="button" class="btn btn-sm btn-ghost" id="btn-vit-hoje">Hoje</button>
            </div>
          </div>

          <div class="angles-grid" style="margin-bottom:12px;">
            <div class="angle-box">
              <span class="kicker">1. HYLEG (DOADOR DA VIDA)</span>
              <strong>${h.encontrado ? `${h.eleito.nome} (${h.eleito.formatado})` : "Sem Hyleg Definido"}</strong>
              <span class="muted" style="font-size:0.75rem;">${h.encontrado ? `Casa ${h.eleito.house} · Validado por ${h.eleito.validadorPrincipal.planeta}` : "Vitalidade mantida por rotina preventiva"}</span>
            </div>
            <div class="angle-box">
              <span class="kicker">2. ALCOCODEN (RESERVA VITAL)</span>
              <strong>${alc.encontrado ? `${alc.planeta} · Base ${alc.anosReservaVital} anos` : "Indefinido"}</strong>
              <span class="muted" style="font-size:0.75rem;">${alc.encontrado ? `${alc.colunaLabel} (${alc.pontosNoHyleg} pts no Hyleg)` : "Julgar pelo regente do ASC e luminares"}</span>
            </div>
            <div class="angle-box" style="border-color:var(--danger);">
              <span class="kicker" style="color:var(--danger);">3. ANARETA (PONTO DE ATENÇÃO)</span>
              <strong>${an.planeta} (${an.signo} · C.${an.casa})</strong>
              <span class="muted" style="font-size:0.75rem;">${an.criterio}</span>
            </div>
            <div class="angle-box">
              <span class="kicker">4. CONSTITUIÇÃO (AL-MIZĀJ)</span>
              <strong>${d.mapa.temperamento}</strong>
              <span class="muted" style="font-size:0.75rem;">${d.mapa.temperamentoContagem ? `Q:${d.mapa.temperamentoContagem.quente} · Ú:${d.mapa.temperamentoContagem.umido} · F:${d.mapa.temperamentoContagem.frio} · S:${d.mapa.temperamentoContagem.seco}` : "Equilíbrio humoral"}</span>
            </div>
          </div>

          ${h.encontrado && h.eleito.interpretacao ? `<div class="guide-note" style="color:var(--text-primary); margin-bottom:8px;"><strong>Hyleg (${h.eleito.nome}):</strong> ${h.eleito.interpretacao}</div>` : ""}
          ${alc.encontrado ? `<div class="guide-note" style="color:var(--text-primary); margin:0;"><strong>Alcocoden (${alc.planeta}):</strong> ${alc.faixaClassificacao} ${alc.motivoColuna}</div>` : ""}
        </section>

        <!-- MAPA PREVENTIVO DO ORGANISMO (5 EIXOS) -->
        <section class="card col-6">
          <div class="card-header">
            <div>
              <span class="kicker">MEDICINA ÁRABE APLICADA · 5 EIXOS</span>
              <h2 class="serif-title">Mapa Preventivo do Organismo</h2>
            </div>
          </div>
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

        <!-- AUDITORIA HYLEG & MODIFICADORES ALCOCODEN -->
        <section class="card col-6">
          <div class="card-header">
            <div>
              <span class="kicker">AUDITORIA TÉCNICA · CASCATA &amp; MODIFICADORES</span>
              <h2 class="serif-title">Validação do Hyleg &amp; Alcocoden</h2>
            </div>
            <span class="pill">${h.aprovadosCount ?? h.auditoria.filter((x) => x.aprovado).length}/${h.auditoria.length} aprovados</span>
          </div>
          <div class="guide-note" style="margin-bottom:10px; font-size:0.79rem; color:var(--text-primary);">
            <strong>Critérios Ativos:</strong> Alcabitius (5°), Sol C7/C9 masculino em seita diurna, Divisor (<em>al-Qāsim</em>) do Hyleg${h.divisorTermoHyleg ? ` em <strong>${h.divisorTermoHyleg}</strong>` : ""}, <em>Pars Mortis</em> na cúspide real da Casa 8 e <em>Tasyīr</em> até <em>Pars Mortis</em> / <em>Pars Anaretae</em> (${d.auditoriaTecnica?.direcoesComPars ?? 0} arcos).
          </div>
          ${alc.encontrado ? `
            <div class="interp-item" style="margin-bottom:10px;">
              <strong>Modificadores do Alcocoden (${alc.planeta} · Base ${alc.anosBase} → ${alc.anosReservaVital} anos${alc.auditoriaResumo ? ` · Δ ${alc.auditoriaResumo.deltaModificadores >= 0 ? "+" : ""}${alc.auditoriaResumo.deltaModificadores}a` : ""})</strong>
              ${alc.auditoriaResumo ? `<div class="muted" style="font-size:0.75rem; margin-top:2px;">Termo do Alcocoden: <strong>${alc.auditoriaResumo.divisorTermoAtual}</strong> · Recepção mútua c/ Hyleg: <strong>${alc.auditoriaResumo.recepcaoMutuaComHyleg ? "Sim" : "Não"}</strong></div>` : ""}
              ${alc.modificadores.length
                ? alc.modificadores.map((m) => `<div style="margin-top:4px; font-size:0.81rem;">• ${m.fator} → <strong style="color:${m.deltaAnos > 0 ? "var(--success)" : m.deltaAnos < 0 ? "var(--danger)" : "var(--text-secondary)"};">${m.rotulo}</strong></div>`).join("")
                : `<p class="muted" style="font-size:0.8rem; margin-top:4px;">Sem modificadores partil/aplicativos adicionais.</p>`}
            </div>` : ""}
          <details class="interp-item">
            <summary style="cursor:pointer; font-weight:600; font-size:0.83rem;">Ver Cascata Completa do Hyleg (${h.seita} · ${h.sanTipo}) ▾</summary>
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

        <!-- LINHA DO TEMPO BIOGRÁFICA DE SAÚDE (0 A 90 ANOS) -->
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">HISTÓRICO BIOGRÁFICO DA SAÚDE (0 A 90 ANOS) · ANOS CLIMATÉRICOS &amp; INTERCEPÇÕES</span>
              <h2 class="serif-title">Linha do Tempo de Vitalidade e Ciclos Preventivos</h2>
            </div>
            <div style="display:flex; gap:5px; flex-wrap:wrap;">
              ${[
                ["atual", "Momento Atual"],
                ["0_19", "0–19a"],
                ["20_39", "20–39a"],
                ["40_59", "40–59a"],
                ["60_79", "60–79a"],
                ["80_90", "80–90a"],
                ["todos", "0–90a"]
              ].map(([k, lbl]) => `<button type="button" class="btn btn-sm ${local.bioRange === k ? "btn-primary" : "btn-ghost"}" data-vit-range="${k}">${lbl}</button>`).join("")}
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
                ${(anoSel.lotesBloco3Ativados && anoSel.lotesBloco3Ativados.length) ? `<span class="pill" style="border-color:#a855f7; color:#a855f7;">★ ${anoSel.lotesBloco3Ativados.length} ${anoSel.lotesBloco3Ativados.length === 1 ? "Lote Bloco 3" : "Lotes Bloco 3"}</span>` : ""}
                ${anoSel.temEscudoBenefico ? `<span class="pill pill-ok">🛡 Proteção Benéfica</span>` : ""}
                <span class="pill">Vigilância: ${anoSel.indiceVigilancia}%</span>
              </div>
            </div>
            <p class="muted" style="font-size:0.8rem; margin-top:4px;">
              Profecção: Casa ${anoSel.casaProfeccao} (${anoSel.signoProfeccao} · Senhor do Ano: ${anoSel.senhorAno}) · Firdaria: ${anoSel.firdaria}${anoSel.divisorTermo ? ` · Divisor (al-Qāsim): <strong>${anoSel.divisorTermo}</strong> (${anoSel.hylegDirFmt})` : ""}
            </p>
            ${(anoSel.lotesBloco3Ativados && anoSel.lotesBloco3Ativados.length) ? `<div style="margin-top:6px;"><strong>Lotes Árabes de Vitalidade Ativados (Bloco 3):</strong>${anoSel.lotesBloco3Ativados.map((lt) => `<div style="font-size:0.82rem; margin-top:2px;">★ <strong>${lt.nome}</strong> (${lt.arabe} · ${lt.signo}, C.${lt.casa}, disp. ${lt.regente}) — ${lt.via}</div>`).join("")}</div>` : ""}
            ${anoSel.alertasPreventivos.length ? `<div style="margin-top:6px;"><strong>Pontos de Atenção Preventiva:</strong>${anoSel.alertasPreventivos.map((al) => `<div style="font-size:0.82rem; margin-top:2px;">• ${al}</div>`).join("")}</div>` : ""}
            ${anoSel.fatoresProtecao.length ? `<div style="margin-top:6px; color:var(--success);"><strong>Fatores de Proteção e Recuperação:</strong>${anoSel.fatoresProtecao.map((pr) => `<div style="font-size:0.82rem; margin-top:2px;">✓ ${pr}</div>`).join("")}</div>` : ""}
          </div>` : ""}
        </section>

        <!-- RADAR MENSAL DE RECUPERAÇÃO VS VIGILÂNCIA (12 MESES) -->
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">RADAR MENSAL DE SAÚDE · PRÓXIMOS 12 MESES</span>
              <h2 class="serif-title">Períodos de Recuperação vs. Vigilância Preventiva</h2>
            </div>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:10px;">
            ${(d.radarSaude12Meses || []).map((m) => `
              <div class="guide-note" style="margin:0; padding:10px 12px; color:var(--text-primary); border-left-color:${m.estado.includes("Vigilância") ? "var(--danger)" : m.estado.includes("Recuperação") ? "var(--success)" : "var(--border-strong)"};">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                  <strong>${m.rotuloCompleto}</strong>
                  <span class="pill ${m.estado.includes("Vigilância") ? "pill-warn" : m.estado.includes("Recuperação") ? "pill-ok" : ""}">${m.estado}</span>
                </div>
                ${m.eventos.length
                  ? m.eventos.map((e) => `<div style="font-size:0.78rem; margin-top:3px;">${e.tipo === "recuperacao" ? "🛡" : "⚠"} ${e.texto}</div>`).join("")
                  : `<div class="muted" style="font-size:0.77rem;">Sem trânsitos tensos maiores sobre Hyleg/Alcocoden.</div>`}
              </div>`).join("")}
          </div>
        </section>

        <!-- ANARETA, LOTES FINAIS E CASAS 4 / 8 -->
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">BLOCO 3 · QĀṬIʿ, 4 LOTES FINAIS &amp; CASAS 4 E 8</span>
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

        <!-- CRONOGRAMA DE DIREÇÕES PRIMÁRIAS DO HYLEG -->
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">TASYĪR · DIREÇÕES PRIMÁRIAS DO HYLEG (COM DETECTOR DE INTERCEPÇÃO BENÉFICA)</span>
              <h2 class="serif-title">Cronograma de Arcos Equatoriais (${dirs.length})</h2>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn-sm ${local.filtroDir === "todos" ? "btn-primary" : "btn-ghost"}" data-vit-dir="todos">Todos</button>
              <button type="button" class="btn btn-sm ${local.filtroDir === "critico" ? "btn-primary" : "btn-ghost"}" data-vit-dir="critico">Faixa do Alcocoden</button>
              <button type="button" class="btn btn-sm ${local.filtroDir === "malefico" ? "btn-primary" : "btn-ghost"}" data-vit-dir="malefico">Testes / Maléficos</button>
              <button type="button" class="btn btn-sm ${local.filtroDir === "benefico" ? "btn-primary" : "btn-ghost"}" data-vit-dir="benefico">Proteções Benéficas</button>
            </div>
          </div>
          <div class="table-wrap card-scroll" style="max-height:380px;">
            <table class="data-table">
              <thead><tr><th>Idade / Ano</th><th>Direção (Arco)</th><th>Sentido</th><th>Classificação &amp; Intercepção</th></tr></thead>
              <tbody>
                ${dirs.length ? dirs.map((ev) => `
                  <tr style="${ev.critico ? "background:rgba(239,68,68,0.12); font-weight:700;" : ev.natureza === "benefico" ? "background:rgba(16,185,129,0.08);" : ""}">
                    <td><strong>${ev.idade} anos</strong> <span class="muted">(~${ev.anoAprox})</span></td>
                    <td>${ev.significador} → <strong>${ev.glyph} ${ev.promissor}</strong> (${ev.aspecto} · ${ev.arco}°)</td>
                    <td><span class="pill">${ev.sentido}</span></td>
                    <td>
                      <span class="pill ${ev.critico ? "pill-warn" : ev.natureza === "benefico" ? "pill-ok" : ""}">${ev.interceptadoPorBenefico ? "🛡 " : ""}${ev.classificacao}</span>
                      ${ev.mitigadoPor ? `<div class="muted" style="font-size:0.74rem; margin-top:2px;">🛡 Amortecido por ${ev.mitigadoPor}</div>` : ""}
                    </td>
                  </tr>`).join("") : `<tr><td colspan="4" class="muted">Nenhum arco para o filtro selecionado.</td></tr>`}
              </tbody>
            </table>
          </div>
        </section>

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
    if (local.mapaId !== mapa.id || !local.dados) {
      local.mapaId = mapa.id;
      local.dados = null;
      carregar(mapa.id);
    } else {
      draw();
    }
  }

  return { render };
})();