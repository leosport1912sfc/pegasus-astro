const { norm360 } = require("./ephemeris");
const { analyzeTraditionalChart, SIGNS, TRIPLICITY, decomposeLon, getDignityRulersAt } = require("./traditional");
const { angularDiff, calcPlanetaryHours } = require("./today");

const PTOLEMAIC_ASPECTS = [
  { nome: "Conjunção", glyph: "☌", deg: 0, tipo: "conj" },
  { nome: "Sextil", glyph: "∗", deg: 60, tipo: "harm" },
  { nome: "Quadratura", glyph: "□", deg: 90, tipo: "tens" },
  { nome: "Trígono", glyph: "△", deg: 120, tipo: "harm" },
  { nome: "Oposição", glyph: "☍", deg: 180, tipo: "tens" }
];

const PLANET_NATURE = {
  Sol: "quente_seco",
  Marte: "quente_seco",
  Júpiter: "quente_umido",
  Vênus: "frio_umido",
  Lua: "frio_umido",
  Saturno: "frio_seco",
  Mercúrio: "frio_seco"
};

const SIGN_NATURE = {
  Fogo: "quente_seco",
  Terra: "frio_seco",
  Ar: "quente_umido",
  Água: "frio_umido"
};

const TOPIC_HOUSES = {
  emprego_carreira: { label: "Emprego, Cargo ou Promoção", house: 10, secondary: 6 },
  dinheiro_contrato: { label: "Dinheiro, Negócio ou Contrato", house: 2, secondary: 8 },
  relacionamento: { label: "Relacionamento, Parceria ou Casamento", house: 7, secondary: 5 },
  estudos_viagem: { label: "Estudos, Concursos ou Viagem Longa", house: 9, secondary: 3 },
  objeto_perdido: { label: "Objeto Perdido ou Paradeiro", house: 2, secondary: 4 },
  causa_justica: { label: "Processo, Justiça ou Decisão Oficial", house: 7, secondary: 10 }
};

function getHouseWholeSign(ascLon, lon) {
  const ascIdx = Math.floor(norm360(ascLon) / 30);
  const pIdx = Math.floor(norm360(lon) / 30);
  return ((pIdx - ascIdx + 12) % 12) + 1;
}

function getSignRuler(ascLon, houseNum) {
  const ascIdx = Math.floor(norm360(ascLon) / 30);
  const sIdx = (ascIdx + houseNum - 1) % 12;
  return { signIndex: sIdx, signo: SIGNS[sIdx].nome, elemento: SIGNS[sIdx].elemento, ruler: SIGNS[sIdx].regente };
}

function findApplyingAspect(pFast, pSlow, chart) {
  if (pFast === pSlow) return null;
  const fastObj = chart.planets[pFast];
  const slowObj = chart.planets[pSlow];
  if (!fastObj || !slowObj) return null;

  const diff = angularDiff(fastObj.lon, slowObj.lon);
  let best = null;

  for (const asp of PTOLEMAIC_ASPECTS) {
    const orb = Math.abs(diff - asp.deg);
    if (orb > 12) continue;

    const vFast = Number.isFinite(fastObj.speed) ? fastObj.speed : (fastObj.retrograde ? -0.5 : 0.8);
    const vSlow = Number.isFinite(slowObj.speed) ? slowObj.speed : (slowObj.retrograde ? -0.1 : 0.2);
    const nextOrb = Math.abs(angularDiff(norm360(fastObj.lon + vFast * 0.25), norm360(slowObj.lon + vSlow * 0.25)) - asp.deg);
    const applying = nextOrb < orb;

    if (applying && (!best || orb < best.orb)) {
      best = { ...asp, de: pFast, para: pSlow, orb: Number(orb.toFixed(2)), applying: true };
    }
  }
  return best;
}

