const { calculateChartPositions, norm360 } = require("../engine/ephemeris");
const { analyzeTraditionalChart } = require("../engine/traditional");
const { syncMarriageAndErosLots } = require("../engine/natal-prose");
const { computeAdvancedPredictions } = require("../engine/predictive-advanced");

function runMapAudit(label, mapa) {
  const raw = calculateChartPositions(mapa);
  const calc = analyzeTraditionalChart(raw, { sexo: mapa.sexo });
  const lotsSync = syncMarriageAndErosLots(calc, mapa);
  const adv = computeAdvancedPredictions(mapa, "2026-12-18", "ptolemy");

  const getLot = (arr, prefix) => arr.find((x) => String(x.nome || "").toLowerCase().includes(prefix));
  const tradEros = getLot(calc.partes, "eros");
  const syncEros = getLot(lotsSync, "eros");
  const tradCas = getLot(calc.partes, "casamento (árabe)") || getLot(calc.partes, "casamento (arabe)");
  const syncCas = getLot(lotsSync, "casamento (árabe)") || getLot(lotsSync, "casamento (arabe)");

  const diffEros = tradEros && syncEros ? Math.abs(norm360(tradEros.lon) - norm360(syncEros.lon)) : 0;
  const diffCas = tradCas && syncCas ? Math.abs(norm360(tradCas.lon) - norm360(syncCas.lon)) : 0;

  if (diffEros > 0.01 || diffCas > 0.01) {
    throw new Error(`[${label}] Divergência de lotes: Eros=${diffEros.toFixed(4)}°, Casamento=${diffCas.toFixed(4)}°`);
  }

  console.log(
    `[OK] ${label} | Seita: ${calc.seita} | Almuten: ${calc.almuten.vencedor} | ` +
    `ZR Fortuna L1: ${adv.liberacaoZodiacal.fortuna.ativoL1?.signo || "-"} | Eros/Casamento alinhados`
  );
}

const diurno = {
  nome: "Teste Diurno (BH)",
  dataNascimento: "1995-03-08",
  horaNascimento: "09:14:00",
  fusoHorario: "-03:00",
  latitude: -19.9167,
  longitude: -43.9345,
  sexo: "masculino"
};

const noturno = {
  nome: "Teste Noturno (BH)",
  dataNascimento: "1995-03-08",
  horaNascimento: "22:30:00",
  fusoHorario: "-03:00",
  latitude: -19.9167,
  longitude: -43.9345,
  sexo: "feminino"
};

runMapAudit("Diurno", diurno);
runMapAudit("Noturno", noturno);