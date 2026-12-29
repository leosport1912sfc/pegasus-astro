/**
 * engine/lunar-return.js
 * Revolução Lunar Mensal (al-Taḥwīl al-Shahrī — Abū Maʿshar / Al-Bīrūnī)
 * Calcula o instante exato em que a Lua retorna à longitude natal na janela do mês consultado,
 * avalia qual casa natal ascende no mês, onde cai o Senhor do Ano na Revolução Lunar,
 * planetas angulares, sobreposições natais e retorna os dados para Roda SVG / Roda Dupla.
 */

const Astronomy = require("astronomy-engine");
const { calculateChartPositions, norm360, getPlanetLon } = require("./ephemeris");
const { analyzeTraditionalChart, SIGNS, decomposeLon } = require("./traditional");
const { angularDiff, parseOffsetMin, fmtLocalDateBR, fmtLocalHHMM } = require("./today");

const HOUSE_THEMES_RL = {
  1: "identidade, saúde física, iniciativa pessoal e visibilidade direta",
  2: "finanças próprias, ganhos, gestão de recursos e patrimônio móvel",
  3: "estudos práticos, comunicação, mensagens, irmãos e deslocamentos curtos",
  4: "lar, família, raízes, imóveis e assuntos privados",
  5: "criatividade, romances, prazeres, filhos e projetos autorais",
  6: "rotina de trabalho, serviço técnico, organização diária e saúde preventiva",
  7: "relacionamentos, parcerias, casamento, contratos e acordos abertos",
  8: "recursos compartilhados, finanças conjuntas, impostos e transições",
  9: "estudos superiores, concursos, leis, filosofia, fé e viagens longas",
  10: "carreira, ofício, autoridade, chefias e reputação pública",
  11: "amizades fiéis, redes de apoio, grupos e frutos financeiros da carreira",
  12: "recolhimento, bastidores, descanso, revisão silenciosa e vida interior"
};


const PLANET_PROFILES_RL = {
  Sol: {
    essencia: "clareza de propósito, vitalidade, autoridade e visibilidade",
    conj: "ilumina diretamente o assunto com franqueza, protagonismo e foco consciente, retirando ambiguidades",
    harm: "favorece reconhecimento natural, alinhamento com lideranças, confiança e fluidez nas iniciativas",
    tens: "expõe divergências de vontade ou cobranças de responsabilidade, pedindo equilíbrio entre firmeza e diplomacia"
  },
  Mercúrio: {
    essencia: "comunicação, raciocínio prático, contratos, estudos e deslocamentos",
    conj: "concentra mensagens, negociações, decisões técnicas e troca intensa de informações",
    harm: "facilita acordos claros, conversas produtivas, aprendizado rápido e resolução ágil de pendências",
    tens: "sinaliza ruídos de comunicação, sobrecarga mental ou revisões de documentos e prazos, exigindo checagem cuidadosa"
  },
  Vênus: {
    essencia: "afeto, concórdia, prazer, diplomacia e valorização material",
    conj: "traz encanto, receptividade emocional, gestos de carinho e abertura para encontros ou acordos harmoniosos",
    harm: "promove leveza no convívio, boa vontade mútua, ganhos suaves e reconciliações espontâneas",
    tens: "evidencia desejos desalinhados ou expectativas afetivas e financeiras que pedem diálogo sincero e ajuste de limites"
  },
  Marte: {
    essencia: "iniciativa direta, coragem, energia física, corte e determinação",
    conj: "acelera o ritmo dos acontecimentos com impulso vigoroso e atitude incisiva — excelente para destravar ações, desde que se evite a pressa",
    harm: "canaliza energia de forma produtiva, dando disposição física, objetividade e coragem para resolver desafios práticos",
    tens: "eleva a impaciência, o desgaste ou o risco de atritos diretos, pedindo domínio emocional e estratégia antes de reagir"
  },
  Júpiter: {
    essencia: "expansão, proteção, generosidade, boa fortuna e visão ampla",
    conj: "amplia oportunidades, trazendo amparo, otimismo realista e abertura de caminhos concretos",
    harm: "favorece crescimento sustentável, apoio de aliados, soluções benéficas e sensação de confiança no futuro",
    tens: "pede atenção a excessos, promessas acima da medida ou dispersão de recursos, mantendo os pés no chão"
  },
  Saturno: {
    essencia: "estrutura, disciplina, responsabilidade, limites e consolidação de longo prazo",
    conj: "impõe seriedade, foco em deveres e necessidade de amadurecimento prático, consolidando o que tem base sólida",
    harm: "sustenta estabilidade, constância, planejamento realista e frutos duradouros obtidos pelo esforço paciente",
    tens: "traz atrasos instrutivos, cobranças formais ou restrições temporárias que testam a paciência e exigem organização rigorosa"
  }
};

