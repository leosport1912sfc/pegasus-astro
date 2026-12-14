window.PrevisoesAvancadasUI = (() => {
  const local = {
    cacheKey: null,
    data: null,
    subTab: "distribuicoes", // distribuicoes | zr | decenios | sr_lotes | prof_multi | pd_exp | amor
    zrLot: "espirito",
    chaveArco: "ptolemy",
    mapaId: null,
    dataRef: null,
    hostEl: null,
    bound: false
  };

  const TAB_INTROS = {
    distribuicoes: {
      titulo: "Distribuições por Termos Egípcios (al-Qāsim / Divisor) & Triplicidades da Vida",
      autores: "Doroteu de Sidon · Māshāʾallāh · Al-Bīrūnī · Ibn Ezra",
      texto:
        "Esta camada mede a qualidade do terreno em que você caminha ao longo de blocos de vários anos. Os Senhores de Triplicidade do Luminar da Seita dividem a biografia em três grandes fases (início, maturidade e colheita), enquanto a Distribuição por Termos (Circunambulatio) dirige o Ascendente e o Lote da Fortuna pelos Termos Egípcios: o planeta regente do termo vigente atua como o Divisor (al-Qāsim) do período."
    },
    zr: {
      titulo: "Liberação Zodiacal (Zodiacal Releasing / Aphesis)",
      autores: "Vettius Valens (Anthologia IV)",
      texto:
        "Sistema helenístico estruturalmente irmão das Firdāriyāt: libera capítulos de tempo a partir do Lote do Espírito (carreira e decisões conscientes), da Fortuna (saúde física e recursos) ou de Eros (vida amorosa) segundo os anos menores de cada planeta. Signos angulares ao Lote da Fortuna (1º, 4º, 7º e 10º) marcam Períodos de Pico (★) de alta visibilidade, e o Afrouxamento do Vínculo (LB) sinaliza viradas decisivas de capítulo."
    },
    decenios: {
      titulo: "Decênios Planetários (Ciclos de 10 Anos e 9 Meses)",
      autores: "Vettius Valens · Fírmico Materno",
      texto:
        "Divide a vida em ciclos de 129 meses egípcios (10 anos e 9 meses) seguindo a ordem zodiacal dos sete planetas no seu mapa natal. O regente do Decênio define o tom estrutural da década, enquanto os subperíodos (baseados nos anos menores de cada planeta em meses) apontam quando cada assunto ganha ritmo prático."
    },
    sr_lotes: {
      titulo: "Lotes Anuais & Distribuição Mensal na Revolução Solar",
      autores: "Abū Maʿshar (Kitāb Taḥāwīl Sinī al-Mawālīd)",
      texto:
        "Recalcula os Lotes Árabes dentro da carta do aniversário (Revolução Solar) para verificar quais setores ganham destaque naquele ano específico — especialmente quando um lote anual cai em casa angular da RS ou retorna sobre o seu grau natal. Ao lado, a Distribuição Mensal acompanha o avanço mês a mês pelos signos e Termos Egípcios do ano solar."
    },
    prof_multi: {
      titulo: "Profecções Simultâneas Multi-Ponto (al-Intihāʾ)",
      autores: "Vettius Valens · Abū Maʿshar · Al-Bīrūnī",
      texto:
        "Em vez de olhar apenas para o Ascendente, avança-se 1 signo por ano (e 1 signo por mês) a partir de todos os pilares vitais simultaneamente: Ascendente, Luminares, Meio do Céu, Vênus, Regente da Casa 7 e Lotes. Quando dois ou mais pontos profectados atingem o mesmo planeta ou casa natal, o tema correspondente torna-se prioridade concreta."
    },
    pd_exp: {
      titulo: "Direções Primárias Expandidas — Diretas e Conversas (Tasyīr)",
      autores: "Ptolomeu · Al-Bīrūnī · ʿUmar al-Ṭabarī · Ibn Ezra",
      texto:
        "O Tasyīr é considerado o relógio mais exato da tradição clássica: move os pontos do mapa pelo giro diurno do Equador Celeste (~1° por ano na chave de Ptolomeu ou 0°59'08\" na chave de Naibod). Contatos Diretos mostram eventos que vêm ao seu encontro pela ordem do zodíaco; contatos Conversos destacam respostas internas, reencontros ou retornos a situações anteriores."
    },
    amor: {
      titulo: "Funil Preditivo de Relacionamentos & Triângulo de Confirmação",
      autores: "Doroteu · Vettius Valens · Abū Maʿshar · Ibn Ezra",
      texto:
        "Reúne numa só visão todos os significadores afetivos do mapa natal (Casa 7, Vênus, significador por gênero/seita, Lotes do Casamento e Lote de Eros) e testa quantos relógios convergem na data consultada. Quanto mais camadas apontam para o mesmo tema — de ciclos anuais até trânsitos e lunações da semana — maior a chance de encontros e definições afetivas."
    }
  };

  function buildUnifiedSynthesis(d) {
    if (!d) return "";
    const divAsc = d.distribuicoes?.ascendente?.atual?.divisor;
    const divFort = d.distribuicoes?.fortuna?.atual?.divisor;
    const zrEsp = d.liberacaoZodiacal?.espirito;
    const dec = d.decenios;
    const sr = d.revolucaoSolarDistribuicao;
    const confAmor = d.funilRelacionamentos?.confirmacoes?.length || 0;

    const partes = [];
    if (divAsc || divFort) {
      partes.push(
        `No terreno de médio prazo (Termos Egípcios), o Ascendente dirigido percorre o Divisor de <strong>${divAsc || "—"}</strong>${divFort ? ` e a Fortuna dirigida atua sob <strong>${divFort}</strong>` : ""}.`
      );
    }
    if (zrEsp?.ativoL1 || zrEsp?.ativoL2) {
      partes.push(
        `Na Liberação Zodiacal do Espírito (carreira e rumo), vigora o capítulo <strong>${zrEsp.ativoL1?.signo || "—"} / ${zrEsp.ativoL2?.signo || "—"}</strong>${zrEsp.ativoL2?.pico ? " (em Período de Pico)" : ""}${zrEsp.ativoL2?.afrouxamento ? " (em Afrouxamento do Vínculo — fase de virada)" : ""}.`
      );
    }
    if (dec?.ativo?.planeta) {
      partes.push(
        `Nos Decênios (129 meses), a regência corre sob <strong>${dec.ativo.planeta}${dec.subAtivo?.sub ? ` / ${dec.subAtivo.sub}` : ""}</strong>.`
      );
    }
    if (sr?.ascSR) {
      partes.push(
        `Na Revolução Solar (${sr.ano}), o Ascendente anual em <strong>${sr.ascSR}</strong> traz a Casa ${sr.casaNatalNoAscSR} natal para o primeiro plano${confAmor ? `, somando <strong>${confAmor} ${confAmor === 1 ? "confirmação ativa" : "confirmações ativas"}</strong> no Funil de Relacionamentos` : ""}.`
      );
    }
    return partes.join(" ");
  }

  function renderTabIntro(key) {
    const info = TAB_INTROS[key];
    if (!info) return "";
    return `
      <div class="guide-note module-intro-box">
        <div class="module-intro-meta"><strong>${info.titulo}</strong> <span class="muted">· ${info.autores}</span></div>
        <p style="margin-top:4px; color:var(--text-primary);">${info.texto}</p>
      </div>`;
  }

  async function loadAndDraw() {
    if (!local.hostEl || !local.mapaId) return;
    const key = `${local.mapaId}_${local.dataRef}_${local.chaveArco}`;
    if (local.cacheKey !== key) {
      local.hostEl.innerHTML = `<section class="card col-12"><p class="muted">Calculando Distribuições, Liberação Zodiacal, Decênios, Lotes Anuais e Direções Expandidas...</p></section>`;
      try {
        const q = new URLSearchParams({ data: local.dataRef || "", chave: local.chaveArco });
        const res = await fetch(`/api/mapas/${encodeURIComponent(local.mapaId)}/previsoes-avancadas?${q.toString()}`);
        if (!res.ok) throw new Error("Erro HTTP");
        local.data = await res.json();
        local.cacheKey = key;
      } catch (_) {
        local.hostEl.innerHTML = `<section class="card col-12"><p class="muted">Não foi possível carregar as técnicas avançadas. Reinicie o servidor Node.</p></section>`;
        return;
      }
    }
    draw();
  }

  function draw() {
    const d = local.data;
    if (!local.hostEl || !d) return;

    const sintese = buildUnifiedSynthesis(d);

    const nav = `
      <section class="card col-12">
        <div class="card-header" style="margin-bottom:10px;">
          <div>
            <span class="kicker">MÓDULO TRADICIONAL EXPANDIDO · SENHORES DO TEMPO &amp; LOTES</span>
            <h2 class="serif-title">Técnicas Preditivas Clássicas (Helenística, Persa, Árabe &amp; Medieval)</h2>
          </div>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <label for="pa-chave-arco" class="muted" style="font-size:0.78rem; font-weight:600;">Chave de Arco:</label>
            <select id="pa-chave-arco" style="background:var(--bg-elevated); color:var(--text-primary); border:1px solid var(--border); border-radius:8px; padding:6px 10px; font-size:0.82rem;">
              <option value="ptolemy" ${local.chaveArco === "ptolemy" ? "selected" : ""}>Ptolomeu (1°/ano)</option>
              <option value="naibod" ${local.chaveArco === "naibod" ? "selected" : ""}>Naibod (0°59'08"/ano)</option>
            </select>
          </div>
        </div>

        ${sintese ? `
          <div class="interp-item" style="margin:0 0 12px; border-left-width:4px;">
            <strong>Síntese Sequencial dos Relógios Clássicos (${d.dataReferencia || local.dataRef || ""})</strong>
            <p style="margin-top:4px; color:var(--text-primary); line-height:1.6;">${sintese}</p>
          </div>` : ""}

        <div class="subtabs">
          <button type="button" class="btn btn-sm ${local.subTab === "distribuicoes" ? "btn-primary" : "btn-ghost"}" data-pa-tab="distribuicoes">Termos &amp; Triplicidades</button>
          <button type="button" class="btn btn-sm ${local.subTab === "zr" ? "btn-primary" : "btn-ghost"}" data-pa-tab="zr">Liberação Zodiacal</button>
          <button type="button" class="btn btn-sm ${local.subTab === "decenios" ? "btn-primary" : "btn-ghost"}" data-pa-tab="decenios">Decênios (129m)</button>
          <button type="button" class="btn btn-sm ${local.subTab === "sr_lotes" ? "btn-primary" : "btn-ghost"}" data-pa-tab="sr_lotes">Rev. Solar &amp; Lotes Anuais</button>
          <button type="button" class="btn btn-sm ${local.subTab === "prof_multi" ? "btn-primary" : "btn-ghost"}" data-pa-tab="prof_multi">Profecções Multi-Ponto</button>
          <button type="button" class="btn btn-sm ${local.subTab === "pd_exp" ? "btn-primary" : "btn-ghost"}" data-pa-tab="pd_exp">Dir. Primárias (Dir/Conv)</button>
          <button type="button" class="btn btn-sm ${local.subTab === "amor" ? "btn-primary" : "btn-ghost"}" data-pa-tab="amor">Funil Amor &amp; Lotes</button>
        </div>
      </section>`;

    let body = "";

    if (local.subTab === "distribuicoes") {
      const dist = d.distribuicoes;
      body = `
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">DOROTEU DE SIDON · MĀSHĀʾALLĀH · AL-BĪRŪNĪ</span>
              <h2 class="serif-title">Senhores de Triplicidade da Vida (${dist.triplicidadesVida.luminarSeita} em ${dist.triplicidadesVida.elemento})</h2>
            </div>
          </div>
          ${renderTabIntro("distribuicoes")}
          <div class="qe-grid-3">
            ${dist.triplicidadesVida.periodos.map((p) => `
              <div class="qe-card" style="background:var(--bg-elevated);">
                <span class="kicker">${p.fase}</span>
                <h4 style="margin-top:4px; color:var(--text-primary);">${p.regente}</h4>
                <p style="margin-top:4px; color:var(--text-primary);"><strong>${p.pos}</strong> · Casa ${p.casa}ª natal</p>
              </div>
            `).join("")}
          </div>
        </section>
        <section class="card col-6">
          <div class="card-header">
            <div><span class="kicker">CIRCUNAMBULATIO · ASCENDENTE</span><h2 class="serif-title">Distribuição por Termos (ASC)</h2></div>
            ${dist.ascendente.atual ? `<span class="pill pill-ok">Divisor: ${dist.ascendente.atual.divisor}</span>` : ""}
          </div>
          <p class="muted" style="font-size:0.81rem; margin-bottom:10px;">Mostra qual planeta rege os Termos Egípcios atravessados pelo Ascendente dirigido (identidade, saúde e rumo pessoal).</p>
          <div class="table-wrap card-scroll" style="max-height:320px;">
            <table class="data-table">
              <thead><tr><th>Divisor (Termo)</th><th>Signo</th><th>Idades</th><th>Período</th></tr></thead>
              <tbody>
                ${dist.ascendente.timeline.map((t) => `<tr style="${t.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}"><td><strong>${t.divisor}</strong></td><td>${t.signo} (${t.faixaGraus})</td><td>${t.idadeInicio}–${t.idadeFim}a</td><td style="white-space:nowrap;">${t.inicio} – ${t.fim}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        </section>
        <section class="card col-6">
          <div class="card-header">
            <div><span class="kicker">CIRCUNAMBULATIO · LOTE DA FORTUNA</span><h2 class="serif-title">Distribuição por Termos (Fortuna)</h2></div>
            ${dist.fortuna.atual ? `<span class="pill pill-ok">Divisor: ${dist.fortuna.atual.divisor}</span>` : ""}
          </div>
          <p class="muted" style="font-size:0.81rem; margin-bottom:10px;">Indica o regente dos Termos Egípcios para finanças, bens materiais, bem-estar físico e acontecimentos circunstanciais.</p>
          <div class="table-wrap card-scroll" style="max-height:320px;">
            <table class="data-table">
              <thead><tr><th>Divisor (Termo)</th><th>Signo</th><th>Idades</th><th>Período</th></tr></thead>
              <tbody>
                ${dist.fortuna.timeline.map((t) => `<tr style="${t.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}"><td><strong>${t.divisor}</strong></td><td>${t.signo} (${t.faixaGraus})</td><td>${t.idadeInicio}–${t.idadeFim}a</td><td style="white-space:nowrap;">${t.inicio} – ${t.fim}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        </section>`;
    } else if (local.subTab === "zr") {
      const zr = d.liberacaoZodiacal[local.zrLot];
      body = `
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">APHESIS · VETTIUS VALENS (ANTHOLOGIA IV)</span>
              <h2 class="serif-title">Liberação Zodiacal — ${local.zrLot === "espirito" ? "Lote do Espírito (Carreira)" : local.zrLot === "eros" ? "Lote de Eros (Amor)" : "Lote da Fortuna (Corpo & Bens)"}</h2>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn-sm ${local.zrLot === "espirito" ? "btn-primary" : "btn-ghost"}" data-pa-zr="espirito">Espírito</button>
              <button type="button" class="btn btn-sm ${local.zrLot === "fortuna" ? "btn-primary" : "btn-ghost"}" data-pa-zr="fortuna">Fortuna</button>
              <button type="button" class="btn btn-sm ${local.zrLot === "eros" ? "btn-primary" : "btn-ghost"}" data-pa-zr="eros">Eros</button>
            </div>
          </div>
          ${renderTabIntro("zr")}
          <div class="interp-item" style="margin-bottom:14px;">
            <strong>Posição Atual na Liberação:</strong> Lote natal em <strong>${zr.lotePos}</strong> · Capítulo Maior (Nível 1): <strong>${zr.ativoL1?.signo || "—"}</strong> (${zr.ativoL1?.regente || "—"}) · Subperíodo (Nível 2): <strong>${zr.ativoL2?.signo || "—"}</strong> (${zr.ativoL2?.regente || "—"})
            ${zr.ativoL2?.pico ? ` <span class="pill pill-ok">★ Período de Pico</span>` : ""}
            ${zr.ativoL2?.afrouxamento ? ` <span class="pill pill-warn">⚡ Afrouxamento do Vínculo (LB)</span>` : ""}
          </div>
          <div class="qe-grid-2">
            <div>
              <h3 class="qe-heading">Nível 1 (Capítulos Maiores em Anos)</h3>
              <div class="table-wrap card-scroll" style="max-height:310px;">
                <table class="data-table">
                  <thead><tr><th>Signo (Reg.)</th><th>Casa</th><th>Anos</th><th>Período</th></tr></thead>
                  <tbody>${zr.nivel1.map((x) => `<tr style="${x.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}"><td><strong>${x.signo}</strong> (${x.regente})${x.pico ? " ★" : ""}</td><td>C.${x.casaNatal}ª</td><td>${x.anos}a</td><td style="white-space:nowrap;">${x.inicio} – ${x.fim}</td></tr>`).join("")}</tbody>
                </table>
              </div>
            </div>
            <div>
              <h3 class="qe-heading">Nível 2 (Subperíodos do Capítulo Ativo)</h3>
              <div class="table-wrap card-scroll" style="max-height:310px;">
                <table class="data-table">
                  <thead><tr><th>Signo (Reg.)</th><th>Casa</th><th>Período</th><th>Marcador</th></tr></thead>
                  <tbody>${zr.nivel2.map((x) => `<tr style="${x.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}"><td><strong>${x.signo}</strong> (${x.regente})</td><td>C.${x.casaNatal}ª</td><td style="white-space:nowrap;">${x.inicio} – ${x.fim}</td><td>${x.pico ? `<span class="pill pill-ok">★ Pico</span>` : ""}${x.afrouxamento ? `<span class="pill pill-warn">⚡ LB</span>` : ""}</td></tr>`).join("")}</tbody>
                </table>
              </div>
            </div>
          </div>
        </section>`;
    } else if (local.subTab === "decenios") {
      const dec = d.decenios;
      body = `
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">VETTIUS VALENS &amp; FÍRMICO MATERNO · 10 ANOS E 9 MESES (129 MESES)</span>
              <h2 class="serif-title">Decênios Planetários</h2>
            </div>
            <span class="pill pill-ok">${dec.ativo?.planeta} / ${dec.subAtivo?.sub}</span>
          </div>
          ${renderTabIntro("decenios")}
          <p class="muted" style="margin-bottom:12px;">Ordem zodiacal dos 7 planetas na natividade: <strong style="color:var(--text-primary);">${dec.ordemZodiacal.join(" → ")}</strong></p>
          <div class="interp-list">
            ${dec.periodos.map((p) => `
              <details class="interp-item" ${p.ativo ? "open" : ""}>
                <summary style="cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:8px; list-style:none;">
                  <strong>Decênio de ${p.planeta} (${p.inicio} – ${p.fim})</strong>
                  <span class="pill ${p.ativo ? "pill-ok" : ""}">${p.ativo ? "ATIVO ▾" : "Ver subperíodos ▾"}</span>
                </summary>
                <div class="table-wrap" style="margin-top:10px;">
                  <table class="data-table">
                    <thead><tr><th>Subperíodo</th><th>Duração</th><th>Início</th><th>Término</th></tr></thead>
                    <tbody>${p.subperiodos.map((s) => `<tr style="${s.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}"><td>${s.major} / <strong>${s.sub}</strong></td><td>${s.meses} meses</td><td>${s.inicio}</td><td>${s.fim}</td></tr>`).join("")}</tbody>
                  </table>
                </div>
              </details>`).join("")}
          </div>
        </section>`;
    } else if (local.subTab === "sr_lotes") {
      const sr = d.revolucaoSolarDistribuicao;
      body = `
        <section class="card col-12" style="padding-bottom:12px;">
          ${renderTabIntro("sr_lotes")}
        </section>
        <section class="card col-6">
          <div class="card-header">
            <div><span class="kicker">ABŪ MAʿSHAR · DE REVOLUTIONIBUS NATIVITATUM</span><h2 class="serif-title">Lotes Anuais na Rev. Solar (${sr.ano})</h2></div>
            <span class="pill">ASC RS: ${sr.ascSR} (C.${sr.casaNatalNoAscSR}ª natal)</span>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Lote Anual</th><th>Posição RS</th><th>Casa RS / Nat</th><th>Destaque</th></tr></thead>
              <tbody>${sr.lotesAnuais.map((l) => `<tr><td><strong>${l.nome}</strong></td><td style="white-space:nowrap;">${l.posSR}</td><td>C.${l.casaSR}ª / C.${l.casaNatal}ª</td><td>${l.angularSR ? `<span class="pill pill-ok">Angular RS</span> ` : ""}${l.retornoExato ? `<span class="pill pill-ok">Sobre Natal (${l.orbNatal}°)</span>` : `Orbe ${l.orbNatal}°`}</td></tr>`).join("")}</tbody>
            </table>
          </div>
        </section>
        <section class="card col-6">
          <div class="card-header">
            <div><span class="kicker">DISTRIBUIÇÃO MENSAL DA REVOLUÇÃO SOLAR</span><h2 class="serif-title">Signos &amp; Termos Mensais (${sr.ano})</h2></div>
          </div>
          <div class="table-wrap card-scroll" style="max-height:330px;">
            <table class="data-table">
              <thead><tr><th>Mês</th><th>Período</th><th>Signo (Reg.)</th><th>Divisor (Termo)</th><th>Casa Nat.</th></tr></thead>
              <tbody>${sr.distribuicaoMensal.map((m) => `<tr style="${m.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}"><td>${m.mes}º</td><td style="white-space:nowrap;">${m.inicio}–${m.fim}</td><td>${m.signoMes} (${m.regenteMes})</td><td><strong>${m.divisorTermo}</strong></td><td>C.${m.casaNatal}ª</td></tr>`).join("")}</tbody>
            </table>
          </div>
        </section>`;
    } else if (local.subTab === "prof_multi") {
      const pm = d.profeccoesMultiPonto;
      body = `
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">AL-INTIHĀʾ MULTI-PONTO · VALENS &amp; ABŪ MAʿSHAR</span>
              <h2 class="serif-title">Profecção Simultânea de Ângulos, Planetas &amp; Lotes (${pm.idade} anos · ${pm.mesDoAnoSolar}º mês)</h2>
            </div>
          </div>
          ${renderTabIntro("prof_multi")}
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Ponto Profectado</th><th>Natal</th><th>Signo Anual (Senhor)</th><th>Casa Anual</th><th>Mensal</th><th>Gatilhos Ativados</th></tr></thead>
              <tbody>${pm.pontos.map((p) => `<tr><td><strong>${p.ponto}</strong><div class="muted" style="font-size:0.74rem;">${p.papel}</div></td><td style="white-space:nowrap;">${p.posNatal}</td><td><strong>${p.signoAnual}</strong> (${p.senhorAnual})</td><td>Casa ${p.casaAnual}ª</td><td>${p.signoMensal} (C.${p.casaMensal}ª)</td><td>${p.contatos.length ? p.contatos.map((c) => `<span class="pill pill-ok">${c}</span>`).join(" ") : "—"}</td></tr>`).join("")}</tbody>
            </table>
          </div>
        </section>`;
    } else if (local.subTab === "pd_exp") {
      const pd = d.direcoesPrimariasExpandidas;
      body = `
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">TASYĪR EXPANDIDO · ZODIACAL SEM LATITUDE</span>
              <h2 class="serif-title">Direções Primárias Diretas &amp; Conversas (${pd.chave})</h2>
            </div>
            <span class="pill">Janela: −3 a +5 anos (${pd.idadeReferencia}a)</span>
          </div>
          ${renderTabIntro("pd_exp")}
          <div class="table-wrap card-scroll" style="max-height:380px;">
            <table class="data-table">
              <thead><tr><th>Mov.</th><th>Significador</th><th>Aspecto</th><th>Promissor</th><th>Idade</th><th>Data Aprox.</th></tr></thead>
              <tbody>${pd.contatos.map((c) => `<tr style="${c.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}"><td><span class="pill">${c.movimento}</span></td><td><strong>${c.significador}</strong></td><td>${c.aspecto}</td><td><strong>${c.promissor}</strong></td><td>${c.idade}a</td><td style="white-space:nowrap;">${c.dataAprox}</td></tr>`).join("") || `<tr><td colspan="6" class="muted">Nenhum contato exato nesta janela.</td></tr>`}</tbody>
            </table>
          </div>
        </section>`;
    } else if (local.subTab === "amor") {
      const fa = d.funilRelacionamentos;
      const sn = fa.significadoresNatais;
      body = `
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">TRIÂNGULO DE CONFIRMAÇÃO · DOROTEU, VALENS, ABŪ MAʿSHAR &amp; IBN EZRA</span>
              <h2 class="serif-title">Funil Preditivo de Relacionamentos, Casamento &amp; Lotes Árabes</h2>
            </div>
          </div>
          ${renderTabIntro("amor")}
          <div class="angles-grid" style="margin-bottom:14px;">
            <div class="angle-box"><span class="kicker">Regente da Casa 7</span><strong>${sn.regente7}</strong></div>
            <div class="angle-box"><span class="kicker">Vênus Natal</span><strong>${sn.venus}</strong></div>
            <div class="angle-box"><span class="kicker">Significador Gênero/Seita</span><strong>${sn.porGeneroSeita}</strong></div>
            <div class="angle-box"><span class="kicker">Lote do Casamento (Hermes)</span><strong>${sn.loteCasamentoHermes}</strong><div class="muted" style="font-size:0.73rem;">Geral: ${sn.loteCasamentoGeral}</div></div>
            <div class="angle-box"><span class="kicker">Lote de Eros (Valens)</span><strong>${sn.loteEros}</strong></div>
          </div>
          <div class="interp-list">
            <div class="interp-item">
              <strong>Confirmações Preditivas Ativas na Data (${d.dataReferencia})</strong>
              ${fa.confirmacoes.length ? fa.confirmacoes.map((c) => `<p style="margin-top:5px; color:var(--text-primary);">★ ${c}</p>`).join("") : `<p class="muted" style="margin-top:4px;">Nenhuma convergência maior de relacionamento ativa exatamente nesta data — navegue pelos anos no topo ou consulte a aba "Relacionamentos → Direções no Tempo para Romance".</p>`}
            </div>
            <div class="interp-item">
              <strong>Trânsitos &amp; Lunações sobre os Lotes (Ponteiro dos Segundos)</strong>
              ${fa.ativacoesLotes.length || fa.luacoesNosLotes.length
          ? [...fa.ativacoesLotes, ...fa.luacoesNosLotes].map((a) => `<p style="margin-top:5px; color:var(--text-primary);">• ${a}</p>`).join("")
          : `<p class="muted" style="margin-top:4px;">Sem conjunções exatas (≤ 2.5°) ou Lua Nova/Cheia no signo dos Lotes nesta semana.</p>`}
            </div>
          </div>
        </section>`;
    }

    local.hostEl.innerHTML = `<div id="pa-root" style="display:contents;">${nav}${body}</div>`;
  }

  function bindOnce() {
    if (local.bound) return;
    local.bound = true;

    document.addEventListener("click", (e) => {
      if (!e.target.closest("#pa-root")) return;
      const tab = e.target.closest("[data-pa-tab]");
      if (tab) {
        local.subTab = tab.dataset.paTab;
        draw();
        return;
      }
      const zr = e.target.closest("[data-pa-zr]");
      if (zr) {
        local.zrLot = zr.dataset.paZr;
        draw();
      }
    });

    document.addEventListener("change", (e) => {
      if (e.target.id === "pa-chave-arco") {
        local.chaveArco = e.target.value;
        loadAndDraw();
      }
    });
  }

  function mount(hostEl, mapaId, dataRef) {
    bindOnce();
    local.hostEl = hostEl;
    local.mapaId = mapaId;
    local.dataRef = dataRef;
    loadAndDraw();
  }

  return { mount };
})();