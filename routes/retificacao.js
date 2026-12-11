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

      let listaFinal;
      if (Array.isArray(req.body?.eventos)) {
        listaFinal = saveEventosRetificacao(mapa.id, req.body.eventos);
      } else if (req.body?.data && req.body?.titulo) {
        const atuais = getEventosRetificacao(mapa.id);
        atuais.push({
          id: `ev_${Date.now()}`,
          data: req.body.data,
          titulo: req.body.titulo,
          categoria: req.body.categoria || "carreira",
          peso: Number(req.body.peso) || 2,
          notas: req.body.notas || ""
        });
        listaFinal = saveEventosRetificacao(mapa.id, atuais);
      } else {
        return res.status(400).json({ erro: "Informe a data e a descrição do evento." });
      }

      res.json({ eventos: listaFinal });
    } catch (err) {
      res.status(500).json({ erro: "Falha ao salvar eventos de retificação.", detalhe: err.message });
    }
  });

  router.delete("/eventos/:evId", (req, res) => {
    try {
      const mapa = db.buscarPorId(req.params.id);
      if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
      const atuais = getEventosRetificacao(mapa.id);
      const filtrados = atuais.filter((ev) => String(ev.id) !== String(req.params.evId));
      const salvos = saveEventosRetificacao(mapa.id, filtrados);
      res.json({ eventos: salvos });
    } catch (err) {
      res.status(500).json({ erro: "Falha ao excluir evento de retificação.", detalhe: err.message });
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
      const comparacao = compareCandidateTimes(mapa, req.body?.horarios || [], req.body || {});
      res.json({ comparacao, comparativo: comparacao });
    } catch (err) {
      res.status(500).json({ erro: "Falha ao comparar horários candidatos.", detalhe: err.message });
    }
  });

  router.post("/aplicar", (req, res) => {
    try {
      const mapa = db.buscarPorId(req.params.id);
      if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
      const horario = String(req.body?.horario || "").trim();
      if (!horario) return res.status(400).json({ erro: "Horário inválido." });

      const dadosAtualizados = { ...mapa, horaNascimento: horario };
      let atualizado = dadosAtualizados;
      if (typeof db.atualizar === "function") {
        atualizado = db.atualizar(mapa.id, dadosAtualizados);
      } else if (typeof db.editar === "function") {
        atualizado = db.editar(mapa.id, dadosAtualizados);
      } else if (typeof db.salvar === "function") {
        atualizado = db.salvar(dadosAtualizados);
      }

      res.json({ ok: true, mapa: atualizado });
    } catch (err) {
      res.status(500).json({ erro: "Falha ao aplicar o horário retificado.", detalhe: err.message });
    }
  });

  return router;
};