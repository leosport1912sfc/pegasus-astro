window.RetificacaoUI = (() => {
  const local = {
    mapaId: null,
    mapa: null,
    container: null,
    callbacks: {},
    categorias: {},
    eventos: [],
    loadingEventos: false,
    executando: false,
    resultado: null,
    comparacao: null,
    horariosComparar: [],
    trutinaView: "retificada",
    params: {
      modo: "fino",
      margemMinutos: 60,
      turnoInicioHora: 6,
      turnoFimHora: 12,
      gestationMonths: 10,
      trutinaVariant: "auto",
      customTimes: [],
      onlyCustomTimes: false,
      primaryKey: "ptolemy",
      conceptionLat: "",
      conceptionLng: "",
      horizonPrefs: {
        signo: "",
        termo: "",
        face: "",
        decano: "",
        modoFiltro: "bonus"
      },
      weights: {
        direcoesPrimarias: 1.0,
        profeccoes: 1.0,
        revolucaoSolar: 1.0,
        firdaria: 1.0,
        liberacaoZodiacal: 1.0,
        transitosAngulos: 1.0,
        animodar: 1.0,
        trutina: 1.0,
        horaPlanetaria: 1.0,
        fisionomia: 1.0
      }
    },
    bound: false
  };

  function escapeHtml(s = "") {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function fmtData(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || "—";
    const [a, m, d] = iso.split("-");
    return `${d}/${m}/${a}`;
  }

  function buildCurveSVG(curva = []) {
    if (!curva.length) return "";
    const W = 740, H = 190, padL = 36, padR = 16, padT = 18, padB = 30;
    const maxS = Math.max(1, ...curva.map((p) => p.score));
    const minS = Math.min(0, ...curva.map((p) => p.score));
    const span = Math.max(1, maxS - minS);
    const xOf = (i) => padL + (i / Math.max(1, curva.length - 1)) * (W - padL - padR);
    const yOf = (v) => padT + (1 - (v - minS) / span) * (H - padT - padB);
    const pts = curva.map((p, i) => `${xOf(i).toFixed(1)},${yOf(p.score).toFixed(1)}`).join(" ");
    const area = `${padL},${H - padB} ${pts} ${xOf(curva.length - 1).toFixed(1)},${H - padB}`;

    const stepTick = Math.max(1, Math.floor(curva.length / 7));
    const ticks = [];
    for (let i = 0; i < curva.length; i += stepTick) ticks.push(i);
    if (ticks[ticks.length - 1] !== curva.length - 1) ticks.push(curva.length - 1);

    let bestIdx = 0;
    curva.forEach((p, i) => { if (p.score > curva[bestIdx].score) bestIdx = i; });

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" role="img" aria-label="Curva de Retificação">
        <defs>
          <linearGradient id="retifGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#c99b42" stop-opacity="0.45" />
            <stop offset="100%" stop-color="#c99b42" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="var(--border-strong)" stroke-width="1" />
        <polygon points="${area}" fill="url(#retifGrad)" />
        <polyline points="${pts}" fill="none" stroke="var(--accent-strong)" stroke-width="2.2" />
        <circle cx="${xOf(bestIdx).toFixed(1)}" cy="${yOf(curva[bestIdx].score).toFixed(1)}" r="4.5" fill="#10b981" stroke="#fff" stroke-width="1.5" />
        <text x="${xOf(bestIdx).toFixed(1)}" y="${Math.max(12, yOf(curva[bestIdx].score) - 8).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--accent-strong)">
          Pico ${curva[bestIdx].horario} · ${curva[bestIdx].signoAsc}
        </text>
        ${ticks.map((i) => `<text x="${xOf(i).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="9.5" fill="var(--text-secondary)">${curva[i].horario}</text>`).join("")}
      </svg>`;
  }

  async function carregarEventos(mapaId) {
    local.loadingEventos = true;
    draw();
    try {
      const res = await fetch(`/api/mapas/${mapaId}/retificacao/eventos`);
      if (res.ok) {
        const json = await res.json();
        local.eventos = json.eventos || [];
        local.categorias = json.categorias || {};
      }
    } catch (_) { }
    local.loadingEventos = false;
    draw();
  }

  async function executarRetificacao() {
    if (!local.mapa) return;
    local.executando = true;
    draw();
    try {
      const payload = {
        ...local.params,
        conceptionLat: local.params.conceptionLat === "" ? undefined : Number(local.params.conceptionLat),
        conceptionLng: local.params.conceptionLng === "" ? undefined : Number(local.params.conceptionLng)
      };
      const res = await fetch(`/api/mapas/${local.mapa.id}/retificacao/executar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Falha ao executar retificação");
      local.resultado = await res.json();
      local.comparacao = null;
      const sugeridos = (local.resultado.topCandidatos || []).slice(0, 3).map((c) => c.horario);
      if (local.mapa.horaNascimento && !sugeridos.includes(local.mapa.horaNascimento)) {
        sugeridos.push(local.mapa.horaNascimento);
      }
      local.horariosComparar = [...new Set(sugeridos)];
    } catch (err) {
      alert(`Erro na retificação: ${err.message}`);
    } finally {
      local.executando = false;
      draw();
    }
  }

  async function executarComparacao() {
    if (!local.mapa || !local.horariosComparar.length) return;
    try {
      const res = await fetch(`/api/mapas/${local.mapa.id}/retificacao/comparar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          horarios: local.horariosComparar,
          primaryKey: local.params.primaryKey,
          weights: local.params.weights,
          horizonPrefs: local.params.horizonPrefs
        })
      });
      if (res.ok) {
        const json = await res.json();
        local.comparacao = json.comparacao || json.comparativo || [];
        draw();
      }
    } catch (_) { }
  }

  async function aplicarHorarioAoMapa(horario) {
    if (!local.mapa || !horario) return;
    if (!confirm(`Aplicar o horário retificado ${horario} ao mapa de ${local.mapa.nome}?`)) return;
    const res = await fetch(`/api/mapas/${local.mapa.id}/retificacao/aplicar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ horario })
    });
    if (res.ok) {
      alert(`Horário ${horario} aplicado com sucesso.`);
      if (typeof local.callbacks.onMapaAtualizado === "function") {
        local.callbacks.onMapaAtualizado();
      }
    }
  }

  function renderJanusTrutinaHTML(trutina) {
    if (!trutina) return `<p class="muted">Sem dados disponíveis para a Trutina de Hermes.</p>`;
    const p = trutina.parametros || {};
    const porMes = trutina.porMesLunar || [];
    const bq = trutina.baileyQuickening;
    const varAtual = local.params.trutinaVariant || "auto";
    const isManual = varAtual !== "auto";

    return `
      <div class="card-header">
        <div>
          <span class="kicker">ÉPOCA PRÉ-NATAL · TRADIÇÃO DA CONCEPÇÃO</span>
          <h2 class="serif-title">Trutina de Hermes e Carta de Vivificação</h2>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-sm ${local.trutinaView === "retificada" ? "btn-primary" : "btn-ghost"}" data-trutina-view="retificada">Carta Retificada</button>
          <button type="button" class="btn btn-sm ${local.trutinaView === "concepcao" ? "btn-primary" : "btn-ghost"}" data-trutina-view="concepcao">Carta de Concepção</button>
          <button type="button" class="btn btn-sm ${local.trutinaView === "bailey" ? "btn-primary" : "btn-ghost"}" data-trutina-view="bailey">Vivificação de 5 Meses</button>
        </div>
      </div>
      <p style="font-size:0.86rem; line-height:1.6; margin-bottom:10px;">
        A <strong>Trutina de Hermes</strong> estabelece um espelho simétrico entre o céu da concepção e o céu do nascimento: o grau ocupado pela Lua na concepção tende a coincidir com o Ascendente ou o Descendente natal, enquanto o horizonte da concepção reflete a posição da Lua no nascimento. Nesta carta, a Lua natal encontra-se em <strong>${p.luaNatal}</strong>, posicionada <strong>${p.luaAcimaHorizonte ? "acima do horizonte" : "abaixo do horizonte"}</strong> em fase <strong>${p.luaCrescente ? "crescente" : "minguante"}</strong>, o que indica o <strong>Tipo ${p.tipoClassicoSugerido}</strong> como referência clássica automática.
      </p>

      <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-bottom:12px; padding:10px 12px; border:1px solid var(--border); border-radius:8px; background:var(--bg-elevated);">
        <span style="font-size:0.8rem; font-weight:600;">Variante ativa (ex.: parto cesariana / antecipação):</span>
        <select id="retif-trutina-var-inline" style="font-size:0.82rem; padding:4px 8px;">
          <option value="auto" ${varAtual === "auto" ? "selected" : ""}>Automática (Clássica · Tipo ${p.tipoClassicoSugerido || "A"})</option>
          <option value="A" ${varAtual === "A" ? "selected" : ""}>Tipo A</option>
          <option value="B" ${varAtual === "B" ? "selected" : ""}>Tipo B</option>
          <option value="C" ${varAtual === "C" ? "selected" : ""}>Tipo C</option>
          <option value="D" ${varAtual === "D" ? "selected" : ""}>Tipo D</option>
        </select>
        <button type="button" class="btn btn-sm btn-primary" id="btn-retif-recalc-trutina">Recalcular</button>
        ${isManual ? `<button type="button" class="btn btn-sm btn-ghost" id="btn-retif-trutina-auto">Voltar p/ Automática</button>` : ""}
      </div>

      ${local.trutinaView === "bailey" && bq ? `
        <div class="guide-note" style="color:var(--text-primary);">
          <strong>Carta de Vivificação — 5 Meses Lunares antes do nascimento</strong>
          <p style="margin-top:6px;">
            Calculada exatamente ${bq.diasAntesNascimento} dias antes do parto, esta carta marca a metade do ciclo gestacional, momento em que o Ascendente se alinha ao Ascendente natal. Data apurada: <strong>${bq.data} às ${bq.hora}</strong>, com Ascendente em <strong>${bq.asc}</strong>, Meio do Céu em <strong>${bq.mc}</strong> e Lua em <strong>${bq.lua}</strong>.
          </p>
        </div>
      ` : porMes.map((mes) => `
        <details class="interp-item" ${mes.mesesLunares === p.mesesLunaresSelecionados ? "open" : ""} style="margin-bottom:8px;">
          <summary style="cursor:pointer; display:flex; justify-content:space-between; list-style:none;">
            <strong>${mes.mesesLunares} Meses Lunares · cerca de ${mes.diasNominal} dias ou ${mes.semanasAprox} semanas</strong>
            <span class="pill ${mes.mesesLunares === p.mesesLunaresSelecionados ? "pill-ok" : ""}">${mes.mesesLunares === p.mesesLunaresSelecionados ? "Ciclo Ativo ▾" : "Ver Variantes A–D ▾"}</span>
          </summary>
          <div class="table-wrap" style="margin-top:8px;">
            <table class="data-table">
              <thead>
                ${local.trutinaView === "retificada"
        ? `<tr><th>Variante</th><th>Horário Retificado</th><th>Diferença</th><th>Ascendente e Meio do Céu</th><th>Gestação</th><th>Ações</th></tr>`
        : `<tr><th>Variante</th><th>Data e Hora da Concepção</th><th>Lua na Concepção</th><th>Ascendente</th><th>Meio do Céu</th></tr>`}
              </thead>
              <tbody>
                ${mes.variantes.map((v) => {
          const ativaLinha = v.selecionado || (!isManual && v.classico && mes.mesesLunares === p.mesesLunaresSelecionados);
          return local.trutinaView === "retificada" ? `
                  <tr style="${ativaLinha ? "background:var(--accent-soft); font-weight:700;" : ""}">
                    <td>
                      <strong>Tipo ${v.tipo}</strong>
                      ${v.classico ? ` <span class="pill">Clássico</span>` : ""}
                      ${v.selecionado ? ` <span class="pill pill-ok">Selecionado</span>` : ""}
                    </td>
                    <td><strong>${v.retificada.horario}</strong></td>
                    <td>${v.retificada.diffMinutos >= 0 ? "+" : ""}${v.retificada.diffMinutos} min</td>
                    <td>${v.retificada.asc} · MC ${v.retificada.mc}</td>
                    <td>${v.retificada.gestacaoDias} dias</td>
                    <td style="display:flex; gap:4px; flex-wrap:wrap;">
                      <button type="button" class="btn btn-sm ${v.selecionado ? "btn-primary" : "btn-ghost"}" data-retif-use-trutina="${mes.mesesLunares}|${v.tipo}" title="Usar esta variante e mês lunar como referência principal">★ Usar</button>
                      <button type="button" class="btn btn-sm btn-ghost" data-retif-add-ranking="${v.retificada.horario}">+ Ranking</button>
                      <button type="button" class="btn btn-sm btn-ghost" data-retif-add-cmp="${v.retificada.horario}">+ Comparar</button>
                      <button type="button" class="btn btn-sm btn-primary" data-retif-aplicar="${v.retificada.horario}">Aplicar</button>
                    </td>
                  </tr>` : `
                  <tr style="${ativaLinha ? "background:var(--accent-soft);" : ""}">
                    <td><strong>Tipo ${v.tipo}</strong>${v.selecionado ? ` <span class="pill pill-ok">Selecionado</span>` : ""}</td>
                    <td>${v.concepcao.data} às ${v.concepcao.hora}</td>
                    <td>${v.concepcao.lua}</td>
                    <td>${v.concepcao.asc}</td>
                    <td>${v.concepcao.mc}</td>
                  </tr>`;
        }).join("")}
              </tbody>
            </table>
          </div>
        </details>`).join("")}
    `;
  }

  function renderResultadoHTML() {
    const r = local.resultado;
    if (!r) return "";
    const anim = r.nimudharat?.animodar;
    const trut = r.nimudharat?.trutina;
    const top = r.topCandidatos || [];
    const fronteiras = r.fronteirasSensibilidade || [];
    const parecer = r.parecerGeral;

    const animLista = anim?.candidatos?.length
      ? anim.candidatos
      : [...(anim?.candidatosAsc || []), ...(anim?.candidatosMc || [])];

    const hasHorizonPanel = fronteiras.length > 0 || Boolean(r.opcoesHorizonte);

    return `
      ${parecer ? `
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">PARECER CLÁSSICO DE RETIFICAÇÃO</span>
            <h2 class="serif-title">Síntese Demonstrativa dos Resultados</h2>
          </div>
          ${top[0] ? `<span class="pill pill-ok">Líder: ${top[0].horario} · ${top[0].asc}</span>` : ""}
        </div>
        <div class="guide-note" style="color:var(--text-primary); line-height:1.65; margin:0;">
          <p>${parecer.p1}</p>
          <p style="margin-top:8px;">${parecer.p2}</p>
          <p style="margin-top:8px;">${parecer.p3}</p>
        </div>
      </section>` : ""}

      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">JANELA EXAMINADA · ${r.parametros.janelaInicio} ATÉ ${r.parametros.janelaFim}</span>
            <h2 class="serif-title">Curva de Convergência e Signos Ascendentes</h2>
          </div>
          <span class="pill pill-ok">${r.parametros.totalEventos} evento(s) · Chave ${r.parametros.primaryKey === "naibod" ? "Naibod" : "Ptolomeu"}</span>
        </div>
        <p class="muted" style="font-size:0.84rem; margin-bottom:10px; color:var(--text-primary);">
          Cada pico no gráfico indica o minuto em que o maior número de técnicas tradicionais converge ao mesmo tempo para explicar os fatos reais do nativo e as referências pré-natais.
        </p>
        ${buildCurveSVG(r.curva)}
        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:10px;">
          ${(r.rankingSignos || []).slice(0, 6).map((s, idx) => `
            <span class="pill ${idx === 0 ? "pill-ok" : ""}">
              ${idx + 1}º ${s.signo} · ${s.melhorHorario} · ${s.melhorScore} pts
            </span>`).join("")}
        </div>
      </section>

      <section class="card col-12">
        <div class="card-header">
          <div><span class="kicker">AL-NAMŪDHĀR · SIZÍGIA PRÉ-NATAL</span><h2 class="serif-title">Animodar Clássico</h2></div>
          ${anim?.principal ? `<span class="pill pill-ok">${anim.principal.horario} · ${anim.principal.ponto}</span>` : ""}
        </div>
        <p style="font-size:0.86rem; line-height:1.6; margin-bottom:12px;">
          ${anim?.explicacao || "Calcula o regente com maior dignidade sobre a Lua Nova ou Lua Cheia anterior ao nascimento para calibrar o grau do Ascendente ou do Meio do Céu."}
        </p>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          ${animLista.length ? animLista.slice(0, 6).map((c) => `
            <div style="display:inline-flex; gap:4px; align-items:center; border:1px solid var(--border); border-radius:8px; padding:4px 8px;">
              <span style="font-size:0.8rem;"><strong>${c.horario}</strong> · ${c.ponto || c.tipo} · ${c.almuten || ""}</span>
              <button type="button" class="btn btn-sm btn-ghost" data-retif-add-ranking="${c.horario}">+ Ranking</button>
              <button type="button" class="btn btn-sm btn-ghost" data-retif-add-cmp="${c.horario}">+ Comp.</button>
              <button type="button" class="btn btn-sm btn-primary" data-retif-aplicar="${c.horario}">Aplicar</button>
            </div>`).join("") : `<p class="muted">Nenhum alinhamento exato do Animodar caiu dentro desta janela estreita.</p>`}
        </div>
      </section>

      <section class="card col-12">
        ${renderJanusTrutinaHTML(trut)}
      </section>

      ${hasHorizonPanel ? `
      <section class="card col-12">
        <div class="card-header">
          <div><span class="kicker">SENSIBILIDADE DO HORIZONTE</span><h2 class="serif-title">Fronteiras Críticas e Personalização por Fisionomia</h2></div>
          <span class="pill">${fronteiras.length} transição(ões)</span>
        </div>
        ${fronteiras.length ? `
        <p class="muted" style="font-size:0.84rem; margin-bottom:10px; color:var(--text-primary);">
          Como o céu gira cerca de um grau a cada quatro minutos, pequenas diferenças no relógio podem deslocar o Ascendente para outro Termo Egípcio, outra Face Caldeia ou até outro signo. Observe onde ocorrem essas viradas na sua janela:
        </p>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Horário</th><th>Fronteira</th><th>Mudança</th><th>Efeito Prático no Julgamento</th></tr></thead>
            <tbody>
              ${fronteiras.map((f) => `
                <tr>
                  <td><strong>${f.horario}</strong></td>
                  <td><strong>${f.tipo}</strong></td>
                  <td>${f.mudanca}</td>
                  <td>${f.impacto}</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>` : `<p class="muted" style="font-size:0.84rem; margin-bottom:10px;">Não há trocas de Signo, Termo Egípcio, Face Caldeia ou Seita dentro desta janela estreita.</p>`}

        ${r.opcoesHorizonte ? (() => {
          const oh = r.opcoesHorizonte;
          const hp = local.params.horizonPrefs;
          const renderOpts = (arr, selVal, placeholder) =>
            `<option value="">${placeholder}</option>` +
            (arr || []).map((o) =>
              `<option value="${escapeHtml(o.valor)}" ${selVal === o.valor ? "selected" : ""}>${escapeHtml(o.label)} (${o.inicio}–${o.fim}) — ${escapeHtml(o.traco)}</option>`
            ).join("");
          return `
            <hr class="divider" style="margin:14px 0;" />
            <div style="margin-bottom:8px;">
              <span class="kicker">PERSONALIZAÇÃO POR FISIONOMIA &amp; HORIZONTE (OPÇÕES NESTA JANELA)</span>
              <p class="muted" style="font-size:0.82rem; margin-top:4px; color:var(--text-primary);">
                Selecione as características que mais refletem a aparência real do nativo dentre as opções disponíveis nesta janela. Cada escolha soma pontos ao ranking ou filtra estritamente os horários compatíveis.
              </p>
            </div>
            <div class="form-grid">
              <div class="field"><label for="retif-hp-signo">Signo Ascendente</label><select id="retif-hp-signo">${renderOpts(oh.signos, hp.signo, "Qualquer signo na janela")}</select></div>
              <div class="field"><label for="retif-hp-termo">Termo Egípcio</label><select id="retif-hp-termo">${renderOpts(oh.termos, hp.termo, "Qualquer termo na janela")}</select></div>
              <div class="field"><label for="retif-hp-face">Face Caldeia</label><select id="retif-hp-face">${renderOpts(oh.faces, hp.face, "Qualquer face na janela")}</select></div>
              <div class="field"><label for="retif-hp-decano">Decano</label><select id="retif-hp-decano">${renderOpts(oh.decanos, hp.decano, "Qualquer decano na janela")}</select></div>
              <div class="field">
                <label for="retif-hp-modo">Modo de Aplicação</label>
                <select id="retif-hp-modo">
                  <option value="bonus" ${hp.modoFiltro === "bonus" ? "selected" : ""}>Somar Pontuação (Bônus no ranking)</option>
                  <option value="restrito" ${hp.modoFiltro === "restrito" ? "selected" : ""}>Filtrar Estritamente (só horários compatíveis)</option>
                </select>
              </div>
              <div class="field" style="display:flex; align-items:flex-end; gap:8px;">
                <button type="button" class="btn btn-sm btn-primary" id="btn-retif-aplicar-hp">Aplicar e Recalcular</button>
                <button type="button" class="btn btn-sm btn-ghost" id="btn-retif-limpar-hp">Limpar</button>
              </div>
            </div>`;
        })() : ""}
      </section>` : ""}

      <section class="card col-12">
        <div class="card-header">
          <div><span class="kicker">RANKING CONSOLIDADO · CLIQUE PARA PROVAS E FISIONOMIA</span><h2 class="serif-title">Melhores Horários Candidatos</h2></div>
          <button type="button" class="btn btn-sm btn-primary" id="btn-retif-comparar">⚖ Comparar Selecionados (${local.horariosComparar.length})</button>
        </div>

        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-bottom:12px; padding:10px 12px; border:1px solid var(--border); border-radius:8px; background:var(--bg-elevated);">
          <label for="retif-custom-time" style="font-size:0.8rem; font-weight:600;">Incluir horário no ranking:</label>
          <input type="time" step="1" id="retif-custom-time" value="${escapeHtml((local.mapa?.horaNascimento || "09:00:00").slice(0, 8))}" style="font-size:0.82rem; padding:4px 8px;" />
          <button type="button" class="btn btn-sm btn-primary" id="btn-retif-add-custom">+ Incluir no Ranking</button>
          <label style="display:inline-flex; align-items:center; gap:5px; font-size:0.8rem; cursor:pointer; margin-left:4px;">
            <input type="checkbox" id="retif-only-custom" ${local.params.onlyCustomTimes ? "checked" : ""} ${!local.params.customTimes.length ? "disabled" : ""} />
            Rankear apenas os horários escolhidos
          </label>
          ${local.params.customTimes.length ? `
            <div style="width:100%; display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin-top:4px;">
              <span class="muted" style="font-size:0.76rem;">Escolhidos (${local.params.customTimes.length}):</span>
              ${local.params.customTimes.map((h) => `
                <span class="pill pill-ok" style="display:inline-flex; align-items:center; gap:5px;">
                  ★ ${h}
                  <button type="button" data-retif-del-custom="${h}" style="background:none; border:none; color:inherit; cursor:pointer; font-weight:700; padding:0 2px;">✕</button>
                </span>`).join("")}
              <button type="button" class="btn btn-sm btn-ghost" id="btn-retif-clear-custom">Limpar todos</button>
            </div>` : ""}
        </div>

        <div class="interp-list">
          ${top.map((cand, i) => `
            <details class="interp-item" ${i === 0 ? "open" : ""}>
              <summary style="cursor:pointer; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; list-style:none;">
                <div>
                  <strong>${i + 1}º · ${cand.horario}</strong>
                  ${cand.manual ? `<span class="pill pill-ok" style="margin-left:4px;">★ Escolhido</span>` : ""}
                  <span class="muted" style="font-size:0.82rem; margin-left:6px;">ASC ${cand.asc} · MC ${cand.mc} · ${cand.seita} · Almuten ${cand.almuten}</span>
                </div>
                <div style="display:flex; align-items:center; gap:6px;">
                  ${(cand.horizonHits || []).length ? `<span class="pill pill-ok">✓ ${cand.horizonHits.join(" · ")}</span>` : ""}
                  <span class="pill ${i === 0 ? "pill-ok" : ""}">${cand.confiancaPct}% · ${cand.scoreTotal} pts</span>
                  ${cand.manual ? `<button type="button" class="btn btn-sm btn-ghost" data-retif-del-custom="${cand.horario}" title="Remover do ranking">✕</button>` : ""}
                  <button type="button" class="btn btn-sm btn-ghost" data-retif-add-cmp="${cand.horario}">+ Comparar</button>
                  <button type="button" class="btn btn-sm btn-primary" data-retif-aplicar="${cand.horario}">Aplicar</button>
                </div>
              </summary>
              <div style="margin-top:10px; font-size:0.86rem; line-height:1.6;">
                <p>${cand.justificativa || ""}</p>
                ${cand.fisionomia ? `<p style="margin-top:6px;"><strong>Conferência por Fisionomia:</strong> ${cand.fisionomia}</p>` : ""}
                ${(cand.detalhesEventos || []).length ? `
                  <div style="margin-top:8px; padding-top:8px; border-top:1px dashed var(--border);">
                    <strong>Convergência nos Eventos Biográficos:</strong>
                    ${cand.detalhesEventos.map((ev) => `
                      <div style="margin-top:5px;">
                        <strong>${fmtData(ev.data)} · ${escapeHtml(ev.titulo)}:</strong>
                        ${ev.hits?.length ? ev.hits.join(" · ") : "<span class='muted'>Sem ativação angular estreita neste minuto.</span>"}
                      </div>`).join("")}
                  </div>` : ""}
              </div>
            </details>`).join("")}
        </div>
      </section>

      ${local.comparacao && local.comparacao.length ? `
        <section class="card col-12">
          <div class="card-header"><div><span class="kicker">CONFRONTO DIRETO</span><h2 class="serif-title">Comparador Lado a Lado</h2></div></div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Critério</th>
                  ${local.comparacao.map((c) => `<th>${c.horario}<br/><span class="muted">${c.scoreTotal} pts</span></th>`).join("")}
                </tr>
              </thead>
              <tbody>
                <tr><td><strong>Ascendente</strong></td>${local.comparacao.map((c) => `<td>${c.asc}</td>`).join("")}</tr>
                <tr><td><strong>Termo e Face do ASC</strong></td>${local.comparacao.map((c) => `<td>Termo ${c.termoAsc || "—"} · Face ${c.faceAsc || "—"}</td>`).join("")}</tr>
                <tr><td><strong>Meio do Céu</strong></td>${local.comparacao.map((c) => `<td>${c.mc}</td>`).join("")}</tr>
                <tr><td><strong>Seita e Almuten</strong></td>${local.comparacao.map((c) => `<td>${c.seita} · ${c.almuten}</td>`).join("")}</tr>
                <tr><td><strong>Fortuna e Espírito</strong></td>${local.comparacao.map((c) => `<td>${c.fortuna}<div class="muted" style="font-size:0.74rem;">Esp.: ${c.espirito || "—"}</div></td>`).join("")}</tr>
                <tr><td><strong>Direções Primárias</strong></td>${local.comparacao.map((c) => `<td>${c.scoresPorTecnica.direcoesPrimarias}</td>`).join("")}</tr>
                <tr><td><strong>Profecções e Rev. Solar</strong></td>${local.comparacao.map((c) => `<td>${c.scoresPorTecnica.profeccoes} / ${c.scoresPorTecnica.revolucaoSolar}</td>`).join("")}</tr>
                <tr><td><strong>Firdaria e Lib. Zodiacal</strong></td>${local.comparacao.map((c) => `<td>${c.scoresPorTecnica.firdaria} / ${c.scoresPorTecnica.liberacaoZodiacal}</td>`).join("")}</tr>
                <tr><td><strong>Fisionomia / Horizonte</strong></td>${local.comparacao.map((c) => `<td>${c.scoresPorTecnica.fisionomia ?? 0}${(c.horizonHits || []).length ? `<div class="muted" style="font-size:0.72rem;">${c.horizonHits.join(" · ")}</div>` : ""}</td>`).join("")}</tr>
                <tr><td><strong>Hora Planetária</strong></td>${local.comparacao.map((c) => `<td style="font-size:0.78rem;">${c.bonatti?.relacao || "—"}</td>`).join("")}</tr>
                <tr><td><strong>Porte e Fisionomia</strong></td>${local.comparacao.map((c) => `<td style="font-size:0.78rem;">${c.fisionomia || "—"}</td>`).join("")}</tr>
                <tr><td><strong>Ação</strong></td>${local.comparacao.map((c) => `<td><button type="button" class="btn btn-sm btn-primary" data-retif-aplicar="${c.horario}">Aplicar ${c.horario}</button></td>`).join("")}</tr>
              </tbody>
            </table>
          </div>
        </section>` : ""}
    `;
  }

  function draw() {
    const container = local.container;
    const mapa = local.mapa;
    if (!container || !mapa) return;

    const catOptions = Object.values(local.categorias).length
      ? Object.values(local.categorias).map((c) => `<option value="${c.id}">${c.label}</option>`).join("")
      : `<option value="carreira">Carreira, Promoção ou Honras</option><option value="casamento">Casamento ou Parcerias</option>`;

    const w = local.params.weights;

    container.innerHTML = `
      <div id="retificacao-root" style="display:contents;">
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">TAṢḤĪḤ AL-ṬĀLIʿ · RETIFICAÇÃO CLÁSSICA DA HORA NATAL</span>
              <h2 class="serif-title">Retificação do Mapa Natal — ${escapeHtml(mapa.nome)}</h2>
            </div>
            <span class="pill">Horário atual: ${mapa.horaNascimento || "Não informado"}</span>
          </div>
          <div class="guide-note" style="color:var(--text-primary); line-height:1.65; margin-bottom:0;">
            <p>
              Na astrologia tradicional, a precisão do minuto de nascimento define a exatidão de toda a leitura. Como a esfera celeste gira aproximadamente um grau a cada quatro minutos, uma diferença de quinze minutos no relógio já desloca o Ascendente e o Meio do Céu em quase quatro graus, alterando os Termos Egípcios, os Lotes Árabes e o calendário das Direções Primárias em cerca de quatro anos.
            </p>
            <p style="margin-top:8px;">
              Este módulo reúne seis frentes complementares de verificação: o <strong>Animodar pela Sizígia Pré-Natal</strong>, a <strong>Trutina de Hermes</strong> ligada à concepção, a <strong>Concordância da Hora Planetária</strong>, o mapeamento das <strong>Fronteiras Críticas</strong> de signo e termo, a conferência por <strong>Fisionomia</strong> e o cruzamento dos <strong>Eventos Biográficos</strong> reais pelas Direções Primárias, Profecções, Revolução Solar, Firdaria, Liberação Zodiacal e Trânsitos.
            </p>
          </div>
        </section>

        <section class="card col-5">
          <div class="card-header">
            <div><span class="kicker">PASSO 1</span><h2 class="serif-title">Parâmetros da Busca</h2></div>
          </div>
          <div class="form-grid">
            <div class="field field-full">
              <label for="retif-modo">Escopo da Janela</label>
              <select id="retif-modo">
                <option value="fino" ${local.params.modo === "fino" ? "selected" : ""}>Refinamento Fino ao redor do horário atual</option>
                <option value="turno" ${local.params.modo === "turno" ? "selected" : ""}>Turno Específico do dia</option>
                <option value="dia" ${local.params.modo === "dia" ? "selected" : ""}>Dia Completo de 00:00 às 23:59</option>
              </select>
            </div>

            ${local.params.modo === "dia" && !local.eventos.length ? `
              <div class="field field-full">
                <p class="muted" style="font-size:0.8rem; color:var(--accent-strong);">
                  Para varredura de 24 horas, cadastre ao menos três marcos biográficos ao lado para distinguir com clareza os doze signos ascendentes.
                </p>
              </div>` : ""}

            ${local.params.modo === "fino" ? `
              <div class="field field-full">
                <label for="retif-margem">Margem a partir de ${mapa.horaNascimento || "12:00"}</label>
                <select id="retif-margem">
                  <option value="15" ${local.params.margemMinutos === 15 ? "selected" : ""}>± 15 minutos com passo de 1 minuto</option>
                  <option value="30" ${local.params.margemMinutos === 30 ? "selected" : ""}>± 30 minutos com passo de 1 minuto</option>
                  <option value="60" ${local.params.margemMinutos === 60 ? "selected" : ""}>± 60 minutos com refino de 1 minuto nos picos</option>
                  <option value="120" ${local.params.margemMinutos === 120 ? "selected" : ""}>± 2 horas</option>
                </select>
              </div>` : ""}

            ${local.params.modo === "turno" ? `
              <div class="field"><label for="retif-turno-ini">Hora Inicial</label><input type="number" id="retif-turno-ini" min="0" max="23" value="${local.params.turnoInicioHora}" /></div>
              <div class="field"><label for="retif-turno-fim">Hora Final</label><input type="number" id="retif-turno-fim" min="1" max="24" value="${local.params.turnoFimHora}" /></div>` : ""}

            <div class="field">
              <label for="retif-gestacao-meses">Gestação na Trutina</label>
              <select id="retif-gestacao-meses">
                <option value="7" ${local.params.gestationMonths === 7 ? "selected" : ""}>7 Meses Lunares · ~191 dias</option>
                <option value="8" ${local.params.gestationMonths === 8 ? "selected" : ""}>8 Meses Lunares · ~219 dias</option>
                <option value="9" ${local.params.gestationMonths === 9 ? "selected" : ""}>9 Meses Lunares · ~246 dias</option>
                <option value="10" ${local.params.gestationMonths === 10 ? "selected" : ""}>10 Meses Lunares · ~273 dias</option>
                <option value="11" ${local.params.gestationMonths === 11 ? "selected" : ""}>11 Meses Lunares · ~301 dias</option>
              </select>
            </div>

            <div class="field">
              <label for="retif-trutina-var">Variante da Trutina</label>
              <select id="retif-trutina-var">
                <option value="auto" ${local.params.trutinaVariant === "auto" ? "selected" : ""}>Automática (Clássica)</option>
                <option value="A" ${local.params.trutinaVariant === "A" ? "selected" : ""}>Forçar Tipo A</option>
                <option value="B" ${local.params.trutinaVariant === "B" ? "selected" : ""}>Forçar Tipo B</option>
                <option value="C" ${local.params.trutinaVariant === "C" ? "selected" : ""}>Forçar Tipo C</option>
                <option value="D" ${local.params.trutinaVariant === "D" ? "selected" : ""}>Forçar Tipo D</option>
              </select>
            </div>

            <div class="field field-full">
              <label for="retif-chave">Chave das Direções Primárias</label>
              <select id="retif-chave">
                <option value="ptolemy" ${local.params.primaryKey === "ptolemy" ? "selected" : ""}>Ptolomeu · 1° por ano</option>
                <option value="naibod" ${local.params.primaryKey === "naibod" ? "selected" : ""}>Naibod · 0°59'08" por ano</option>
              </select>
            </div>

            <div class="field field-full">
              <details class="qe-card" style="padding:10px 12px;">
                <summary style="cursor:pointer; font-weight:600; font-size:0.82rem;">⚙ Pesos das Técnicas e Coordenadas da Concepção</summary>
                <div class="form-grid" style="margin-top:10px;">
                  <div class="field"><label>Direções Primárias · ${w.direcoesPrimarias}</label><input type="range" min="0" max="2" step="0.25" value="${w.direcoesPrimarias}" data-retif-w="direcoesPrimarias" /></div>
                  <div class="field"><label>Profecções · ${w.profeccoes}</label><input type="range" min="0" max="2" step="0.25" value="${w.profeccoes}" data-retif-w="profeccoes" /></div>
                  <div class="field"><label>Revolução Solar · ${w.revolucaoSolar}</label><input type="range" min="0" max="2" step="0.25" value="${w.revolucaoSolar}" data-retif-w="revolucaoSolar" /></div>
                  <div class="field"><label>Trutina de Hermes · ${w.trutina}</label><input type="range" min="0" max="2" step="0.25" value="${w.trutina}" data-retif-w="trutina" /></div>
                  <div class="field"><label>Animodar · ${w.animodar}</label><input type="range" min="0" max="2" step="0.25" value="${w.animodar}" data-retif-w="animodar" /></div>
                  <div class="field"><label>Liberação Zodiacal · ${w.liberacaoZodiacal}</label><input type="range" min="0" max="2" step="0.25" value="${w.liberacaoZodiacal}" data-retif-w="liberacaoZodiacal" /></div>
                  <div class="field"><label>Fisionomia / Horizonte · ${w.fisionomia}</label><input type="range" min="0" max="2" step="0.25" value="${w.fisionomia}" data-retif-w="fisionomia" /></div>
                  <div class="field"><label>Latitude da Concepção</label><input type="number" step="0.0001" id="retif-conc-lat" placeholder="${mapa.latitude}" value="${local.params.conceptionLat}" /></div>
                  <div class="field"><label>Longitude da Concepção</label><input type="number" step="0.0001" id="retif-conc-lng" placeholder="${mapa.longitude}" value="${local.params.conceptionLng}" /></div>
                </div>
              </details>
            </div>

            <div class="field field-full">
              <button type="button" class="btn btn-primary" id="btn-retif-executar" ${local.executando ? "disabled" : ""}>
                ${local.executando ? "Calculando convergências..." : "▶ Executar Retificação Completa"}
              </button>
            </div>
          </div>
        </section>

        <section class="card col-7">
          <div class="card-header">
            <div><span class="kicker">PASSO 2 · MARCOS DA VIDA</span><h2 class="serif-title">Eventos Biográficos (${local.eventos.length})</h2></div>
            <span class="muted" style="font-size:0.78rem;">Ideal: 4 a 8 fatos datados</span>
          </div>
          <p class="muted" style="font-size:0.82rem; margin-bottom:10px; color:var(--text-primary);">
            Registre acontecimentos objetivos com data conhecida. Marcos de alto impacto, como posse em cargo, mudança de cidade, cirurgia, casamento, formatura ou luto familiar, ancoram os ângulos do mapa com maior firmeza.
          </p>

          <form id="retif-form-evento" class="form-grid" style="margin-bottom:12px;">
            <div class="field"><label for="retif-ev-data">Data do Evento</label><input type="date" id="retif-ev-data" required /></div>
            <div class="field"><label for="retif-ev-peso">Relevância</label>
              <select id="retif-ev-peso">
                <option value="3">Alta · marco decisivo</option>
                <option value="2" selected>Média · acontecimento importante</option>
                <option value="1">Complementar</option>
              </select>
            </div>
            <div class="field field-full"><label for="retif-ev-titulo">Descrição curta</label><input type="text" id="retif-ev-titulo" placeholder="Ex: Posse no cargo, Mudança de cidade, Cirurgia, Casamento..." required /></div>
            <div class="field field-full"><label for="retif-ev-cat">Categoria Clássica</label><select id="retif-ev-cat">${catOptions}</select></div>
            <div class="field field-full"><button type="submit" class="btn btn-sm btn-ghost">+ Adicionar Evento Biográfico</button></div>
          </form>

          <div class="card-scroll" style="max-height:240px;">
            ${local.loadingEventos
        ? `<p class="muted">Carregando eventos salvos...</p>`
        : !local.eventos.length
          ? `<p class="muted">Nenhum evento cadastrado ainda. Você já pode executar o Animodar, a Trutina e o mapa de fronteiras agora, ou registrar datas reais para a validação biográfica completa.</p>`
          : local.eventos.map((ev) => `
                  <div class="aspect-row">
                    <div>
                      <strong>${fmtData(ev.data)} · ${escapeHtml(ev.titulo)}</strong>
                      <div class="muted" style="font-size:0.76rem;">${escapeHtml(local.categorias[ev.categoria]?.label || ev.categoria)} · Relevância ${ev.peso} de 3</div>
                    </div>
                    <button type="button" class="btn btn-sm btn-ghost" data-retif-del="${ev.id}">✕</button>
                  </div>`).join("")}
          </div>
        </section>

        ${renderResultadoHTML()}
      </div>`;
  }

  function bindGlobalOnce() {
    if (local.bound) return;
    local.bound = true;

    document.addEventListener("change", (e) => {
      if (!e.target.closest("#retificacao-root")) return;
      if (e.target.id === "retif-modo") { local.params.modo = e.target.value; draw(); }
      else if (e.target.id === "retif-margem") local.params.margemMinutos = Number(e.target.value);
      else if (e.target.id === "retif-turno-ini") local.params.turnoInicioHora = Number(e.target.value);
      else if (e.target.id === "retif-turno-fim") local.params.turnoFimHora = Number(e.target.value);
      else if (e.target.id === "retif-gestacao-meses") local.params.gestationMonths = Number(e.target.value);
      else if (e.target.id === "retif-trutina-var" || e.target.id === "retif-trutina-var-inline") {
        local.params.trutinaVariant = e.target.value;
      }
      else if (e.target.id === "retif-only-custom") {
        local.params.onlyCustomTimes = e.target.checked;
        executarRetificacao();
      }
      else if (e.target.id === "retif-chave") local.params.primaryKey = e.target.value;
      else if (e.target.id === "retif-conc-lat") local.params.conceptionLat = e.target.value;
      else if (e.target.id === "retif-conc-lng") local.params.conceptionLng = e.target.value;
      else if (e.target.id === "retif-hp-signo") local.params.horizonPrefs.signo = e.target.value;
      else if (e.target.id === "retif-hp-termo") local.params.horizonPrefs.termo = e.target.value;
      else if (e.target.id === "retif-hp-face") local.params.horizonPrefs.face = e.target.value;
      else if (e.target.id === "retif-hp-decano") local.params.horizonPrefs.decano = e.target.value;
      else if (e.target.id === "retif-hp-modo") local.params.horizonPrefs.modoFiltro = e.target.value;
      else if (e.target.dataset.retifW) {
        local.params.weights[e.target.dataset.retifW] = Number(e.target.value);
        draw();
      }
    });

    document.addEventListener("click", async (e) => {
      if (!e.target.closest("#retificacao-root")) return;

      if (e.target.id === "btn-retif-executar") { executarRetificacao(); return; }
      if (e.target.id === "btn-retif-comparar") { executarComparacao(); return; }
      if (e.target.id === "btn-retif-aplicar-hp") { executarRetificacao(); return; }
      if (e.target.id === "btn-retif-limpar-hp") {
        local.params.horizonPrefs = { signo: "", termo: "", face: "", decano: "", modoFiltro: "bonus" };
        executarRetificacao();
        return;
      }
      if (e.target.id === "btn-retif-recalc-trutina") { executarRetificacao(); return; }
      if (e.target.id === "btn-retif-trutina-auto") {
        local.params.trutinaVariant = "auto";
        executarRetificacao();
        return;
      }

      if (e.target.id === "btn-retif-add-custom") {
        const inp = document.getElementById("retif-custom-time");
        const raw = String(inp?.value || "").trim();
        if (!raw) return;
        const norm = raw.length === 5 ? `${raw}:00` : raw;
        if (!local.params.customTimes.includes(norm)) {
          local.params.customTimes.push(norm);
        }
        executarRetificacao();
        return;
      }

      const btnAddRank = e.target.closest("[data-retif-add-ranking]");
      if (btnAddRank) {
        e.preventDefault();
        e.stopPropagation();
        const raw = String(btnAddRank.dataset.retifAddRanking || "").trim();
        const norm = raw.length === 5 ? `${raw}:00` : raw;
        if (norm && !local.params.customTimes.includes(norm)) {
          local.params.customTimes.push(norm);
        }
        executarRetificacao();
        return;
      }

      const btnDelCustom = e.target.closest("[data-retif-del-custom]");
      if (btnDelCustom) {
        e.preventDefault();
        e.stopPropagation();
        const h = btnDelCustom.dataset.retifDelCustom;
        local.params.customTimes = local.params.customTimes.filter((x) => x !== h);
        if (!local.params.customTimes.length) local.params.onlyCustomTimes = false;
        executarRetificacao();
        return;
      }

      if (e.target.id === "btn-retif-clear-custom") {
        local.params.customTimes = [];
        local.params.onlyCustomTimes = false;
        executarRetificacao();
        return;
      }

      const btnUseTrut = e.target.closest("[data-retif-use-trutina]");
      if (btnUseTrut) {
        const [mesStr, tipoStr] = btnUseTrut.dataset.retifUseTrutina.split("|");
        local.params.gestationMonths = Number(mesStr) || local.params.gestationMonths;
        local.params.trutinaVariant = tipoStr || "auto";
        executarRetificacao();
        return;
      }

      const tv = e.target.closest("[data-trutina-view]");
      if (tv) {
        local.trutinaView = tv.dataset.trutinaView;
        draw();
        return;
      }

      const btnDel = e.target.closest("[data-retif-del]");
      if (btnDel && local.mapa) {
        const res = await fetch(`/api/mapas/${local.mapa.id}/retificacao/eventos/${btnDel.dataset.retifDel}`, { method: "DELETE" });
        if (res.ok) {
          local.eventos = (await res.json()).eventos || [];
          draw();
        }
        return;
      }

      const btnAddCmp = e.target.closest("[data-retif-add-cmp]");
      if (btnAddCmp) {
        e.preventDefault();
        e.stopPropagation();
        const h = btnAddCmp.dataset.retifAddCmp;
        if (!local.horariosComparar.includes(h)) {
          local.horariosComparar.push(h);
          if (local.horariosComparar.length > 6) local.horariosComparar.shift();
        }
        executarComparacao();
        return;
      }

      const btnAplicar = e.target.closest("[data-retif-aplicar]");
      if (btnAplicar) {
        e.preventDefault();
        e.stopPropagation();
        aplicarHorarioAoMapa(btnAplicar.dataset.retifAplicar);
      }
    });

    document.addEventListener("submit", async (e) => {
      if (e.target.id !== "retif-form-evento" || !local.mapa) return;
      e.preventDefault();
      const payload = {
        data: document.getElementById("retif-ev-data").value,
        titulo: document.getElementById("retif-ev-titulo").value,
        categoria: document.getElementById("retif-ev-cat").value,
        peso: Number(document.getElementById("retif-ev-peso").value)
      };
      const res = await fetch(`/api/mapas/${local.mapa.id}/retificacao/eventos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        local.eventos = (await res.json()).eventos || [];
        e.target.reset();
        draw();
      }
    });
  }

  function render(container, mapa, callbacks = {}) {
    bindGlobalOnce();
    local.container = container;
    local.callbacks = callbacks;
    const trocouMapa = local.mapaId !== mapa.id;
    local.mapaId = mapa.id;
    local.mapa = mapa;
    if (trocouMapa) {
      local.resultado = null;
      local.comparacao = null;
      local.horariosComparar = [];
      local.params.trutinaVariant = "auto";
      local.params.customTimes = [];
      local.params.onlyCustomTimes = false;
      local.params.horizonPrefs = { signo: "", termo: "", face: "", decano: "", modoFiltro: "bonus" };
      carregarEventos(mapa.id);
    } else {
      draw();
    }
  }

  return { render };
})();