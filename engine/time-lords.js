/* ==========================================================================
   SENHORES DO TEMPO — MÓDULO COMPARTILHADO (FIRDARIA & PROFECÇÕES ANUAIS)
   Fontes: Abū Maʿshar (Taḥwīl Sinī al-Mawālīd), Al-Bīrūnī e Guido Bonatti
   ========================================================================== */

const { SIGNS } = require("./traditional");

const MS_PER_YEAR = 365.242199 * 86400000;
const CHALDEAN_ORDER = ["Sol", "Vênus", "Mercúrio", "Lua", "Saturno", "Júpiter", "Marte"];

const FIRDARIA_DIURNAL = [
  { planeta: "Sol", anos: 10, isNode: false },
  { planeta: "Vênus", anos: 8, isNode: false },
  { planeta: "Mercúrio", anos: 13, isNode: false },
  { planeta: "Lua", anos: 9, isNode: false },
  { planeta: "Saturno", anos: 11, isNode: false },
  { planeta: "Júpiter", anos: 12, isNode: false },
  { planeta: "Marte", anos: 7, isNode: false },
  { planeta: "Nodo Norte", anos: 3, isNode: true },
  { planeta: "Nodo Sul", anos: 2, isNode: true }
];

/* Padrão Abū Maʿshar / Al-Bīrūnī: Nodos sempre ao final (70–75 anos) */
const FIRDARIA_NOCTURNAL_ABUMASHAR = [
  { planeta: "Lua", anos: 9, isNode: false },
  { planeta: "Saturno", anos: 11, isNode: false },
  { planeta: "Júpiter", anos: 12, isNode: false },
  { planeta: "Marte", anos: 7, isNode: false },
  { planeta: "Sol", anos: 10, isNode: false },
  { planeta: "Vênus", anos: 8, isNode: false },
  { planeta: "Mercúrio", anos: 13, isNode: false },
  { planeta: "Nodo Norte", anos: 3, isNode: true },
  { planeta: "Nodo Sul", anos: 2, isNode: true }
];

/* Variante latina associada a Guido Bonatti: Nodos inseridos após Marte (39–44 anos) */
const FIRDARIA_NOCTURNAL_BONATTI = [
  { planeta: "Lua", anos: 9, isNode: false },
  { planeta: "Saturno", anos: 11, isNode: false },
  { planeta: "Júpiter", anos: 12, isNode: false },
  { planeta: "Marte", anos: 7, isNode: false },
  { planeta: "Nodo Norte", anos: 3, isNode: true },
  { planeta: "Nodo Sul", anos: 2, isNode: true },
  { planeta: "Sol", anos: 10, isNode: false },
  { planeta: "Vênus", anos: 8, isNode: false },
  { planeta: "Mercúrio", anos: 13, isNode: false }
];

function getFirdariaSequence(isDiurna, variant = "abumashar") {
  if (isDiurna) return FIRDARIA_DIURNAL;
  return variant === "bonatti" ? FIRDARIA_NOCTURNAL_BONATTI : FIRDARIA_NOCTURNAL_ABUMASHAR;
}

function getCompletedAge(birthDate, refDate = new Date()) {
  const b = new Date(birthDate);
  const r = new Date(refDate);
  let age = r.getUTCFullYear() - b.getUTCFullYear();
  const bM = b.getUTCMonth();
  const bD = b.getUTCDate();
  if (r.getUTCMonth() < bM || (r.getUTCMonth() === bM && r.getUTCDate() < bD)) {
    age -= 1;
  }
  return Math.max(0, age);
}

function getFirdariaAtAge(ageYears, seita = "Diurna", variant = "abumashar") {
  const seq = getFirdariaSequence(seita === "Diurna", variant);
  const c = ((Number(ageYears) % 75) + 75) % 75;
  let acc = 0;
  for (const item of seq) {
    if (c >= acc && c < acc + item.anos) {
      if (item.isNode) {
        return { maior: item.planeta, sub: item.planeta, isNode: true };
      }
      const idxIni = CHALDEAN_ORDER.indexOf(item.planeta);
      const subIdx = Math.min(6, Math.floor((c - acc) / (item.anos / 7)));
      return {
        maior: item.planeta,
        sub: CHALDEAN_ORDER[(idxIni + subIdx) % 7],
        isNode: false
      };
    }
    acc += item.anos;
  }
  return { maior: "Sol", sub: "Sol", isNode: false };
}

function getAnnualProfectionCore(ascSignIndex, birthDate, refDate = new Date()) {
  const idade = getCompletedAge(birthDate, refDate);
  const casa = (idade % 12) + 1;
  const signIndex = ((Number(ascSignIndex) || 0) + casa - 1) % 12;
  const signMeta = SIGNS[signIndex];
  return {
    idade,
    casa,
    signIndex,
    signo: signMeta.nome,
    senhorAno: signMeta.regente
  };
}

module.exports = {
  MS_PER_YEAR,
  CHALDEAN_ORDER,
  FIRDARIA_DIURNAL,
  FIRDARIA_NOCTURNAL_ABUMASHAR,
  FIRDARIA_NOCTURNAL_BONATTI,
  getFirdariaSequence,
  getCompletedAge,
  getFirdariaAtAge,
  getAnnualProfectionCore
};