function describeTargetMeaningRL(alvoNome) {
  const s = String(alvoNome || "")
    .toLowerCase()
    .replace(/da revolu[çc][ãa]o solar/g, "")
    .replace(/da revolu[çc][ãa]o lunar/g, "")
    .trim();
  if (s.includes("ascendente") || /\basc\b/.test(s)) {
    return "a identidade, a presença física, a iniciativa pessoal e o direcionamento direto do nativo";
  }
  if (s.includes("meio do céu") || /\bmc\b/.test(s)) {
    return "a carreira, a reputação pública, a autoridade e a concretização de metas visíveis";
  }
  if (s.includes("descendente") || /\bdsc\b/.test(s)) {
    return "os relacionamentos, as parcerias formais, os encontros e a resposta direta do outro";
  }
  if (s.includes("fundo do céu") || /\bic\b/.test(s)) {
    return "o lar, as raízes familiares, a intimidade e a segurança emocional privada";
  }
  if (s.includes("fortuna")) {
    return "o Lote da Fortuna (Sahm al-Saʿāda), regendo o bem-estar físico, o fluxo cotidiano e as circunstâncias materiais";
  }
  if (s.includes("espírito") || s.includes("espirito")) {
    return "o Lote do Espírito (Sahm al-Ghayb), ligado às escolhas conscientes, à vocação e à iniciativa intelectual";
  }
  if (s.includes("casamento")) {
    return "o Lote do Casamento (Sahm al-Tazwīj), ativando temas de compromisso, alianças e definições afetivas";
  }
  if (/\blua\b/.test(s)) return "a Lua, eixo da sensibilidade emocional, do corpo e da rotina diária";
  if (/\bsol\b/.test(s)) return "o Sol, centro de propósito, clareza, vitalidade e reconhecimento";
  if (s.includes("mercúrio")) return "Mercúrio, regente de diálogos, estudos, escritos, contratos e decisões racionais";
  if (s.includes("vênus")) return "Vênus, significador natural do amor, da harmonia, dos encontros e da estética";
  if (s.includes("marte")) return "Marte, motor da ação decisiva, da coragem, da paixão e dos cortes necessários";
  if (s.includes("júpiter")) return "Júpiter, o Grande Benéfico, portador de expansão, boa vontade e abertura de portas";
  if (s.includes("saturno")) return "Saturno, princípio de estrutura, compromisso maduro, disciplina e consolidação";
  return "um ponto estrutural relevante do mapa";
}

function describeSobreposicaoRL(origemTipo, origemNome, origemFmt, alvoNome, alvoOrigem, orb) {
  const alvoDesc = describeTargetMeaningRL(alvoNome);
  const contextoOrigem = alvoOrigem === "Solar"
    ? "sincronizando diretamente o relógio mensal com a promessa anual da Revolução Solar vigente"
    : alvoOrigem === "Natal (Lote)"
      ? "despertando de forma concreta um lote árabe estrutural do mapa de nascimento"
      : "ativando diretamente uma promessa estrutural do mapa natal ao longo destas quatro semanas";

  if (origemTipo === "ASC") {
    return `ASC da Revolução Lunar (${origemFmt}) ☌ ${alvoNome} (orbe ${orb.toFixed(1)}°) — O horizonte do mês pousa exatamente sobre ${alvoDesc}, ${contextoOrigem}. Funciona como gatilho imediato de visibilidade e acontecimentos práticos nessa área.`;
  }
  if (origemTipo === "MC") {
    return `MC da Revolução Lunar (${origemFmt}) ☌ ${alvoNome} (orbe ${orb.toFixed(1)}°) — O ponto culminante do mês destaca ${alvoDesc}, ${contextoOrigem}. Traz decisões objetivas, exposição pública e cobrança por resultados concretos.`;
  }
  const prof = PLANET_PROFILES_RL[origemNome];
  const acaoPlaneta = prof
    ? `trazendo ${prof.essencia} diretamente sobre ${alvoDesc}`
    : `ativando diretamente ${alvoDesc}`;
  return `${origemNome} da Revolução Lunar (${origemFmt}) ☌ ${alvoNome} (orbe ${orb.toFixed(1)}°) — ${origemNome} atua como mensageiro concreto do ciclo, ${acaoPlaneta}, ${contextoOrigem}.`;
}

function toLocalParts(dateObj, fusoStr = "-03:00") {
  const offMin = parseOffsetMin(fusoStr);
  const d = new Date(dateObj.getTime() + offMin * 60000);
  const pad = (n) => String(n).padStart(2, "0");
  return {
    dataNascimento: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`,
    horaNascimento: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`,
    dataBR: fmtLocalDateBR(dateObj, offMin),
    horaBR: fmtLocalHHMM(dateObj, offMin)
  };
}

/**
 * Localiza o instante exato da Revolução Lunar vigente para refDate
 * (último retorno lunar <= refDate, garantindo que refDate esteja dentro do ciclo mensal de ~27,3 dias).
 */
function findActiveLunarReturnDate(luaNatalLon, refDate) {
  const refMs = refDate.getTime();
  const startMs = refMs - 29 * 86400000;
  const stepMs = 6 * 3600000;

  const signedDiff = (ms) => {
    const lon = getPlanetLon("Moon", Astronomy.MakeTime(new Date(ms)));
    return ((lon - luaNatalLon + 540) % 360) - 180;
  };

  let lastHit = null;
  let prevMs = startMs;
  let prevD = signedDiff(prevMs);

  for (let ms = startMs + stepMs; ms <= refMs + stepMs; ms += stepMs) {
    const curD = signedDiff(ms);
    if (prevD <= 0 && curD >= 0 && Math.abs(curD - prevD) < 90) {
      let lo = prevMs;
      let hi = ms;
      for (let i = 0; i < 16; i++) {
        const mid = (lo + hi) / 2;
        if (signedDiff(mid) < 0) lo = mid;
        else hi = mid;
      }
      const exactMs = (lo + hi) / 2;
      if (exactMs <= refMs + 60000) {
        lastHit = new Date(exactMs);
      }
    }
    prevMs = ms;
    prevD = curD;
  }

  return lastHit || new Date(refMs);
}

