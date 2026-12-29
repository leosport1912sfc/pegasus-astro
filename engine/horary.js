function sanitizeTextSafe(text) {
    if (!text) return "";
    try {
        const { sanitizeAstroText } = require("./texts");
        return typeof sanitizeAstroText === "function" ? sanitizeAstroText(text) : String(text);
    } catch (_) {
        return String(text);
    }
}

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


/* ==========================================================================
   PAINEL DE CONSENSO DOS MESTRES (AL-KINDĪ · SAHL · IBN ABĪ AL-RIJĀL · NOVE JUÍZES)
   ========================================================================== */
const NINE_JUDGES_TOPIC_GUIDES = {
  emprego_carreira: {
    alKindi: "Al-Kindī (Os Quarenta Capítulos): observa a força do Senhor da 10ª Casa e sua aplicação ao Senhor da 1ª ou à Lua; se houver recepção, a nomeação ou o cargo tende a se firmar.",
    sahl: "Sahl ibn Bishr (Kitāb al-Masāʾil): exige que o significador da 10ª não esteja cadente nem impedido por maléfico sem recepção, garantindo estabilidade no ofício.",
    abenragel: "Ibn Abī al-Rijāl (Kitāb al-Bāriʿ): verifica o testemunho do Sol e de Júpiter sobre a 10ª Casa para medir apoio de superiores e permanência na função."
  },
  dinheiro_contrato: {
    alKindi: "Al-Kindī (Os Quarenta Capítulos): julga o ganho pela ligação entre o Senhor da 2ª, o Lote da Fortuna e o Senhor da 1ª; aspectos aplicativos com recepção asseguram liquidez.",
    sahl: "Sahl ibn Bishr: alerta que a Lua Fora de Curso ou um impedimento sobre o Senhor da 2ª indica atraso no pagamento ou necessidade de renegociar cláusulas.",
    abenragel: "Ibn Abī al-Rijāl: avalia a 8ª Casa (bens da outra parte) e a 7ª (contrato) para confirmar se a contraparte dispõe de meios reais para cumprir o acordo."
  },
  relacionamento: {
    alKindi: "Al-Kindī (Os Quarenta Capítulos): avalia a mútua inclinação pela recepção entre os Senhores da 1ª e da 7ª; quando ambos se recebem, há boa vontade sincera.",
    sahl: "Sahl ibn Bishr: dá peso decisivo à Translação ou Coleção de Luz quando não há aspecto direto, sinalizando reconciliação ou aproximação por meio de terceiros.",
    abenragel: "Ibn Abī al-Rijāl: examina Vênus e a Lua em paralelo aos regentes angulares para distinguir atração passageira de vínculo estável."
  },
  estudos_viagem: {
    alKindi: "Al-Kindī (Os Quarenta Capítulos): examina a 9ª Casa, seu regente e Mercúrio; estando diretos e livres de combustão, favorecem aprovação, ensino e viagem proveitosa.",
    sahl: "Sahl ibn Bishr: verifica se a Lua se separa de benéfico e aplica ao regente da 9ª, assegurando segurança no percurso e clareza intelectual.",
    abenragel: "Ibn Abī al-Rijāl: observa a 3ª e a 9ª Casas em conjunto para avaliar documentação, preparação prévia e retorno prático da empreitada."
  },
  objeto_perdido: {
    alKindi: "Al-Kindī (Os Quarenta Capítulos): indica recuperação provável quando o Senhor da 2ª aplica ao Senhor da 1ª, ao Ascendente ou está angular em casa visível.",
    sahl: "Sahl ibn Bishr: associa o signo do regente da 2ª e da 4ª ao local do objeto (Fogo: alto/calor; Terra: chão/baixo; Ar: prateleiras/alto; Água: áreas úmidas).",
    abenragel: "Ibn Abī al-Rijāl: confirma o reencontro quando a Lua ou o regente da 2ª recebe aspecto aplicativo benéfico antes de mudar de signo."
  },
  causa_justica: {
    alKindi: "Al-Kindī (Os Quarenta Capítulos): compara a dignidade essencial e acidental do Senhor da 1ª (consulente) frente ao Senhor da 7ª (parte contrária) e o apoio do Senhor da 10ª (juiz).",
    sahl: "Sahl ibn Bishr: aponta acordo vantajoso quando há recepção mútua entre a 1ª e a 7ª, e vitória formal quando o Senhor da 10ª aplica ao Senhor da 1ª.",
    abenragel: "Ibn Abī al-Rijāl: verifica a 4ª Casa (desfecho final — finis rei) para confirmar se o resultado se sustenta após a decisão oficial."
  }
};

