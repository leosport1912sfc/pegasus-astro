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

  const angularesRL = planetasRL.filter((p) => p.angularRL);

  // Sobreposições exatas (≤ 3°) da Revolução Lunar sobre pontos natais
  const dscNatalLon = norm360(calculoNatal.angulos.dsc?.lon ?? (calculoNatal.angulos.asc.lon + 180));
  const alvosNatais = [
    { nome: "Ascendente Natal", lon: calculoNatal.angulos.asc.lon },
    { nome: "Meio do Céu Natal", lon: calculoNatal.angulos.mc.lon },
    { nome: "Descendente Natal", lon: dscNatalLon },
    { nome: "Sol Natal", lon: calculoNatal.planetas.Sol.lon },
    { nome: "Vênus Natal", lon: calculoNatal.planetas.Vênus.lon },
    { nome: "Júpiter Natal", lon: calculoNatal.planetas.Júpiter.lon }
  ];

  const sobreposicoes = [];
  for (const alv of alvosNatais) {
    const dAsc = angularDiff(chartRL.angulos.asc.lon, alv.lon);
    if (dAsc <= 3.0) {
      sobreposicoes.push(`ASC da Revolução Lunar (${chartRL.angulos.asc.formatado}) ☌ ${alv.nome} (${dAsc.toFixed(1)}°) — ativação direta neste ciclo lunar.`);
    }
  }
  for (const pr of planetasRL) {
    if (pr.nome === "Lua") continue;
    for (const alv of alvosNatais) {
      const d = angularDiff(pr.lon, alv.lon);
      if (d <= 2.5) {
        sobreposicoes.push(`${pr.nome} da Revolução Lunar (${pr.formatado}) ☌ ${alv.nome} (${d.toFixed(1)}°).`);
      }
    }
  }

  const temaAsc = HOUSE_THEMES_RL[ascRLNaCasaNatal] || "questões práticas do mês";
  const temaReg = HOUSE_THEMES_RL[regAscRLObj?.house || 1] || "esta área";
  const temaSenhor = HOUSE_THEMES_RL[senhorAnoRL?.house || 1] || "o tema anual";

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
    sobreposicoes: sobreposicoes.slice(0, 8),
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