function listAllApplyingAspects(chart) {
  const names = Object.keys(chart.planets);
  const lista = [];
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      const a = names[i], b = names[j];
      const pA = chart.planets[a], pB = chart.planets[b];
      const vA = Math.abs(Number.isFinite(pA.speed) ? pA.speed : 0.5);
      const vB = Math.abs(Number.isFinite(pB.speed) ? pB.speed : 0.5);
      const fast = vA >= vB ? a : b;
      const slow = fast === a ? b : a;
      const hit = findApplyingAspect(fast, slow, chart);
      if (hit && hit.orb <= 8.5) {
        lista.push(hit);
      }
    }
  }
  return lista.sort((x, y) => x.orb - y.orb);
}

/* Regra Clássica de Bonatti e William Lilly para concordância entre Hora Planetária e Ascendente:
   A carta é radical quando o Regente da Hora é (1) o mesmo planeta do ASC, (2) regente da triplicidade
   do signo ascendente, ou (3) da mesma natureza humoral do signo/regente do ASC. */
function checkPlanetaryHourAgreement(hourRuler, ascSignIdx) {
  if (!hourRuler) return { concorda: true, motivo: "" };
  const ascSign = SIGNS[ascSignIdx];
  const ascRuler = ascSign.regente;
  if (hourRuler === ascRuler) {
    return { concorda: true, motivo: `Hora planetária e Ascendente compartilham o mesmo regente (${ascRuler}).` };
  }
  const trip = TRIPLICITY[ascSign.elemento];
  if (trip && [trip.day, trip.night, trip.part].includes(hourRuler)) {
    return { concorda: true, motivo: `${hourRuler} (Regente da Hora) governa a triplicidade de ${ascSign.elemento} (${ascSign.nome}).` };
  }
  const natAsc = SIGN_NATURE[ascSign.elemento];
  if (PLANET_NATURE[hourRuler] === natAsc || PLANET_NATURE[hourRuler] === PLANET_NATURE[ascRuler]) {
    return { concorda: true, motivo: `${hourRuler} (Regente da Hora) possui a mesma natureza humoral de ${ascSign.nome} / ${ascRuler}.` };
  }
  return {
    concorda: false,
    motivo: `Hora planetária de ${hourRuler} não coincide por regência, triplicidade nem natureza com o Ascendente em ${ascSign.nome} (${ascRuler}).`
  };
}

function auditRadicality(chart, ph, ascPos) {
  const alertas = [];
  const notasPositivas = [];
  const hourRuler = ph?.currentHour?.planeta;
  const hourCheck = checkPlanetaryHourAgreement(hourRuler, ascPos.signIndex);

  if (hourCheck.concorda) {
    if (hourCheck.motivo) notasPositivas.push(hourCheck.motivo);
  } else {
    alertas.push(hourCheck.motivo);
  }

  if (ascPos.degInSign < 3) {
    alertas.push(`Ascendente nos primeiros 3° (${ascPos.formatado}) — a questão ainda pode estar prematura ou com fatos pendentes.`);
  } else if (ascPos.degInSign > 27) {
    alertas.push(`Ascendente nos últimos 3° (${ascPos.formatado}) — o assunto pode já estar definido ou em fase de encerramento.`);
  } else {
    notasPositivas.push(`Ascendente em grau intermediário (${ascPos.formatado}), indicando questão madura para julgamento.`);
  }

  const moon = chart.planets.Lua;
  if (moon && moon.lon >= 195 && moon.lon <= 225) {
    alertas.push("Lua na Via Combusta (15° Libra–15° Escorpião) — cenário sujeito a oscilações ou tensão emocional.");
  }
  for (const mal of ["Saturno"]) {
    const p = chart.planets[mal];
    if (!p) continue;
    const h = getHouseWholeSign(chart.angles.asc, p.lon);
    if (h === 1 || h === 7) {
      alertas.push(`Saturno na Casa ${h} — recomenda cautela extra no julgamento e atenção a atrasos.`);
    }
  }

  return {
    radical: alertas.length <= 1,
    alertas,
    notasPositivas
  };
}

