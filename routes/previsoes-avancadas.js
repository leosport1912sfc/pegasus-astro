const express = require("express");
const { computeAdvancedPredictions } = require("../engine/predictive-advanced");

module.exports = function createPrevisoesAvancadasRouter(db) {
  const router = express.Router({ mergeParams: true });

  router.get("/", (req, res) => {
    try {
      const mapa = db.buscarPorId(req.params.id);
      if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
      const data = req.query.data || new Date().toISOString().slice(0, 10);
      const chave = req.query.chave === "naibod" ? "naibod" : "ptolemy";
      res.json(computeAdvancedPredictions(mapa, data, chave));
    } catch (err) {
      res.status(500).json({ erro: "Falha ao calcular previsões avançadas.", detalhe: err.message });
    }
  });

  return router;
};