function findNextLunarReturnDate(luaNatalLon, currentRlDate) {
  const startMs = currentRlDate.getTime() + 24 * 86400000;
  const endMs = currentRlDate.getTime() + 30 * 86400000;
  const stepMs = 6 * 3600000;

  const signedDiff = (ms) => {
    const lon = getPlanetLon("Moon", Astronomy.MakeTime(new Date(ms)));
    return ((lon - luaNatalLon + 540) % 360) - 180;
  };

  let prevMs = startMs;
  let prevD = signedDiff(prevMs);

  for (let ms = startMs + stepMs; ms <= endMs; ms += stepMs) {
    const curD = signedDiff(ms);
    if (prevD <= 0 && curD >= 0 && Math.abs(curD - prevD) < 90) {
      let lo = prevMs;
      let hi = ms;
      for (let i = 0; i < 14; i++) {
        const mid = (lo + hi) / 2;
        if (signedDiff(mid) < 0) lo = mid;
        else hi = mid;
      }
      return new Date((lo + hi) / 2);
    }
    prevMs = ms;
    prevD = curD;
  }
  return new Date(currentRlDate.getTime() + 27.32166 * 86400000);
}


/**
 * Calcula a Cronologia Interna do Mês Lunar (~27,3 dias):
 * identifica os instantes exatos em que a Lua em trânsito passa pelos 4 ângulos da RL
 * (ASC, MC, DSC, IC) ou ativa por conjunção (0°), quadratura (90°) ou oposição (180°)
 * os planetas em destaque naquela Revolução Lunar (Regente do Mês, Senhor do Ano e Angulares).
 */
