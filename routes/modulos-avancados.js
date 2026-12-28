const express = require("express");
const { toUtcDate } = require("../engine/ephemeris");
const { calculateLongevityAnalysis } = require("../engine/longevity");
const {
    calculateIndividualRelationships,
    calculateSynastryAndSynchrony
} = require("../engine/relationships");
const {
    buildPrevisoesExtra,
    buildPredictiveBulletinHTML
} = require("../engine/previsoes-extra");
const {
    evalAnimodarSubmethods,
    checkStarsAtAngles,
    reverseEngineerEvent,
    runPrecisionZoomSeconds,
    buildBeforeAfterComparison
} = require("../engine/retificacao-extra");
const {
    auditElectionMoment,
    searchTopElectionsExtra,
    validatePlanetaryTalismanMoment,
    validateMansionTalismanMoment,
    searchMansionTalismanWindows,
    getMansoesCatalogAndNow,
    getCurrentLunarMansionStatus,
    getTalismanRitualSheet
} = require("../engine/eleicoes-talismas-extra");
const { buildCeuHojeExtra } = require("../engine/ceu-hoje-extra");

module.exports = function createModulosAvancadosRouter(db, computeFullChart) {
    const router = express.Router();

    /* VITALIDADE & LONGEVIDADE — Stateless (GET ou POST com mapaJson) */
    router.all("/:id/vitalidade", (req, res) => {
        try {
            let mapa = null;
            if (req.body?.mapaJson) {
                try {
                    mapa = typeof req.body.mapaJson === "string"
                        ? JSON.parse(req.body.mapaJson)
                        : req.body.mapaJson;
                } catch (_) {
                    mapa = null;
                }
            }
            if (!mapa) mapa = db.buscarPorId(req.params.id);
            if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
            const dataStr = req.body?.data || req.query?.data;
            const refDate = dataStr ? new Date(`${dataStr}T12:00:00Z`) : new Date();
            const safeDate = Number.isNaN(refDate.getTime()) ? new Date() : refDate;
            const c = computeFullChart(mapa, safeDate);
            res.json(calculateLongevityAnalysis(c, mapa, safeDate));
        } catch (err) {
            res.status(500).json({ erro: "Falha ao calcular Vitalidade e Longevidade.", detalhe: err.message });
        }
    });

    /* RELACIONAMENTOS & SINASTRIA */
    router.get("/:id/relacionamentos", (req, res) => {
        try {
            const mapa = db.buscarPorId(req.params.id);
            if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
            const refDate = req.query.data ? new Date(`${req.query.data}T12:00:00Z`) : new Date();
            const safeDate = Number.isNaN(refDate.getTime()) ? new Date() : refDate;
            const c = computeFullChart(mapa, safeDate);
            res.json(calculateIndividualRelationships(c, mapa, safeDate));
        } catch (err) {
            res.status(500).json({ erro: "Falha ao calcular Relacionamentos.", detalhe: err.message });
        }
    });

    router.get("/:id/sinastria/:otherId", (req, res) => {
        try {
            const mapaA = db.buscarPorId(req.params.id);
            const mapaB = db.buscarPorId(req.params.otherId);
            if (!mapaA || !mapaB) return res.status(404).json({ erro: "Um dos mapas não foi encontrado." });
            const refDate = req.query.data ? new Date(`${req.query.data}T12:00:00Z`) : new Date();
            const safeDate = Number.isNaN(refDate.getTime()) ? new Date() : refDate;
            const calcA = computeFullChart(mapaA, safeDate);
            const calcB = computeFullChart(mapaB, safeDate);
            res.json(calculateSynastryAndSynchrony(calcA, mapaA, calcB, mapaB, safeDate));
        } catch (err) {
            res.status(500).json({ erro: "Falha ao calcular Sinastria e Sincronia.", detalhe: err.message });
        }
    });

    /* PREVISÕES EXTRA & BOLETIM PDF */
    router.get("/:id/previsoes-extra", (req, res) => {
        try {
            const mapa = db.buscarPorId(req.params.id);
            if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
            const refDate = req.query.data ? new Date(`${req.query.data}T12:00:00Z`) : new Date();
            const safeDate = Number.isNaN(refDate.getTime()) ? new Date() : refDate;
            const c = computeFullChart(mapa, safeDate);
            res.json(buildPrevisoesExtra(c, mapa, safeDate));
        } catch (err) {
            res.status(500).json({ erro: "Falha ao calcular módulos extras de Previsões.", detalhe: err.message });
        }
    });

    router.all("/:id/boletim-preditivo", (req, res) => {
        try {
            let mapa = null;
            if (req.body?.mapaJson) {
                try { mapa = JSON.parse(req.body.mapaJson); } catch (_) { }
            }
            if (!mapa) mapa = db.buscarPorId(req.params.id);
            if (!mapa) return res.status(404).send("Mapa não encontrado.");
            const dataParam = req.query.data || req.body?.data;
            const refDate = dataParam ? new Date(`${dataParam}T12:00:00Z`) : new Date();
            const safeDate = Number.isNaN(refDate.getTime()) ? new Date() : refDate;
            const c = computeFullChart(mapa, safeDate);
            const extra = buildPrevisoesExtra(c, mapa, safeDate);
            const rawTheme = String(req.query.theme || req.body?.theme || "light").toLowerCase();
            const theme = ["light", "dark", "obsidian", "emerald", "twilight"].includes(rawTheme) ? rawTheme : "light";
            res.send(buildPredictiveBulletinHTML(mapa, c, extra, { theme }));
        } catch (err) {
            res.status(500).send(`Erro ao gerar boletim: ${err.message}`);
        }
    });

    /* RETIFICAÇÃO EXTRA */
    router.get("/:id/retificacao-extra/diagnostico", (req, res) => {
        try {
            const mapa = db.buscarPorId(req.params.id);
            if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
            const c = computeFullChart(mapa, new Date());
            const birthUtc = toUtcDate(mapa.dataNascimento, mapa.horaNascimento || "12:00:00", mapa.fusoHorario);
            const animodar = evalAnimodarSubmethods(c, birthUtc);
            const estrelasAngulos = checkStarsAtAngles(c, c.todasEstrelasCatalogo || [], 1.0);
            res.json({ horaAtual: mapa.horaNascimento || "—", animodar, estrelasAngulos });
        } catch (err) {
            res.status(500).json({ erro: "Falha no diagnóstico de retificação.", detalhe: err.message });
        }
    });

    router.post("/:id/retificacao-extra/zoom", (req, res) => {
        try {
            const mapa = db.buscarPorId(req.params.id);
            if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
            const c = computeFullChart(mapa, new Date());
            const { horaCentro, eventos, subMetodo } = req.body || {};
            const zoom = runPrecisionZoomSeconds(mapa, horaCentro, eventos || [], subMetodo || "combinado", c.todasEstrelasCatalogo || []);
            const comparativo = zoom.top5[0]
                ? buildBeforeAfterComparison(mapa, zoom.top5[0].hora, c.todasEstrelasCatalogo || [])
                : null;
            res.json({ ...zoom, comparativo });
        } catch (err) {
            res.status(500).json({ erro: "Falha no zoom em segundos.", detalhe: err.message });
        }
    });

    router.post("/:id/retificacao-extra/reversa", (req, res) => {
        try {
            const mapa = db.buscarPorId(req.params.id);
            if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
            const c = computeFullChart(mapa, new Date());
            res.json(reverseEngineerEvent(mapa, c, req.body || {}));
        } catch (err) {
            res.status(500).json({ erro: "Falha na engenharia reversa.", detalhe: err.message });
        }
    });

    router.post("/:id/retificacao-extra/aplicar", (req, res) => {
        try {
            const mapa = db.buscarPorId(req.params.id);
            if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
            const { horaRetificada } = req.body || {};
            if (!horaRetificada) return res.status(400).json({ erro: "Informe a hora retificada." });
            const atualizado = db.atualizarMapa(mapa.id, { ...mapa, horaNascimento: horaRetificada });
            res.json({ ok: true, mapa: atualizado });
        } catch (err) {
            res.status(500).json({ erro: "Falha ao aplicar horário retificado.", detalhe: err.message });
        }
    });

    /* ELEIÇÕES & TALISMÃS EXTRA (SAHL IBN BISHR, PICATRIX & 28 MANSÕES LUNARES) */
    router.post("/:id/eleicoes-extra/auditar", (req, res) => {
        try {
            const mapa = db.buscarPorId(req.params.id);
            if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
            const { dataHora, objetivo, cruzarNatal } = req.body || {};
            const dt = dataHora ? new Date(dataHora) : new Date();
            const safeDt = Number.isNaN(dt.getTime()) ? new Date() : dt;
            const c = cruzarNatal !== false ? computeFullChart(mapa, safeDt) : null;
            res.json(auditElectionMoment(safeDt, mapa, c, { objetivo, cruzarNatal: cruzarNatal !== false }));
        } catch (err) {
            res.status(500).json({ erro: "Falha ao auditar eleição.", detalhe: err.message });
        }
    });

    router.post("/:id/eleicoes-extra/buscar", (req, res) => {
        try {
            const mapa = db.buscarPorId(req.params.id);
            if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
            const { objetivo, dias, cruzarNatal, dataInicio } = req.body || {};
            const c = cruzarNatal !== false ? computeFullChart(mapa, new Date()) : null;
            res.json(searchTopElectionsExtra(mapa, c, { objetivo, dias, cruzarNatal: cruzarNatal !== false, dataInicio }));
        } catch (err) {
            res.status(500).json({ erro: "Falha ao buscar janelas eletivas.", detalhe: err.message });
        }
    });

    router.post("/:id/talismas-extra/validar", (req, res) => {
        try {
            const mapa = db.buscarPorId(req.params.id);
            if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
            const { dataHora, planeta } = req.body || {};
            const dt = dataHora ? new Date(dataHora) : new Date();
            const safeDt = Number.isNaN(dt.getTime()) ? new Date() : dt;
            res.json(validatePlanetaryTalismanMoment(safeDt, mapa, planeta || "Vênus"));
        } catch (err) {
            res.status(500).json({ erro: "Falha ao validar talismã.", detalhe: err.message });
        }
    });


    router.get("/:id/talismas-extra/mansoes/wheel", (req, res) => {
        try {
            const mapa = db.buscarPorId(req.params.id);
            if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
            const dt = req.query.data ? new Date(req.query.data) : new Date();
            const safeDt = Number.isNaN(dt.getTime()) ? new Date() : dt;
            const cNatal = computeFullChart(mapa, safeDt);
            const status = getCurrentLunarMansionStatus(mapa, cNatal, safeDt);

            const { calculateChartPositions, norm360 } = require("../engine/ephemeris");
            const { analyzeTraditionalChart } = require("../engine/traditional");
            const fusoStr = mapa.fusoHorario || "-03:00";
            const mTz = String(fusoStr).match(/^([+-])(\d{2}):(\d{2})$/);
            const offMin = mTz ? (mTz[1] === "+" ? 1 : -1) * (Number(mTz[2]) * 60 + Number(mTz[3])) : -180;
            const localDt = new Date(safeDt.getTime() + offMin * 60000);
            const pad = (n) => String(n).padStart(2, "0");
            const dataNascimento = `${localDt.getUTCFullYear()}-${pad(localDt.getUTCMonth() + 1)}-${pad(localDt.getUTCDate())}`;
            const horaNascimento = `${pad(localDt.getUTCHours())}:${pad(localDt.getUTCMinutes())}:${pad(localDt.getUTCSeconds())}`;

            const raw = calculateChartPositions({
                ...mapa,
                dataNascimento,
                horaNascimento
            });
            const trad = analyzeTraditionalChart(raw, { seitaModo: "auto" });

            res.json({
                dataIso: safeDt.toISOString(),
                dataLocalInput: `${dataNascimento}T${horaNascimento.slice(0, 5)}`,
                dataLocalBR: `${pad(localDt.getUTCDate())}/${pad(localDt.getUTCMonth() + 1)}/${localDt.getUTCFullYear()} ${horaNascimento.slice(0, 5)}`,
                cidade: mapa.cidade,
                fusoHorario: fusoStr,
                mansao: status.mansao,
                avaliacao: status.avaliacao,
                horasRestantes: status.horasRestantes,
                proximaMansao: status.proximaMansao,
                angulos: trad.angulos,
                planetas: trad.planetas,
                fortuna: trad.partes?.[0] || null
            });
        } catch (err) {
            res.status(500).json({ erro: "Falha ao calcular Roda das Mansões Lunares.", detalhe: err.message });
        }
    });

    router.get("/:id/talismas-extra/mansoes/catalogo", (req, res) => {
        try {
            const mapa = db.buscarPorId(req.params.id);
            if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
            const c = computeFullChart(mapa, new Date());
            res.json(getMansoesCatalogAndNow(mapa, c));
        } catch (err) {
            res.status(500).json({ erro: "Falha ao carregar catálogo das 28 Mansões Lunares.", detalhe: err.message });
        }
    });

    router.post("/:id/talismas-extra/mansao/validar", (req, res) => {
        try {
            const mapa = db.buscarPorId(req.params.id);
            if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
            const { dataHora, mansaoNum } = req.body || {};
            const dt = dataHora ? new Date(dataHora) : new Date();
            const safeDt = Number.isNaN(dt.getTime()) ? new Date() : dt;
            const c = computeFullChart(mapa, safeDt);
            res.json(validateMansionTalismanMoment(safeDt, mapa, c, mansaoNum || "auto"));
        } catch (err) {
            res.status(500).json({ erro: "Falha ao validar horário para Mansão Lunar.", detalhe: err.message });
        }
    });

    router.post("/:id/talismas-extra/mansao", (req, res) => {
        try {
            const mapa = db.buscarPorId(req.params.id);
            if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
            const c = computeFullChart(mapa, new Date());
            const { mansaoNum, dias, faseLua, angulo, ordenarPor, somenteAptas } = req.body || {};
            res.json(searchMansionTalismanWindows(mapa, {
                mansaoNum: mansaoNum || 6,
                dias: dias || 28,
                faseLua: faseLua || "qualquer",
                angulo: angulo || "qualquer",
                ordenarPor: ordenarPor || "proximo",
                somenteAptas: Boolean(somenteAptas)
            }, 28, c));
        } catch (err) {
            res.status(500).json({ erro: "Falha ao buscar janelas de Mansão Lunar.", detalhe: err.message });
        }
    });

    router.get("/:id/talismas-extra/ficha/:planeta", (req, res) => {
        try {
            res.json(getTalismanRitualSheet(req.params.planeta));
        } catch (err) {
            res.status(500).json({ erro: "Falha ao carregar ficha al-Munāsabāt.", detalhe: err.message });
        }
    });

    /* CÉU DE HOJE & TRÂNSITOS EXTRA (AL-ʿUBŪR WA-L-SĀʿĀT) */
    router.get("/:id/ceu-hoje-extra", (req, res) => {
        try {
            const mapa = db.buscarPorId(req.params.id);
            if (!mapa) return res.status(404).json({ erro: "Mapa não encontrado." });
            const dt = req.query.data ? new Date(req.query.data) : new Date();
            const safeDt = Number.isNaN(dt.getTime()) ? new Date() : dt;
            const c = computeFullChart(mapa, safeDt);
            res.json(buildCeuHojeExtra(mapa, c, {
                dataIso: safeDt.toISOString(),
                lat: req.query.lat ?? null,
                lng: req.query.lng ?? null,
                fuso: req.query.fuso ?? null
            }));
        } catch (err) {
            res.status(500).json({ erro: "Falha ao calcular Céu de Hoje Extra.", detalhe: err.message });
        }
    });

    return router;
};