function describePlanetStrength(evalPlanet) {
  if (!evalPlanet) return { nivel: "moderada", texto: "condição regular" };
  const digs = (evalPlanet.dignidades || []).join(", ");
  const casa = evalPlanet.house;
  const angularTxt = [1, 4, 7, 10].includes(casa)
    ? `em casa angular (Casa ${casa}, alta capacidade de ação)`
    : [2, 5, 8, 11].includes(casa)
      ? `em casa sucedente (Casa ${casa}, força intermediária)`
      : `em casa cadente (Casa ${casa}, menor autonomia imediata)`;

  let ess = "peregrino (sem dignidade essencial maior, dependendo das circunstâncias)";
  let nivel = "moderada";
  if (digs.includes("Domicílio") || digs.includes("Exaltação")) {
    ess = `fortemente dignificado (${digs})`;
    nivel = "forte";
  } else if (digs.includes("Exílio") || digs.includes("Queda")) {
    ess = `debilitado essencialmente (${digs})`;
    nivel = "debil";
  } else if (digs.includes("Triplicidade") || digs.includes("Termo") || digs.includes("Face")) {
    ess = `com dignidade menor (${digs})`;
    nivel = "moderada";
  }

  const extras = [];
  if (evalPlanet.retrograde) extras.push("retrógrado (pede revisão ou pode haver demora/mudança de rumo)");
  if (evalPlanet.solarCondition && evalPlanet.solarCondition !== "Livre") extras.push(evalPlanet.solarCondition.toLowerCase());

  return {
    nivel,
    texto: `${evalPlanet.nome} em ${evalPlanet.formatado}, ${ess}, ${angularTxt}${extras.length ? `, além de estar ${extras.join(" e ")}` : ""}`
  };
}

