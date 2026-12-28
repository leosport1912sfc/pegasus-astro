/**
 * public/js/vitalidade.js
 * Aba "Vitalidade" — Layout Harmônico, Proporcional, Didático e Auditável
 * - Cabeçalho Fixo: 4 Cards Executivos Didáticos (2x2 simétrico) + Navegação das 3 Sub-abas com Idade Máxima por Método
 * - Sub-aba 1 (Ativa por Padrão): 1. Tasyīr Medieval (Estimativa Máxima + Auditoria Hyleg/Alcocoden + Anareta/Lotes/Casas 4 e 8 + Direções + Estrelas Fixas)
 * - Sub-aba 2: 2. Aphesis de Valens (Estimativa Máxima Valens III.14K + Epikratetor/Fortuna/Triplicidade + ZR Fortuna + Termos Egípcios + Radar 7º/9º + Linha do Tempo & Radar Mensal)
 * - Sub-aba 3: 3. Medicina Astrológica Humoral (Potencial Máximo Constitucional + Al-Mizāj + Mapa Preventivo + 6 Coisas Não-Naturais)
 */

window.VitalidadeUI = (() => {
  const local = {
    mapaId: null,
    dados: null,
    loading: false,
    erro: null,
    dataRef: new Date().toISOString().slice(0, 10),
    activeSubTab: "tasyir", // tasyir (Sub-aba 1) | valens (Sub-aba 2) | humoral (Sub-aba 3)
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

  function renderScopedStyles() {
    return `
      <style>
        #vitalidade-root .pill {
          white-space: normal !important;
          max-width: 100%;
          box-sizing: border-box;
          overflow-wrap: anywhere;
          word-break: break-word;
          line-height: 1.35;
          height: auto;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 3px 9px;
        }
        #vitalidade-root .vit-grid-2 { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:16px; }
        #vitalidade-root .vit-grid-3 { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:14px; }
        #vitalidade-root .vit-card-box {
          padding:16px 18px;
          border-radius:10px;
          background:var(--bg-elevated);
          border:1px solid var(--border);
          display:flex;
          flex-direction:column;
          gap:8px;
          min-width:0;
          box-sizing:border-box;
        }
        #vitalidade-root .vit-est-banner {
          display:grid;
          grid-template-columns:minmax(220px, 260px) minmax(0, 1fr);
          gap:20px;
          padding:18px 20px;
          border-radius:12px;
          background:var(--bg-elevated);
          border:1px solid var(--border);
          border-left:4px solid var(--accent-strong);
          margin-bottom:16px;
          align-items:stretch;
          box-sizing:border-box;
        }
        #vitalidade-root .vit-metric-box {
          padding:16px 14px;
          border-radius:10px;
          background:var(--bg-card);
          border:1px solid var(--border);
          text-align:center;
          display:flex;
          flex-direction:column;
          justify-content:center;
          align-items:center;
          gap:6px;
          min-width:0;
          overflow:hidden;
          box-sizing:border-box;
        }
        #vitalidade-root .vit-metric-val { font-size:1.85rem; font-weight:800; line-height:1.12; color:var(--accent-strong); }
        #vitalidade-root .vit-metric-badge {
          width:100%;
          max-width:100%;
          margin-top:4px;
          padding:5px 8px;
          border-radius:8px;
          font-size:0.73rem;
          line-height:1.38;
          background:rgba(180, 83, 9, 0.10);
          border:1px solid rgba(180, 83, 9, 0.35);
          color:var(--danger);
          font-weight:600;
          box-sizing:border-box;
          overflow-wrap:anywhere;
        }
        #vitalidade-root .vit-pill-wrap { display:flex; flex-wrap:wrap; gap:6px; align-items:center; }
        #vitalidade-root .vit-pill-wrap .pill { text-align:left; justify-content:flex-start; }
        #vitalidade-root .vit-subtab-bar { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:12px; border-top:1px solid var(--border); padding-top:16px; margin-top:6px; }
        #vitalidade-root .vit-subtab-btn { padding:12px 14px; border-radius:10px; border:1px solid var(--border); background:var(--bg-elevated); color:var(--text-primary); cursor:pointer; text-align:left; display:flex; flex-direction:column; gap:4px; transition:all 0.15s ease; }
        #vitalidade-root .vit-subtab-btn.active { background:var(--accent); color:#fff; border-color:var(--accent-strong); box-shadow:0 2px 8px rgba(0,0,0,0.12); }
        #vitalidade-root .vit-subtab-btn.active .muted { color:rgba(255,255,255,0.9); }
        #vitalidade-root .vit-guide-strip { padding:11px 14px; border-radius:8px; background:var(--bg-elevated); border-left:3px solid var(--accent); font-size:0.8rem; line-height:1.54; margin-bottom:14px; color:var(--text-secondary); }
        #vitalidade-root .vit-list-scroll { display:flex; flex-direction:column; gap:8px; max-height:270px; overflow:auto; padding-right:4px; }
        #vitalidade-root .vit-list-item { padding:10px 12px; border-radius:8px; background:var(--bg-card); border:1px solid var(--border); border-left:3px solid var(--danger); font-size:0.78rem; line-height:1.48; }
        #vitalidade-root .data-table th, #vitalidade-root .data-table td { vertical-align:top; padding:9px 12px; line-height:1.45; }
        #vitalidade-root .vit-subtab-panel { display:contents; }
        #vitalidade-root .vit-subtab-panel.vit-panel-hidden { display:none !important; }
        #vitalidade-root .vit-pdf-subgroup-divider {
          display:none;
          grid-column:1 / -1;
          padding:12px 16px;
          margin:14px 0 4px;
          border-radius:10px;
          background:var(--bg-elevated);
          border:1px solid var(--border);
          border-left:4px solid var(--accent-strong);
        }
        @media (max-width: 860px) {
          #vitalidade-root .vit-grid-2,
          #vitalidade-root .vit-grid-3,
          #vitalidade-root .vit-est-banner,
          #vitalidade-root .vit-subtab-bar { grid-template-columns: 1fr; }
        }
        @media print {
          #vitalidade-root .vit-subtab-bar { display:none !important; }
          #vitalidade-root .vit-subtab-panel,
          #vitalidade-root .vit-subtab-panel.vit-panel-hidden { display:block !important; }
          #vitalidade-root .vit-pdf-subgroup-divider { display:block !important; page-break-before:auto; break-after:avoid; }
          #vitalidade-root .vit-list-scroll { max-height:none !important; overflow:visible !important; }
        }
      </style>
    `;
  }

  function draw() {
    const container = local.container;
    if (!container) return;

    if (local.loading) {
      container.innerHTML = `<section class="card col-12"><p class="muted">Calculando Tasyīr Medieval, Aphesis de Valens e Medicina Astrológica Humoral...</p></section>`;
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
    const eps = d.estimativasPorSubgrupo || {};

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

    const hylegPosTxt = h?.eleito?.posicao || h?.eleito?.formatado || "—";
    const hylegCasaTxt = h?.eleito?.casa || h?.eleito?.house || "—";
    const alcColTxt = alc?.colunaLabel || alc?.colunaBase || "Clássico";
    const anCriterioTxt = an?.criterio || an?.origem || "Principal agente de desgaste orgânico (al-Qāṭiʿ)";
    const anAtenuado = val?.diagnosticoSeitaFortuna?.maleficoEmSeita?.planeta === an?.planeta;

    const estTasyir = eps.tasyirMedieval;
    const estValens = eps.aphesisValens;
    const estHumoral = eps.medicinaHumoral;

    container.innerHTML = `
      <div id="vitalidade-root" style="display:contents;">
        ${renderScopedStyles()}

        <!-- CABEÇALHO FIXO · 4 CARDS EXECUTIVOS PROPORCIONAIS + SELETOR DE SUB-ABAS -->
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">AL-HILĀJ WA-L-KADKHUDĀH (TASYĪR) · VETTIUS VALENS (APHESIS) · AL-MIZĀJ</span>
              <h2 class="serif-title">Vitalidade, Longevidade e Ciclos de Saúde — ${d.mapa.nome}</h2>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
              <input type="date" id="vit-data-ref" value="${local.dataRef}" style="padding:5px 8px; font-size:0.8rem;" />
              <button type="button" class="btn btn-sm btn-primary" id="btn-vit-atualizar-data">Recalcular Data</button>
              <button type="button" class="btn btn-sm btn-ghost" id="btn-vit-hoje">Hoje</button>
            </div>
          </div>

          <details class="interp-item" style="margin-bottom:14px; background:var(--bg-elevated); border-left:3px solid var(--accent);">
            <summary style="cursor:pointer; font-weight:700; font-size:0.81rem; color:var(--accent-strong);">Como ler este estudo: os 3 métodos clássicos de Vitalidade e Longevidade ▾</summary>
            <div style="margin-top:8px; font-size:0.79rem; line-height:1.52;">
              <p style="margin:0 0 5px;">• <strong>Sub-aba 1 — Tasyīr Medieval (Māshāʾallāh, ʿUmar al-Ṭabarī, Abū Maʿshar, Al-Bīrūnī e Guido Bonatti):</strong> Calcula a reserva vital pelo <em>Hyleg</em> e <em>Alcocoden</em>, o <em>Divisor (al-Qāsim)</em>, os 4 Lotes de Vitalidade, as Direções Primárias por arcos equatoriais e os contatos dirigidos com Estrelas Fixas.</p>
              <p style="margin:0 0 5px;">• <strong>Sub-aba 2 — Aphesis de Vettius Valens (Antologia, Livros II–IV) &amp; Doroteu:</strong> Calcula a idade máxima pela soma dos 3 fatores da Fortuna (Livro III.14K), analisa a <em>Seita</em>, <em>Fortuna Corporal</em>, <em>3 Fases de Triplicidade</em>, <em>Liberação Zodiacal da Fortuna (L1/L2)</em>, <em>Termos Egípcios por Ascensão Oblíqua local</em> e o <em>Radar de Crises do 7º/9º Signo + Climatéricos</em>.</p>
              <p style="margin:0;">• <strong>Sub-aba 3 — Medicina Astrológica Humoral (Galeno, Ibn Sīnā e Abraham Ibn Ezra):</strong> Traduz a carta em fisiologia prática (<em>Al-Mizāj</em>), vulnerabilidades anatômicas e protocolo das <em>6 Coisas Não-Naturais</em> para sustentar o organismo até seu potencial máximo.</p>
            </div>
          </details>

          <!-- 4 CARDS SUPERIORES EM GRADE 2x2 HARMONIOSA -->
          <div class="vit-grid-2" style="margin-bottom:14px;">
            <div class="vit-card-box" style="border-left:4px solid var(--accent);">
              <span class="kicker">1. DOADOR DA VIDA (HYLEG / EPIKRATETOR)</span>
              <div style="font-size:1.05rem; font-weight:700;">${h.encontrado ? `${h.eleito.nome} · ${hylegPosTxt} (Casa ${hylegCasaTxt})` : "Sem Hyleg Eleito"}</div>
              <p style="font-size:0.78rem; line-height:1.48; margin:0;">
                <strong>O que significa:</strong> O <em>Hyleg</em> (<em>al-Hilāj</em> / <em>Epikratetor</em>) é a âncora vital do mapa e o ponto de partida para as Direções Primárias de longevidade (Ptolomeu, Abū Maʿshar, Bonatti).
              </p>
              <p class="muted" style="font-size:0.76rem; line-height:1.45; margin:0;">
                <strong>No seu mapa:</strong> ${h.encontrado ? `${h.eleito.nome} em ${hylegPosTxt} (Casa ${hylegCasaTxt}, Seita ${h.seita}) foi aprovado na cascata hilegíaca${h.eleito.validadorPrincipal ? ` com validação ptolomaica de ${h.eleito.validadorPrincipal.planeta} (${h.eleito.validadorPrincipal.aspecto})` : ""}.` : "Sem candidato hilegíaco validado por aspecto; a leitura apoia-se no Ascendente e no Lote da Fortuna."}
              </p>
            </div>

            <div class="vit-card-box" style="border-left:4px solid var(--success);">
              <span class="kicker">2. REGENTE DO TEMPO &amp; RESERVA (ALCOCODEN)</span>
              <div style="font-size:1.05rem; font-weight:700;">${alc.encontrado ? `${alc.planeta} · ${alc.anosReservaVital} anos (${alcColTxt})` : "Não Aplicável"}</div>
              <p style="font-size:0.78rem; line-height:1.48; margin:0;">
                <strong>O que significa:</strong> O <em>Alcocoden</em> (<em>al-Kadkhudāh</em>) é o planeta mais dignificado no grau do Hyleg que o aspecta, definindo a reserva base de anos (Māshāʾallāh, Bonatti).
              </p>
              <p class="muted" style="font-size:0.76rem; line-height:1.45; margin:0;">
                <strong>No seu mapa:</strong> ${alc.encontrado ? `${alc.planeta} (${alc.posicao}, Casa ${alc.casa}) fornece base de <strong>${alc.anosBase} anos</strong> e total final de <strong>${alc.anosReservaVital} anos</strong> (faixa principal: ${alc.faixaMin}–${alc.faixaMax} anos).` : "Sem planeta dignificado aspectando o Hyleg; avalia-se a longevidade pelos arcos primários e por Valens."}
              </p>
            </div>

            <div class="vit-card-box" style="border-left:4px solid var(--danger);">
              <span class="kicker" style="color:var(--danger);">3. DESTRUIDOR / PONTO DE CRISE (ANAERETA / AL-QĀṬIʿ)</span>
              <div style="font-size:1.05rem; font-weight:700; color:var(--danger);">${an.planeta} · ${an.posicao} (Casa ${an.casa})</div>
              <p style="font-size:0.78rem; line-height:1.48; margin:0;">
                <strong>O que significa:</strong> O <em>Anaereta</em> (<em>al-Qāṭiʿ</em> — "o Cortador") indica o principal agente de desgaste orgânico ou encerramento vital quando atingido pelo Hyleg dirigido.
              </p>
              <p class="muted" style="font-size:0.76rem; line-height:1.45; margin:0;">
                <strong>No seu mapa:</strong> ${an.planeta} em ${an.posicao} (Casa ${an.casa}) foi identificado pelo critério <em>${anCriterioTxt}</em> (${an.detalhe || "ponto de atenção vital"}). ${anAtenuado ? "Por pertencer à própria seita do mapa, sua ação destrutiva é naturalmente atenuada, atuando mais por desgaste crônico do que por rupturas súbitas." : "Por estar fora de seita ou em tensão direta, exige vigilância preventiva redobrada nos anos de ativação."}
              </p>
            </div>

            <div class="vit-card-box" style="border-left:4px solid var(--accent-strong);">
              <span class="kicker">4. CONSTITUIÇÃO (AL-MIZĀJ · MEDICINA HUMORAL)</span>
              <div style="font-size:1.05rem; font-weight:700;">${hum?.resumoCompacto || d.mapa.temperamento}</div>
              <p style="font-size:0.78rem; line-height:1.48; margin:0;">
                <strong>O que significa:</strong> Em Galeno, Ibn Sīnā e Ibn Ezra, <em>Al-Mizāj</em> mede o balanço das 4 qualidades primitivas (<strong>Q</strong>uente, <strong>Ú</strong>mido, <strong>F</strong>rio, <strong>S</strong>eco) a partir de 6 testemunhos natais.
              </p>
              <p class="muted" style="font-size:0.76rem; line-height:1.45; margin:0;">
                <strong>No seu mapa:</strong> Temperamento primário <strong>${hum?.temperamentoPrimario || d.mapa.temperamento}</strong> com suporte secundário <strong>${hum?.temperamentoSecundario || "Equilibrado"}</strong> (Seita ${d.mapa.seita} · idade de referência: ${d.mapa.idadeAtual} anos).
              </p>
            </div>
          </div>

          <!-- NAVEGAÇÃO PROPORCIONAL DAS 3 SUB-ABAS COM IDADE MÁXIMA CALCULADA EM CADA SUBGRUPO -->
          <div class="vit-subtab-bar">
            <button type="button" class="vit-subtab-btn ${local.activeSubTab === "tasyir" ? "active" : ""}" data-vit-subtab="tasyir">
              <strong style="font-size:0.84rem;">1. Tasyīr Medieval (Divisores &amp; Direções)</strong>
              <span class="muted" style="font-size:0.73rem;">Idade Máx. Estimada: <strong>${estTasyir?.idadeMaximaEstimada ?? "—"} anos</strong> (~${estTasyir?.anoCivilMaximo ?? "—"})</span>
            </button>
            <button type="button" class="vit-subtab-btn ${local.activeSubTab === "valens" ? "active" : ""}" data-vit-subtab="valens">
              <strong style="font-size:0.84rem;">2. Aphesis de Valens (Cronocratores &amp; Radar)</strong>
              <span class="muted" style="font-size:0.73rem;">Idade Máx. Estimada: <strong>${estValens?.idadeMaximaEstimada ?? "—"} anos</strong> (~${estValens?.anoCivilMaximo ?? "—"})</span>
            </button>
            <button type="button" class="vit-subtab-btn ${local.activeSubTab === "humoral" ? "active" : ""}" data-vit-subtab="humoral">
              <strong style="font-size:0.84rem;">3. Medicina Astrológica Humoral</strong>
              <span class="muted" style="font-size:0.73rem;">Potencial Máx. Constitucional: <strong>~${estHumoral?.idadeMaximaEstimada ?? "—"} anos</strong> (~${estHumoral?.anoCivilMaximo ?? "—"})</span>
            </button>
          </div>
        </section>

        <!-- ================================================================
             SUB-ABA 1 (ATIVA POR PADRÃO): 1. TASYĪR MEDIEVAL
             ================================================================ -->
        <div class="vit-subtab-panel ${local.activeSubTab === "tasyir" ? "" : "vit-panel-hidden"}" data-vit-panel="tasyir">
          <div class="vit-pdf-subgroup-divider">
            <span class="kicker">SUBGRUPO 1 DE 3 · RIGOR ÁRABE-MEDIEVAL</span>
            <h2 class="serif-title" style="margin:2px 0 0;">1. Tasyīr Medieval (Divisores, Alcocoden, Direções Primárias &amp; Estrelas Fixas)</h2>
          </div>
        ${estTasyir ? `
        <section class="card col-12">
          <div class="vit-est-banner" style="margin-bottom:14px; border-left-color:var(--danger);">
            <div class="vit-metric-box">
              <span class="kicker" style="color:var(--danger);">IDADE MÁXIMA (TASYĪR)</span>
              <div class="vit-metric-val" style="color:var(--danger);">${estTasyir.idadeMaximaEstimada} anos</div>
              <div class="muted" style="font-size:0.75rem;">Ano civil aprox.: <strong>~${estTasyir.anoCivilMaximo}</strong></div>
              ${estTasyir.idadeReferencia ? `<div class="vit-metric-badge">Alcocoden: ${estTasyir.idadeReferencia}a<br/>Faixa: ${estTasyir.faixaTexto}</div>` : ""}
            </div>
            <div style="min-width:0;">
              <span class="kicker">ESTIMATIVA DE LONGEVIDADE &amp; IDADES CRÍTICAS · SUBGRUPO TASYĪR MEDIEVAL</span>
              <h3 style="margin:2px 0 4px; font-size:1rem;">${estTasyir.titulo}</h3>
              <div class="muted" style="font-size:0.74rem; margin-bottom:6px;"><strong>Fontes / Autores:</strong> ${estTasyir.autores}</div>
              <p style="font-size:0.8rem; line-height:1.5; margin:0 0 6px;">${estTasyir.sintese}</p>
              <p class="muted" style="font-size:0.76rem; line-height:1.45; margin:0;"><strong>Processo:</strong> ${estTasyir.processo}</p>
            </div>
          </div>

          <div class="vit-grid-2">
            <div class="vit-card-box">
              <span class="kicker" style="color:var(--danger);">ARCOS ANARETAS / CRÍTICOS DO HYLEG (TASYĪR · PLÁCIDO / NAIBOD)</span>
              <p class="muted" style="font-size:0.75rem; margin:0 0 4px;">Encontros diretos e conversos do Hyleg com o Anareta, maléficos, <em>Pars Mortis</em> ou <em>Pars Anaretae</em>.</p>
              <div class="vit-list-scroll">
                ${(estTasyir.direcoesCriticas || []).length ? estTasyir.direcoesCriticas.map((it) => `
                  <div class="vit-list-item">
                    <div class="vit-pill-wrap"><strong>${it.idade} anos (~${it.anoAprox})</strong> · ${it.titulo} ${it.mitigadoPor ? `<span class="pill pill-ok" style="font-size:0.68rem;">🛡 Amortecido por ${it.mitigadoPor}</span>` : ""}</div>
                    <div class="muted" style="margin-top:3px;">${it.significadoCompleto}</div>
                  </div>`).join("") : `<p class="muted" style="font-size:0.78rem;">Nenhum arco anareta severo identificado.</p>`}
              </div>
            </div>

            <div class="vit-card-box">
              <span class="kicker" style="color:var(--danger);">CONTATOS DIRIGIDOS COM ESTRELAS FIXAS ANARETAS (AL-BĪRŪNĪ / BONATTI)</span>
              <p class="muted" style="font-size:0.75rem; margin:0 0 4px;">Conjunções por Ascensão Oblíqua local com estrelas de alerta severo (Algol, Hamal, Antares, Scheat), ajustadas pela precessão natal.</p>
              <div class="vit-list-scroll">
                ${(estTasyir.estrelasAnaretas || []).length ? estTasyir.estrelasAnaretas.map((st) => `
                  <div class="vit-list-item">
                    <div><strong>~${st.idade} anos (~${st.anoAprox})</strong> · ${st.ponto} → ★ ${st.estrela} <span class="muted">(janela ${st.janela})</span></div>
                    <div class="muted" style="margin-top:3px;">${st.significadoCompleto}</div>
                  </div>`).join("") : `<p class="muted" style="font-size:0.78rem;">Sem contatos com estrelas anaretas na vida adulta.</p>`}
              </div>
            </div>
          </div>
        </section>` : ""}

        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">SUB-ABA 1 · BLOCO A · MĀSHĀʾALLĀH, ʿUMAR AL-ṬABARĪ, ABŪ MAʿSHAR, AL-BĪRŪNĪ &amp; BONATTI</span>
              <h2 class="serif-title">Auditoria de Hyleg, Alcocoden &amp; Cascata de Modificadores</h2>
            </div>
            <span class="pill">${h.aprovadosCount ?? h.auditoria.filter((x) => x.aprovado).length}/${h.auditoria.length} aprovados</span>
          </div>
          <div class="vit-guide-strip">
            <strong>Como ler esta auditoria:</strong> A tradição árabe-medieval testa os candidatos a <strong>Hyleg</strong> em ordem hierárquica rigorosa (Sol, Lua, Ascendente, Lote da Fortuna e Sizígia Pré-Natal). Para ser eleito, o candidato precisa ocupar uma <em>casa hilegíaca</em> (Casas 1, 10, 11, 7 ou 9 em Alcabitius) e receber aspecto ptolomaico de um planeta com dignidade essencial no seu grau — que se torna o <strong>Alcocoden</strong>.
          </div>
          <div class="guide-note" style="margin-bottom:12px; font-size:0.8rem; color:var(--text-primary);">
            <strong>Divisor Ativo (al-Qāsim / Algebutar) em ${local.dataRef.split("-").reverse().join("/")}:</strong>
            ${anoSel?.divisorTermo ? `Termo egípcio de <strong>${anoSel.divisorTermo}</strong> (Hyleg dirigido em ${anoSel.hylegDirFmt}) — co-regente de fundo da vitalidade durante todo o percurso do Hyleg neste termo.` : (h.divisorTermoHyleg ? `Termo natal de <strong>${h.divisorTermoHyleg}</strong>.` : "Calculado pelo arco equatorial do Hyleg.")}
          </div>
          ${alc.encontrado ? `
            <div class="vit-card-box" style="margin-bottom:12px;">
              <strong>Modificadores do Alcocoden (${alc.planeta} · Base ${alc.anosBase} → Final ${alc.anosReservaVital} anos${alc.auditoriaResumo ? ` · Δ ${alc.auditoriaResumo.deltaModificadores >= 0 ? "+" : ""}${alc.auditoriaResumo.deltaModificadores}a` : ""})</strong>
              <p class="muted" style="font-size:0.78rem; margin:0; line-height:1.45;">${alc.motivoColuna || ""}</p>
              ${alc.modificadores.length
                ? alc.modificadores.map((m) => `<div style="font-size:0.8rem;">• ${m.fator} → <strong style="color:${m.deltaAnos > 0 ? "var(--success)" : m.deltaAnos < 0 ? "var(--danger)" : "var(--text-secondary)"};">${m.rotulo}</strong></div>`).join("")
                : `<p class="muted" style="font-size:0.8rem; margin:0;">Sem modificadores partil/aplicativos adicionais.</p>`}
            </div>` : ""}
          <details class="interp-item" open>
            <summary style="cursor:pointer; font-weight:600; font-size:0.83rem;">Tabela de Auditoria: Cascata Completa do Hyleg (${h.seita} · ${h.sanTipo}) ▾</summary>
            <p class="muted" style="font-size:0.76rem; margin:6px 0;">Cada linha exibe a ordem do teste, posição zodiacal/casa e o motivo técnico exato da aprovação ou descarte segundo ʿUmar al-Ṭabarī e Guido Bonatti.</p>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Ordem / Candidato</th><th>Posição &amp; Casa</th><th>Status</th><th>Diagnóstico Técnico Completo</th></tr></thead>
                <tbody>
                  ${h.auditoria.map((a, idx) => `
                    <tr style="${a.aprovado ? "background:var(--accent-soft); font-weight:700;" : ""}">
                      <td>${idx + 1}º ${a.candidato}</td>
                      <td style="white-space:nowrap;">${a.posicao} (C.${a.casa})</td>
                      <td><span class="pill ${a.aprovado ? "pill-ok" : ""}">${a.aprovado ? "Aprovado" : "Descartado"}</span></td>
                      <td style="font-size:0.78rem; line-height:1.44;">${a.motivo}</td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </details>
        </section>

        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">SUB-ABA 1 · BLOCO B · AL-QĀṬIʿ, 4 LOTES DE VITALIDADE &amp; CASAS 4 E 8</span>
              <h2 class="serif-title">Anareta, Lotes de Vitalidade e Análise das Casas 4 e 8</h2>
            </div>
          </div>
          <div class="vit-guide-strip">
            <strong>Como entender este bloco (Abū Maʿshar / Al-Bīrūnī):</strong> O <strong>Anareta (Qāṭiʿ)</strong> aponta o principal fator de desgaste físico; a <strong>Casa 8</strong> descreve crises profundas e a natureza do encerramento; a <strong>Casa 4</strong> retrata a velhice e o desfecho final. Os <strong>4 Lotes Árabes</strong> funcionam como sensores matemáticos ativados por profecções e arcos primários.
          </div>
          <div class="vit-grid-3" style="margin-bottom:14px;">
            <div class="vit-card-box" style="border-top:3px solid var(--danger);">
              <h4 style="color:var(--danger); margin:0;">Anareta (Qāṭiʿ): ${an.planeta}</h4>
              <p style="font-size:0.8rem; line-height:1.46; margin:0;">${an.detalhe}</p>
              <p style="font-size:0.79rem; line-height:1.45; margin:0;"><strong>Prevenção:</strong> ${an.orientacaoPreventiva}</p>
            </div>
            <div class="vit-card-box">
              <h4 style="margin:0;">Casa 8 — Crises e Encerramento (${d.analiseCasa8.signo})</h4>
              <p style="font-size:0.8rem; line-height:1.46; margin:0;">${d.analiseCasa8.leitura}</p>
            </div>
            <div class="vit-card-box">
              <h4 style="margin:0;">Casa 4 — Velhice e Desfecho (${d.analiseCasa4.signo})</h4>
              <p style="font-size:0.8rem; line-height:1.46; margin:0;">${d.analiseCasa4.leitura}</p>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Lote Árabe</th><th>Posição &amp; Casa</th><th>Dispositor</th><th>Fórmula Clássica</th><th>Significado Contextual &amp; Leitura</th></tr></thead>
              <tbody>
                ${d.lotesFinais.map((l) => `
                  <tr>
                    <td><strong>${l.nome}</strong><div class="muted" style="font-size:0.72rem;">${l.arabe}</div></td>
                    <td style="white-space:nowrap;">${l.formatado} (C.${l.casa})</td>
                    <td style="white-space:nowrap;"><strong>${l.regente}</strong> (C.${l.regenteCasa})</td>
                    <td style="font-size:0.75rem;">${l.formula}</td>
                    <td style="font-size:0.79rem; line-height:1.45;">${l.significado}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </section>

        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">SUB-ABA 1 · BLOCO C · TASYĪR (ARCOS EQUATORIAIS DE PLÁCIDO · CHAVE DE NAIBOD)</span>
              <h2 class="serif-title">Cronograma de Direções Primárias do Hyleg (${dirs.length})</h2>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn-sm ${local.filtroDir === "todos" ? "btn-primary" : "btn-ghost"}" data-vit-dir="todos">Todos</button>
              <button type="button" class="btn btn-sm ${local.filtroDir === "critico" ? "btn-primary" : "btn-ghost"}" data-vit-dir="critico">Faixa do Alcocoden</button>
              <button type="button" class="btn btn-sm ${local.filtroDir === "malefico" ? "btn-primary" : "btn-ghost"}" data-vit-dir="malefico">Testes / Maléficos</button>
              <button type="button" class="btn btn-sm ${local.filtroDir === "benefico" ? "btn-primary" : "btn-ghost"}" data-vit-dir="benefico">Proteções Benéficas</button>
            </div>
          </div>
          <div class="vit-guide-strip">
            <strong>Como ler o Cronograma de Arcos (Ptolomeu / Al-Bīrūnī / Bonatti):</strong> O <em>Tasyīr</em> move o grau do Hyleg pelo equador celeste (~1° ≈ 1 ano) até encontrar planetas ou lotes (<em>promissores</em>). Arcos <strong>Diretos</strong> atuam de forma progressiva; arcos <strong>Conversos</strong> de modo mais súbito. A <strong>Intercepção Benéfica (🛡)</strong> ocorre quando Júpiter, Vênus ou o Alcocoden intervêm em ±2,5 anos, amortecendo crises graves.
          </div>
          <div class="table-wrap card-scroll" style="max-height:420px;">
            <table class="data-table">
              <thead><tr><th>Idade / Ano</th><th>Direção (Arco Equatorial)</th><th>Classificação &amp; Significado Contextual Completo</th></tr></thead>
              <tbody>
                ${dirs.length ? dirs.map((ev) => `
                  <tr style="${ev.critico ? "background:rgba(239,68,68,0.10);" : ev.natureza === "benefico" ? "background:rgba(16,185,129,0.08);" : ""}">
                    <td style="white-space:nowrap;"><strong>${ev.idade} anos</strong><div class="muted" style="font-size:0.74rem;">~${ev.anoAprox} · ${ev.sentido}</div></td>
                    <td><strong>${ev.significador} → ${ev.glyph} ${ev.promissor}</strong><div class="muted" style="font-size:0.74rem;">${ev.aspecto} · arco ${ev.arco}°</div></td>
                    <td style="font-size:0.79rem; line-height:1.45;">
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
              <span class="kicker">SUB-ABA 1 · BLOCO D · ESTRELAS FIXAS NOS PONTOS DIRIGIDOS (PRECESSÃO ${String(d.mapa.dataNascimento || "1995").slice(0, 4)} · AL-BĪRŪNĪ / BONATTI)</span>
              <h2 class="serif-title">Contatos do Hyleg e Ascendente Dirigidos com Estrelas Fixas (${d.estrelasFixasDirigidas.length})</h2>
            </div>
            <span class="pill">Orbe ±1° Equatorial (~±1 ano)</span>
          </div>
          <div class="vit-guide-strip">
            <strong>Entenda o método (Ptolomeu / Al-Bīrūnī / Bonatti):</strong> Ajusta a longitude das 15 estrelas vitais pela precessão de 50,29″/ano para o ano de nascimento e verifica em que idade o <strong>Hyleg</strong> ou o <strong>Ascendente</strong> dirigido em Ascensão Oblíqua local toca Estrelas Reais de suporte (Aldebaran, Regulus, Fomalhaut, Spica, Rigel) ou estrelas anaretas (Algol, Hamal, Antares, Scheat).
          </div>
          <div class="table-wrap card-scroll" style="max-height:360px;">
            <table class="data-table" style="font-size:0.78rem;">
              <thead><tr><th>Idade / Janela</th><th>Ponto → Estrela Fixa</th><th>Classificação</th><th>Significado Contextual na Vitalidade</th></tr></thead>
              <tbody>
                ${d.estrelasFixasDirigidas.map((st) => `
                  <tr style="${Math.abs(st.idadeExata - idadeAt) <= 1.2 ? "background:var(--accent-soft); font-weight:700;" : st.categoriaVital === "CRISE_ANARETA" ? "background:rgba(239,68,68,0.09);" : st.categoriaVital === "ESTABILIDADE_REAL" ? "background:rgba(16,185,129,0.07);" : ""}">
                    <td style="white-space:nowrap;"><strong>~${st.idadeExata} anos</strong>${Math.abs(st.idadeExata - idadeAt) <= 1.2 ? ` <span class="pill pill-ok">JANELA ATUAL</span>` : ""}<div class="muted" style="font-size:0.72rem;">~${st.anoAprox} · ${st.janelaAtuacao.inicio}–${st.janelaAtuacao.fim}a</div></td>
                    <td><strong>${st.pontoDirigido} → ★ ${st.estrela}</strong><div class="muted" style="font-size:0.72rem;">${st.longitudeNatalAjustada} (${st.constelacao} · ${st.natureza}) · arco ${st.arcoGraus}°</div></td>
                    <td><span class="pill ${st.categoriaVital === "ESTABILIDADE_REAL" ? "pill-ok" : st.categoriaVital === "CRISE_ANARETA" ? "pill-warn" : ""}">${st.categoriaVital === "ESTABILIDADE_REAL" ? "★ Estrela Real / Suporte" : st.categoriaVital === "CRISE_ANARETA" ? "⚠ Alerta / Anareta" : "Atenção Moderada"}</span></td>
                    <td style="font-size:0.78rem; line-height:1.45;">${st.efeitoVitalidade}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </section>` : ""}
        </div>

        <!-- ================================================================
             SUB-ABA 2: 2. APHESIS DE VALENS (CRONOCRATORES & RADAR)
             ================================================================ -->
        <div class="vit-subtab-panel ${local.activeSubTab === "valens" ? "" : "vit-panel-hidden"}" data-vit-panel="valens">
          <div class="vit-pdf-subgroup-divider">
            <span class="kicker">SUBGRUPO 2 DE 3 · TRADIÇÃO HELENÍSTICA (VETTIUS VALENS)</span>
            <h2 class="serif-title" style="margin:2px 0 0;">2. Aphesis de Valens (Cronocratores, Termos Egípcios, Radar 7º/9º &amp; Ciclos)</h2>
          </div>
        ${estValens ? `
        <section class="card col-12">
          <div class="vit-est-banner" style="margin-bottom:14px; border-left-color:var(--accent-strong);">
            <div class="vit-metric-box">
              <span class="kicker">IDADE MÁXIMA (VALENS III.14K)</span>
              <div class="vit-metric-val">${estValens.idadeMaximaEstimada} anos</div>
              <div class="muted" style="font-size:0.75rem;">Ano civil aprox.: <strong>~${estValens.anoCivilMaximo}</strong></div>
              <div class="muted" style="font-size:0.72rem; margin-top:3px;">Soma dos 3 fatores: ${estValens.somaBruta}a</div>
            </div>
            <div style="min-width:0;">
              <span class="kicker">ESTIMATIVA DE LONGEVIDADE &amp; CONVERGÊNCIAS · SUBGRUPO APHESIS DE VALENS</span>
              <h3 style="margin:2px 0 4px; font-size:1rem;">${estValens.titulo}</h3>
              <div class="muted" style="font-size:0.74rem; margin-bottom:6px;"><strong>Fontes / Autores:</strong> ${estValens.autores}</div>
              <p style="font-size:0.8rem; line-height:1.5; margin:0 0 6px;">${estValens.sintese}</p>
              <div class="vit-pill-wrap" style="margin-bottom:6px;"><span class="pill pill-ok">Fórmula: ${estValens.formulaDetalhada}</span></div>
              <p class="muted" style="font-size:0.76rem; line-height:1.45; margin:0;"><strong>Processo:</strong> ${estValens.processo}</p>
            </div>
          </div>

          ${(estValens.convergenciasCriticas || []).length ? `
          <div class="vit-card-box">
            <span class="kicker" style="color:var(--danger);">CONVERGÊNCIAS CRÍTICAS MÁXIMAS NA VIDA ADULTA (CRISES DO 7º/9º + CLIMATÉRICOS)</span>
            <div class="vit-grid-2" style="margin-top:4px;">
              ${estValens.convergenciasCriticas.slice(0, 6).map((c) => `
                <div class="vit-list-item">
                  <div><strong>${c.idade} anos (~${c.anoAprox})</strong> · <span class="pill pill-warn" style="font-size:0.68rem;">Score ${c.score}</span></div>
                  <div class="muted" style="margin-top:3px;">${c.significadoCompleto}</div>
                </div>`).join("")}
            </div>
          </div>` : ""}
        </section>` : ""}

        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">SUB-ABA 2 · BLOCO A · ANTOLOGIA DE VETTIUS VALENS (LIVROS II, III E IV) &amp; DOROTEU</span>
              <h2 class="serif-title">Epikratetor, Fortuna Corporal &amp; Regentes de Triplicidade (3 Fases da Vida)</h2>
            </div>
            <span class="pill pill-ok">Tradição Helenística</span>
          </div>
          <div class="vit-grid-2" style="margin-bottom:14px;">
            <div class="vit-card-box">
              <span class="kicker">SEITA, EPIKRATETOR &amp; FORTUNA CORPORAL</span>
              <p class="muted" style="font-size:0.76rem; margin:0; line-height:1.45;"><strong>O que é (Valens II.3 / II.17K):</strong> O <em>Epikratetor</em> é o luminar de seita em lugar operativo; o <strong>Lote da Fortuna</strong> atua como o "Ascendente do Corpo" e seu 8º signo sinaliza desgastes orgânicos. O maléfico <em>fora de seita</em> (Marte de dia, Saturno à noite) indica a vulnerabilidade física prioritária.</p>
              <p style="font-size:0.81rem; line-height:1.5; margin:4px 0 6px;">${val?.diagnosticoSeitaFortuna?.resumo || ""}</p>
              <div class="vit-pill-wrap" style="font-size:0.75rem;">
                <span class="pill">Luminar de Seita: ${val?.diagnosticoSeitaFortuna?.luminarSeita?.planeta} (C.${val?.diagnosticoSeitaFortuna?.luminarSeita?.casa})</span>
                <span class="pill">Fortuna: ${val?.diagnosticoSeitaFortuna?.fortunaCorporal?.posicao} (C.${val?.diagnosticoSeitaFortuna?.fortunaCorporal?.casa})</span>
                <span class="pill">8º da Fortuna: ${val?.diagnosticoSeitaFortuna?.oitavoDaFortuna?.signo}</span>
                <span class="pill pill-warn">Maléfico Fora de Seita: ${val?.diagnosticoSeitaFortuna?.maleficoForaSeita?.planeta} (C.${val?.diagnosticoSeitaFortuna?.maleficoForaSeita?.casa})</span>
              </div>
            </div>
            <div class="vit-card-box">
              <span class="kicker">3 GRANDES FASES DA VIDA (TRIPLICIDADE DO LUMINAR · VALENS / DOROTEU)</span>
              <p class="muted" style="font-size:0.76rem; margin:0 0 4px; line-height:1.45;"><strong>Como ler:</strong> Os 3 regentes de triplicidade do luminar de seita governam Juventude, Maturidade e Velhice, revelando onde há suporte natural ou exigência preventiva.</p>
              <div class="table-wrap">
                <table class="data-table" style="font-size:0.77rem;">
                  <thead><tr><th>Fase</th><th>Regente</th><th>Condição &amp; Significado</th></tr></thead>
                  <tbody>
                    ${(aph?.triplicidadeFases || []).map((f) => `
                      <tr>
                        <td><strong>${f.fase}</strong></td>
                        <td style="white-space:nowrap;"><strong>${f.regente}</strong><div class="muted" style="font-size:0.71rem;">${f.posicao}</div></td>
                        <td style="line-height:1.42;"><span class="pill ${f.condicao.startsWith("Forte") ? "pill-ok" : f.condicao.startsWith("Atenção") ? "pill-warn" : ""}">${f.condicao}</span>${f.significadoFase ? `<div class="muted" style="font-size:0.74rem; margin-top:3px;">${f.significadoFase}</div>` : ""}</td>
                      </tr>`).join("")}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          ${val?.zrFortuna ? `
          <div class="vit-card-box">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
              <div>
                <span class="kicker">LIBERAÇÃO ZODIACAL DA FORTUNA · CONSTITUIÇÃO CORPORAL (VALENS IV.4)</span>
                <h4 style="margin:2px 0 0;">Capítulo Atual: ${val.zrFortuna.l1Ativo?.signo || "—"} (L1) / ${val.zrFortuna.l2Ativo?.signo || "—"} (L2)</h4>
              </div>
              <span class="pill ${val.zrFortuna.l2Ativo?.isVigilancia ? "pill-warn" : val.zrFortuna.l2Ativo?.isSuporte ? "pill-ok" : ""}">${val.zrFortuna.l2Ativo?.status || "Fluxo Regular"}</span>
            </div>
            <p style="font-size:0.8rem; margin:4px 0;">${val.zrFortuna.resumo}</p>
            <p class="muted" style="font-size:0.76rem; margin:0 0 6px; line-height:1.45;"><strong>Como interpretar a tabela:</strong> Cada linha representa um subcapítulo L2 dentro do grande ciclo L1 a partir do Lote da Fortuna, detalhando o regente, datas e leitura corporal (<em>Vigilância</em>, <em>Suporte</em>, <em>Alta Atividade</em> ou <em>LB ⚡</em>).</p>
            <div class="table-wrap card-scroll" style="max-height:260px;">
              <table class="data-table" style="font-size:0.77rem;">
                <thead><tr><th>Subcapítulo L2</th><th>Período</th><th>Status &amp; Significado Corporal</th></tr></thead>
                <tbody>
                  ${(val.zrFortuna.l2Lista || []).map((p) => `
                    <tr style="${p.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}">
                      <td style="white-space:nowrap;"><strong>${p.signo}</strong>${p.isLB ? " (LB ⚡)" : ""}<div class="muted" style="font-size:0.71rem;">Reg. ${p.regente}</div></td>
                      <td style="white-space:nowrap;">${p.inicioBR} – ${p.fimBR}</td>
                      <td style="line-height:1.42;"><span class="pill ${p.isVigilancia ? "pill-warn" : p.isSuporte ? "pill-ok" : ""}">${p.status}${p.ativo ? " · ATUAL" : ""}</span>${p.significadoCorporal ? `<div class="muted" style="font-size:0.74rem; margin-top:3px;">${p.significadoCorporal}</div>` : ""}</td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>` : ""}
        </section>

        <!-- BLOCO B: LIBERAÇÃO PELOS TERMOS EGÍPCIOS (APHESIS) -->
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">SUB-ABA 2 · BLOCO B · CIRCUNAMBULAÇÃO PELOS TERMOS EGÍPCIOS (ASCENSÃO OBLÍQUA LOCAL)</span>
              <h2 class="serif-title">Liberação pelos Termos Egípcios (Aphesis) — Lat ${Number(aph?.latLocal ?? 0).toFixed(2)}°</h2>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn-sm ${local.aphesisPonto === "asc" ? "btn-primary" : "btn-ghost"}" data-vit-aph="asc">Ascendente</button>
              <button type="button" class="btn btn-sm ${local.aphesisPonto === "epikratetor" ? "btn-primary" : "btn-ghost"}" data-vit-aph="epikratetor">Epikratetor (${h.encontrado ? h.eleito.nome : "Sol/Lua"})</button>
            </div>
          </div>
          <div class="vit-guide-strip">
            <strong>Como ler esta tabela (Valens / Doroteu / Ptolomeu):</strong> Calcula o avanço do <strong>${local.aphesisPonto === "asc" ? "Ascendente" : "Epikratetor"}</strong> pelos Termos Egípcios usando a Ascensão Oblíqua exata do local de nascimento (1° = 1 ano). O planeta destacado (<strong>${aph?.idadeDecimal ?? idadeAt} anos</strong>) atua como <strong>Cronocrator do Termo Atual</strong>.
          </div>
          <div class="table-wrap card-scroll" style="max-height:330px;">
            <table class="data-table" style="font-size:0.78rem;">
              <thead><tr><th>Signo &amp; Graus</th><th>Cronocrator</th><th>Faixa de Idade</th><th>Significado Contextual do Termo</th></tr></thead>
              <tbody>
                ${aphesisLista.map((t) => `
                  <tr style="${t.ativoNaIdadeAtual ? "background:var(--accent-soft); font-weight:700;" : ""}">
                    <td style="white-space:nowrap;"><strong>${t.signoNome}</strong><div class="muted" style="font-size:0.72rem;">${t.grauInicioFormatado} – ${t.grauFimFormatado}</div></td>
                    <td style="white-space:nowrap;"><strong>${t.regenteTermo}</strong>${t.ativoNaIdadeAtual ? ` <span class="pill pill-ok">ATUAL</span>` : ""}<div style="margin-top:2px;"><span class="pill ${t.naturezaRegente === "BENEFICO" ? "pill-ok" : t.naturezaRegente === "MALEFICO" ? "pill-warn" : ""}" style="font-size:0.68rem;">${t.naturezaRegente === "BENEFICO" ? "Benéfico" : t.naturezaRegente === "MALEFICO" ? "Maléfico" : "Mutável"}</span></div></td>
                    <td style="white-space:nowrap;">${t.idadeInicio.toFixed(2)} – ${t.idadeFim.toFixed(2)}a<div class="muted" style="font-size:0.72rem;">Duração: ${t.duracaoAnos.toFixed(2)}a</div></td>
                    <td style="font-size:0.77rem; line-height:1.44;">${t.significadoContextual || "—"}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </section>

        <!-- BLOCO C: RADAR DE ANOS CRÍTICOS DE VALENS -->
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">SUB-ABA 2 · BLOCO C · CRISES DO 7º/9º + ANOS CLIMATÉRICOS (VALENS III &amp; IV)</span>
              <h2 class="serif-title">Radar de Anos Críticos de Valens (${radarValensLista.length} anos exibidos)</h2>
            </div>
            <button type="button" class="btn btn-sm ${local.radarOnlyCritical ? "btn-primary" : "btn-ghost"}" id="btn-vit-toggle-crit">${local.radarOnlyCritical ? "Mostrando Apenas Críticos e Climatéricos" : "Mostrando Todos (0–85a)"}</button>
          </div>
          <div class="vit-guide-strip">
            <strong>Entenda o método (Valens, Livros III e IV):</strong> A cada aniversário, a Profecção avança 1 signo a partir do Ascendente e do Epikratetor. Quando atingem o <strong>7º signo</strong> (oposição) ou o <strong>9º signo</strong> (crise superior), ou coincidem com <strong>Anos Climatéricos</strong> (múltiplos de 7 e 9, especialmente 49 e 63), o score sobe — agravado por maléficos natais e amortecido por benéficos.
          </div>
          <div class="table-wrap card-scroll" style="max-height:330px;">
            <table class="data-table" style="font-size:0.78rem;">
              <thead><tr><th>Idade</th><th>Prof. Asc / Epikratetor</th><th>Nível &amp; Score</th><th>Leitura Completa &amp; Convergência</th></tr></thead>
              <tbody>
                ${radarValensLista.map((r) => `
                  <tr style="${r.idade === idadeAt ? "background:var(--accent-soft); font-weight:700;" : r.nivel === "CRITICO_ALTO" ? "background:rgba(239,68,68,0.10);" : ""}">
                    <td style="white-space:nowrap;"><strong>${r.idade} anos</strong>${r.idade === idadeAt ? ` <span class="pill pill-ok">ATUAL</span>` : ""}<div class="muted" style="font-size:0.72rem;">Reg. ${r.regenteAnualAsc}</div></td>
                    <td style="white-space:nowrap;">${r.profecaoAscSigno} / ${r.profecaoEpikratetorSigno}</td>
                    <td style="white-space:nowrap;"><span class="pill ${r.nivel === "CRITICO_ALTO" ? "pill-warn" : r.nivel === "NORMAL" ? "pill-ok" : ""}">${r.nivel.replace(/_/g, " ")} (${r.scoreRisco})</span></td>
                    <td style="font-size:0.77rem; line-height:1.44;">${r.leituraCompleta || r.sintese}</td>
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
              <h2 class="serif-title">Linha do Tempo Anual de Vitalidade e Ciclos Preventivos</h2>
            </div>
            <div style="display:flex; gap:5px; flex-wrap:wrap;">
              ${[["atual", "Momento Atual"], ["0_19", "0–19a"], ["20_39", "20–39a"], ["40_59", "40–59a"], ["60_79", "60–79a"], ["80_90", "80–90a"], ["todos", "0–90a"]]
                .map(([k, lbl]) => `<button type="button" class="btn btn-sm ${local.bioRange === k ? "btn-primary" : "btn-ghost"}" data-vit-range="${k}">${lbl}</button>`).join("")}
            </div>
          </div>
          <div class="vit-guide-strip">
            <strong>Visão Integral da Vida (0 a 90 anos):</strong> Navegue pelas décadas acima e clique em qualquer barra para inspecionar Profecção Anual, Firdaria, Divisor (<em>al-Qāsim</em>), Anos Climatéricos, Valens e Direções Primárias daquele ano. Use o botão abaixo para abrir o <strong>Radar Mensal</strong> daquele ano específico.
          </div>
          ${buildHealthTimelineSVG(alvoHist, anoSel?.idade)}
          ${anoSel ? `
          <div class="vit-card-box" style="margin-top:12px; border-left:4px solid ${anoSel.indiceVigilancia >= 55 ? "var(--danger)" : anoSel.indiceVigilancia >= 30 ? "var(--accent)" : "var(--success)"};">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <strong>${anoSel.idade} anos (${anoSel.periodo}) — ${anoSel.statusVitalidade}</strong>
              <div class="vit-pill-wrap">
                ${anoSel.atual ? `<span class="pill pill-ok">ANO ATUAL</span>` : ""}
                ${anoSel.isClimaterico ? `<span class="pill pill-warn">Ano Climatérico</span>` : ""}
                ${anoSel.isCriticoValens ? `<span class="pill pill-warn">Valens (Ano Crítico)</span>` : ""}
                ${anoSel.temEscudoBenefico ? `<span class="pill pill-ok">🛡 Proteção Benéfica</span>` : ""}
                <span class="pill">Vigilância: ${anoSel.indiceVigilancia}%</span>
              </div>
            </div>
            <p class="muted" style="font-size:0.8rem; margin:0;">
              Profecção: Casa ${anoSel.casaProfeccao} (${anoSel.signoProfeccao} · Senhor do Ano: ${anoSel.senhorAno}) · Firdaria: ${anoSel.firdaria}${anoSel.divisorTermo ? ` · Divisor (al-Qāsim): <strong>${anoSel.divisorTermo}</strong> (${anoSel.hylegDirFmt})` : ""}
            </p>
            ${anoSel.alertasPreventivos.length ? `<div><strong>Pontos de Atenção Preventiva:</strong>${anoSel.alertasPreventivos.map((al) => `<div style="font-size:0.8rem; margin-top:2px;">• ${al}</div>`).join("")}</div>` : ""}
            ${anoSel.fatoresProtecao.length ? `<div style="color:var(--success);"><strong>Fatores de Proteção e Recuperação:</strong>${anoSel.fatoresProtecao.map((pr) => `<div style="font-size:0.8rem; margin-top:2px;">✓ ${pr}</div>`).join("")}</div>` : ""}
            ${(() => {
              const anoInicio = Number(String(d.mapa.dataNascimento || "1995-01-01").slice(0, 4)) + (anoSel.idade || 0);
              return `<div style="margin-top:4px;"><button type="button" class="btn btn-sm btn-primary" data-vit-jump-year="${anoInicio}">Abrir Radar Mensal de Saúde em ${anoInicio} (${anoSel.idade} anos)</button></div>`;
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
          <div class="vit-guide-strip">
            <strong>Como ler o Radar Mensal:</strong> Varre todos os dias do mês (1 a 30/31) para trânsitos de <strong>Saturno e Marte</strong> (vigilância preventiva) versus <strong>Júpiter e Vênus</strong> (recuperação e suporte) sobre o Hyleg, o Alcocoden e os Regentes das Casas 6 e 8. Itens com <strong>★</strong> indicam gatilhos prioritários.
          </div>
          <div class="vit-grid-2">
            ${(d.radarSaude12Meses || []).map((m) => `
              <div class="vit-card-box" style="border-left:4px solid ${m.estado.includes("Vigilância") ? "var(--danger)" : m.estado.includes("Recuperação") ? "var(--success)" : "var(--border-strong)"};">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                  <strong>${m.rotuloCompleto}</strong>
                  <span class="pill ${m.estado.includes("Vigilância") ? "pill-warn" : m.estado.includes("Recuperação") ? "pill-ok" : ""}">${m.estado}</span>
                </div>
                <div class="muted" style="font-size:0.73rem;">Vigilância: ${m.scoreVigilancia}% · Recuperação: ${m.scoreRecuperacao}% · ${m.eventos.length} gatilho(s)</div>
                ${m.eventos.length
                  ? m.eventos.map((e) => `<div style="font-size:0.78rem; line-height:1.44; ${e.isForte ? "padding:6px 8px; border-radius:6px; background:var(--bg-card); font-weight:500;" : ""}">${e.isForte ? "★ " : ""}${e.tipo === "recuperacao" ? "🛡" : "⚠"} ${e.texto}</div>`).join("")
                  : `<div class="muted" style="font-size:0.77rem;">Mês de ritmo estável, sem trânsitos estreitos sobre Hyleg, Alcocoden ou Regentes C6/C8.</div>`}
              </div>`).join("")}
          </div>
        </section>
        </div>

        <!-- ================================================================
             SUB-ABA 3: 3. MEDICINA ASTROLÓGICA HUMORAL (GALENO, IBN SĪNĀ & IBN EZRA)
             ================================================================ -->
        <div class="vit-subtab-panel ${local.activeSubTab === "humoral" ? "" : "vit-panel-hidden"}" data-vit-panel="humoral">
          <div class="vit-pdf-subgroup-divider">
            <span class="kicker">SUBGRUPO 3 DE 3 · MEDICINA CLÁSSICA HUMORAL</span>
            <h2 class="serif-title" style="margin:2px 0 0;">3. Medicina Astrológica Humoral (Al-Mizāj, Anatomia &amp; 6 Coisas Não-Naturais)</h2>
          </div>
        ${estHumoral ? `
        <section class="card col-12">
          <div class="vit-est-banner" style="margin-bottom:0; border-left-color:var(--success);">
            <div class="vit-metric-box">
              <span class="kicker" style="color:var(--success);">POTENCIAL MÁX. HUMORAL</span>
              <div class="vit-metric-val" style="color:var(--success);">~${estHumoral.idadeMaximaEstimada} anos</div>
              <div class="muted" style="font-size:0.75rem;">Ano civil aprox.: <strong>~${estHumoral.anoCivilMaximo}</strong></div>
              <div class="muted" style="font-size:0.72rem; margin-top:3px;">Sustentação: +${estHumoral.bonusSustentacao}a c/ manejo</div>
            </div>
            <div style="min-width:0;">
              <span class="kicker">ESTIMATIVA DE SUSTENTAÇÃO CONSTITUCIONAL · SUBGRUPO MEDICINA HUMORAL</span>
              <h3 style="margin:2px 0 4px; font-size:1rem;">${estHumoral.titulo}</h3>
              <div class="muted" style="font-size:0.74rem; margin-bottom:6px;"><strong>Fontes / Autores:</strong> ${estHumoral.autores}</div>
              <p style="font-size:0.8rem; line-height:1.5; margin:0 0 6px;">${estHumoral.sintese}</p>
              <p class="muted" style="font-size:0.76rem; line-height:1.45; margin:0;"><strong>Processo:</strong> ${estHumoral.processo}</p>
            </div>
          </div>
        </section>` : ""}

        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">SUB-ABA 3 · BLOCO A · AL-MIZĀJ (GALENO, IBN SĪNĀ &amp; ABRAHAM IBN EZRA)</span>
              <h2 class="serif-title">Balanço das 4 Qualidades Primitivas — ${hum?.resumoCompacto || d.mapa.temperamento}</h2>
            </div>
            <span class="pill pill-ok">Primário: ${hum?.temperamentoPrimario || d.mapa.temperamento} · Secundário: ${hum?.temperamentoSecundario || "—"}</span>
          </div>
          <div class="vit-guide-strip">
            <strong>Como ler o Al-Mizāj (Galeno / Ibn Sīnā / Ibn Ezra):</strong> O temperamento resulta da soma das 4 qualidades primitivas (<strong>Quente, Úmido, Frio, Seco</strong>) extraídas dos 6 testemunhos clássicos abaixo, orientando o equilíbrio por <em>antipatia</em> (compensar excessos) e <em>simpatia</em> (sustentar o vigor).
          </div>
          <div class="angles-grid" style="margin-bottom:14px;">
            <div class="angle-box"><span class="kicker">QUENTE (CALOR)</span><strong>${hum?.qualidadesTotais?.quente ?? 0} pts</strong></div>
            <div class="angle-box"><span class="kicker">ÚMIDO (UMIDADE)</span><strong>${hum?.qualidadesTotais?.umido ?? 0} pts</strong></div>
            <div class="angle-box"><span class="kicker">FRIO (FRIEZA)</span><strong>${hum?.qualidadesTotais?.frio ?? 0} pts</strong></div>
            <div class="angle-box"><span class="kicker">SECO (SECURA)</span><strong>${hum?.qualidadesTotais?.seco ?? 0} pts</strong></div>
          </div>
          <div class="table-wrap">
            <table class="data-table" style="font-size:0.78rem;">
              <thead><tr><th>Testemunho Clássico</th><th>Descrição no Mapa</th><th>Q/U/F/S</th><th>Por que este fator importa</th></tr></thead>
              <tbody>
                ${(hum?.auditoriaFatores || []).map((f) => `
                  <tr>
                    <td><strong>${f.fator}</strong></td>
                    <td>${f.descricao}</td>
                    <td style="white-space:nowrap;">Q${f.qualidades.quente || 0} · U${f.qualidades.umido || 0} · F${f.qualidades.frio || 0} · S${f.qualidades.seco || 0}</td>
                    <td style="font-size:0.77rem; line-height:1.44;">${f.significadoTestemunho || "Contribui para o balanço humoral geral do mapa."}</td>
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
          <div class="vit-guide-strip">
            <strong>Anatomia Astrológica Preventiva (Ibn Sīnā / Al-Bīrūnī):</strong> A <strong>Casa 1</strong> indica a constituição física basal, a <strong>Casa 6</strong> aponta desequilíbrios de rotina e os <strong>5 Eixos Vitais</strong> na tabela mostram exatamente quais órgãos e sistemas tendem a sinalizar primeiro diante de sobrecarga.
          </div>
          <div class="vit-grid-2" style="margin-bottom:14px;">
            <div class="vit-card-box">
              <strong>Casa 1 (${hum?.anatomiaVulnerabilidades?.signoCasa1 || "—"} — Constituição Base)</strong>
              <p style="font-size:0.81rem; margin:0; line-height:1.46;">${hum?.anatomiaVulnerabilidades?.sistemasCasa1 || "—"}</p>
            </div>
            <div class="vit-card-box">
              <strong>Casa 6 (${hum?.anatomiaVulnerabilidades?.signoCasa6 || "—"} — Rotina &amp; Saúde)</strong>
              <p style="font-size:0.81rem; margin:0; line-height:1.46;">${hum?.anatomiaVulnerabilidades?.sistemasCasa6 || "—"}</p>
            </div>
          </div>
          ${(hum?.anatomiaVulnerabilidades?.gatilhosAgudos || []).length ? `
            <div class="guide-note" style="margin-bottom:14px; border-left-color:var(--danger); color:var(--text-primary);">
              <strong>Gatilhos Agudos ao Horizonte:</strong>
              ${hum.anatomiaVulnerabilidades.gatilhosAgudos.map((g) => `<div style="font-size:0.8rem; margin-top:3px;">⚠ ${g}</div>`).join("")}
            </div>` : ""}
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Eixo Vital</th><th>Signo</th><th>Sistemas Orgânicos Sensíveis &amp; Foco Preventivo</th></tr></thead>
              <tbody>
                ${(d.mapaAnatomico || []).map((m) => `
                  <tr>
                    <td><strong>${m.eixo}</strong></td>
                    <td><span class="pill">${m.signo}</span></td>
                    <td style="font-size:0.8rem; line-height:1.45;">${m.sistemas}</td>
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
          <div class="vit-guide-strip">
            <strong>As 6 Coisas Não-Naturais (Galeno / Ibn Sīnā):</strong> Na medicina tradicional, preservar a longevidade depende de administrar diariamente 6 pilares externos ao organismo ajustados exatamente ao seu temperamento predominante.
          </div>
          <div class="vit-grid-2">
            ${[
              ["1. Alimentação & Hidratação", hum?.seisCoisasNaoNaturais?.alimentacaoHidratacao],
              ["2. Exercício & Movimento", hum?.seisCoisasNaoNaturais?.exercicioMovimento],
              ["3. Sono & Vigília", hum?.seisCoisasNaoNaturais?.sonoVigilia],
              ["4. Ar, Clima & Ambiente", hum?.seisCoisasNaoNaturais?.arClimaAmbiente],
              ["5. Excreção & Metabolismo", hum?.seisCoisasNaoNaturais?.excrecaoMetabolismo],
              ["6. Paixões da Alma & Mente", hum?.seisCoisasNaoNaturais?.paixoesAlmaMente]
            ].map(([tit, txt]) => `
              <div class="vit-card-box">
                <strong style="color:var(--accent-strong);">${tit}</strong>
                <p style="font-size:0.8rem; line-height:1.48; margin:0;">${txt || "—"}</p>
              </div>`).join("")}
          </div>
        </section>
        </div>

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