function buildMastersConsensus(topicKey, { aspect, reception, prohibition, impBloqueante, mediacaoAtiva, moonVoid }) {
  const guide = NINE_JUDGES_TOPIC_GUIDES[topicKey] || NINE_JUDGES_TOPIC_GUIDES.emprego_carreira;
  let vereditoConsenso = "Consenso Prudente (Aguardar Confirmação)";
  if (prohibition || impBloqueante) {
    vereditoConsenso = "Consenso de Impedimento (Exige Contorno ou Revisão)";
  } else if (mediacaoAtiva) {
    vereditoConsenso = "Consenso de Mediação (Desfecho via Terceiros / Naql ou Jamʿ al-Nūr)";
  } else if (aspect && ["Conjunção", "Trígono", "Sextil"].includes(aspect.nome)) {
    vereditoConsenso = reception ? "Consenso Favorável Forte (Perfeição com Recepção)" : "Consenso Favorável (Perfeição Direta)";
  } else if (moonVoid) {
    vereditoConsenso = "Consenso de Espera (Lua Fora de Curso — Pouca Mudança Imediata)";
  }
  return {
    fonte: "Al-Kindī (Quarenta Capítulos) · Sahl ibn Bishr · Ibn Abī al-Rijāl · O Livro dos Nove Juízes",
    vereditoConsenso,
    pareceres: [
      { mestre: "Al-Kindī", texto: guide.alKindi },
      { mestre: "Sahl ibn Bishr", texto: guide.sahl },
      { mestre: "Ibn Abī al-Rijāl", texto: guide.abenragel }
    ]
  };
}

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

