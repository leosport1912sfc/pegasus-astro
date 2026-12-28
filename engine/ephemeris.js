const Astronomy = require("astronomy-engine");

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

function norm360(deg) {
    return ((deg % 360) + 360) % 360;
}

function signedDiff(a, b) {
    let d = norm360(a) - norm360(b);
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    return d;
}

function toUtcDate(dataStr, horaStr, fusoStr = "-03:00") {
    const hora = horaStr && horaStr.trim() ? horaStr.trim() : "12:00:00";
    const horaCompleta = hora.length === 5 ? `${hora}:00` : hora;
    const fuso = fusoStr && /^[+-]\d{2}:\d{2}$/.test(fusoStr) ? fusoStr : "-03:00";
    return new Date(`${dataStr}T${horaCompleta}${fuso}`);
}

function getPlanetLon(body, time) {
    if (body === "Sun") return norm360(Astronomy.SunPosition(time).elon);
    if (body === "Moon") return norm360(Astronomy.EclipticGeoMoon(time).lon);
    const vec = Astronomy.GeoVector(body, time, true);
    return norm360(Astronomy.Ecliptic(vec).elon);
}

function getPlanetSpeed(body, date) {
    const t1 = Astronomy.MakeTime(new Date(date.getTime() - 3600 * 1000));
    const t2 = Astronomy.MakeTime(new Date(date.getTime() + 3600 * 1000));
    let diff = getPlanetLon(body, t2) - getPlanetLon(body, t1);
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    return (diff / 2) * 24;
}

function calcAngles(time, lat, lon) {
    const gmst = Astronomy.SiderealTime(time);
    const lst = norm360(gmst * 15 + lon);
    const eps = Astronomy.e_tilt(time).tobl * RAD;
    const lstRad = lst * RAD;
    const latRad = lat * RAD;

    const mc = norm360(Math.atan2(Math.sin(lstRad), Math.cos(lstRad) * Math.cos(eps)) * DEG);

    const asc = norm360(
        Math.atan2(
            Math.cos(lstRad),
            -(Math.sin(lstRad) * Math.cos(eps) + Math.tan(latRad) * Math.sin(eps))
        ) * DEG
    );

    const coLat = (lat >= 0 ? 90 - lat : -(90 + lat)) * RAD;
    const ramcVtx = norm360(lst + 180) * RAD;
    const vertex = norm360(
        Math.atan2(
            Math.cos(ramcVtx),
            -(Math.sin(ramcVtx) * Math.cos(eps) + Math.tan(coLat) * Math.sin(eps))
        ) * DEG
    );

    return {
        asc,
        mc,
        dsc: norm360(asc + 180),
        ic: norm360(mc + 180),
        vertex,
        antivertex: norm360(vertex + 180),
        lst
    };
}

/**
 * Encontra o instante exato (precisão de ~3s) em que o ASC ou MC cruza targetLon
 * dentro de uma janela de 24h a partir de startMs.
 */
function findExactAngleCrossing(targetLon, startMs, lat, lon, angleKey = "asc") {
    const stepMs = 3600 * 1000; // 1h
    const evalDiff = (ms) => {
        const ang = calcAngles(Astronomy.MakeTime(new Date(ms)), lat, lon);
        return signedDiff(ang[angleKey], targetLon);
    };

    let prevMs = startMs;
    let prevD = evalDiff(prevMs);

    for (let i = 1; i <= 24; i++) {
        const curMs = startMs + i * stepMs;
        const curD = evalDiff(curMs);
        if (prevD <= 0 && curD >= 0 && Math.abs(prevD) < 90 && Math.abs(curD) < 90) {
            let lo = prevMs;
            let hi = curMs;
            for (let it = 0; it < 11; it++) {
                const mid = (lo + hi) / 2;
                if (evalDiff(mid) < 0) lo = mid;
                else hi = mid;
            }
            return new Date((lo + hi) / 2);
        }
        prevMs = curMs;
        prevD = curD;
    }
    return null;
}

function calcMeanNodes(date) {
    const jd = date.getTime() / 86400000 + 2440587.5;
    const T = (jd - 2451545.0) / 36525.0;
    const north = norm360(125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000);
    return { north, south: norm360(north + 180) };
}