function analyzeHoraryQuestion(rawChart, mapa, topicKey = "emprego_carreira", refDate = new Date()) {
  const topic = TOPIC_HOUSES[topicKey] || TOPIC_HOUSES.emprego_carreira;
  const ascPos = decomposeLon(rawChart.angles.asc);
  const ph = calcPlanetaryHours(refDate, mapa.latitude, mapa.longitude, mapa.fusoHorario);
  const radicalidade = auditRadicality(rawChart, ph, ascPos);
  const traditionalChart = analyzeTraditionalChart(rawChart);

  const querent = getSignRuler(rawChart.angles.asc, 1);
  const quesited = getSignRuler(rawChart.angles.asc, topic.house);
  const mesmoRegente = querent.ruler === quesited.ruler;

  const moonEval = traditionalChart.planetas.Lua;
  const qEval = traditionalChart.planetas[querent.ruler];
  const tEval = traditionalChart.planetas[quesited.ruler];

  // Quando Casa 1 e Casa do Assunto têm o mesmo regente (ex.: Virgem/Gêmeos -> Mercúrio),
  // a tradição cede a Lua ao consulente para observar o diálogo com o assunto.
  const directAspect = mesmoRegente ? null : findApplyingAspect(querent.ruler, quesited.ruler, rawChart);
  const moonAspect = findApplyingAspect("Lua", quesited.ruler, rawChart);
  const aspect = directAspect || moonAspect;
  const aspectosAplicativos = listAllApplyingAspects(rawChart);

  // Próximo aspecto aplicativo da Lua com qualquer planeta (fluxo dos acontecimentos)
  const proxAspectoLua = aspectosAplicativos.find((a) => a.de === "Lua" || a.para === "Lua") || null;

  const qPlanet = rawChart.planets[querent.ruler];
  const tPlanet = rawChart.planets[quesited.ruler];
  const qDig = getDignityRulersAt(qPlanet.lon, rawChart.isDiurnal);
  const tDig = getDignityRulersAt(tPlanet.lon, rawChart.isDiurnal);

  const reception = !mesmoRegente && (
    qDig.domicilio === quesited.ruler || tDig.domicilio === querent.ruler
    || qDig.exaltacao === quesited.ruler || tDig.exaltacao === querent.ruler
  );

  const prohibition = Boolean(
    aspect && ["Saturno", "Marte"].some((m) => {
      if (m === aspect.de || m === aspect.para) return false;
      const mObj = rawChart.planets[m];
      const p1 = rawChart.planets[aspect.de];
      const p2 = rawChart.planets[aspect.para];
      if (!mObj || !p1 || !p2) return false;
      const d1 = angularDiff(mObj.lon, p1.lon);
      const d2 = angularDiff(mObj.lon, p2.lon);
      return (d1 <= 2.5 || d2 <= 2.5) && aspect.orb > Math.min(d1, d2);
    })
  );

  const forcaQ = describePlanetStrength(qEval);
  const forcaT = describePlanetStrength(tEval);
  const forcaLua = describePlanetStrength(moonEval);

  let verdict = "Aguardar / Cenário Indefinido";
  let summary = "Não há um aspecto aplicativo direto fechando entre o consulente e o assunto neste instante; o cenário ainda não se consolidou.";
  let orientacaoPratica = "Acompanhe os próximos desdobramentos antes de tomar decisões irreversíveis e mantenha preparo constante.";

  if (prohibition) {
    verdict = "Impedimento (Proibição)";
    summary = `Embora exista uma aproximação entre ${aspect.de} e ${aspect.para}, um maléfico intercepta o caminho antes da perfeição, sinalizando obstáculo externo ou concorrência direta.`;
    orientacaoPratica = "Redobre a cautela com imprevistos, revise detalhes críticos e prepare um plano alternativo caso haja atraso ou bloqueio.";
  } else if (mesmoRegente) {
    if (forcaT.nivel === "forte") {
      verdict = "Favorável (Forte Alinhamento)";
      summary = `Consulente (Casa 1) e Assunto (Casa ${topic.house}) compartilham o mesmo regente (${querent.ruler}), que está forte na carta — indicando alta sintonia entre sua iniciativa e o resultado.`;
      orientacaoPratica = "Avance com confiança: o desfecho depende diretamente da sua condução firme e bem planejada.";
    } else if (forcaT.nivel === "debil") {
      verdict = "Possível com Esforço (Significador Exigido)";
      summary = `Embora Casa 1 e Casa ${topic.house} compartilhem o mesmo regente (${querent.ruler}) — sinal de vínculo direto com o tema —, ${querent.ruler} encontra-se debilitado (${(tEval?.dignidades || []).join(", ")}), indicando competição acirrada ou exigência extra.`;
      orientacaoPratica = "Não conte com facilidade automática: capriche no preparo técnico, revise pontos fracos e aproveite os aspectos benéficos de apoio no céu.";
    } else {
      verdict = "Em Aberto / Depende da Sua Iniciativa";
      summary = `Casa 1 e Casa ${topic.house} compartilham o mesmo regente (${querent.ruler}) em condição moderada; a Lua atua como seu co-significador para mostrar o ritmo dos fatos.`;
      orientacaoPratica = "O resultado pende para o lado em que você colocar mais método e consistência prática nas próximas etapas.";
    }
  } else if (aspect && ["Conjunção", "Trígono", "Sextil"].includes(aspect.nome)) {
    verdict = reception ? "Sim (Forte com Recepção)" : "Sim (Favorável)";
    summary = `${aspect.de} aplica um aspecto harmônico de ${aspect.nome.toLowerCase()} a ${aspect.para} (orbe ${aspect.orb}°)${reception ? ", fortalecido por recepção clássica (boa vontade mútua)" : ""}, configurando perfeição do assunto.`;
    orientacaoPratica = "Caminho aberto: aja de forma objetiva e aproveite o momento favorável para consolidar o objetivo.";
  } else if (aspect && ["Quadratura", "Oposição"].includes(aspect.nome)) {
    verdict = reception ? "Sim, com Esforço e Ajuste" : "Desafiador / Exige Negociação";
    summary = `Há perfeição por aspecto tenso (${aspect.nome.toLowerCase()} entre ${aspect.de} e ${aspect.para}, orbe ${aspect.orb}°)${reception ? ", suavizado pela recepção entre os planetas" : ""}. O assunto se movimenta, mas com fricção ou cobrança.`;
    orientacaoPratica = "Prepare-se para superar exigências extras, negociar condições ou ajustar expectativas sem perder a calma.";
  }

  // Interpretação Didática Estruturada (4 Blocos Explicativos para qualquer leitor)
  const blocoRadicalidade = radicalidade.radical
    ? `A carta mostra-se apta para julgamento. ${radicalidade.notasPositivas.join(" ")}`
    : `Há sinais que pedem leitura prudente antes de cravar uma resposta definitiva: ${radicalidade.alertas.join(" ")}`;

  const blocoSignificadores = mesmoRegente
    ? `Como ${querent.signo} sobe no Ascendente e ${quesited.signo} rege a Casa ${topic.house} (${topic.label}), o mesmo planeta (${querent.ruler}) representa simultaneamente você e o assunto: ${forcaT.texto}. Pela regra clássica, a Lua (${forcaLua.texto}) assume o papel de mostrar seu estado emocional e o desenrolar concreto dos acontecimentos.`
    : `Você (Consulente · Casa 1 em ${querent.signo}) é representado por ${forcaQ.texto}. O tema da pergunta (${topic.label} · Casa ${topic.house} em ${quesited.signo}) é representado por ${forcaT.texto}.`;

  const blocoLuaFluxo = proxAspectoLua
    ? `No fluxo dos acontecimentos, a Lua está em ${moonEval.formatado} (Casa ${moonEval.house}) e aplica seu próximo aspecto de ${proxAspectoLua.nome.toLowerCase()} (${proxAspectoLua.glyph}) a ${proxAspectoLua.de === "Lua" ? proxAspectoLua.para : proxAspectoLua.de} (orbe ${proxAspectoLua.orb}°)${["Júpiter", "Vênus", "Sol"].includes(proxAspectoLua.de === "Lua" ? proxAspectoLua.para : proxAspectoLua.de) ? " — um testemunho benéfico que traz apoio e abertura no desenrolar da questão." : " — indicando que o desfecho exigirá atenção prática aos detalhes dessa etapa."}`
    : `A Lua percorre ${moonEval.formatado} (Casa ${moonEval.house}) sem formar um aspecto aplicativo estreito imediato, sugerindo um período de espera ou estabilidade antes da próxima virada.`;

  return {
    topic: topic.label,
    timestampIso: refDate.toISOString(),
    ascendente: ascPos.formatado,
    horaPlanetaria: ph.currentHour,
    radicalidade,
    significadores: {
      querent: { ...querent, house: 1, retrograde: qPlanet.retrograde, pos: decomposeLon(qPlanet.lon).formatado, dignidades: qEval?.dignidades?.join(", ") || "" },
      quesited: { ...quesited, house: topic.house, retrograde: tPlanet.retrograde, pos: decomposeLon(tPlanet.lon).formatado, dignidades: tEval?.dignidades?.join(", ") || "" },
      moon: { ...decomposeLon(moonEval.lon), house: moonEval.house, dignidades: moonEval?.dignidades?.join(", ") || "" }
    },
    perfeicao: {
      aspect,
      reception,
      prohibition
    },
    aspectosAplicativos: aspectosAplicativos.slice(0, 10),
    chart: {
      seita: traditionalChart.seita,
      angulos: traditionalChart.angulos,
      planetas: traditionalChart.planetas,
      partes: (traditionalChart.partes || []).slice(0, 2),
      almuten: traditionalChart.almuten
    },
    verdict,
    summary,
    interpretacaoDidatica: {
      radicalidade: blocoRadicalidade,
      significadores: blocoSignificadores,
      fluxoLunar: blocoLuaFluxo,
      orientacao: orientacaoPratica
    }
  };
}

module.exports = { TOPIC_HOUSES, analyzeHoraryQuestion };