function buildLunarInternalChronology(rlDate, nextRlDate, chartRL, regAscRL, senhorAno, angularesRL, ascRLNaCasaNatal, fuso = "-03:00") {
  const startMs = rlDate.getTime() + 60000; // evita repetir o instante exato de abertura
  const endMs = nextRlDate.getTime() - 60000;
  const stepMs = 4 * 3600000; // 4h (~2,2° da Lua por passo — sem risco de pular cruzamento)
  const offMin = parseOffsetMin(fuso);

  // Pré-amostragem da longitude lunar ao longo do mês para performance
  const samples = [];
  for (let ms = startMs; ms <= endMs; ms += stepMs) {
    samples.push({ ms, lon: getPlanetLon("Moon", Astronomy.MakeTime(new Date(ms))) });
  }
  if (!samples.length || samples[samples.length - 1].ms < endMs) {
    samples.push({ ms: endMs, lon: getPlanetLon("Moon", Astronomy.MakeTime(new Date(endMs))) });
  }

  const findExactCrossings = (targetLon) => {
    const tLon = norm360(targetLon);
    const sDiff = (lon) => ((lon - tLon + 540) % 360) - 180;
    const hits = [];
    for (let i = 1; i < samples.length; i++) {
      const p0 = samples[i - 1];
      const p1 = samples[i];
      const d0 = sDiff(p0.lon);
      const d1 = sDiff(p1.lon);
      if (d0 <= 0 && d1 >= 0 && Math.abs(d1 - d0) < 90) {
        let lo = p0.ms;
        let hi = p1.ms;
        for (let k = 0; k < 14; k++) {
          const mid = (lo + hi) / 2;
          const mLon = getPlanetLon("Moon", Astronomy.MakeTime(new Date(mid)));
          if (sDiff(mLon) < 0) lo = mid;
          else hi = mid;
        }
        hits.push((lo + hi) / 2);
      }
    }
    return hits;
  };

  const eventos = [];
  const ascLon = norm360(chartRL.angulos.asc.lon);
  const mcLon = norm360(chartRL.angulos.mc.lon);
  const dscLon = norm360(chartRL.angulos.dsc?.lon ?? (ascLon + 180));
  const icLon = norm360(chartRL.angulos.ic?.lon ?? (mcLon + 180));

  const temaCasaAscNatal = HOUSE_THEMES_RL[ascRLNaCasaNatal] || "os assuntos centrais do mês";
  const angulosAlvo = [
    {
      nome: "Ascendente (ASC)",
      sigla: "ASC",
      lon: ascLon,
      leitura: `A Lua em trânsito cruza o Ascendente da Revolução Lunar (${decomposeLon(ascLon).formatado}), ativando com força imediata a Casa ${ascRLNaCasaNatal} natal (${temaCasaAscNatal}). Dia de destaque pessoal, iniciativa direta e maior sensibilidade para colocar em movimento a pauta central do ciclo.`
    },
    {
      nome: "Meio do Céu (MC)",
      sigla: "MC",
      lon: mcLon,
      leitura: `A Lua em trânsito culmina sobre o Meio do Céu da Revolução Lunar (${decomposeLon(mcLon).formatado}), trazendo visibilidade pública, cobrança por posicionamento objetivo e desdobramentos concretos ligados à carreira, à autoridade ou às metas mais expostas do mês.`
    },
    {
      nome: "Descendente (DSC)",
      sigla: "DSC",
      lon: dscLon,
      leitura: `A Lua em trânsito toca o Descendente da Revolução Lunar (${decomposeLon(dscLon).formatado}), voltando o foco do dia para o outro: momento propício para encontros, conversas francas, negociações, respostas de parceiros ou definições relacionais.`
    },
    {
      nome: "Fundo do Céu (IC)",
      sigla: "IC",
      lon: icLon,
      leitura: `A Lua em trânsito alcança o Fundo do Céu da Revolução Lunar (${decomposeLon(icLon).formatado}), direcionando a atenção para a vida privada, o lar, a família e o recolhimento necessário para consolidar bases emocionais ou encerrar pendências íntimas.`
    }
  ];

  for (const ang of angulosAlvo) {
    for (const hitMs of findExactCrossings(ang.lon)) {
      const dt = new Date(hitMs);
      eventos.push({
        timestamp: hitMs,
        dataBR: fmtLocalDateBR(dt, offMin),
        horaBR: fmtLocalHHMM(dt, offMin),
        tipo: "angulo",
        aspecto: "Conjunção",
        simbolo: "☌",
        alvo: `${ang.nome} da RL`,
        papel: "Ângulo da RL",
        prioridade: "alta",
        prioridadeLabel: "★ Gatilho Prioritário",
        luaPos: decomposeLon(ang.lon).formatado,
        descricao: ang.leitura
      });
    }
  }

  // Planetas em destaque na RL (Regente do Mês, Senhor do Ano e Planetas Angulares)
  const destaqueMap = new Map();
  const addDestaque = (nome, papel) => {
    if (!nome || nome === "Lua") return;
    const pObj = chartRL.planetas[nome];
    if (!pObj) return;
    if (!destaqueMap.has(nome)) {
      destaqueMap.set(nome, { nome, lon: norm360(pObj.lon), formatado: pObj.formatado, casaRL: pObj.house, papeis: [papel] });
    } else {
      const cur = destaqueMap.get(nome);
      if (!cur.papeis.includes(papel)) cur.papeis.push(papel);
    }
  };

  addDestaque(regAscRL, "Regente do Mês");
  addDestaque(senhorAno, "Senhor do Ano");
  for (const p of (angularesRL || [])) {
    addDestaque(p.nome, `Angular (C.${p.casaRL})`);
  }

  const aspectosDef = [
    { offset: 0, nome: "Conjunção", simbolo: "☌", modo: "conj", resumoModo: "unindo-se diretamente ao planeta em destaque para disparar acontecimentos concretos" },
    { offset: 90, nome: "Quadratura", simbolo: "□", modo: "tens", resumoModo: "criando um ponto de inflexão que exige ajuste prático, escolha objetiva ou superação de entraves" },
    { offset: 180, nome: "Oposição", simbolo: "☍", modo: "tens", resumoModo: "trazendo culminação visível, espelhamento por terceiros ou definição clara de limites" },
    { offset: 270, nome: "Quadratura", simbolo: "□", modo: "tens", resumoModo: "criando um ponto de inflexão que exige ajuste prático, escolha objetiva ou superação de entraves" }
  ];

  for (const pl of destaqueMap.values()) {
    const papelStr = pl.papeis.join(" · ");
    const prof = PLANET_PROFILES_RL[pl.nome];
    const temaCasaPl = HOUSE_THEMES_RL[pl.casaRL] || "esta área do mapa";
    for (const asp of aspectosDef) {
      const targetLon = norm360(pl.lon + asp.offset);
      for (const hitMs of findExactCrossings(targetLon)) {
        const dt = new Date(hitMs);
        const isMalefico = pl.nome === "Marte" || pl.nome === "Saturno";
        const isCautela = isMalefico && asp.modo === "tens";
        const isAlta = asp.modo === "conj";
        const prioridade = isAlta ? "alta" : (isCautela ? "cautela" : "media");
        const prioridadeLabel = isAlta
          ? "★ Gatilho Prioritário"
          : (isCautela ? "⚠ Filtro de Cautela" : "Movimento Secundário");
        const efeitoPlaneta = prof ? (asp.modo === "conj" ? prof.conj : prof.tens) : "ativa de forma objetiva os temas deste planeta";
        const notaCautela = isCautela
          ? " Funciona principalmente como filtro de cautela: dia para evitar pressa, cobranças ou pressão direta."
          : "";
        eventos.push({
          timestamp: hitMs,
          dataBR: fmtLocalDateBR(dt, offMin),
          horaBR: fmtLocalHHMM(dt, offMin),
          tipo: "planeta",
          aspecto: asp.nome,
          simbolo: asp.simbolo,
          alvo: `${pl.nome} da RL (C.${pl.casaRL})`,
          papel: papelStr,
          prioridade,
          prioridadeLabel,
          luaPos: decomposeLon(targetLon).formatado,
          descricao: `A Lua em trânsito (${decomposeLon(targetLon).formatado}) forma ${asp.nome} (${asp.simbolo}) com ${pl.nome} da RL (${pl.formatado}, ${papelStr}), ${asp.resumoModo}. Em sua Casa ${pl.casaRL} da RL (${temaCasaPl}), esse contato ${efeitoPlaneta}.${notaCautela}`
        });
      }
    }
  }

  eventos.sort((a, b) => a.timestamp - b.timestamp);

  // Deduplicação editorial: mantém o parágrafo completo na 1ª ocorrência de cada planeta no mês
  // e usa variações curtas e objetivas nos pontos de inflexão seguintes ao mesmo planeta
  const seenPlanetCount = new Map();
  for (const ev of eventos) {
    if (ev.tipo !== "planeta") continue;
    const prevCount = seenPlanetCount.get(ev.alvo) || 0;
    seenPlanetCount.set(ev.alvo, prevCount + 1);
    if (prevCount >= 1) {
      const ord = prevCount + 1;
      const isConj = ev.aspecto === "Conjunção";
      const isCaut = ev.prioridade === "cautela";
      if (isConj) {
        ev.descricao = `Culminação direta (${ord}º contato do ciclo) com ${ev.alvo}: a Lua em ${ev.luaPos} forma Conjunção (${ev.simbolo}), disparando de modo objetivo os temas deste planeta (${ev.papel}).`;
      } else if (isCaut) {
        ev.descricao = `${ord}º ponto de inflexão com ${ev.alvo}: a Lua em ${ev.luaPos} (${ev.aspecto} ${ev.simbolo}) reforça o filtro de cautela — evite pressa, cobranças ou pressão direta.`;
      } else {
        ev.descricao = `${ord}º ponto de inflexão com ${ev.alvo}: a Lua em ${ev.luaPos} forma ${ev.aspecto} (${ev.simbolo}), pedindo ajuste prático e equilíbrio nos temas de ${ev.papel}.`;
      }
    }
  }

  try {
    const { sanitizeAstroText } = require("./texts");
    if (typeof sanitizeAstroText === "function") {
      for (const ev of eventos) {
        if (ev.descricao) ev.descricao = sanitizeAstroText(ev.descricao);
        if (ev.leitura) ev.leitura = sanitizeAstroText(ev.leitura);
      }
    }
  } catch (_) {}
  return eventos;
}