function isDiurnalChart(time, lat, lon) {
    const obs = new Astronomy.Observer(lat, lon, 0);
    const eq = Astronomy.Equator("Sun", time, obs, true, true);
    const hor = Astronomy.Horizon(time, obs, eq.ra, eq.dec, "normal");
    return hor.altitude >= 0;
}

function findPrenatalSyzygy(birthDate, isDiurnal) {
    const start = new Date(birthDate.getTime() - 32 * 86400000);
    const candidates = [];

    for (const phase of [0, 180]) {
        let cursor = Astronomy.MakeTime(start);
        for (let i = 0; i < 2; i++) {
            const hit = Astronomy.SearchMoonPhase(phase, cursor, 35);
            if (hit && hit.date < birthDate) {
                candidates.push({ type: phase === 0 ? "Lua Nova" : "Lua Cheia", time: hit });
                cursor = Astronomy.MakeTime(new Date(hit.date.getTime() + 86400000));
            }
        }
    }

    candidates.sort((a, b) => b.time.date - a.time.date);
    const latest = candidates[0];
    if (!latest) return { type: "Lua Nova", lon: getPlanetLon("Sun", Astronomy.MakeTime(birthDate)) };

    const lon =
        latest.type === "Lua Nova" || isDiurnal
            ? getPlanetLon("Sun", latest.time)
            : getPlanetLon("Moon", latest.time);

    return { type: latest.type, date: latest.time.date.toISOString(), lon };
}

function calculateChartPositions(mapa) {
    const date = toUtcDate(mapa.dataNascimento, mapa.horaNascimento, mapa.fusoHorario);
    const time = Astronomy.MakeTime(date);
    const hasTime = Boolean(mapa.horaNascimento && mapa.horaNascimento.trim());
    const isDiurnal = isDiurnalChart(time, mapa.latitude, mapa.longitude);
    const angles = calcAngles(time, mapa.latitude, mapa.longitude);
    const nodes = calcMeanNodes(date);
    const syzygy = findPrenatalSyzygy(date, isDiurnal);

    const bodies = [
        ["Sol", "Sun", "al-Shams"],
        ["Lua", "Moon", "al-Qamar"],
        ["Mercúrio", "Mercury", "ʿUṭārid"],
        ["Vênus", "Venus", "al-Zuhrah"],
        ["Marte", "Mars", "al-Mirrīkh"],
        ["Júpiter", "Jupiter", "al-Mushtarī"],
        ["Saturno", "Saturn", "Zuḥal"]
    ];

    const planets = {};
    for (const [nome, body, arabe] of bodies) {
        const lon = getPlanetLon(body, time);
        const speed = getPlanetSpeed(body, date);
        planets[nome] = {
            nome,
            arabe,
            lon,
            speed,
            retrograde: speed < 0
        };
    }

    return {
        dateUtc: date.toISOString(),
        hasTime,
        isDiurnal,
        latitude: mapa.latitude,
        longitude: mapa.longitude,
        angles,
        nodes,
        syzygy,
        planets
    };
}


function formatArcDistance(diffDegrees) {
    const totalSeconds = Math.round(Math.abs(Number(diffDegrees) || 0) * 3600);
    const deg = Math.floor(totalSeconds / 3600);
    const min = Math.floor((totalSeconds % 3600) / 60);
    const sec = totalSeconds % 60;
    if (deg > 0) return `${deg}°${String(min).padStart(2, "0")}'`;
    if (min > 0) return `${min}'${String(sec).padStart(2, "0")}″`;
    return `0'${String(sec).padStart(2, "0")}″`;
}

function formatDegMin(degVal) {
    const totalMinutes = Math.round(Math.abs(Number(degVal) || 0) * 60);
    const deg = Math.floor(totalMinutes / 60);
    const min = totalMinutes % 60;
    return `${String(deg).padStart(2, "0")}°${String(min).padStart(2, "0")}'`;
}

module.exports = {
    calculateChartPositions,
    formatArcDistance,
    formatDegMin,
    norm360,
    signedDiff,
    toUtcDate,
    getPlanetLon,
    getPlanetSpeed,
    calcAngles,
    calcMeanNodes,
    isDiurnalChart,
    findExactAngleCrossing
};