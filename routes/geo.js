const express = require("express");

const BR_STATE_TZ = {
  "acre": "America/Rio_Branco",
  "amazonas": "America/Manaus",
  "roraima": "America/Boa_Vista",
  "rondônia": "America/Porto_Velho",
  "rondonia": "America/Porto_Velho",
  "mato grosso": "America/Cuiaba",
  "mato grosso do sul": "America/Campo_Grande",
  "bahia": "America/Bahia",
  "ceará": "America/Fortaleza",
  "ceara": "America/Fortaleza",
  "pernambuco": "America/Recife",
  "pará": "America/Belem",
  "para": "America/Belem",
  "tocantins": "America/Araguaina"
};

function computeOffsetForDate(timeZone, dateStr, timeStr = "12:00") {
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(dateStr || "") ? dateStr : new Date().toISOString().slice(0, 10);
  const safeTime = /^\d{2}:\d{2}/.test(timeStr || "") ? timeStr.slice(0, 5) : "12:00";

  const extractOffset = (probeDate) => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "longOffset",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit"
    }).formatToParts(probeDate);
    const val = parts.find((p) => p.type === "timeZoneName")?.value || "GMT-03:00";
    if (val === "GMT" || val === "UTC") return "+00:00";
    const m = val.match(/GMT([+-]\d{2}:\d{2})/);
    return m ? m[1] : "-03:00";
  };

  try {
    const utcGuess = new Date(`${safeDate}T${safeTime}:00Z`);
    const off1 = extractOffset(utcGuess);
    const sign = off1.startsWith("-") ? -1 : 1;
    const [hh, mm] = off1.slice(1).split(":").map(Number);
    const offMin = sign * (hh * 60 + mm);
    const refined = new Date(utcGuess.getTime() - offMin * 60000);
    return extractOffset(refined);
  } catch (_) {
    return "-03:00";
  }
}

function guessTimezone(countryCode, state, lng) {
  if (String(countryCode || "").toLowerCase() === "br") {
    const key = String(state || "").toLowerCase().trim();
    return BR_STATE_TZ[key] || "America/Sao_Paulo";
  }
  const h = Math.round((Number(lng) || -45) / 15);
  return h === 0 ? "UTC" : `Etc/GMT${h > 0 ? `-${h}` : `+${Math.abs(h)}`}`;
}

async function searchOpenMeteo(rawQuery, data, hora) {
  const cityOnly = rawQuery.split(",")[0].split("-")[0].trim();
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityOnly)}&count=8&language=pt&format=json`;
  const resp = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!resp.ok) throw new Error(`Open-Meteo HTTP ${resp.status}`);
  const json = await resp.json();

  return (json.results || []).map((item) => {
    const tz = item.timezone || guessTimezone(item.country_code, item.admin1, item.longitude);
    const fuso = computeOffsetForDate(tz, data, hora);
    const partes = [item.name, item.admin1, item.country].filter(Boolean);
    return {
      nome: item.name,
      estado: item.admin1 || "",
      pais: item.country || "",
      label: partes.join(", "),
      latitude: Number(Number(item.latitude).toFixed(4)),
      longitude: Number(Number(item.longitude).toFixed(4)),
      timezone: tz,
      fusoHorario: fuso
    };
  });
}

async function searchNominatim(rawQuery, data, hora) {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(rawQuery)}&format=json&addressdetails=1&limit=8&accept-language=pt-BR`;
  const resp = await fetch(url, {
    headers: { "User-Agent": "PegasusAstrologia/1.0 (local)" },
    signal: AbortSignal.timeout(6000)
  });
  if (!resp.ok) throw new Error(`Nominatim HTTP ${resp.status}`);
  const rows = await resp.json();

  return (rows || []).map((r) => {
    const addr = r.address || {};
    const nome = addr.city || addr.town || addr.village || addr.municipality || r.name || rawQuery;
    const estado = addr.state || "";
    const pais = addr.country || "";
    const tz = guessTimezone(addr.country_code, estado, r.lon);
    const fuso = computeOffsetForDate(tz, data, hora);
    return {
      nome,
      estado,
      pais,
      label: [nome, estado, pais].filter(Boolean).join(", "),
      latitude: Number(Number(r.lat).toFixed(4)),
      longitude: Number(Number(r.lon).toFixed(4)),
      timezone: tz,
      fusoHorario: fuso
    };
  });
}

module.exports = function createGeoRouter() {
  const router = express.Router();

  router.get("/buscar", async (req, res) => {
    try {
      const q = String(req.query.q || "").trim();
      const data = String(req.query.data || "").trim();
      const hora = String(req.query.hora || "12:00").trim();
      if (q.length < 2) return res.json({ resultados: [] });

      let resultados = [];
      try {
        resultados = await searchOpenMeteo(q, data, hora);
      } catch (_) {
        resultados = [];
      }

      if (!resultados.length) {
        resultados = await searchNominatim(q, data, hora);
      }

      res.json({ resultados });
    } catch (err) {
      console.error("Erro em /api/geo/buscar:", err.message);
      res.status(500).json({ erro: "Falha ao buscar município.", detalhe: err.message });
    }
  });

  router.get("/fuso", (req, res) => {
    const tz = String(req.query.tz || "America/Sao_Paulo");
    const data = String(req.query.data || "");
    const hora = String(req.query.hora || "12:00");
    res.json({ timezone: tz, fusoHorario: computeOffsetForDate(tz, data, hora) });
  });

  return router;
};