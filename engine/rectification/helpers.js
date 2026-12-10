const Astronomy = require("astronomy-engine");
const { norm360, getPlanetLon } = require("../ephemeris");
const { SIGNS } = require("../traditional");
const { parseOffsetMin } = require("../today");
const {
    OBLIQUITY_DEG,
    DEG2RAD,
    RAD2DEG,
    EXALTATIONS,
    DOROTHEAN_TRIPLICITY,
    SIGN_ELEMENT,
    EGYPTIAN_TERMS,
    CHALDEAN_FACE_CYCLE
} = require("./constants");

function fmtLocalHHMMSS(dateObj, offsetMin) {
    const d = new Date(dateObj.getTime() + offsetMin * 60000);
    return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}:${String(d.getUTCSeconds()).padStart(2, "0")}`;
}

function getBaseBirthDate(mapa, fallbackHora = "12:00:00") {
    const horaRaw = mapa.horaNascimento && mapa.horaNascimento.trim() ? mapa.horaNascimento.trim() : fallbackHora;
    const hora = horaRaw.length === 5 ? `${horaRaw}:00` : horaRaw;
    const fuso = mapa.fusoHorario || "-03:00";
    return new Date(`${mapa.dataNascimento}T${hora}${fuso}`);
}

function getLocalDayBoundsUtc(mapa) {
    const offsetMin = parseOffsetMin(mapa.fusoHorario || "-03:00");
    const [y, m, d] = String(mapa.dataNascimento).split("-").map(Number);
    const localMidUtc = Date.UTC(y, m - 1, d, 0, 0, 0);
    const dayStartMs = localMidUtc - offsetMin * 60000;
    return { dayStartMs, dayEndMs: dayStartMs + 24 * 3600000 - 60000, offsetMin };
}

function getEgyptianTermLord(lonDeg) {
    const l = norm360(lonDeg);
    const sIdx = Math.floor(l / 30);
    const deg = l % 30;
    for (const [planet, lim] of EGYPTIAN_TERMS[sIdx]) {
        if (deg < lim) return planet;
    }
    return EGYPTIAN_TERMS[sIdx][4][0];
}

function getChaldeanFaceLord(lonDeg) {
    const l = norm360(lonDeg);
    const sIdx = Math.floor(l / 30);
    const dec = Math.min(2, Math.floor((l % 30) / 10));
    return CHALDEAN_FACE_CYCLE[(sIdx * 3 + dec) % 7];
}

function getDegreeAlmuten(lonDeg, isDiurnal) {
    const l = norm360(lonDeg);
    const sIdx = Math.floor(l / 30);
    const scores = { Sol: 0, Lua: 0, Mercúrio: 0, Vênus: 0, Marte: 0, Júpiter: 0, Saturno: 0 };
    const breakdown = { Sol: [], Lua: [], Mercúrio: [], Vênus: [], Marte: [], Júpiter: [], Saturno: [] };

    const dom = SIGNS[sIdx].regente;
    scores[dom] += 5;
    breakdown[dom].push("Domicílio (+5)");

    const ex = EXALTATIONS[sIdx];
    if (ex) {
        scores[ex] += 4;
        breakdown[ex].push("Exaltação (+4)");
    }

    const elem = SIGN_ELEMENT[sIdx];
    const [tripDiur, tripNot, tripPart] = DOROTHEAN_TRIPLICITY[elem];
    const tripPrincipal = isDiurnal ? tripDiur : tripNot;
    scores[tripPrincipal] += 3;
    breakdown[tripPrincipal].push("Triplicidade (+3)");
    if (tripPart !== tripPrincipal) {
        scores[tripPart] += 1;
        breakdown[tripPart].push("Tripl. Part. (+1)");
    }

    const term = getEgyptianTermLord(l);
    scores[term] += 2;
    breakdown[term].push("Termo Egípcio (+2)");

    const face = getChaldeanFaceLord(l);
    scores[face] += 1;
    breakdown[face].push("Face Caldeia (+1)");

    const ranking = Object.entries(scores)
        .map(([planeta, pontos]) => ({ planeta, pontos, detalhes: breakdown[planeta] }))
        .sort((a, b) => b.pontos - a.pontos);

    return { vencedor: ranking[0].planeta, pontos: ranking[0].pontos, ranking };
}

function calcSphericalCoords(lonDeg, latDeg) {
    const lam = norm360(lonDeg) * DEG2RAD;
    const eps = OBLIQUITY_DEG * DEG2RAD;
    const ra = norm360(Math.atan2(Math.sin(lam) * Math.cos(eps), Math.cos(lam)) * RAD2DEG);
    const sinDec = Math.max(-1, Math.min(1, Math.sin(eps) * Math.sin(lam)));
    const dec = Math.asin(sinDec);
    const tanPhi = Math.tan(latDeg * DEG2RAD);
    const sinAD = Math.max(-0.9999, Math.min(0.9999, Math.tan(dec) * tanPhi));
    const ad = Math.asin(sinAD) * RAD2DEG;
    const oa = norm360(ra - ad);
    const od = norm360(ra + ad);
    return { ra, dec: dec * RAD2DEG, ad, oa, od };
}

function buildDayPlanetInterpolator(dayStartMs) {
    const bodies = [
        ["Sol", "Sun"], ["Lua", "Moon"], ["Mercúrio", "Mercury"],
        ["Vênus", "Venus"], ["Marte", "Mars"], ["Júpiter", "Jupiter"], ["Saturno", "Saturn"]
    ];
    const stepMs = 2 * 3600000;
    const samples = [];
    for (let i = 0; i <= 12; i++) {
        const ms = dayStartMs + i * stepMs;
        const tm = Astronomy.MakeTime(new Date(ms));
        const pos = {};
        for (const [nome, body] of bodies) {
            pos[nome] = getPlanetLon(body, tm);
        }
        samples.push({ ms, pos });
    }

    return function getPlanetsAt(ms) {
        const idx = Math.max(0, Math.min(11, Math.floor((ms - dayStartMs) / stepMs)));
        const s0 = samples[idx];
        const s1 = samples[idx + 1];
        const frac = Math.max(0, Math.min(1, (ms - s0.ms) / stepMs));
        const out = {};
        for (const [nome] of bodies) {
            let diff = s1.pos[nome] - s0.pos[nome];
            if (diff > 180) diff -= 360;
            if (diff < -180) diff += 360;
            out[nome] = norm360(s0.pos[nome] + diff * frac);
        }
        return out;
    };
}

function findSolarReturnDate(natalSunLon, targetYear, birthMonth, birthDay) {
    let ms = Date.UTC(targetYear, birthMonth - 1, birthDay, 12, 0, 0);
    for (let i = 0; i < 6; i++) {
        const tm = Astronomy.MakeTime(new Date(ms));
        const curLon = getPlanetLon("Sun", tm);
        let diff = natalSunLon - curLon;
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        if (Math.abs(diff) < 0.0002) break;
        ms += (diff / 0.985647) * 86400000;
    }
    return new Date(ms);
}

module.exports = {
    fmtLocalHHMMSS,
    getBaseBirthDate,
    getLocalDayBoundsUtc,
    getEgyptianTermLord,
    getChaldeanFaceLord,
    getDegreeAlmuten,
    calcSphericalCoords,
    buildDayPlanetInterpolator,
    findSolarReturnDate
};