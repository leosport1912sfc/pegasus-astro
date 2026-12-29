const express = require("express");
const { calculateChartPositions } = require("../engine/ephemeris");
const { analyzeHoraryQuestion, TOPIC_HOUSES } = require("../engine/horary");
const { calculateCareerAndWealth } = require("../engine/career-wealth");
const { calculatePartnerships, comparePartnerships } = require("../engine/partnerships");
const { calculateLunarReturn } = require("../engine/lunar-return");

const memoryEvents = new Map();

function getEventsStore(db) {
  if (db && typeof db.getEventos === "function" && typeof db.saveEventos === "function") {
    return db;
  }
  return {
    getEventos: (mapaId) => memoryEvents.get(String(mapaId)) || [],
    saveEventos: (mapaId, list) => memoryEvents.set(String(mapaId), list)
  };
}

function resolveMapaStateless(req, dbProxy) {
  const raw = req.body?.mapaJson;
  if (raw) {
    try {
      return typeof raw === "string" ? JSON.parse(raw) : raw;
    } catch (_) {
      return null;
    }
  }
  return dbProxy.buscarPorId(req.params.id);
}

function resolveRefDate(req) {
  const dataStr = req.body?.data || req.query?.data;
  const refDate = dataStr ? new Date(`${dataStr}T12:00:00Z`) : new Date();
  return Number.isNaN(refDate.getTime()) ? new Date() : refDate;
}