/* Regra Clássica de Bonatti e Sahl ibn Bishr para concordância entre Hora Planetária e Ascendente:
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
  if (moon) {
    const moonSignIdx = Math.floor(norm360(moon.lon) / 30);
    const degRestMoon = 30 - (norm360(moon.lon) % 30);
    const moonApps = listAllApplyingAspects(chart).filter((a) => (a.de === "Lua" || a.para === "Lua") && a.orb <= degRestMoon);
    if (!moonApps.length) {
      if ([1, 3, 8, 11].includes(moonSignIdx)) {
        notasPositivas.push("Lua Fora de Curso em signo de força (Touro, Câncer, Sagitário ou Peixes) — o assunto ainda pode avançar (Bonatti / tradição clássica).");
      } else {
        alertas.push("Lua Fora de Curso (Khāliya al-Sayr) — a Lua não aperfeiçoa aspecto maior antes de deixar o signo, indicando estagnação ou ausência de desfecho novo.");
      }
    }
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

const SPEED_RANK_HOR = { Lua: 1, Mercúrio: 2, Vênus: 3, Sol: 4, Marte: 5, Júpiter: 6, Saturno: 7 };
const STATION_THRESH_HOR = { Mercúrio: 0.14, Vênus: 0.09, Marte: 0.06, Júpiter: 0.02, Saturno: 0.01 };

function findSeparatingAspectPair(pFastName, pSlowName, chart) {
  const p1 = chart.planets[pFastName];
  const p2 = chart.planets[pSlowName];
  if (!p1 || !p2 || pFastName === pSlowName) return null;
  const diff = angularDiff(p1.lon, p2.lon);
  for (const asp of PTOLEMAIC_ASPECTS) {
    const orb = Math.abs(diff - asp.deg);
    if (orb > 7.5) continue;
    const v1 = Number.isFinite(p1.speed) ? p1.speed * 0.05 : 0.1;
    const v2 = Number.isFinite(p2.speed) ? p2.speed * 0.05 : 0.02;
    const nextOrb = Math.abs(angularDiff(norm360(p1.lon + v1), norm360(p2.lon + v2)) - asp.deg);
    if (nextOrb > orb) {
      return { de: pFastName, para: pSlowName, nome: asp.nome, glyph: asp.glyph, deg: asp.deg, orb: Number(orb.toFixed(2)) };
    }
  }
  return null;
}

function analyzeAdvancedHoraryDynamics(rawChart, traditionalChart, qName, tName, mainAspect, aspectosAplicativos) {
  const impedimentos = [];
  const mediacoes = [];

  const fasterOfMain = mainAspect
    ? (SPEED_RANK_HOR[mainAspect.de] <= SPEED_RANK_HOR[mainAspect.para] ? mainAspect.de : mainAspect.para)
    : null;
  const slowerOfMain = mainAspect
    ? (fasterOfMain === mainAspect.de ? mainAspect.para : mainAspect.de)
    : null;

  if (mainAspect) {
    const pFast = rawChart.planets[fasterOfMain];
    const pSlow = rawChart.planets[slowerOfMain];
    const pFastEval = traditionalChart.planetas[fasterOfMain];
    const pSlowEval = traditionalChart.planetas[slowerOfMain];

    // 1. Proibição (al-Manʿ): terceiro planeta se aplica a um dos significadores com orbe menor antes da perfeição
    for (const a of aspectosAplicativos) {
      if ((a.de === mainAspect.de && a.para === mainAspect.para) || (a.de === mainAspect.para && a.para === mainAspect.de)) continue;
      if (a.para === slowerOfMain && a.de !== fasterOfMain && a.orb < mainAspect.orb) {
        impedimentos.push({
          tipo: "Proibição (al-Manʿ)",
          planeta: a.de,
          detalhe: `${a.de} alcança ${slowerOfMain} por ${a.nome.toLowerCase()} (orbe ${a.orb}°) antes que ${fasterOfMain} complete o aspecto (${mainAspect.orb}°), sinalizando concorrência ou interferência externa.`
        });
        break;
      }
    }

    // 2. Frustração: antes de pFast alcançar pSlow, pSlow já completa aspecto com um terceiro planeta C
    for (const a of aspectosAplicativos) {
      if (a.de === slowerOfMain && a.para !== fasterOfMain && a.orb < mainAspect.orb) {
        impedimentos.push({
          tipo: "Frustração (al-Baṭl)",
          planeta: a.para,
          detalhe: `Antes de ${fasterOfMain} alcançar ${slowerOfMain} (${mainAspect.orb}°), ${slowerOfMain} conclui ${a.nome.toLowerCase()} com ${a.para} (${a.orb}°), desviando o desfecho antes da perfeição.`
        });
        break;
      }
    }

    // 3. Refranação: um dos significadores está quase estacionário ou prestes a retrogradar antes da exatidão
    for (const [pNome, pObj] of [[fasterOfMain, pFast], [slowerOfMain, pSlow]]) {
      const th = STATION_THRESH_HOR[pNome];
      if (th && pObj && Math.abs(pObj.speed || 0) <= th && mainAspect.orb > 0.4) {
        impedimentos.push({
          tipo: "Refranação (al-Inṣirāf)",
          planeta: pNome,
          detalhe: `${pNome} encontra-se quase estacionário (velocidade ${Math.abs(pObj.speed || 0).toFixed(3)}°/dia) e pode retrogradar antes de completar o aspecto (${mainAspect.orb}°), indicando desistência ou recuo de última hora.`
        });
        break;
      }
    }

    // 4. Corte de Luz (Abscisio Luminis): mudança de signo antes da perfeição ou interposição de planeta rápido
    const degRestFast = 30 - (norm360(pFast.lon) % 30);
    const degRestSlow = 30 - (norm360(pSlow.lon) % 30);
    if (!pFast.retrograde && mainAspect.orb > degRestFast) {
      impedimentos.push({
        tipo: "Corte de Luz (Abscisio Luminis)",
        planeta: fasterOfMain,
        detalhe: `${fasterOfMain} deixa o signo atual em ${degRestFast.toFixed(1)}° antes de fechar o aspecto de ${mainAspect.orb}° com ${slowerOfMain}, interrompendo a perfeição nas condições atuais.`
      });
    } else if (!pSlow.retrograde && mainAspect.orb > degRestSlow && mainAspect.orb > 2.5) {
      impedimentos.push({
        tipo: "Corte de Luz (Abscisio Luminis)",
        planeta: slowerOfMain,
        detalhe: `${slowerOfMain} muda de signo antes que ${fasterOfMain} complete a aplicação (${mainAspect.orb}°), indicando mudança brusca de cenário.`
      });
    }

    // 5. Retorno de Luz (Reditus Luminis): planeta receptor retrógrado ou combusto/cadente devolvendo a luz sem sustentar o efeito
    const slowDebil = pSlowEval && (
      pSlowEval.retrograde
      || (pSlowEval.solarCondition && pSlowEval.solarCondition.includes("Combusto"))
      || ([6, 8, 12].includes(pSlowEval.houseAlcabitius || pSlowEval.house) && pSlowEval.essentialScore < 0)
    );
    if (slowDebil) {
      const mot = [];
      if (pSlowEval.retrograde) mot.push("retrógrado");
      if (pSlowEval.solarCondition && pSlowEval.solarCondition.includes("Combusto")) mot.push("combusto");
      if ([6, 8, 12].includes(pSlowEval.houseAlcabitius || pSlowEval.house)) mot.push(`em casa cadente/oculta (C.${pSlowEval.houseAlcabitius || pSlowEval.house})`);
      impedimentos.push({
        tipo: "Retorno de Luz (Reditus Luminis)",
        planeta: slowerOfMain,
        detalhe: `${slowerOfMain} recebe o aspecto mas encontra-se ${mot.join(", ")}, dificultando reter o resultado — sinal de recuo, atraso ou devolução da proposta.`
      });
    }
  } else if (qName !== tName) {
    // Sem aspecto direto: verifica Translação de Luz e Coleção de Luz (Sahl ibn Bishr / Bonatti)
    // 6. Translação de Luz (Translatio Luminis): planeta mais rápido separa-se de um significador e aplica-se ao outro
    for (const med of ["Lua", "Mercúrio", "Vênus"]) {
      if (med === qName || med === tName) continue;
      const sepQ = findSeparatingAspectPair(med, qName, rawChart);
      const appT = findApplyingAspect(med, tName, rawChart);
      if (sepQ && appT) {
        mediacoes.push({
          tipo: "Translação de Luz (Naql al-Nūr)",
          mediador: med,
          detalhe: `${med} separa-se de ${qName} (${sepQ.nome}, ${sepQ.orb}°) e aplica-se a ${tName} (${appT.nome}, ${appT.orb}°), levando a questão a um desfecho por meio de um intermediário, mensagem ou terceiro.`
        });
        break;
      }
      const sepT = findSeparatingAspectPair(med, tName, rawChart);
      const appQ = findApplyingAspect(med, qName, rawChart);
      if (sepT && appQ) {
        mediacoes.push({
          tipo: "Translação de Luz (Naql al-Nūr)",
          mediador: med,
          detalhe: `${med} separa-se de ${tName} (${sepT.nome}, ${sepT.orb}°) e aplica-se a ${qName} (${appQ.nome}, ${appQ.orb}°), trazendo a resposta ou o contato até o consulente via mediação.`
        });
        break;
      }
    }

    // 7. Coleção de Luz (Collectio Luminis): ambos os significadores aplicam-se a um terceiro planeta mais lento
    if (!mediacoes.length) {
      for (const col of ["Saturno", "Júpiter", "Marte", "Sol"]) {
        if (col === qName || col === tName) continue;
        if (SPEED_RANK_HOR[col] <= SPEED_RANK_HOR[qName] || SPEED_RANK_HOR[col] <= SPEED_RANK_HOR[tName]) continue;
        const appQCol = findApplyingAspect(qName, col, rawChart);
        const appTCol = findApplyingAspect(tName, col, rawChart);
        if (appQCol && appTCol) {
          mediacoes.push({
            tipo: "Coleção de Luz (Jamʿ al-Nūr)",
            mediador: col,
            detalhe: `Tanto ${qName} (${appQCol.nome}, ${appQCol.orb}°) quanto ${tName} (${appTCol.nome}, ${appTCol.orb}°) aplicam-se a ${col}, que reúne os interesses de ambos — perfeição indireta com ajuda de autoridade, árbitro ou instituição.`
          });
          break;
        }
      }
    }
  }

  return { impedimentos, mediacoes };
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

  const prohibitionMalefic = Boolean(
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

  const dinamicasAvancadas = analyzeAdvancedHoraryDynamics(
    rawChart,
    traditionalChart,
    querent.ruler,
    quesited.ruler,
    aspect,
    aspectosAplicativos
  );

  const prohibition = prohibitionMalefic || dinamicasAvancadas.impedimentos.some((imp) => imp.tipo.startsWith("Proibição"));
  const impBloqueante = dinamicasAvancadas.impedimentos.find((imp) =>
    imp.tipo.startsWith("Proibição") || imp.tipo.startsWith("Frustração") || imp.tipo.startsWith("Refranação") || imp.tipo.startsWith("Corte de Luz")
  );
  const impRetorno = dinamicasAvancadas.impedimentos.find((imp) => imp.tipo.startsWith("Retorno de Luz"));
  const mediacaoAtiva = dinamicasAvancadas.mediacoes[0] || null;

  const forcaQ = describePlanetStrength(qEval);
  const forcaT = describePlanetStrength(tEval);
  const forcaLua = describePlanetStrength(moonEval);

  let verdict = "Aguardar / Cenário Indefinido";
  let summary = "Não há um aspecto aplicativo direto fechando entre o consulente e o assunto neste instante; o cenário ainda não se consolidou.";
  let orientacaoPratica = "Acompanhe os próximos desdobramentos antes de tomar decisões irreversíveis e mantenha preparo constante.";

  if (prohibition || impBloqueante) {
    const tipoImp = impBloqueante ? impBloqueante.tipo : "Proibição (al-Manʿ)";
    verdict = `Impedimento (${tipoImp.split(" (")[0]})`;
    summary = impBloqueante
      ? impBloqueante.detalhe
      : `Embora exista uma aproximação entre ${aspect.de} e ${aspect.para}, um maléfico intercepta o caminho antes da perfeição, sinalizando obstáculo externo ou concorrência direta.`;
    orientacaoPratica = "Redobre a cautela com imprevistos, revise detalhes críticos e prepare um plano alternativo caso haja atraso, desistência ou interferência de terceiros.";
  } else if (mediacaoAtiva) {
    verdict = `Sim Indireto (${mediacaoAtiva.tipo.split(" (")[0]})`;
    summary = mediacaoAtiva.detalhe;
    orientacaoPratica = "O assunto não fecha de forma direta, mas avança por meio de intermediários, contatos ou mediação de terceiros — valorize alianças e canais de diálogo.";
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

  if (impRetorno && !prohibition && !impBloqueante) {
    summary += ` Atenção (Retorno de Luz): ${impRetorno.detalhe}`;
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

  const consensoMestres = buildMastersConsensus(topicKey, {
    aspect,
    reception,
    prohibition,
    impBloqueante,
    mediacaoAtiva,
    moonVoid: Boolean(radicalidade.luaForaDeCurso)
  });

  const orientacaoEnriquecida = `${orientacaoPratica} [${consensoMestres.vereditoConsenso} — ${consensoMestres.pareceres[0].texto}]`;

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
      prohibition,
      impedimentos: dinamicasAvancadas.impedimentos,
      mediacoes: dinamicasAvancadas.mediacoes
    },
    dinamicasAvancadas,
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
    consensoMestres,
    interpretacaoDidatica: {
      radicalidade: blocoRadicalidade,
      significadores: blocoSignificadores,
      fluxoLunar: blocoLuaFluxo,
      orientacao: orientacaoEnriquecida
    }
  };
}

module.exports = { TOPIC_HOUSES, analyzeHoraryQuestion };