/**
 * Calcula os aspectos aplicativos e separativos da Lua no instante da Revolução Lunar
 * com os demais 6 planetas tradicionais (orbe <= 7°).
 * - Separativos: o que já vem acontecendo / impulso recente.
 * - Aplicativos: o que se desenrola nas próximas semanas do ciclo lunar.
 */
function computeLunarReturnMoonAspects(rlDate, chartRL) {
  const lua = chartRL.planetas.Lua;
  if (!lua) return { aplicativos: [], separativos: [] };

  const bodyMap = {
    Sol: "Sun",
    Mercúrio: "Mercury",
    Vênus: "Venus",
    Marte: "Mars",
    Júpiter: "Jupiter",
    Saturno: "Saturn"
  };

  const aspectDefs = [
    { angle: 0, nome: "Conjunção", simbolo: "☌" },
    { angle: 60, nome: "Sextil", simbolo: "⚹" },
    { angle: 90, nome: "Quadratura", simbolo: "□" },
    { angle: 120, nome: "Trígono", simbolo: "△" },
    { angle: 180, nome: "Oposição", simbolo: "☍" }
  ];

  const tPlus1h = Astronomy.MakeTime(new Date(rlDate.getTime() + 3600000));
  const luaNext = getPlanetLon("Moon", tPlus1h);

  const aplicativos = [];
  const separativos = [];

  for (const [nome, astroBody] of Object.entries(bodyMap)) {
    const p = chartRL.planetas[nome];
    if (!p) continue;
    const diffNow = angularDiff(lua.lon, p.lon);
    const pNext = getPlanetLon(astroBody, tPlus1h);
    const diffNext = angularDiff(luaNext, pNext);

    for (const asp of aspectDefs) {
      const orbNow = Math.abs(diffNow - asp.angle);
      if (orbNow <= 7.0) {
        const orbNext = Math.abs(diffNext - asp.angle);
        const isAplicativo = orbNext < orbNow;
        const prof = PLANET_PROFILES_RL[nome];
        const temaCasaP = HOUSE_THEMES_RL[p.house] || "assuntos desta casa";
        const qualidade = asp.angle === 0 ? "conj" : (asp.angle === 60 || asp.angle === 120 ? "harm" : "tens");
        const efeito = prof ? prof[qualidade] : "movimenta os assuntos ligados a este planeta";
        const sentidoFase = isAplicativo
          ? "Aspecto aplicativo (em aproximação): indica acontecimentos que ainda vão se desenrolar e ganhar forma prática nas próximas semanas do ciclo."
          : "Aspecto separativo (em afastamento): reflete situações recentes ou impulsos que já vêm acontecendo e servem de ponto de partida para este mês.";
        const titulo = `Lua ${asp.simbolo} ${nome} (${asp.nome} · C.${p.house} RL · ${p.formatado} · orbe ${orbNow.toFixed(1)}°)`;
        const interpretacao = `${sentidoFase} Ao envolver ${nome} na Casa ${p.house} da RL (${temaCasaP}), esse contato ${efeito}.`;
        const item = {
          planeta: nome,
          casaRL: p.house,
          posPlaneta: p.formatado,
          aspecto: asp.nome,
          simbolo: asp.simbolo,
          orb: Number(orbNow.toFixed(1)),
          fase: isAplicativo ? "Aplicativo" : "Separativo",
          titulo,
          interpretacao,
          texto: `${titulo} — ${interpretacao}`
        };
        if (isAplicativo) aplicativos.push(item);
        else separativos.push(item);
        break;
      }
    }
  }

  aplicativos.sort((a, b) => a.orb - b.orb);
  separativos.sort((a, b) => a.orb - b.orb);
  return { aplicativos, separativos };
}