module.exports = function createComplementosRouter(dbProxy, computeFullChart) {
  const router = express.Router();

  /* 1. Catálogo de Tópicos da Horária */
  router.get("/api/horaria/topicos", (_req, res) => {
    res.json(TOPIC_HOUSES);
  });

  /* 2. Cálculo de Astrologia Horária (al-Masāʾil) com Roda SVG */
  router.post("/api/horaria", (req, res) => {
    try {
      const {
        dataPergunta,
        horaPergunta,
        fusoHorario = "-03:00",
        latitude = -19.9167,
        longitude = -43.9345,
        topico = "emprego_carreira",
        perguntaTexto = ""
      } = req.body || {};

      const now = new Date();
      const pad = (n) => String(n).padStart(2, "0");
      const dataFinal = dataPergunta || `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      const horaFinal = horaPergunta || `${pad(now.getHours())}:${pad(now.getMinutes())}:00`;

      const mapaMomento = {
        dataNascimento: dataFinal,
        horaNascimento: horaFinal,
        fusoHorario,
        latitude: Number(latitude),
        longitude: Number(longitude)
      };

      const rawChart = calculateChartPositions(mapaMomento);
      const refDate = new Date(rawChart.dateUtc);
      const resultado = analyzeHoraryQuestion(rawChart, mapaMomento, topico, refDate);

      res.json({
        ok: true,
        perguntaTexto: String(perguntaTexto).trim(),
        ...resultado
      });
    } catch (err) {
      console.error("[POST /api/horaria]", err);
      res.status(400).json({ ok: false, error: err.message || "Falha ao calcular carta horária." });
    }
  });

  /* 3. Carreira & Riqueza (al-ʿAmal wa-l-Māl) — Stateless (GET ou POST com mapaJson) */
  router.all("/api/mapas/:id/carreira-riqueza", (req, res) => {
    try {
      const mapa = resolveMapaStateless(req, dbProxy);
      if (!mapa) return res.status(404).json({ ok: false, error: "Mapa não encontrado." });
      const safeRef = resolveRefDate(req);
      const calculo = computeFullChart(mapa, safeRef);
      const dados = calculateCareerAndWealth(calculo, mapa, safeRef);
      res.json({ ok: true, ...dados });
    } catch (err) {
      console.error("[ALL /api/mapas/:id/carreira-riqueza]", err);
      res.status(500).json({ ok: false, error: err.message || "Falha ao calcular Carreira & Riqueza." });
    }
  });

  /* 3b. Parcerias, Amor & Casamento (al-Tazwīj wa-l-Maḥabba) — Stateless (GET ou POST com mapaJson) */
  router.all("/api/mapas/:id/parcerias", (req, res) => {
    try {
      const mapa = resolveMapaStateless(req, dbProxy);
      if (!mapa) return res.status(404).json({ ok: false, error: "Mapa não encontrado." });
      const safeRef = resolveRefDate(req);
      const calculo = computeFullChart(mapa, safeRef);
      const dados = calculatePartnerships(calculo, mapa, safeRef);
      res.json({ ok: true, ...dados });
    } catch (err) {
      console.error("[ALL /api/mapas/:id/parcerias]", err);
      res.status(500).json({ ok: false, error: err.message || "Falha ao calcular Parcerias." });
    }
  });

  /* 3c. Parcerias Comparativo (A × B) — Stateless (GET ou POST com mapaJson e mapaBJson) */
  router.all("/api/mapas/:id/parcerias/comparar/:idB", (req, res) => {
    try {
      const mapaA = resolveMapaStateless(req, dbProxy);
      let mapaB = null;
      const rawB = req.body?.mapaBJson;
      if (rawB) {
        try { mapaB = typeof rawB === "string" ? JSON.parse(rawB) : rawB; } catch (_) { mapaB = null; }
      }
      if (!mapaB) mapaB = dbProxy.buscarPorId(req.params.idB);

      if (!mapaA || !mapaB) {
        return res.status(404).json({ ok: false, error: "Um ou ambos os mapas não foram encontrados para comparação." });
      }
      const safeRef = resolveRefDate(req);
      const calcA = computeFullChart(mapaA, safeRef);
      const calcB = computeFullChart(mapaB, safeRef);
      const dados = comparePartnerships(calcA, mapaA, calcB, mapaB, safeRef);
      res.json({ ok: true, ...dados });
    } catch (err) {
      console.error("[ALL /api/mapas/:id/parcerias/comparar/:idB]", err);
      res.status(500).json({ ok: false, error: err.message || "Falha ao comparar Parcerias." });
    }
  });

  /* 4. Revolução Lunar Mensal (al-Taḥwīl al-Shahrī) — Stateless (GET ou POST com mapaJson) */
  router.all("/api/mapas/:id/revolucao-lunar", (req, res) => {
    try {
      const mapa = resolveMapaStateless(req, dbProxy);
      if (!mapa) return res.status(404).json({ ok: false, error: "Mapa não encontrado." });
      const safeRef = resolveRefDate(req);
      const calculo = computeFullChart(mapa, safeRef);
      const dados = calculateLunarReturn(calculo, mapa, safeRef);
      res.json({ ok: true, ...dados });
    } catch (err) {
      console.error("[ALL /api/mapas/:id/revolucao-lunar]", err);
      res.status(500).json({ ok: false, error: err.message || "Falha ao calcular Revolução Lunar." });
    }
  });

  /* 5. Diário de Eventos Biográficos */
  router.get("/api/mapas/:id/eventos", (req, res) => {
    const store = getEventsStore(req.app.locals.db);
    const eventos = store.getEventos(req.params.id);
    res.json({ ok: true, eventos });
  });

  router.post("/api/mapas/:id/eventos", (req, res) => {
    try {
      const { data, titulo, categoria = "geral", notas = "" } = req.body || {};
      if (!data || !titulo) {
        return res.status(400).json({ ok: false, error: "Informe data e título do evento." });
      }
      const store = getEventsStore(req.app.locals.db);
      const atual = [...store.getEventos(req.params.id)];
      const novo = {
        id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        data: String(data).slice(0, 10),
        titulo: String(titulo).trim(),
        categoria: String(categoria).trim(),
        notas: String(notas).trim()
      };
      atual.push(novo);
      atual.sort((a, b) => a.data.localeCompare(b.data));
      store.saveEventos(req.params.id, atual);
      res.json({ ok: true, evento: novo, eventos: atual });
    } catch (err) {
      res.status(400).json({ ok: false, error: err.message });
    }
  });

  router.delete("/api/mapas/:id/eventos/:evId", (req, res) => {
    const store = getEventsStore(req.app.locals.db);
    const filtrado = store.getEventos(req.params.id).filter((e) => e.id !== req.params.evId);
    store.saveEventos(req.params.id, filtrado);
    res.json({ ok: true, eventos: filtrado });
  });

  /* 6. Configuração de PDF Modular */
  router.post("/api/pdf-modular/config", (req, res) => {
    const allowed = [
      "capa",
      "natal",
      "firdaria",
      "profeccoes",
      "revolucao_solar",
      "revolucao_lunar",
      "estrelas_fixas",
      "relacionamentos",
      "casas",
      "aspectos",
      "previsoes",
      "vitalidade"
    ];
    const requested = Array.isArray(req.body?.sections) ? req.body.sections : allowed;
    const sections = requested.filter((s) => allowed.includes(s));
    const finalSections = sections.length ? sections : ["capa", "natal"];
    res.json({
      ok: true,
      sections: finalSections,
      queryParam: encodeURIComponent(finalSections.join(","))
    });
  });

  return router;
};
