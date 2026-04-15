const router = require("express").Router();
const Vehicle = require("../models/Vehicle");
const auth = require("../middleware/auth");

// LISTAR COM FILTROS E PAGINAÇÃO
router.get("/", async (req, res) => {
  try {
    const { min, max, marca, ano, tipo, page = 1, limit = 12 } = req.query;

    const filtro = { vendido: false };

    if (min || max) {
      filtro.preco = {};
      if (min) filtro.preco.$gte = Number(min);
      if (max) filtro.preco.$lte = Number(max);
    }
    if (marca) filtro.marca = new RegExp(marca, "i");
    if (ano) filtro.ano = Number(ano);
    if (tipo) filtro.tipo = tipo;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Vehicle.countDocuments(filtro);
    const vehicles = await Vehicle.find(filtro)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      vehicles,
      total,
      pages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
    });
  } catch (err) {
    res.status(500).json({ msg: "Erro ao buscar veículos", error: err.message });
  }
});

// DETALHES + CONTADOR DE VISUALIZAÇÕES
router.get("/:id", async (req, res) => {
  try {
    const vehicle = await Vehicle.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    );

    if (!vehicle) {
      return res.status(404).json({ msg: "Veículo não encontrado" });
    }

    res.json(vehicle);
  } catch (err) {
    res.status(500).json({ msg: "Erro ao buscar veículo", error: err.message });
  }
});

// CRIAR (protegido)
router.post("/", auth, async (req, res) => {
  try {
    const vehicle = await Vehicle.create(req.body);
    res.status(201).json(vehicle);
  } catch (err) {
    res.status(400).json({ msg: "Erro ao criar veículo", error: err.message });
  }
});

// ATUALIZAR (protegido)
router.put("/:id", auth, async (req, res) => {
  try {
    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!vehicle) return res.status(404).json({ msg: "Veículo não encontrado" });
    res.json(vehicle);
  } catch (err) {
    res.status(400).json({ msg: "Erro ao atualizar veículo", error: err.message });
  }
});

// DELETAR (protegido)
router.delete("/:id", auth, async (req, res) => {
  try {
    const vehicle = await Vehicle.findByIdAndDelete(req.params.id);
    if (!vehicle) return res.status(404).json({ msg: "Veículo não encontrado" });
    res.json({ msg: "Veículo removido com sucesso" });
  } catch (err) {
    res.status(500).json({ msg: "Erro ao remover veículo", error: err.message });
  }
});

module.exports = router;