function calculateLunarReturn(calculoNatal, mapa, refDate = new Date()) {
  const fuso = mapa.fusoHorario || "-03:00";
  const luaNatalLon = norm360(calculoNatal.planetas.Lua.lon);
  const rlDate = findActiveLunarReturnDate(luaNatalLon, refDate);
  const nextRlDate = findNextLunarReturnDate(luaNatalLon, rlDate);

  const localIni = toLocalParts(rlDate, fuso);
  const localFim = toLocalParts(nextRlDate, fuso);

  const rawRL = calculateChartPositions({
    ...mapa,
    dataNascimento: localIni.dataNascimento,
    horaNascimento: localIni.horaNascimento
  });
  const chartRL = analyzeTraditionalChart(rawRL, { sexo: mapa.sexo });

  const ascNatalIdx = calculoNatal.angulos.asc.signIndex;
  const ascRLIdx = chartRL.angulos.asc.signIndex;
  const ascRLNaCasaNatal = ((ascRLIdx - ascNatalIdx + 12) % 12) + 1;
  const regAscRL = SIGNS[ascRLIdx].regente;
  const regAscRLObj = chartRL.planetas[regAscRL];

  const senhorAno = calculoNatal.profeccoes?.atual?.senhorAno || SIGNS[ascNatalIdx].regente;
  const senhorAnoRL = chartRL.planetas[senhorAno];

  const planetasRL = Object.values(chartRL.planetas).map((p) => ({
    nome: p.nome,
    arabe: p.arabe,
    lon: p.lon,
    formatado: p.formatado,
    signo: p.signo,
    casaRL: p.house,
    casaNoNatal: ((p.signIndex - ascNatalIdx + 12) % 12) + 1,
    dignidades: p.dignidades.join(", "),
    retrograde: p.retrograde,
    angularRL: [1, 4, 7, 10].includes(p.house)
  }));

  // 1) Posição da Lua de Retorno: dignidade natal preservada, nova casa na RL e aspectos aplicativos/separativos
  const luaNatalDignidade = (calculoNatal.planetas.Lua.dignidades || []).join(", ") || "Peregrina";
  const luaRLCasa = chartRL.planetas.Lua.house;
  const temaLuaRL = HOUSE_THEMES_RL[luaRLCasa] || "circunstâncias cotidianas do mês";
  const aspectosLua = computeLunarReturnMoonAspects(rlDate, chartRL);
  const resumoLuaRetorno = `Ao retornar exatamente ao grau natal (${chartRL.planetas.Lua.formatado}), a Lua preserva sua dignidade essencial de nascimento (${luaNatalDignidade}), mas desloca seu foco acidental para a Casa ${luaRLCasa} da Revolução Lunar (${temaLuaRL}), definindo o palco onde a rotina, as emoções e as circunstâncias práticas se concentram ao longo destas quatro semanas.${aspectosLua.separativos.length ? ` Os aspectos separativos (${aspectosLua.separativos.map((a) => `${a.simbolo} ${a.planeta}`).join(", ")}) mostram o pano de fundo recente que abre o mês;` : " Sem aspectos separativos estreitos no instante do retorno,"}${aspectosLua.aplicativos.length ? ` enquanto os aspectos aplicativos (${aspectosLua.aplicativos.map((a) => `${a.simbolo} ${a.planeta}`).join(", ")}) apontam o desdobramento concreto das próximas semanas.` : " sem aspectos aplicativos ptolomaicos estreitos imediatos, reforçando a importância da passagem lunar pelos ângulos na cronologia interna."}`;

  const luaRetornoAnalise = {
    posicao: chartRL.planetas.Lua.formatado,
    casaRL: luaRLCasa,
    temaCasaRL: temaLuaRL,
    dignidadeNatal: luaNatalDignidade,
    resumoInterpretativo: resumoLuaRetorno,
    separativos: aspectosLua.separativos,
    aplicativos: aspectosLua.aplicativos
  };

  // 2) Senhor do Ano (Profecção / RS) e Planetas nos Ângulos (Casas 1, 10, 7, 4) com proximidade às cúspides
  const ascRLLon = norm360(chartRL.angulos.asc.lon);
  const mcRLLon = norm360(chartRL.angulos.mc.lon);
  const dscRLLon = norm360(chartRL.angulos.dsc?.lon ?? (ascRLLon + 180));
  const icRLLon = norm360(chartRL.angulos.ic?.lon ?? (mcRLLon + 180));

  const angularesRL = planetasRL
    .filter((p) => p.angularRL)
    .map((p) => {
      const dists = [
        { ang: "ASC", d: angularDiff(p.lon, ascRLLon) },
        { ang: "MC", d: angularDiff(p.lon, mcRLLon) },
        { ang: "DSC", d: angularDiff(p.lon, dscRLLon) },
        { ang: "IC", d: angularDiff(p.lon, icRLLon) }
      ].sort((a, b) => a.d - b.d);
      const pertoCuspide = dists[0].d <= 5.0;
      return {
        ...p,
        anguloProximo: pertoCuspide ? `${dists[0].ang} (${dists[0].d.toFixed(1)}°)` : null,
        pertoCuspide
      };
    });

  const regenteRS = calculoNatal.revolucaoSolar?.regenteSR || calculoNatal.revolucaoSolar?.senhorAnoSR || null;
  const regenteRSObj = regenteRS && chartRL.planetas[regenteRS] ? chartRL.planetas[regenteRS] : null;
  const destaquesAngulares = {
    senhorAno,
    senhorAnoCasaRL: senhorAnoRL?.house || 1,
    senhorAnoPosRL: senhorAnoRL?.formatado || "—",
    senhorAnoTema: HOUSE_THEMES_RL[senhorAnoRL?.house || 1] || "tema anual",
    senhorAnoAngular: Boolean(senhorAnoRL && [1, 4, 7, 10].includes(senhorAnoRL.house)),
    regenteRS: regenteRS && regenteRS !== senhorAno ? regenteRS : null,
    regenteRSCasaRL: regenteRSObj?.house || null,
    regenteRSPosRL: regenteRSObj?.formatado || null,
    angulares: angularesRL
  };

  // 3) Sobreposições (Sinastria com o Mapa Natal e a Revolução Solar vigente — orbe ≤ 2°–3°)
  const dscNatalLon = norm360(calculoNatal.angulos.dsc?.lon ?? (calculoNatal.angulos.asc.lon + 180));
  const icNatalLon = norm360(calculoNatal.angulos.ic?.lon ?? (calculoNatal.angulos.mc.lon + 180));
  const alvosSinastria = [
    { nome: "Ascendente Natal", lon: calculoNatal.angulos.asc.lon, origem: "Natal" },
    { nome: "Meio do Céu Natal", lon: calculoNatal.angulos.mc.lon, origem: "Natal" },
    { nome: "Descendente Natal", lon: dscNatalLon, origem: "Natal" },
    { nome: "Fundo do Céu Natal", lon: icNatalLon, origem: "Natal" },
    { nome: "Sol Natal", lon: calculoNatal.planetas.Sol.lon, origem: "Natal" },
    { nome: "Mercúrio Natal", lon: calculoNatal.planetas.Mercúrio.lon, origem: "Natal" },
    { nome: "Vênus Natal", lon: calculoNatal.planetas.Vênus.lon, origem: "Natal" },
    { nome: "Marte Natal", lon: calculoNatal.planetas.Marte.lon, origem: "Natal" },
    { nome: "Júpiter Natal", lon: calculoNatal.planetas.Júpiter.lon, origem: "Natal" },
    { nome: "Saturno Natal", lon: calculoNatal.planetas.Saturno.lon, origem: "Natal" }
  ];

  // Lotes natais (Fortuna, Espírito, Casamento)
  for (const parte of (calculoNatal.partes || [])) {
    if (typeof parte.lon === "number" && /fortuna|esp[ií]rito|casamento/i.test(parte.nome || "")) {
      alvosSinastria.push({ nome: `${parte.nome} Natal`, lon: norm360(parte.lon), origem: "Natal (Lote)" });
    }
  }

  // Pontos da Revolução Solar vigente (quando presentes em calculoNatal.revolucaoSolar)
  const rsAtual = calculoNatal.revolucaoSolar;
  if (rsAtual) {
    if (typeof rsAtual.ascSR?.lon === "number") {
      alvosSinastria.push({ nome: "ASC da Revolução Solar", lon: norm360(rsAtual.ascSR.lon), origem: "Solar" });
    }
    if (typeof rsAtual.mcSR?.lon === "number") {
      alvosSinastria.push({ nome: "MC da Revolução Solar", lon: norm360(rsAtual.mcSR.lon), origem: "Solar" });
    }
    for (const psr of (rsAtual.planetasSR || [])) {
      if (typeof psr.lon === "number") {
        alvosSinastria.push({ nome: `${psr.nome} da Revolução Solar`, lon: norm360(psr.lon), origem: "Solar" });
      }
    }
  }

  const sobreposicoes = [];
  for (const alv of alvosSinastria) {
    const dAsc = angularDiff(ascRLLon, alv.lon);
    if (dAsc <= 3.0) {
      sobreposicoes.push(describeSobreposicaoRL("ASC", "ASC", chartRL.angulos.asc.formatado, alv.nome, alv.origem, dAsc));
    }
    const dMc = angularDiff(mcRLLon, alv.lon);
    if (dMc <= 3.0) {
      sobreposicoes.push(describeSobreposicaoRL("MC", "MC", chartRL.angulos.mc.formatado, alv.nome, alv.origem, dMc));
    }
  }
  for (const pr of planetasRL) {
    if (pr.nome === "Lua") continue;
    for (const alv of alvosSinastria) {
      const d = angularDiff(pr.lon, alv.lon);
      if (d <= 2.5) {
        sobreposicoes.push(describeSobreposicaoRL("PLANETA", pr.nome, pr.formatado, alv.nome, alv.origem, d));
      }
    }
  }

  const temaAsc = HOUSE_THEMES_RL[ascRLNaCasaNatal] || "questões práticas do mês";
  const temaReg = HOUSE_THEMES_RL[regAscRLObj?.house || 1] || "esta área";
  const temaSenhor = HOUSE_THEMES_RL[senhorAnoRL?.house || 1] || "o tema anual";

  const cronologiaInterna = buildLunarInternalChronology(rlDate, nextRlDate, chartRL, regAscRL, senhorAno, angularesRL, ascRLNaCasaNatal, fuso);

  // 4) Ordem de Prioridade na Revolução Lunar (Os 4 Fatores que Mandam no Mês)
  const sobrepAsc = sobreposicoes.filter((s) => s.startsWith("ASC da Revolução Lunar"));
  const gatilhosPrioritarios = cronologiaInterna.filter((ev) => ev.prioridade === "alta");
  const filtrosCautela = cronologiaInterna.filter((ev) => ev.prioridade === "cautela");
  const regRetroTxt = regAscRLObj?.retrograde ? " (retrógrado — ritmo mais reservado e processado internamente)" : "";
  const senhorRetroTxt = senhorAnoRL?.retrograde ? " (retrógrado — pede revisão paciente antes de agir)" : "";

  const ordemPrioridade = [
    {
      ordem: 1,
      titulo: "Sobreposições do Ascendente da RL (Fator nº 1 — Palco Obrigatório)",
      texto: sobrepAsc.length
        ? `O grau que ascende na Revolução Lunar (${chartRL.angulos.asc.formatado}, Casa ${ascRLNaCasaNatal} natal) define o palco obrigatório das 4 semanas e tem peso superior a qualquer aspecto passageiro. Destaque direto: ${sobrepAsc.length} conjunção(ões) exata(s) do ASC da RL sobre pontos natais/solares.`
        : `O grau que ascende na Revolução Lunar (${chartRL.angulos.asc.formatado}) traz a Casa ${ascRLNaCasaNatal} natal (${temaAsc}) como palco obrigatório das 4 semanas — peso superior a qualquer aspecto passageiro do mês.`
    },
    {
      ordem: 2,
      titulo: "Condição do Senhor do Ano e do Regente do Mês (Os Dois Diretores)",
      texto: `O Senhor do Ano (${senhorAno}${senhorRetroTxt}) atua na Casa ${senhorAnoRL?.house || "—"} da RL (${temaSenhor}), sustentando o fio condutor anual; já o Regente do Mês Lunar (${regAscRL}${regRetroTxt}) opera na Casa ${regAscRLObj?.house || "—"} da RL (${temaReg}), mostrando o ritmo prático com que os assuntos se desenrolam.`
    },
    {
      ordem: 3,
      titulo: "Planetas nos Ângulos (Casas 1, 10, 7, 4) e a Casa da Lua de Retorno",
      texto: `A Lua de Retorno na Casa ${luaRLCasa} da RL (${temaLuaRL}, dignidade natal: ${luaNatalDignidade}) indica onde o clima íntimo e cotidiano ganha corpo.${angularesRL.length ? ` Nos ângulos da RL, ${angularesRL.map((p) => `${p.nome} (C.${p.casaRL})`).join(", ")} atuam como agentes visíveis dos acontecimentos do mês.` : " Sem planetas angulares diretos, os eventos fluem de modo mais discreto e gradual."}`
    },
    {
      ordem: 4,
      titulo: "Cronologia Interna — Priorize Conjunções e Passagens pelos Ângulos",
      texto: `Nos ~27 dias do ciclo, os eventos concretos tendem a ocorrer nos ${gatilhosPrioritarios.length} gatilhos prioritários (passagens da Lua pelos 4 Ângulos da RL e conjunções ☌ com o Senhor do Ano / planetas em destaque: ${gatilhosPrioritarios.slice(0, 6).map((e) => `${e.dataBR} (${e.simbolo} ${e.alvo.replace(" da RL", "")})`).join(", ")}).${filtrosCautela.length ? ` Já as ${filtrosCautela.length} quadraturas/oposições a maléficos (${filtrosCautela.slice(0, 4).map((e) => e.dataBR).join(", ")}) servem como filtro de cautela — dias para não pressionar nem cobrar respostas.` : ""}`
    }
  ];

  const sinteseMensal = `Neste ciclo lunar (${localIni.dataBR} a ${localFim.dataBR}), ascende ${chartRL.angulos.asc.formatado} na Revolução Lunar, trazendo a sua Casa ${ascRLNaCasaNatal} natal (${temaAsc}) para o primeiro plano do mês. O regente do mês lunar (${regAscRL}) posiciona-se na Casa ${regAscRLObj?.house || "—"} da RL (${temaReg}), enquanto o Senhor do Ano (${senhorAno}) atua a partir da Casa ${senhorAnoRL?.house || "—"} da RL (${temaSenhor})${senhorAnoRL && [1, 4, 7, 10].includes(senhorAnoRL.house) ? " — em posição angular de grande destaque prático!" : "."}${angularesRL.length ? ` Planetas angulares nesta Revolução Lunar: ${angularesRL.map((p) => `${p.nome} (C.${p.casaRL})`).join(", ")}.` : ""}`;

  return {
    dataReferencia: refDate.toISOString().slice(0, 10),
    dataInicioIso: rlDate.toISOString(),
    dataInicioBR: localIni.dataBR,
    horaInicioBR: localIni.horaBR,
    dataFimIso: nextRlDate.toISOString(),
    dataFimBR: localFim.dataBR,
    horaFimBR: localFim.horaBR,
    seitaRL: chartRL.seita,
    ascRL: chartRL.angulos.asc.formatado,
    mcRL: chartRL.angulos.mc.formatado,
    ascRLNaCasaNatal,
    regenteAscRL: regAscRL,
    regenteAscRLCasa: regAscRLObj?.house || 1,
    senhorAno,
    senhorAnoCasaRL: senhorAnoRL?.house || 1,
    senhorAnoPosRL: senhorAnoRL?.formatado || "—",
    luaRLPos: chartRL.planetas.Lua.formatado,
    luaRLCasa: chartRL.planetas.Lua.house,
    planetasRL,
    angularesRL,
    luaRetornoAnalise,
    destaquesAngulares,
    sobreposicoes: sobreposicoes.slice(0, 12),
    ordemPrioridade,
    cronologiaInterna,
    sinteseMensal,
    chartRL,
    chartNatal: {
      seita: calculoNatal.seita,
      angulos: calculoNatal.angulos,
      planetas: calculoNatal.planetas,
      partes: (calculoNatal.partes || []).slice(0, 2)
    }
  };
}

module.exports = { calculateLunarReturn };
