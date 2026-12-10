const express = require("express");
const {
  EVENT_CATEGORIES,
  getEventosRetificacao,
  saveEventosRetificacao,
  runRectification,
  compareCandidateTimes
} = require("../engine/rectification");

module.exports = function createRetificacaoRouter(db) {
  const router = express.Router({ mergeParams: true });

  router.get("/eventos", (req, res) => {
    try {
      const mapa = db.buscarPorId(req.params.id);
      if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
      res.json({
        categorias: EVENT_CATEGORIES,
        eventos: getEventosRetificacao(mapa.id)
      });
    } catch (err) {
      res.status(500).json({ erro: "Falha ao carregar eventos de retificação.", detalhe: err.message });
    }
  });

  router.post("/eventos", (req, res) => {
    try {
      const mapa = db.buscarPorId(req.params.id);
      if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
      const salvos = saveEventosRetificacao(mapa.id, req.body?.eventos || []);
      res.json({ eventos: salvos });
    } catch (err) {
      res.status(500).json({ erro: "Falha ao salvar eventos de retificação.", detalhe: err.message });
    }
  });

  router.post("/executar", (req, res) => {
    try {
      const mapa = db.buscarPorId(req.params.id);
      if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
      res.json(runRectification(mapa, req.body || {}));
    } catch (err) {
      res.status(500).json({ erro: "Falha ao executar o motor de retificação.", detalhe: err.message });
    }
  });

  router.post("/comparar", (req, res) => {
    try {
      const mapa = db.buscarPorId(req.params.id);
      if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
      const comparativo = compareCandidateTimes(mapa, req.body?.horarios || [], req.body || {});
      res.json({ comparativo });
    } catch (err) {
      res.status(500).json({ erro: "Falha ao comparar horários candidatos.", detalhe: err.message });
    }
  });

  return router;
};