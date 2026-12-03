const s = require('../services/dashboardService');
const ia = require('../services/iaService');
exports.indicadores = async (req, res) => res.json(await s.indicadores());
exports.relatorio = async (req, res) => res.json(await s.relatorio());
exports.perguntarIA = async (req, res) => res.json(await ia.perguntar(req.body?.pergunta));
