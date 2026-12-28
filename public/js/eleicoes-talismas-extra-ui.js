window.EleicoesTalismasExtraUI = (() => {
  function getLocalDateTimeInputValue(dateObj = new Date()) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(dateObj.getDate())}T${pad(dateObj.getHours())}:${pad(dateObj.getMinutes())}`;
  }

  const CATEGORIAS_MANSOES = [
    ["todas", "Todas (28)"],
    ["amor", "Amor & União"],
    ["prosperidade", "Prosperidade & Comércio"],
    ["protecao", "Proteção & Saúde"],
    ["autoridade", "Autoridade & Estudos"],
    ["viagens", "Viagens & Caminhos"],
    ["corte", "Corte & Defesa"]
  ];

  const local = {
    auditRes: null,
    topRes: null,
    talValRes: null,
    ficha: null,
    // Estado Eleições Extra
    elxObjetivo: "negocios",
    elxDataHora: getLocalDateTimeInputValue(),
    elxDias: 15,
    elxCruzarNatal: true,
    // Estado Validador Planetário
    planetaFicha: "Vênus",
    talDataHora: getLocalDateTimeInputValue(),
    // Estado Sub-aba 28 Mansões Lunares
    mansoesCatalogCacheId: null,
    mansoesCatalogo: null,
    mansoesImagens: {},
    mansoesHost: null,
    mansoesMapaId: null,
    mansaoCatFiltro: "todas",
    mansaoBuscaNum: 6,
    mansaoBuscaDias: 28,
    mansaoBuscaFase: "qualquer",
    mansaoBuscaAngulo: "qualquer",
    mansaoBuscaOrdem: "proximo",
    mansaoBuscaSomenteAptas: false,
    mansaoResultados: null,
    mansaoPrecePedido: "",
    // Estado Validador Manual de Data/Hora (Mansões Lunares)
    mansaoValDataHora: getLocalDateTimeInputValue(),
    mansaoValNum: "auto",
    mansaoValRes: null,
    loadingElx: false,
    loadingTal: false,
    loadingMansaoCat: false,
    loadingMansaoBusca: false,
    loadingMansaoVal: false,
    bound: false
  };

  function getCtx() {
    const tab = document.querySelector(".tab-btn.active")?.dataset.tab;
    const mapaId = document.getElementById("select-mapa-ativo")?.value;
    return { tab, mapaId };
  }

  function ensureHost(id) {
    const main = document.getElementById("main-content");
    if (!main) return null;
    let host = document.getElementById(id);
    if (!host) {
      host = document.createElement("div");
      host.id = id;
      host.style.display = "contents";
      main.appendChild(host);
    }
    return host;
  }

  function getMansionImgHTML(num, nome = "") {
    const url = local.mansoesImagens?.[Number(num)];
    return url
      ? `<img src="${url}" alt="Mansão #${num} ${nome}" class="mansion-img" onerror="this.style.display='none'" />`
      : "";
  }

  function getInscriptionPlacementHint(categoria, natureza) {
    if (categoria === "corte" || natureza === "Naḥs") {
      return "Nas costas / verso da figura (tradição do Picatrix para corte, blindagem e afastamento).";
    }
    if (categoria === "autoridade") {
      return "Na cabeça / topo da figura (tradição do Picatrix para honra, prestígio, estudos e aprovação).";
    }
    if (categoria === "amor" || categoria === "prosperidade") {
      return "No peito / centro da figura (tradição do Picatrix para união, afeto, amizade e atração de bens).";
    }
    return "No peito / centro da figura (ou no verso, se o foco for proteção defensiva).";
  }

  function formatDefaultPedido(sadText = "") {
    const clean = String(sadText || "").trim().replace(/\.$/, "");
    if (!clean) return "alcançar o propósito justo desta obra";
    return clean.charAt(0).toLowerCase() + clean.slice(1);
  }

  function buildDynamicPrayerPlainText(mansaoNum, mansaoNome, anjo, pedidoTexto) {
    const pedidoFinal = (pedidoTexto || "").trim() || "alcançar o propósito justo desta obra";
    return [
      "Ó Deus Altíssimo, Criador dos céus, das estrelas e dos tempos, que dispuseste o curso da Lua pelas suas vinte e oito mansões com sabedoria e medida: peço-Te que abençoes e vivifiques esta obra feita no tempo propício.",
      "",
      `E tu, ó nobre espírito e anjo ${anjo || "da Mansão"}, regente da ${mansaoNum}ª Mansão (${mansaoNome}), eu te saúdo e invoco com respeito nesta hora em que a Lua percorre a tua morada. Por meio desta imagem e deste aroma, digna-te a infundir neste talismã a virtude celeste da tua Mansão, para que ele me auxilie em ${pedidoFinal}.`,
      "",
      "Que isso se realize com paz, justiça, clareza e sem dano a ninguém. Assim seja."
    ].join("\n");
  }

  function escapeHtml(str = "") {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function copyTextWithFeedback(text, btnEl) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      if (btnEl) {
        const orig = btnEl.textContent;
        btnEl.textContent = "✓ Prece copiada!";
        setTimeout(() => { btnEl.textContent = orig; }, 1800);
      }
    } catch (_) {
      alert("Não foi possível copiar automaticamente. Selecione o texto da prece e copie com Ctrl+C.");
    }
  }


  function buildMansionCardExportHTML(ev) {
    const mansoes = local.mansoesCatalogo?.mansoes || [];
    const mObj = mansoes.find((m) => Number(m.numero) === Number(ev.mansaoNum)) || {};
    const pedido = (local.mansaoPrecePedido || "").trim() || formatDefaultPedido(ev.proposito || mObj.sad || "");
    const preceTxt = buildDynamicPrayerPlainText(
      ev.mansaoNum || mObj.numero || "",
      mObj.nome || ev.mansao || "",
      ev.anjo || mObj.anjo || "",
      pedido
    );
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const bg = isLight ? "#efe5cc" : "#141d2e";
    const cardBg = isLight ? "#f8f2e2" : "#1c2840";
    const boxBg = isLight ? "#f2ead6" : "#243452";
    const textCol = isLight ? "#241d15" : "#f2ede2";
    const mutedCol = isLight ? "#5e4e39" : "#b8c7dc";
    const accent = isLight ? "#9c6c1c" : "#d4a64e";
    const okCol = isLight ? "#186b3b" : "#45dfa8";
    const warnCol = isLight ? "#ad2820" : "#f87878";
    const borderCol = isLight ? "rgba(140,100,30,0.35)" : "rgba(224,184,98,0.30)";

    const imgUrl = local.mansoesImagens?.[Number(ev.mansaoNum)] || `/images/mansoes/${Number(ev.mansaoNum)}.jpg`;
    const fullImgUrl = /^https?:|^data:/i.test(imgUrl) ? imgUrl : `${window.location.origin}${imgUrl}`;
    const inscricao = getInscriptionPlacementHint(mObj?.categoria, ev.natureza);

    const fatoresHtml = (ev.fatores || []).length
      ? (ev.fatores || []).map((ft) => `<li>${escapeHtml(ft)}</li>`).join("")
      : `<li>Nenhum critério forte atendido.</li>`;
    const alertasHtml = (ev.alertas || []).length
      ? (ev.alertas || []).map((al) => `<li>${escapeHtml(al)}</li>`).join("")
      : `<li style="color:${okCol};">Sem impedimentos clássicos neste horário.</li>`;

    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Pégasus — ${escapeHtml(ev.dataLocal || "")} · Mansão ${escapeHtml(ev.mansao || "")}</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 24px 16px; background: ${bg}; color: ${textCol}; font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; line-height: 1.55; }
    .sheet { max-width: 860px; margin: 0 auto; background: ${cardBg}; border: 1.5px solid ${borderCol}; border-left: 5px solid ${ev.aptoTalisma ? okCol : accent}; border-radius: 14px; padding: 22px 24px; box-shadow: 0 10px 28px rgba(0,0,0,0.22); }
    .top-bar { display: flex; justify-content: space-between; align-items: center; gap: 14px; flex-wrap: wrap; border-bottom: 1px solid ${borderCol}; padding-bottom: 14px; margin-bottom: 16px; }
    .head-left { display: flex; align-items: center; gap: 14px; }
    .score { width: 54px; height: 54px; border-radius: 50%; border: 2px solid ${accent}; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 1rem; color: ${accent}; flex-shrink: 0; }
    h1 { font-family: Georgia, serif; font-size: 1.25rem; margin: 0; }
    .sub { font-size: 0.84rem; color: ${mutedCol}; margin-top: 3px; }
    .pills { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    .pill { padding: 4px 10px; border-radius: 999px; font-size: 0.78rem; font-weight: 600; border: 1px solid ${borderCol}; background: ${boxBg}; }
    .pill-ok { color: ${okCol}; border-color: ${okCol}; }
    .pill-warn { color: ${warnCol}; border-color: ${warnCol}; }
    .grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-bottom: 14px; }
    .box { background: ${boxBg}; border: 1px solid ${borderCol}; border-radius: 10px; padding: 13px 15px; }
    .box h2 { font-size: 0.9rem; margin: 0 0 8px; }
    .box ul { margin: 0; padding-left: 18px; font-size: 0.84rem; }
    .box li { margin-bottom: 4px; }
    .natal { font-size: 0.88rem; margin: 12px 0; padding: 10px 12px; border-left: 3px solid ${accent}; background: ${boxBg}; border-radius: 0 8px 8px 0; }
    .media { display: flex; gap: 14px; align-items: flex-start; border-top: 1px dashed ${borderCol}; padding-top: 14px; margin-top: 12px; }
    .media img { width: 88px; height: 88px; border-radius: 10px; object-fit: cover; border: 1px solid ${borderCol}; flex-shrink: 0; }
    .media p { margin: 0 0 5px; font-size: 0.85rem; }
    .prece { margin-top: 14px; padding: 14px 16px; background: ${boxBg}; border-left: 3.5px solid ${accent}; border-radius: 0 10px 10px 0; font-style: italic; font-size: 0.88rem; white-space: pre-line; }
    .actions { display: flex; justify-content: flex-end; gap: 8px; margin-bottom: 12px; max-width: 860px; margin-left: auto; margin-right: auto; }
    .btn { padding: 8px 14px; border-radius: 9px; border: 1px solid ${accent}; background: ${accent}; color: #fff; font-weight: 600; cursor: pointer; font-size: 0.84rem; }
    @media (max-width: 640px) { .grid-2 { grid-template-columns: 1fr; } .media { flex-direction: column; } }
    @media print { body { padding: 0; background: ${cardBg}; } .actions { display: none; } .sheet { box-shadow: none; border: 1px solid ${borderCol}; } }
  </style>
</head>
<body>
  <div class="actions">
    <button type="button" class="btn" onclick="window.print()">🖨 Salvar / Imprimir PDF</button>
  </div>
  <article class="sheet">
    <header class="top-bar">
      <div class="head-left">
        <div class="score">${ev.score ?? "—"}%</div>
        <div>
          <h1>${escapeHtml(ev.dataLocal || "")} · Mansão ${escapeHtml(ev.mansao || "")}${ev.traducao ? ` (${escapeHtml(ev.traducao)})` : ""}</h1>
          <div class="sub">Lua ${escapeHtml(ev.posicaoLua || "")} (${escapeHtml(ev.faseLua || "")}${ev.velLua ? ` · ${escapeHtml(ev.velLua)}°/dia` : ""}) · ASC ${escapeHtml(ev.ascFormatado || "")}${ev.mcFormatado ? ` · MC ${escapeHtml(ev.mcFormatado)}` : ""} · Hora ${escapeHtml(ev.horaRegente || "")}</div>
        </div>
      </div>
      <div class="pills">
        <span class="pill">${escapeHtml(ev.natureza || mObj.natureza || "")}</span>
        <span class="pill ${ev.aptoTalisma ? "pill-ok" : "pill-warn"}">${escapeHtml(ev.statusLabel || "")}</span>
      </div>
    </header>
    <div class="grid-2">
      <section class="box" style="border-color:${okCol};">
        <h2 style="color:${okCol};">✓ Critérios Atendidos (${(ev.fatores || []).length})</h2>
        <ul>${fatoresHtml}</ul>
      </section>
      <section class="box" style="border-color:${(ev.alertas || []).length ? warnCol : borderCol};">
        <h2 style="color:${(ev.alertas || []).length ? warnCol : textCol};">⚠ Alertas &amp; Impedimentos (${(ev.alertas || []).length})</h2>
        <ul>${alertasHtml}</ul>
      </section>
    </div>
    ${ev.ponteNatal ? `<div class="natal"><strong>Relação com seu Mapa Natal:</strong> ${escapeHtml(ev.ponteNatal)}</div>` : ""}
    <div class="media">
      <img src="${fullImgUrl}" alt="Mansão ${escapeHtml(ev.mansao || "")}" onerror="this.style.display='none'" />
      <div>
        <p><strong>Anjo:</strong> ${escapeHtml(ev.anjo || mObj.anjo || "—")} · <strong>Faixa:</strong> ${escapeHtml(ev.faixaTropical || mObj.faixaTropical || "—")} · <strong>Incenso:</strong> ${escapeHtml(ev.incenso || mObj.incenso || "—")} · <strong>Material:</strong> ${escapeHtml(ev.material || mObj.material || "—")}</p>
        <p><strong>Imagem (Picatrix):</strong> ${escapeHtml(ev.imagemPicatrix || mObj.imagemPicatrix || "—")}</p>
        <p><strong>Onde inscrever o pedido:</strong> ${escapeHtml(inscricao)}</p>
        <p><strong style="color:${okCol};">Favorece (Saʿd):</strong> ${escapeHtml(ev.proposito || mObj.sad || "—")} · <strong style="color:${warnCol};">Evitar (Naḥs):</strong> ${escapeHtml(ev.nahs || mObj.nahs || "—")}</p>
      </div>
    </div>
    <section class="prece"><strong>Prece Dinâmica — Mansão #${escapeHtml(ev.mansaoNum || "")} (Anjo ${escapeHtml(ev.anjo || mObj.anjo || "")})</strong>\n\n${escapeHtml(preceTxt)}</section>
  </article>
</body>
</html>`;
  }

  function downloadMansionCard(ev) {
    if (!ev) return;
    const html = buildMansionCardExportHTML(ev);
    const safeDate = String(ev.dataIso || ev.dataLocal || "janela").slice(0, 16).replace(/[:\s/]+/g, "-");
    const safeNum = String(ev.mansaoNum || "m").replace(/[^a-z0-9_-]/gi, "");
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pegasus-mansao-${safeNum}-${safeDate}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function exportMansionICS(ev) {
    if (!ev?.dataIso) return;
    const fmt = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    const esc = (s = "") => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
    const dtStart = new Date(ev.dataIso);
    const dtEnd = new Date(dtStart.getTime() + 60 * 60000);
    const desc = [
      `Pontuação: ${ev.score}% (${ev.statusLabel})`,
      `Lua: ${ev.posicaoLua} (${ev.faseLua})`,
      `Hora Planetária: ${ev.horaRegente}`,
      `Anjo: ${ev.anjo}`,
      `Incenso: ${ev.incenso}`,
      `Imagem (Picatrix): ${ev.imagemPicatrix}`,
      ev.ponteNatal || ""
    ].filter(Boolean).join(" | ");

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Pegasus Astrologia Arabe//Mansao Lunar//PT-BR",
      "BEGIN:VEVENT",
      `UID:pegasus-mansao-${Date.now()}@pegasus.local`,
      `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(dtStart)}`,
      `DTEND:${fmt(dtEnd)}`,
      `SUMMARY:${esc(`[Pégasus · ${ev.score}%] Talismã Mansão ${ev.mansao}`)}`,
      `DESCRIPTION:${esc(desc)}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `talisma-mansao-${ev.mansaoNum}-${ev.dataIso.slice(0, 10)}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function syncElxInputsFromDOM() {
    const objEl = document.getElementById("elx-objetivo");
    const dtEl = document.getElementById("elx-datahora");
    const diasEl = document.getElementById("elx-dias");
    const natalEl = document.getElementById("elx-cruzar-natal");
    if (objEl) local.elxObjetivo = objEl.value;
    if (dtEl && dtEl.value) local.elxDataHora = dtEl.value;
    if (diasEl) local.elxDias = Number(diasEl.value) || 15;
    if (natalEl) local.elxCruzarNatal = Boolean(natalEl.checked);
  }

  function syncTalInputsFromDOM() {
    const planEl = document.getElementById("talx-planeta");
    const dtEl = document.getElementById("talx-datahora");
    if (planEl) local.planetaFicha = planEl.value;
    if (dtEl && dtEl.value) local.talDataHora = dtEl.value;
  }

  function syncMansaoInputsFromDOM() {
    const numEl = document.getElementById("tm-mansao-num");
    const diasEl = document.getElementById("tm-mansao-dias");
    const faseEl = document.getElementById("tm-mansao-fase");
    const angEl = document.getElementById("tm-mansao-angulo");
    const ordEl = document.getElementById("tm-mansao-ordem");
    const aptasEl = document.getElementById("tm-mansao-somente-aptas");
    if (numEl) local.mansaoBuscaNum = Number(numEl.value) || 6;
    if (diasEl) local.mansaoBuscaDias = Number(diasEl.value) || 28;
    if (faseEl) local.mansaoBuscaFase = faseEl.value;
    if (angEl) local.mansaoBuscaAngulo = angEl.value;
    if (ordEl) local.mansaoBuscaOrdem = ordEl.value;
    if (aptasEl) local.mansaoBuscaSomenteAptas = Boolean(aptasEl.checked);
  }

  function syncMansaoValInputsFromDOM() {
    const dtEl = document.getElementById("tm-val-datahora");
    const numEl = document.getElementById("tm-val-num");
    if (dtEl && dtEl.value) local.mansaoValDataHora = dtEl.value;
    if (numEl) local.mansaoValNum = numEl.value;
  }

  /* ==========================================================================
     ABA ELEIÇÕES EXTRA: AUDITOR SEMÁFORO & BUSCADOR TOP 10
     ========================================================================== */
  function renderEleicoesExtra() {
    const { tab, mapaId } = getCtx();
    if (tab !== "eleicoes" || !mapaId) return;
    const host = ensureHost("el-extra-host");
    if (!host) return;

    const a = local.auditRes;
    const objetivos = [
      ["comunicacao", "Comunicação, Mensagem & Escritos (Casa 3 · Mercúrio)"],
      ["amor", "Amor, Encontro & Casamento (Casa 7 · Vênus)"],
      ["negocios", "Negócios, Finanças & Contratos (Casa 2 · Júpiter)"],
      ["carreira", "Carreira, Autoridade & Aprovação (Casa 10 · Sol)"],
      ["viagem", "Viagens & Mudanças (Casa 9 · Mercúrio)"],
      ["saude", "Saúde, Cirurgia & Encerramentos (Casa 6 · Marte)"]
    ];

    host.innerHTML = `
      <div id="el-extra-root" style="display:contents;">
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">CHECKLIST AUTOMÁTICO · 10 REGRAS DE OURO (SAHL IBN BISHR &amp; DOROTEU DE SIDON)</span>
              <h2 class="serif-title">Auditor Semáforo &amp; Buscador Top 10 (Com Sincronia Natal)</h2>
            </div>
          </div>

          <div class="guide-note module-intro-box">
            <strong>Como funciona o Auditor Semáforo:</strong>
            Na doutrina eletiva de Sahl ibn Bishr e Doroteu, uma boa data não depende apenas de um aspecto bonito, mas da ausência de impedimentos clássicos (Lua Fora de Curso, Via Combusta, regente do Ascendente combusto ou retrógrado, maléfico angular). O semáforo separa automaticamente <strong>Pontos Fortes (verde)</strong>, <strong>Alertas Moderados (amarelo)</strong> e <strong>Impedimentos Clássicos (vermelho)</strong>, cruzando o instante com o seu Mapa Natal.
          </div>

          <div class="form-grid form-grid-4" style="margin-bottom:14px; align-items:end;">
            <div class="field">
              <label for="elx-objetivo">Objetivo da Eleição</label>
              <select id="elx-objetivo">
                ${objetivos.map(([val, lbl]) => `<option value="${val}" ${val === local.elxObjetivo ? "selected" : ""}>${lbl}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label for="elx-datahora">Data/Hora para Auditar</label>
              <input type="datetime-local" id="elx-datahora" value="${local.elxDataHora}" />
            </div>
            <div class="field">
              <label for="elx-dias">Intervalo da Busca Top 10</label>
              <select id="elx-dias">
                ${[7, 15, 30].map((d) => `<option value="${d}" ${Number(local.elxDias) === d ? "selected" : ""}>Próximos ${d} dias</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label style="display:flex; align-items:center; gap:6px; cursor:pointer; min-height:38px;">
                <input type="checkbox" id="elx-cruzar-natal" ${local.elxCruzarNatal ? "checked" : ""} />
                Sincronizar com o Mapa Natal ativo
              </label>
            </div>
            <div class="field field-full" style="display:flex; flex-direction:row; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" id="btn-elx-auditar">🚦 Auditar Data/Hora (Semáforo)</button>
              <button type="button" class="btn btn-ghost" id="btn-elx-buscar">🔍 Buscar Top 10 Janelas</button>
            </div>
          </div>

          ${local.loadingElx ? `<p class="muted">Processando auditoria clássica das 10 regras...</p>` : ""}

          ${a ? `
            <div class="interp-item" style="margin-bottom:14px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <strong>${a.objetivo} · ${a.dataLocal}</strong>
                <div>
                  <span class="pill ${a.score >= 70 ? "pill-ok" : a.score < 50 ? "pill-warn" : ""}">${a.score}% · ${a.statusGeral}</span>
                  <span class="pill">ASC ${a.ascFormatado} · Hora ${a.horaPlanetaria.regenteHora}</span>
                </div>
              </div>
              <p class="muted" style="font-size:0.81rem; margin-top:5px;">
                Lua ${a.lua.fase} · Mansão #${a.lua.mansao.numero} ${a.lua.mansao.nome} (${a.lua.mansao.sad})
              </p>
              <div class="qe-grid-3" style="margin-top:10px;">
                <div class="qe-card" style="background:var(--bg-card); border-color:var(--success);">
                  <h4 style="color:var(--success);">🟢 Pontos Fortes (${a.semaforo.verdes.length})</h4>
                  ${a.semaforo.verdes.map((v) => `<p style="font-size:0.8rem; margin-top:4px; color:var(--text-primary);">• ${v}</p>`).join("") || `<p class="muted" style="font-size:0.79rem;">Nenhum ponto forte adicional.</p>`}
                </div>
                <div class="qe-card" style="background:var(--bg-card); border-color:var(--accent);">
                  <h4 style="color:var(--accent-strong);">🟡 Alertas Moderados (${a.semaforo.amarelos.length})</h4>
                  ${a.semaforo.amarelos.map((v) => `<p style="font-size:0.8rem; margin-top:4px; color:var(--text-primary);">• ${v}</p>`).join("") || `<p class="muted" style="font-size:0.79rem;">Nenhum alerta moderado.</p>`}
                </div>
                <div class="qe-card" style="background:var(--bg-card); border-color:var(--danger);">
                  <h4 style="color:var(--danger);">🔴 Impedimentos Clássicos (${a.semaforo.vermelhos.length})</h4>
                  ${a.semaforo.vermelhos.map((v) => `<p style="font-size:0.8rem; margin-top:4px; color:var(--text-primary);">• ${v}</p>`).join("") || `<p class="muted" style="font-size:0.79rem;">Sem impedimentos graves.</p>`}
                </div>
              </div>
            </div>` : ""}

          ${Array.isArray(local.topRes) ? `
            <h3 class="qe-heading">Ranking Top ${local.topRes.length} Janelas Encontradas</h3>
            <div class="table-wrap card-scroll" style="max-height:340px;">
              <table class="data-table">
                <thead><tr><th>Data/Hora</th><th>Score</th><th>ASC / Hora</th><th>Lua &amp; Mansão</th><th>Status</th></tr></thead>
                <tbody>
                  ${local.topRes.length ? local.topRes.map((r) => `
                    <tr>
                      <td style="white-space:nowrap;"><strong>${r.dataLocal}</strong></td>
                      <td><span class="pill ${r.score >= 70 ? "pill-ok" : ""}">${r.score}%</span></td>
                      <td style="font-size:0.8rem;">${r.ascFormatado} · ${r.horaPlanetaria.regenteHora}</td>
                      <td style="font-size:0.79rem;">${r.lua.fase} · #${r.lua.mansao.numero} ${r.lua.mansao.nome}</td>
                      <td><span class="pill">${r.statusGeral}</span></td>
                    </tr>`).join("") : `<tr><td colspan="5" class="muted">Nenhuma janela com pontuação ≥ 55% neste intervalo.</td></tr>`}
                </tbody>
              </table>
            </div>` : ""}
        </section>
      </div>`;
  }

  /* ==========================================================================
     ABA TALISMÃS (PLANETÁRIOS / ESTRELAS): VALIDADOR RÍGIDO DO PICATRIX
     ========================================================================== */
  async function carregarFicha(mapaId, planeta) {
    local.planetaFicha = planeta;
    try {
      const res = await fetch(`/api/mapas/${encodeURIComponent(mapaId)}/talismas-extra/ficha/${encodeURIComponent(planeta)}`);
      local.ficha = res.ok ? await res.json() : null;
    } catch (_) {
      local.ficha = null;
    }
    renderTalismasExtra();
  }

  function renderTalismasExtra() {
    const { tab, mapaId } = getCtx();
    if (tab !== "talismas" || !mapaId) return;
    if (document.getElementById("tal-mansoes-tab-host")) return;

    const host = ensureHost("tal-extra-host");
    if (!host) return;

    const f = local.ficha;
    const tv = local.talValRes;

    const kameaHtml = f?.kamea?.matriz ? `
      <div style="margin-top:12px; padding-top:10px; border-top:1px solid var(--border);">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
          <strong>Quadrado Mágico (al-Wafq · ${f.planeta} · ${f.kamea.ordem}×${f.kamea.ordem})</strong>
          <span class="pill pill-ok">Linha/Coluna: ${f.kamea.constante} · Soma Total: ${f.kamea.somaTotal}</span>
        </div>
        <div class="kamea-grid" style="grid-template-columns:repeat(${f.kamea.ordem}, minmax(26px, 1fr)); max-width:${f.kamea.ordem >= 8 ? "420px" : "340px"}; margin-top:8px;">
          ${f.kamea.matriz.flat().map((n) => `<div class="kamea-cell">${n}</div>`).join("")}
        </div>
        <p class="muted" style="font-size:0.76rem; margin-top:6px;">
          <strong>Suporte tradicional:</strong> ${f.kamea.diaMetal || f.correspondencias.metal} ·
          <strong>Uso:</strong> ${f.kamea.uso || ""}
        </p>
      </div>` : "";

    host.innerHTML = `
      <div id="tal-extra-root" style="display:contents;">
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">GHĀYAT AL-ḤAKĪM (PICATRIX) · AUDITORIA RÍGIDA PLANETÁRIA</span>
              <h2 class="serif-title">Validar Momento Talismânico &amp; Ficha al-Munāsabāt</h2>
            </div>
          </div>

          <div class="guide-note module-intro-box">
            <strong>Auditoria do Picatrix:</strong>
            Verifica se um horário candidato atende às exigências estritas para consagração planetária (dignidade essencial, angularidade, movimento direto, ausência de combustão e apoio lunar) e exibe as correspondências materiais (<strong>al-Munāsabāt</strong>) e o Quadrado Mágico do planeta.
          </div>

          <div class="qe-grid-2" style="align-items:start;">
            <div>
              <div class="form-grid" style="margin-bottom:12px; align-items:end;">
                <div class="field">
                  <label for="talx-planeta">Planeta Clássico</label>
                  <select id="talx-planeta">
                    ${["Sol", "Lua", "Mercúrio", "Vênus", "Marte", "Júpiter", "Saturno"].map((p) => `<option value="${p}" ${p === local.planetaFicha ? "selected" : ""}>${p}</option>`).join("")}
                  </select>
                </div>
                <div class="field">
                  <label for="talx-datahora">Data/Hora Candidata</label>
                  <input type="datetime-local" id="talx-datahora" value="${local.talDataHora}" />
                </div>
                <div class="field field-full">
                  <button type="button" class="btn btn-primary" id="btn-talx-validar">⚖ Validar Pelas Regras Rígidas do Picatrix</button>
                </div>
              </div>

              ${local.loadingTal ? `<p class="muted">Validando momento talismânico...</p>` : ""}

              ${tv ? `
                <div class="interp-item" style="border-left:3.5px solid ${tv.aprovadoTalisma ? "var(--success)" : "var(--danger)"}; margin-bottom:0;">
                  <strong>${tv.planeta} · ${tv.posicao} — ${tv.aprovadoTalisma ? "✓ APROVADO PARA TALISMÃ" : "✕ NÃO APROVADO"} (${tv.scoreTalismanico}%)</strong>
                  <p class="muted" style="font-size:0.79rem; margin-top:2px;">Hora Planetária: ${tv.horaPlanetaria}</p>
                  ${tv.pontosFortes.map((x) => `<div style="font-size:0.8rem; color:var(--success); margin-top:4px;">✓ ${x}</div>`).join("")}
                  ${tv.impedimentosFatais.map((x) => `<div style="font-size:0.8rem; color:var(--danger); margin-top:4px;">✕ ${x}</div>`).join("")}
                </div>` : `<p class="muted" style="font-size:0.82rem;">Escolha um planeta e uma data/hora candidata para auditar se cumpre os critérios do Picatrix.</p>`}
            </div>

            <div>
              ${f ? `
                <div class="guide-note module-intro-box" style="margin:0 !important;">
                  <strong>Correspondências (${f.planeta} · ${f.correspondencias.arabe} · Anjo ${f.correspondencias.anjo})</strong>
                  <p style="font-size:0.82rem; margin-top:5px; color:var(--text-primary);"><strong>Dia:</strong> ${f.correspondencias.dia} · <strong>Metal:</strong> ${f.correspondencias.metal} · <strong>Pedra:</strong> ${f.correspondencias.pedra}</p>
                  <p style="font-size:0.82rem; margin-top:3px; color:var(--text-primary);"><strong>Cor:</strong> ${f.correspondencias.cor} · <strong>Incenso:</strong> ${f.correspondencias.incenso}</p>
                  ${kameaHtml}
                </div>` : `<p class="muted">Carregando correspondências...</p>`}
            </div>
          </div>
        </section>
      </div>`;
  }

  /* ==========================================================================
     NOVA SUB-ABA DEDICADA: TALISMÃS DAS 28 MANSÕES LUNARES (MANĀZIL AL-QAMAR)
     ========================================================================== */
  async function carregarCatalogoMansoes(mapaId) {
    if (local.mansoesCatalogCacheId === mapaId && local.mansoesCatalogo) {
      drawMansoesTab();
      return;
    }
    local.loadingMansaoCat = true;
    drawMansoesTab();
    try {
      const res = await fetch(`/api/mapas/${encodeURIComponent(mapaId)}/talismas-extra/mansoes/catalogo`);
      if (res.ok) {
        local.mansoesCatalogo = await res.json();
        local.mansoesCatalogCacheId = mapaId;
      }
    } catch (_) {
      local.mansoesCatalogo = null;
    }
    local.loadingMansaoCat = false;
    drawMansoesTab();
  }

  async function executarBuscaMansao(mapaId) {
    syncMansaoInputsFromDOM();
    local.loadingMansaoBusca = true;
    drawMansoesTab();
    try {
      const res = await fetch(`/api/mapas/${encodeURIComponent(mapaId)}/talismas-extra/mansao`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mansaoNum: local.mansaoBuscaNum,
          dias: local.mansaoBuscaDias,
          faseLua: local.mansaoBuscaFase,
          angulo: local.mansaoBuscaAngulo,
          ordenarPor: local.mansaoBuscaOrdem,
          somenteAptas: local.mansaoBuscaSomenteAptas
        })
      });
      local.mansaoResultados = res.ok ? await res.json() : [];
    } catch (_) {
      local.mansaoResultados = [];
    }
    local.loadingMansaoBusca = false;
    drawMansoesTab();
  }

  async function executarValidacaoMansao(mapaId) {
    syncMansaoValInputsFromDOM();
    const dtObj = new Date(local.mansaoValDataHora);
    const dtIso = Number.isNaN(dtObj.getTime()) ? new Date().toISOString() : dtObj.toISOString();
    local.loadingMansaoVal = true;
    drawMansoesTab();
    try {
      const res = await fetch(`/api/mapas/${encodeURIComponent(mapaId)}/talismas-extra/mansao/validar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dataHora: dtIso,
          mansaoNum: local.mansaoValNum || "auto"
        })
      });
      local.mansaoValRes = res.ok ? await res.json() : null;
    } catch (_) {
      local.mansaoValRes = null;
    }
    local.loadingMansaoVal = false;
    drawMansoesTab();
  }

  function drawMansoesTab() {
    const host = local.mansoesHost;
    if (!host || !document.body.contains(host)) return;

    if (local.loadingMansaoCat && !local.mansoesCatalogo) {
      host.innerHTML = `<section class="card col-12"><p class="muted">Carregando catálogo completo das 28 Mansões Lunares e posição atual da Lua...</p></section>`;
      return;
    }

    const cat = local.mansoesCatalogo;
    const mansoes = cat?.mansoes || [];
    const agora = cat?.agora || null;
    const valRes = local.mansaoValRes;
    const mansaoSel = mansoes.find((m) => Number(m.numero) === Number(local.mansaoBuscaNum)) || mansoes[5] || null;
    const mansoesFiltradas = local.mansaoCatFiltro === "todas"
      ? mansoes
      : mansoes.filter((m) => m.categoria === local.mansaoCatFiltro);

    const pillNat = (nat) => {
      if (nat === "Saʿd") return `<span class="pill pill-ok">Saʿd (Benéfica)</span>`;
      if (nat === "Naḥs") return `<span class="pill pill-warn">Naḥs (Severa)</span>`;
      return `<span class="pill">Mista</span>`;
    };

    const pedidoAtivo = local.mansaoPrecePedido.trim() || formatDefaultPedido(mansaoSel?.sad);
    const valMansaoObj = valRes ? mansoes.find((m) => Number(m.numero) === Number(valRes.mansaoNum)) : null;

    host.innerHTML = `
      <div id="tal-mansoes-root" style="display:contents;">
        <!-- 1. GUIA DIDÁTICO COMPLETO, HIERARQUIA DE CRITÉRIOS & PRÁTICA ACESSÍVEL -->
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">MANĀZIL AL-QAMAR · PICATRIX (LIVROS I &amp; IV) · AL-BĪRŪNĪ · AGRIPPA · WARNOCK</span>
              <h2 class="serif-title">Doutrina, Critérios e Prática Acessível dos Talismãs das 28 Mansões Lunares</h2>
            </div>
          </div>

          <div class="guide-note module-intro-box">
            <strong>Por que as 28 Mansões Lunares são tão utilizadas na tradição árabe?</strong>
            Enquanto talismãs planetários e estelares exigem configurações raras, a Lua percorre todas as <strong>28 Mansões (12°51'26" cada, iniciando em 0° Áries tropical)</strong> uma vez por mês (≈ 27,3 dias). O momento eletivo e a consagração importam mais do que o custo do material: uma eleição limpa em papel ou prece supera um metal caro feito em horário afligido.
          </div>

          <div class="qe-grid-3" style="margin-bottom:12px;">
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>1. Critérios de Eleição da Mansão</h4>
              <p>A Lua deve estar <strong>dentro da Mansão</strong> (com &gt; 1° de margem), em curso, livre de combustão (&gt; 12° do Sol), sem aflição de Marte/Saturno/Nodo Sul, com boa velocidade (<em>Cursus Lunae</em>) e ângulos principais (ASC/MC) limpos.</p>
            </div>
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>2. Fase Lunar &amp; Intenção</h4>
              <p>Para <strong>atrair, unir, prosperar ou proteger</strong> (mansões <em>Saʿd</em> como #6 al-Hanʿa, #17 al-Iklīl ou #24 Saʿd al-Suʿūd), prefira <strong>Lua Crescente</strong>. Para <strong>cortar, afastar ou curar</strong> (#4, #22, #23), a <strong>Lua Minguante</strong> potencializa a limpeza.</p>
            </div>
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>3. Preparo &amp; Consagração</h4>
              <p>Deixe suporte, rascunho da figura e incenso prontos antes da janela. No horário eleito, acenda o incenso, finalize os traços, inscreva o nome do anjo e o pedido, passe o objeto pela fumaça e recite a prece com clareza.</p>
            </div>
          </div>

          <!-- HIERARQUIA DE CRITÉRIOS: O QUE INVALIDA VS. O QUE PERMITE PROSSEGUIR -->
          <details class="interp-item" style="margin-bottom:10px;">
            <summary style="cursor:pointer; font-weight:700; font-size:0.86rem; color:var(--accent-strong); list-style:none; display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <span>⚖ Hierarquia de Critérios: o que invalida o talismã vs. quando pode prosseguir</span>
              <span class="pill">Abrir tabela ▾</span>
            </summary>
            <p class="muted" style="font-size:0.81rem; margin:8px 0 10px;">Nenhum céu é 100% perfeito. Separe os <strong>impedimentos fatais</strong> (adiar) das <strong>ressalvas moderadas</strong> (aceitáveis em papel ou prece).</p>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th style="width:18%;">Nível</th>
                    <th style="width:52%;">Critérios Clássicos (Picatrix · Thābit · Bonatti)</th>
                    <th style="width:30%;">Conduta Prática</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><span class="pill pill-warn">🔴 Fatal (Invalida)</span></td>
                    <td style="font-size:0.8rem;">Lua fora da Mansão ou no último 1° (&lt; ~1h45 para sair) · Lua Fora de Curso (VoC) · Lua Combusta (&lt; 12° do Sol, exceto Cazimi) · Lua em conjunção/quadratura/oposição (≤ 5°) a Marte ou Saturno · Lua conjunta ao Nodo Sul (≤ 5°) · Marte, Saturno ou Nodo Sul no ASC/MC · Via Combusta (salvo Spica ou Mansões #16/#17).</td>
                    <td style="font-size:0.8rem;"><strong>Não confeccionar.</strong> Aguarde a próxima passagem lunar (novo ciclo a cada ~27,3 dias).</td>
                  </tr>
                  <tr>
                    <td><span class="pill">🟡 Ressalva Moderada</span></td>
                    <td style="font-size:0.8rem;">Fase lunar oposta à ideal · Lua em casa sucedente/cadente em vez de ASC/MC · Lua lenta (&lt; 12°/dia, tende a atrasar o efeito) · Lua em Queda/Exílio quando inerente à Mansão (#17–#19 e #21–#23) · Regente do ASC enfraquecido · Hora planetária neutra.</td>
                    <td style="font-size:0.8rem;"><strong>Pode prosseguir</strong> com consciência em <strong>talismãs de papel, cera ou prece</strong>. Para metal/joia permanente, aguarde janela mais limpa.</td>
                  </tr>
                  <tr>
                    <td><span class="pill pill-ok">🟢 Fatores de Força</span></td>
                    <td style="font-size:0.8rem;">Lua angular no ASC ou MC · Lua rápida (≥ 13,5°/dia) e fase alinhada · Próximo aspecto aplicativo harmônico a Vênus/Júpiter · Regente do ASC forte e direto · Hora de Lua, Vênus ou Júpiter · Boa ponte com o Mapa Natal.</td>
                    <td style="font-size:0.8rem;"><strong>Janela excelente (≥ 75%).</strong> Efeito mais duradouro e perceptível; ideal inclusive para suportes permanentes.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </details>

          <!-- GUIA DE ACESSIBILIDADE: OBJETOS, PASSO A PASSO E MANUTENÇÃO -->
          <details class="interp-item" style="margin-bottom:0;">
            <summary style="cursor:pointer; font-weight:700; font-size:0.86rem; color:var(--accent-strong); list-style:none; display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <span>🕯 Guia Prático Acessível: Objetos Possíveis, Passo a Passo &amp; Manutenção Mensal</span>
              <span class="pill">Abrir guia ▾</span>
            </summary>
            <div class="qe-grid-2" style="margin-top:10px;">
              <div class="qe-card" style="background:var(--bg-card);">
                <h4>5 Níveis de Suporte (do mais acessível ao permanente)</h4>
                <p style="font-size:0.8rem; margin-top:4px; color:var(--text-primary);">• <strong>Nível 1 — Prece / Petição Pura:</strong> Sem objeto; apenas incenso e oração em voz alta no horário eleito. Válido e imediato (duração ~1 ciclo lunar).</p>
                <p style="font-size:0.8rem; margin-top:4px; color:var(--text-primary);">• <strong>Nível 2 — Papel de algodão ou cartão firme:</strong> Desenhe à mão ou imprima a figura, finalize o nome do anjo e o pedido na hora eleita e guarde na carteira, mesa ou altar.</p>
                <p style="font-size:0.8rem; margin-top:4px; color:var(--text-primary);">• <strong>Nível 3 — Cera branca ou vela consagrada:</strong> Muito citado no Picatrix (ex.: #6 al-Hanʿa); risque o símbolo/anjo com palito ou estilete e envolva em tecido branco.</p>
                <p style="font-size:0.8rem; margin-top:4px; color:var(--text-primary);">• <strong>Nível 4 — Madeira natural, argila ou pedra lisa:</strong> Desenho ou pintura com caneta permanente/tinta no horário eleito.</p>
                <p style="font-size:0.8rem; margin-top:4px; color:var(--text-primary);">• <strong>Nível 5 — Metal ou Joia (prata, cobre, latão):</strong> Medalha lisa (<em>blank</em>) gravada com caneta gravadora ou ponteiro metálico para uso de longo prazo.</p>
              </div>
              <div class="qe-card" style="background:var(--bg-card);">
                <h4>Roteiro de Execução, Posição na Figura &amp; Renovação</h4>
                <p style="font-size:0.8rem; margin-top:4px; color:var(--text-primary);"><strong>Antes da hora:</strong> Higienize mãos/rosto, deixe a mesa limpa, separe o suporte e o incenso (<strong>olíbano puro</strong> ou <strong>sândalo</strong> funcionam como coringas para mansões benéficas) e deixe o rascunho pronto se o desenho for complexo.</p>
                <p style="font-size:0.8rem; margin-top:4px; color:var(--text-primary);"><strong>Onde inscrever o pedido (Picatrix):</strong> no <strong>peito/centro</strong> para amor, amizade e prosperidade; na <strong>cabeça/topo</strong> para honra, estudos e autoridade; nas <strong>costas/verso</strong> para corte ou defesa.</p>
                <p style="font-size:0.8rem; margin-top:4px; color:var(--text-primary);"><strong>Durante a janela:</strong> Acenda o incenso, conclua o desenho + nome do anjo + pedido, passe o objeto pela fumaça (sem queimar) e recite a prece dinâmica abaixo em voz audível.</p>
                <p style="font-size:0.8rem; margin-top:4px; color:var(--text-primary);"><strong>Manutenção mensal:</strong> Nos meses seguintes, quando a Lua retornar à mesma Mansão, passe o talismã pela fumaça por 2 minutos para renovar o vínculo. Ao encerrar um talismã de papel, agradeça e descarte respeitosamente (queimando ou enterrando).</p>
              </div>
            </div>
          </details>
        </section>

        <!-- 2. MANSÃO NO CÉU AGORA -->
        ${agora ? `
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">CÉU AGORA · ${agora.agoraLocal} · RESTAM ~${agora.horasRestantes}H NESTA MANSÃO</span>
              <h2 class="serif-title">Mansão Lunar Atual: #${agora.mansao.numero} ${agora.mansao.nome} (${agora.mansao.traducao})</h2>
            </div>
            <div>
              ${pillNat(agora.mansao.natureza)}
              <span class="pill ${agora.avaliacao.aptoTalisma ? "pill-ok" : ""}">${agora.avaliacao.score}% · ${agora.avaliacao.statusLabel}</span>
            </div>
          </div>
          <div class="mansion-media" style="margin-top:0;">
            ${getMansionImgHTML(agora.mansao.numero, agora.mansao.nome)}
            <div style="flex:1; min-width:0;">
              <p style="font-size:0.86rem; color:var(--text-primary);">
                <strong>Lua:</strong> ${agora.avaliacao.posicaoLua} (${agora.avaliacao.faseLua}${agora.avaliacao.velLua ? ` · ${agora.avaliacao.velLua}°/dia` : ""}) ·
                <strong>Faixa:</strong> ${agora.mansao.faixaTropical} ·
                <strong>Anjo:</strong> ${agora.mansao.anjo} ·
                <strong>Hora:</strong> ${agora.avaliacao.horaRegente}
              </p>
              <p style="font-size:0.85rem; margin-top:5px; color:var(--text-primary);"><strong>Favorece (Saʿd):</strong> ${agora.mansao.sad}</p>
              <p class="muted" style="font-size:0.82rem; margin-top:3px;"><strong>Imagem (Picatrix):</strong> ${agora.mansao.imagemPicatrix} · <strong>Incenso:</strong> ${agora.mansao.incenso}</p>
              ${agora.avaliacao.ponteNatal ? `<p style="font-size:0.82rem; margin-top:4px; color:var(--accent-strong);"><strong>No seu mapa:</strong> ${agora.avaliacao.ponteNatal}</p>` : ""}
              <div style="margin-top:8px; display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
                <button type="button" class="btn btn-sm btn-ghost" data-tm-pick="${agora.mansao.numero}">🔍 Buscar próximas janelas da #${agora.mansao.numero} ${agora.mansao.nome}</button>
                <span class="muted" style="font-size:0.78rem;">Próxima Mansão: <strong>#${agora.proximaMansao.numero} ${agora.proximaMansao.nome}</strong> (${agora.proximaMansao.traducao})</span>
              </div>
            </div>
          </div>
        </section>` : ""}

        <!-- 3. VALIDADOR MANUAL DE DATA E HORÁRIO PARA MANSÃO LUNAR -->
        <section class="card col-12" id="tm-validador-section">
          <div class="card-header">
            <div>
              <span class="kicker">DIAGNÓSTICO PONTUAL · AUDITORIA DE HORÁRIO ESCOLHIDO MANUALMENTE</span>
              <h2 class="serif-title">Validar Data e Horário para Talismã de Mansão Lunar</h2>
            </div>
          </div>

          <div class="guide-note module-intro-box">
            <strong>Já tem uma data e hora em mente?</strong>
            Informe o horário desejado abaixo para verificar automaticamente em qual das 28 Mansões a Lua se encontra e se o instante está qualificado segundo os critérios clássicos (velocidade lunar, Via Combusta, dignidade, Regente do ASC, limpeza dos ângulos, margem de borda e Nodo Sul).
          </div>

          <div class="form-grid form-grid-3" style="margin-bottom:14px; align-items:end;">
            <div class="field">
              <label for="tm-val-datahora">Data e Hora Candidata</label>
              <input type="datetime-local" id="tm-val-datahora" value="${local.mansaoValDataHora}" />
            </div>
            <div class="field">
              <label for="tm-val-num">Mansão Desejada (opcional)</label>
              <select id="tm-val-num">
                <option value="auto" ${local.mansaoValNum === "auto" ? "selected" : ""}>Detectar automaticamente pela data/hora</option>
                ${mansoes.map((m) => `<option value="${m.numero}" ${String(m.numero) === String(local.mansaoValNum) ? "selected" : ""}>#${m.numero} ${m.nome} (${m.traducao}) [${m.natureza}]</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <button type="button" class="btn btn-primary" id="btn-tm-validar">⚖ Verificar Data e Horário</button>
            </div>
          </div>

          ${local.loadingMansaoVal ? `<p class="muted">Auditando posição lunar, Mansão, aspectos e critérios do Picatrix...</p>` : ""}

          ${valRes ? `
            <div class="interp-item" style="border-left:4px solid ${valRes.aptoTalisma ? "var(--success)" : valRes.score >= 55 && valRes.coincideMansao ? "var(--accent)" : "var(--danger)"}; margin-bottom:0;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:8px;">
                <div style="display:flex; align-items:center; gap:12px;">
                  <div class="score-circle">${valRes.score}%</div>
                  <div>
                    <strong style="font-size:0.98rem;">${valRes.dataLocal} · Mansão ${valRes.mansao} (${valRes.traducao})</strong>
                    <div class="muted" style="font-size:0.8rem; margin-top:2px;">
                      Lua ${valRes.posicaoLua} (${valRes.faseLua}${valRes.velLua ? ` · ${valRes.velLua}°/dia` : ""}) · ASC ${valRes.ascFormatado} · MC ${valRes.mcFormatado} · Hora ${valRes.horaRegente}
                    </div>
                  </div>
                </div>
                <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                  ${pillNat(valRes.natureza)}
                  <span class="pill ${valRes.aptoTalisma ? "pill-ok" : "pill-warn"}">${valRes.statusLabel}</span>
                  <button type="button" class="btn btn-sm btn-ghost" id="btn-tm-val-save-card" title="Baixar ficha completa desta janela (HTML imprimível em PDF)">💾 Salvar Card</button>
                  <button type="button" class="btn btn-sm btn-ghost" id="btn-tm-val-ics">📥 Agenda (.ics)</button>
                </div>
              </div>

              <div class="qe-grid-2" style="margin-top:8px;">
                <div class="qe-card" style="background:var(--bg-card); border-color:var(--success);">
                  <h4 style="color:var(--success);">✓ Critérios Atendidos (${(valRes.fatores || []).length})</h4>
                  ${(valRes.fatores || []).map((ft) => `<p style="font-size:0.8rem; margin-top:4px; color:var(--text-primary);">• ${ft}</p>`).join("") || `<p class="muted" style="font-size:0.79rem;">Nenhum critério forte atendido.</p>`}
                </div>
                <div class="qe-card" style="background:var(--bg-card); border-color:${(valRes.alertas || []).length ? "var(--danger)" : "var(--border)"};">
                  <h4 style="color:${(valRes.alertas || []).length ? "var(--danger)" : "var(--text-primary)"};">⚠ Alertas &amp; Impedimentos (${(valRes.alertas || []).length})</h4>
                  ${(valRes.alertas || []).map((al) => `<p style="font-size:0.8rem; margin-top:4px; color:var(--text-primary);">• ${al}</p>`).join("") || `<p style="font-size:0.8rem; margin-top:4px; color:var(--success);">Sem impedimentos clássicos neste horário.</p>`}
                </div>
              </div>

              ${valRes.ponteNatal ? `<p style="font-size:0.83rem; margin-top:10px; color:var(--accent-strong);"><strong>Relação com seu Mapa Natal:</strong> ${valRes.ponteNatal}</p>` : ""}

              <div class="mansion-media" style="margin-top:10px; padding-top:10px; border-top:1px dashed var(--border);">
                ${getMansionImgHTML(valRes.mansaoNum, valRes.mansao)}
                <div style="font-size:0.82rem; line-height:1.52;">
                  <p style="margin:0; color:var(--text-primary);"><strong>Anjo:</strong> ${valRes.anjo} · <strong>Faixa:</strong> ${valRes.faixaTropical} · <strong>Incenso:</strong> ${valRes.incenso} · <strong>Material:</strong> ${valRes.material}</p>
                  <p style="margin-top:4px; color:var(--text-primary);"><strong>Imagem (Picatrix):</strong> ${valRes.imagemPicatrix}</p>
                  <p style="margin-top:4px; color:var(--text-primary);"><strong>Onde inscrever o pedido:</strong> ${getInscriptionPlacementHint(valMansaoObj?.categoria, valRes.natureza)}</p>
                  <p style="margin-top:4px;"><strong style="color:var(--success);">Favorece (Saʿd):</strong> ${valRes.proposito} · <strong style="color:var(--danger);">Evitar (Naḥs):</strong> ${valRes.nahs}</p>
                </div>
              </div>

              <details style="margin-top:10px; padding-top:8px; border-top:1px dashed var(--border);">
                <summary style="cursor:pointer; font-size:0.82rem; font-weight:700; color:var(--accent-strong);">🙏 Abrir Prece Dinâmica para ${valRes.mansao} (Anjo ${valRes.anjo}) ▾</summary>
                <div style="margin-top:8px; padding:12px 14px; background:var(--bg-card); border-radius:10px; border-left:3px solid var(--accent); font-size:0.83rem; line-height:1.62; color:var(--text-primary);">
                  <p style="margin:0;"><em>"Ó Deus Altíssimo, Criador dos céus, das estrelas e dos tempos, que dispuseste o curso da Lua pelas suas vinte e oito mansões com sabedoria e medida: peço-Te que abençoes e vivifiques esta obra feita no tempo propício."</em></p>
                  <p style="margin:8px 0 0;"><em>"E tu, ó nobre espírito e anjo <strong>${escapeHtml(valRes.anjo)}</strong>, regente da <strong>${valRes.mansaoNum}ª Mansão (${escapeHtml(valMansaoObj?.nome || valRes.mansao)})</strong>, eu te saúdo e invoco com respeito nesta hora em que a Lua percorre a tua morada. Por meio desta imagem e deste aroma, digna-te a infundir neste talismã a virtude celeste da tua Mansão, para que ele me auxilie em <strong>${escapeHtml(local.mansaoPrecePedido.trim() || formatDefaultPedido(valRes.proposito))}</strong>."</em></p>
                  <p style="margin:8px 0 0;"><em>"Que isso se realize com paz, justiça, clareza e sem dano a ninguém. Assim seja."</em></p>
                  <div style="margin-top:10px;">
                    <button type="button" class="btn btn-sm btn-ghost" id="btn-tm-copy-prece-val">📋 Copiar Prece</button>
                  </div>
                </div>
              </details>
            </div>` : ""}
        </section>

        <!-- 4. BUSCADOR COMPLETO DE JANELAS POR MANSÃO + PRECE DINÂMICA -->
        <section class="card col-12" id="tm-buscador-section">
          <div class="card-header">
            <div>
              <span class="kicker">ELEIÇÃO POR MANSÃO LUNAR · VARREDURA FINA (20 EM 20 MIN) DE 28 A 90 DIAS</span>
              <h2 class="serif-title">Buscador de Janelas Talismânicas por Mansão</h2>
            </div>
          </div>

          <div class="form-grid form-grid-4" style="margin-bottom:14px; align-items:end;">
            <div class="field field-full">
              <label for="tm-mansao-num">Escolha a Mansão Lunar (1 a 28)</label>
              <select id="tm-mansao-num">
                ${mansoes.map((m) => `<option value="${m.numero}" ${Number(m.numero) === Number(local.mansaoBuscaNum) ? "selected" : ""}>#${m.numero} ${m.nome} (${m.traducao}) [${m.natureza}] — ${m.sad}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label for="tm-mansao-dias">Intervalo de Busca</label>
              <select id="tm-mansao-dias">
                ${[28, 60, 90].map((d) => `<option value="${d}" ${Number(local.mansaoBuscaDias) === d ? "selected" : ""}>Próximos ${d} dias</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label for="tm-mansao-fase">Fase da Lua</label>
              <select id="tm-mansao-fase">
                <option value="qualquer" ${local.mansaoBuscaFase === "qualquer" ? "selected" : ""}>Qualquer fase</option>
                <option value="crescente" ${local.mansaoBuscaFase === "crescente" ? "selected" : ""}>Crescente (atrair / construir)</option>
                <option value="minguante" ${local.mansaoBuscaFase === "minguante" ? "selected" : ""}>Minguante (cortar / limpar)</option>
              </select>
            </div>
            <div class="field">
              <label for="tm-mansao-angulo">Posição / Ângulo da Lua</label>
              <select id="tm-mansao-angulo">
                <option value="qualquer" ${local.mansaoBuscaAngulo === "qualquer" ? "selected" : ""}>Boas Casas (1, 10, 11, 5, 7, 4)</option>
                <option value="angular" ${local.mansaoBuscaAngulo === "angular" ? "selected" : ""}>Somente Angular (1, 10, 7, 4)</option>
                <option value="asc" ${local.mansaoBuscaAngulo === "asc" ? "selected" : ""}>Lua no Ascendente (Casa 1)</option>
                <option value="mc" ${local.mansaoBuscaAngulo === "mc" ? "selected" : ""}>Lua no Meio do Céu (Casa 10)</option>
              </select>
            </div>
            <div class="field">
              <label for="tm-mansao-ordem">Ordenar por</label>
              <select id="tm-mansao-ordem">
                <option value="proximo" ${local.mansaoBuscaOrdem === "proximo" ? "selected" : ""}>Mais próximo</option>
                <option value="qualidade" ${local.mansaoBuscaOrdem === "qualidade" ? "selected" : ""}>Melhor pontuação (Aptas primeiro)</option>
              </select>
            </div>
            <div class="field field-full">
              <label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-size:0.84rem; color:var(--text-primary);">
                <input type="checkbox" id="tm-mansao-somente-aptas" ${local.mansaoBuscaSomenteAptas ? "checked" : ""} />
                <span>Somente <strong>✓ Aptas para Talismã</strong> (rigor Picatrix — exibe apenas horários livres de impedimentos fatais e com pontuação ≥ 68%)</span>
              </label>
            </div>
            <div class="field field-full">
              <button type="button" class="btn btn-primary" id="btn-tm-buscar">🌙 Buscar Janelas da Mansão Selecionada</button>
            </div>
          </div>

          ${mansaoSel ? `
            <div class="interp-item" style="margin-bottom:14px;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
                <strong>Ficha Ritual — Mansão #${mansaoSel.numero} ${mansaoSel.nome} (${mansaoSel.traducao})</strong>
                <div>${pillNat(mansaoSel.natureza)} <span class="pill">Faixa: ${mansaoSel.faixaTropical}</span> <span class="pill">Fase ideal: ${mansaoSel.faseRecomendada}</span></div>
              </div>
              <div class="mansion-media" style="margin-top:4px;">
                ${getMansionImgHTML(mansaoSel.numero, mansaoSel.nome)}
                <div style="font-size:0.83rem; line-height:1.55;">
                  <p style="color:var(--text-primary); margin:0;"><strong>Anjo Regente:</strong> ${mansaoSel.anjo} · <strong>Incenso / Sufumigação:</strong> ${mansaoSel.incenso} · <strong>Suporte / Material:</strong> ${mansaoSel.material}</p>
                  <p style="color:var(--text-primary); margin-top:4px;"><strong>Imagem Tradicional (Picatrix):</strong> ${mansaoSel.imagemPicatrix}</p>
                  <p style="color:var(--text-primary); margin-top:4px;"><strong>Onde inscrever o pedido:</strong> ${getInscriptionPlacementHint(mansaoSel.categoria, mansaoSel.natureza)}</p>
                  <p style="color:var(--text-primary); margin-top:4px;"><strong>Uso Prático:</strong> ${mansaoSel.usoPratico}</p>
                  <p style="margin-top:4px;"><strong style="color:var(--success);">Favorece (Saʿd):</strong> ${mansaoSel.sad} · <strong style="color:var(--danger);">Evitar (Naḥs):</strong> ${mansaoSel.nahs}</p>
                </div>
              </div>

              <!-- PRECE DINÂMICA AUTOMÁTICA PARA A MANSÃO SELECIONADA -->
              <div style="margin-top:12px; padding:12px 14px; background:var(--bg-card); border:1px solid var(--border); border-left:3.5px solid var(--accent); border-radius:10px;">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
                  <strong style="color:var(--accent-strong); font-size:0.88rem;">🙏 Prece Tradicional Dinâmica — ${mansaoSel.numero}ª Mansão (${mansaoSel.nome}) · Anjo ${mansaoSel.anjo}</strong>
                  <button type="button" class="btn btn-sm btn-ghost" id="btn-tm-copy-prece">📋 Copiar Prece</button>
                </div>

                <div class="field" style="margin-bottom:10px;">
                  <label for="tm-prece-pedido">Personalizar o pedido concreto na prece (opcional — atualiza em tempo real):</label>
                  <input type="text" id="tm-prece-pedido" value="${escapeHtml(local.mansaoPrecePedido)}" placeholder="Ex.: ${escapeHtml(formatDefaultPedido(mansaoSel.sad))}" />
                </div>

                <div style="font-size:0.83rem; line-height:1.64; color:var(--text-primary); font-style:italic;">
                  <p style="margin:0;">"Ó Deus Altíssimo, Criador dos céus, das estrelas e dos tempos, que dispuseste o curso da Lua pelas suas vinte e oito mansões com sabedoria e medida: peço-Te que abençoes e vivifiques esta obra feita no tempo propício."</p>
                  <p style="margin:8px 0 0;">"E tu, ó nobre espírito e anjo <strong style="font-style:normal; color:var(--accent-strong);">${escapeHtml(mansaoSel.anjo)}</strong>, regente da <strong style="font-style:normal; color:var(--accent-strong);">${mansaoSel.numero}ª Mansão (${escapeHtml(mansaoSel.nome)})</strong>, eu te saúdo e invoco com respeito nesta hora em que a Lua percorre a tua morada. Por meio desta imagem e deste aroma, digna-te a infundir neste talismã a virtude celeste da tua Mansão, para que ele me auxilie em <strong id="tm-prece-pedido-span" style="font-style:normal; color:var(--accent-strong);">${escapeHtml(pedidoAtivo)}</strong>."</p>
                  <p style="margin:8px 0 0;">"Que isso se realize com paz, justiça, clareza e sem dano a ninguém. Assim seja."</p>
                </div>
              </div>
            </div>` : ""}

          ${local.loadingMansaoBusca ? `<p class="muted">Varrendo cada passagem lunar de 20 em 20 minutos para encontrar os picos exatos de ASC/MC e Hora Planetária...</p>` : ""}

          ${Array.isArray(local.mansaoResultados) ? `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; flex-wrap:wrap; gap:6px;">
              <span class="pill pill-ok">${local.mansaoResultados.length} ${local.mansaoResultados.length === 1 ? "janela qualificada encontrada" : "janelas qualificadas encontradas"}</span>
              <span class="muted" style="font-size:0.78rem;">Cada cartão inclui os 6 critérios clássicos, ponte com o Mapa Natal e exportação para Agenda (.ics)</span>
            </div>
            ${local.mansaoResultados.length ? `
              <div class="election-results-grid">
                ${local.mansaoResultados.map((ev, idx) => `
                  <div class="election-card" style="cursor:default;">
                    <div>
                      <div class="election-card-top">
                        <div class="score-circle">${ev.score}%</div>
                        <div style="flex:1; min-width:0;">
                          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                            <strong>${ev.dataLocal} · ${ev.mansao}</strong>
                            <span class="pill ${ev.aptoTalisma ? "pill-ok" : ""}">${ev.statusLabel}</span>
                          </div>
                          <div class="muted" style="font-size:0.8rem; margin-top:3px;">
                            Lua ${ev.posicaoLua} (${ev.faseLua}${ev.velLua ? ` · ${ev.velLua}°/dia` : ""}) · ASC ${ev.ascFormatado} · Hora ${ev.horaRegente}
                          </div>
                        </div>
                      </div>
                      <div class="election-checks" style="margin-top:10px;">
                        ${(ev.fatores || []).map((ft) => `<div style="color:var(--success);">✓ ${ft}</div>`).join("")}
                        ${(ev.alertas || []).map((al) => `<div style="color:var(--danger);">⚠ ${al}</div>`).join("")}
                      </div>
                      ${ev.ponteNatal ? `<div class="election-bridge"><strong>No seu mapa:</strong> ${ev.ponteNatal}</div>` : ""}
                    </div>
                    <div style="margin-top:10px; padding-top:8px; border-top:1px dashed var(--border); display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                      <span class="muted" style="font-size:0.75rem;">Anjo: <strong>${ev.anjo}</strong> · Incenso: ${ev.incenso}</span>
                      <div style="display:flex; gap:6px; flex-wrap:wrap;">
                        <button type="button" class="btn btn-sm btn-ghost" data-tm-save-idx="${idx}" title="Baixar ficha completa desta janela (HTML imprimível em PDF)">💾 Salvar Card</button>
                        <button type="button" class="btn btn-sm btn-ghost" data-tm-ics-idx="${idx}">📥 Agenda (.ics)</button>
                      </div>
                    </div>
                  </div>`).join("")}
              </div>` : `<div class="guide-note" style="margin:0;">Nenhuma janela atendeu a todos os filtros neste intervalo. Tente ampliar o período para 60 ou 90 dias, relaxar a Fase/Ângulo${local.mansaoBuscaSomenteAptas ? ` ou desmarcar "Somente ✓ Aptas para Talismã" para ver também opções para Eleição/Prece` : ""}.</div>`}
          ` : `<p class="muted" style="font-size:0.84rem;">Selecione uma Mansão acima (ou clique em qualquer uma no catálogo abaixo) e aperte em <strong>Buscar Janelas da Mansão Selecionada</strong>.</p>`}
        </section>

        <!-- 5. CATÁLOGO INTERATIVO DAS 28 MANSÕES LUNARES -->
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">ENCICLOPÉDIA PRÁTICA · TODAS AS 28 MANSÕES (12°51' CADA)</span>
              <h2 class="serif-title">Catálogo Completo das 28 Mansões Lunares (${mansoesFiltradas.length})</h2>
            </div>
            <div class="subtabs">
              ${CATEGORIAS_MANSOES.map(([key, lbl]) => `
                <button type="button" class="btn btn-sm ${local.mansaoCatFiltro === key ? "btn-primary" : "btn-ghost"}" data-tm-cat="${key}">${lbl}</button>
              `).join("")}
            </div>
          </div>

          <div class="qe-grid-2">
            ${mansoesFiltradas.map((m) => `
              <div class="qe-card" style="background:var(--bg-elevated); border-left:3.5px solid ${m.natureza === "Saʿd" ? "var(--success)" : m.natureza === "Naḥs" ? "var(--danger)" : "var(--accent)"};">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; flex-wrap:wrap;">
                  <div>
                    <span class="kicker">MANSÃO #${m.numero} · ${m.faixaTropical}</span>
                    <h4 style="margin:2px 0 0; font-size:0.96rem; color:var(--text-primary);">${m.nome} — ${m.traducao}</h4>
                  </div>
                  ${pillNat(m.natureza)}
                </div>
                <div class="mansion-media" style="margin-top:8px;">
                  ${getMansionImgHTML(m.numero, m.nome)}
                  <div style="font-size:0.81rem; line-height:1.5;">
                    <p style="color:var(--text-primary); margin:0;"><strong>Favorece (Saʿd):</strong> ${m.sad}</p>
                    <p style="margin-top:3px;"><strong>Evitar (Naḥs):</strong> ${m.nahs}</p>
                    <p style="margin-top:4px; color:var(--text-primary);"><strong>Anjo:</strong> ${m.anjo} · <strong>Incenso:</strong> ${m.incenso}</p>
                    <p style="margin-top:3px;"><strong>Imagem (Picatrix):</strong> ${m.imagemPicatrix}</p>
                    <p style="margin-top:3px;"><strong>Suporte:</strong> ${m.material} · <strong>Fase:</strong> ${m.faseRecomendada}</p>
                  </div>
                </div>
                <div style="margin-top:10px; padding-top:8px; border-top:1px dashed var(--border); display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                  <span class="muted" style="font-size:0.75rem;">${m.usoPratico}</span>
                  <button type="button" class="btn btn-sm btn-primary" data-tm-pick="${m.numero}">🌙 Buscar Janelas</button>
                </div>
              </div>`).join("")}
          </div>
        </section>
      </div>`;
  }

  function renderMansoesTab(hostEl, mapaId, imagensMansoes = {}) {
    local.mansoesHost = hostEl;
    local.mansoesMapaId = mapaId;
    local.mansoesImagens = imagensMansoes || {};
    carregarCatalogoMansoes(mapaId);
  }

  /* ==========================================================================
     EVENTOS GLOBAIS
     ========================================================================== */
  function init() {
    if (local.bound) return;
    local.bound = true;

    document.addEventListener("change", (e) => {
      if (e.target.id === "elx-objetivo") local.elxObjetivo = e.target.value;
      else if (e.target.id === "elx-datahora") local.elxDataHora = e.target.value;
      else if (e.target.id === "elx-dias") local.elxDias = Number(e.target.value) || 15;
      else if (e.target.id === "elx-cruzar-natal") local.elxCruzarNatal = Boolean(e.target.checked);
      else if (e.target.id === "talx-datahora") local.talDataHora = e.target.value;
      else if (e.target.id === "talx-planeta") {
        syncTalInputsFromDOM();
        const { mapaId } = getCtx();
        if (mapaId) carregarFicha(mapaId, e.target.value);
      } else if (e.target.id === "tm-mansao-num") {
        local.mansaoBuscaNum = Number(e.target.value) || 6;
        drawMansoesTab();
      } else if (e.target.id === "tm-mansao-dias") local.mansaoBuscaDias = Number(e.target.value) || 28;
      else if (e.target.id === "tm-mansao-fase") local.mansaoBuscaFase = e.target.value;
      else if (e.target.id === "tm-mansao-angulo") local.mansaoBuscaAngulo = e.target.value;
      else if (e.target.id === "tm-mansao-ordem") local.mansaoBuscaOrdem = e.target.value;
      else if (e.target.id === "tm-mansao-somente-aptas") local.mansaoBuscaSomenteAptas = Boolean(e.target.checked);
      else if (e.target.id === "tm-val-datahora") local.mansaoValDataHora = e.target.value;
      else if (e.target.id === "tm-val-num") local.mansaoValNum = e.target.value;
    });

    document.addEventListener("input", (e) => {
      if (e.target.id === "elx-datahora") local.elxDataHora = e.target.value;
      else if (e.target.id === "talx-datahora") local.talDataHora = e.target.value;
      else if (e.target.id === "tm-val-datahora") local.mansaoValDataHora = e.target.value;
      else if (e.target.id === "tm-prece-pedido") {
        local.mansaoPrecePedido = e.target.value;
        const mansoes = local.mansoesCatalogo?.mansoes || [];
        const mansaoSel = mansoes.find((m) => Number(m.numero) === Number(local.mansaoBuscaNum)) || mansoes[5];
        const span = document.getElementById("tm-prece-pedido-span");
        if (span) {
          span.textContent = local.mansaoPrecePedido.trim() || formatDefaultPedido(mansaoSel?.sad);
        }
      }
    });

    document.addEventListener("click", async (e) => {
      const { mapaId } = getCtx();
      if (!mapaId) return;

      const catBtn = e.target.closest("[data-tm-cat]");
      if (catBtn) {
        local.mansaoCatFiltro = catBtn.dataset.tmCat;
        drawMansoesTab();
        return;
      }

      const pickBtn = e.target.closest("[data-tm-pick]");
      if (pickBtn) {
        local.mansaoBuscaNum = Number(pickBtn.dataset.tmPick) || 6;
        const sec = document.getElementById("tm-buscador-section");
        if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
        await executarBuscaMansao(local.mansoesMapaId || mapaId);
        return;
      }

      const icsBtn = e.target.closest("[data-tm-ics-idx]");
      if (icsBtn && Array.isArray(local.mansaoResultados)) {
        const ev = local.mansaoResultados[Number(icsBtn.dataset.tmIcsIdx)];
        if (ev) exportMansionICS(ev);
        return;
      }

      const saveCardBtn = e.target.closest("[data-tm-save-idx]");
      if (saveCardBtn && Array.isArray(local.mansaoResultados)) {
        const ev = local.mansaoResultados[Number(saveCardBtn.dataset.tmSaveIdx)];
        if (ev) downloadMansionCard(ev);
        return;
      }

      if (e.target.id === "btn-tm-val-save-card" && local.mansaoValRes) {
        downloadMansionCard(local.mansaoValRes);
        return;
      }

      if (e.target.id === "btn-tm-val-ics" && local.mansaoValRes) {
        exportMansionICS(local.mansaoValRes);
        return;
      }

      if (e.target.id === "btn-tm-copy-prece") {
        const mansoes = local.mansoesCatalogo?.mansoes || [];
        const mansaoSel = mansoes.find((m) => Number(m.numero) === Number(local.mansaoBuscaNum)) || mansoes[5];
        if (mansaoSel) {
          const pedido = local.mansaoPrecePedido.trim() || formatDefaultPedido(mansaoSel.sad);
          const texto = buildDynamicPrayerPlainText(mansaoSel.numero, mansaoSel.nome, mansaoSel.anjo, pedido);
          copyTextWithFeedback(texto, e.target);
        }
        return;
      }

      if (e.target.id === "btn-tm-copy-prece-val" && local.mansaoValRes) {
        const v = local.mansaoValRes;
        const mansoes = local.mansoesCatalogo?.mansoes || [];
        const mObj = mansoes.find((m) => Number(m.numero) === Number(v.mansaoNum));
        const pedido = local.mansaoPrecePedido.trim() || formatDefaultPedido(v.proposito);
        const texto = buildDynamicPrayerPlainText(v.mansaoNum, mObj?.nome || v.mansao, v.anjo, pedido);
        copyTextWithFeedback(texto, e.target);
        return;
      }

      if (e.target.id === "btn-tm-validar") {
        await executarValidacaoMansao(local.mansoesMapaId || mapaId);
        return;
      }

      if (e.target.id === "btn-tm-buscar") {
        await executarBuscaMansao(local.mansoesMapaId || mapaId);
        return;
      }

      if (e.target.id === "btn-elx-auditar") {
        syncElxInputsFromDOM();
        const dtIso = new Date(local.elxDataHora).toISOString();
        local.loadingElx = true;
        renderEleicoesExtra();
        const res = await fetch(`/api/mapas/${encodeURIComponent(mapaId)}/eleicoes-extra/auditar`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            objetivo: local.elxObjetivo,
            dataHora: dtIso,
            cruzarNatal: local.elxCruzarNatal
          })
        });
        local.auditRes = res.ok ? await res.json() : null;
        local.loadingElx = false;
        renderEleicoesExtra();
        return;
      }

      if (e.target.id === "btn-elx-buscar") {
        syncElxInputsFromDOM();
        local.loadingElx = true;
        renderEleicoesExtra();
        const res = await fetch(`/api/mapas/${encodeURIComponent(mapaId)}/eleicoes-extra/buscar`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            objetivo: local.elxObjetivo,
            dias: local.elxDias,
            cruzarNatal: local.elxCruzarNatal
          })
        });
        local.topRes = res.ok ? await res.json() : [];
        local.loadingElx = false;
        renderEleicoesExtra();
        return;
      }

      if (e.target.id === "btn-talx-validar") {
        syncTalInputsFromDOM();
        const dtIso = new Date(local.talDataHora).toISOString();
        local.loadingTal = true;
        renderTalismasExtra();
        const res = await fetch(`/api/mapas/${encodeURIComponent(mapaId)}/talismas-extra/validar`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            planeta: local.planetaFicha || "Vênus",
            dataHora: dtIso
          })
        });
        local.talValRes = res.ok ? await res.json() : null;
        local.loadingTal = false;
        renderTalismasExtra();
      }
    });

    const main = document.getElementById("main-content");
    if (!main) return;
    const obs = new MutationObserver(() => {
      const { tab, mapaId } = getCtx();
      if (tab === "eleicoes" && mapaId && !document.getElementById("el-extra-host")) {
        renderEleicoesExtra();
      } else if (tab === "talismas" && mapaId && !document.getElementById("tal-mansoes-tab-host") && !document.getElementById("tal-extra-host")) {
        if (!local.ficha) carregarFicha(mapaId, local.planetaFicha);
        else renderTalismasExtra();
      }
    });
    obs.observe(main, { childList: true });
  }

  /* ==========================================================================
     RODA EM TEMPO REAL DAS 28 MANSÕES LUNARES ÁRABES (AVANÇAR / VOLTAR TEMPO)
     ========================================================================== */
  const wheelState = {
    mapaId: null,
    hostEl: null,
    dataIso: null,
    stepMinutes: 60, // 5, 15, 60, 360, 1440, 10080
    loading: false,
    dados: null
  };

  async function carregarMansoesWheel(mapaId, dataIso = null) {
    if (!mapaId) return;
    wheelState.mapaId = mapaId;
    wheelState.dataIso = dataIso || new Date().toISOString();
    wheelState.loading = true;
    drawMansoesWheel();
    try {
      const res = await fetch(`/api/mapas/${encodeURIComponent(mapaId)}/talismas-extra/mansoes/wheel?data=${encodeURIComponent(wheelState.dataIso)}`);
      wheelState.dados = res.ok ? await res.json() : null;
    } catch (err) {
      console.error("[MansoesWheel]", err);
      wheelState.dados = null;
    }
    wheelState.loading = false;
    drawMansoesWheel();
  }

  function drawMansoesWheel() {
    const el = wheelState.hostEl;
    if (!el) return;
    const d = wheelState.dados;
    const theme = window.State?.theme || "dark";

    if (wheelState.loading && !d) {
      el.innerHTML = `<section class="card col-12"><p class="muted">Carregando Roda em Tempo Real das 28 Mansões Lunares Árabes...</p></section>`;
      return;
    }
    if (!d) {
      el.innerHTML = "";
      return;
    }

    const svg = window.ChartWheel?.buildLunarMansionsWheelSVG
      ? window.ChartWheel.buildLunarMansionsWheelSVG(d, { theme, size: 540 })
      : `<p class="muted">Atualize chart-wheel.js para exibir a roda das 28 Mansões Lunares.</p>`;

    const m = d.mansao || {};
    const av = d.avaliacao || {};
    const lua = d.planetas?.Lua || {};

    el.innerHTML = `
      <section class="card col-12" id="tal-mansoes-wheel-card">
        <div class="card-header">
          <div>
            <span class="kicker">MANĀZIL AL-QAMAR · RODA EM TEMPO REAL DAS 28 MANSÕES LUNARES</span>
            <h2 class="serif-title">Mansão #${m.numero} ${m.nome} (${m.traducao || ""}) — ${d.dataLocalBR}</h2>
          </div>
          <span class="pill ${av.aptoTalisma ? "pill-ok" : "pill-warn"}">${av.statusLabel || m.natureza} (${av.score ?? "—"}%)</span>
        </div>

        <div class="wheel-deck-grid">
          <div class="wheel-stage">
            <div style="max-width:520px; width:100%; margin:0 auto;">
              ${svg}
            </div>
          </div>
          <div class="wheel-side-stack">
            <div class="wheel-control-panel">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                <span class="kicker">NAVEGAÇÃO NO TEMPO &amp; DATA</span>
                <span class="muted" style="font-size:0.74rem;">${d.cidade || "Local"} · UTC${d.fusoHorario || "-03:00"}</span>
              </div>
              <div class="wheel-dt-row">
                <input type="datetime-local" id="mw-datetime" value="${d.dataLocalInput || ""}" aria-label="Data e horário da Roda das Mansões" />
                <button type="button" class="btn btn-sm btn-primary" id="btn-mw-ir">Ir para data</button>
              </div>
              <div class="wheel-nav-row">
                <select id="mw-step" aria-label="Passo de avanço ou retrocesso">
                  <option value="5" ${wheelState.stepMinutes === 5 ? "selected" : ""}>5 min</option>
                  <option value="15" ${wheelState.stepMinutes === 15 ? "selected" : ""}>15 min</option>
                  <option value="60" ${wheelState.stepMinutes === 60 ? "selected" : ""}>1 hora</option>
                  <option value="360" ${wheelState.stepMinutes === 360 ? "selected" : ""}>6 horas</option>
                  <option value="1440" ${wheelState.stepMinutes === 1440 ? "selected" : ""}>1 dia</option>
                  <option value="10080" ${wheelState.stepMinutes === 10080 ? "selected" : ""}>7 dias</option>
                </select>
                <button type="button" class="btn btn-sm btn-ghost" id="btn-mw-prev">◀ Voltar</button>
                <button type="button" class="btn btn-sm btn-primary" id="btn-mw-now">⏱ Agora</button>
                <button type="button" class="btn btn-sm btn-ghost" id="btn-mw-next">Avançar ▶</button>
              </div>
            </div>

            <div class="qe-card" style="background:var(--bg-elevated);">
              <span class="kicker">LEITURA DO INSTANTE SELECIONADO</span>
              <div class="wheel-kpi-grid">
                <div class="wheel-kpi-item"><span>Lua &amp; Fase</span><strong>${lua.formatado || av.posicaoLua || "—"} · ${av.faseLua || "—"}</strong></div>
                <div class="wheel-kpi-item"><span>ASC / MC</span><strong>${d.angulos?.asc?.formatado || "—"} · ${d.angulos?.mc?.formatado || "—"}</strong></div>
                <div class="wheel-kpi-item"><span>Hora &amp; Velocidade</span><strong>${av.horaRegente || "—"} · ${av.velLua || "—"}°/dia</strong></div>
                <div class="wheel-kpi-item"><span>Anjo &amp; Restante</span><strong>${m.anjo || "—"} · ~${d.horasRestantes ?? "—"}h (#${d.proximaMansao?.numero || ""})</strong></div>
              </div>
              <p style="font-size:0.81rem; margin-top:10px; color:var(--text-primary);"><strong>Favorece (Saʿd):</strong> ${m.sad || "—"}</p>
              <p style="font-size:0.79rem; margin-top:4px;" class="muted"><strong>Evitar (Naḥs):</strong> ${m.nahs || "—"}</p>
              <p style="font-size:0.79rem; margin-top:4px; color:var(--text-primary);"><strong>Incenso:</strong> ${m.incenso || "—"} · <strong>Material:</strong> ${m.material || "—"}</p>
            </div>
          </div>
        </div>
      </section>`;

    el.querySelector("#mw-step")?.addEventListener("change", (e) => {
      wheelState.stepMinutes = Number(e.target.value) || 60;
    });
    el.querySelector("#btn-mw-ir")?.addEventListener("click", () => {
      const val = el.querySelector("#mw-datetime")?.value;
      if (!val) return;
      carregarMansoesWheel(wheelState.mapaId, new Date(val).toISOString());
    });
    el.querySelector("#btn-mw-prev")?.addEventListener("click", () => {
      const baseMs = wheelState.dataIso ? new Date(wheelState.dataIso).getTime() : Date.now();
      carregarMansoesWheel(wheelState.mapaId, new Date(baseMs - wheelState.stepMinutes * 60000).toISOString());
    });
    el.querySelector("#btn-mw-next")?.addEventListener("click", () => {
      const baseMs = wheelState.dataIso ? new Date(wheelState.dataIso).getTime() : Date.now();
      carregarMansoesWheel(wheelState.mapaId, new Date(baseMs + wheelState.stepMinutes * 60000).toISOString());
    });
    el.querySelector("#btn-mw-now")?.addEventListener("click", () => {
      carregarMansoesWheel(wheelState.mapaId, new Date().toISOString());
    });
  }

  function renderMansoesWheel(hostEl, mapaId) {
    wheelState.hostEl = hostEl;
    if (!mapaId) return;
    if (wheelState.mapaId !== mapaId || !wheelState.dados) {
      carregarMansoesWheel(mapaId, new Date().toISOString());
    } else {
      drawMansoesWheel();
    }
  }

  window.addEventListener("DOMContentLoaded", init);
  return { renderEleicoesExtra, renderTalismasExtra, renderMansoesTab, renderMansoesWheel };
})();