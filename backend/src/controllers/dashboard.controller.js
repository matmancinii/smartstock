const service = require('../services/dashboard.service');
exports.resumo = async (req, res) => res.json(await service.resumo());
