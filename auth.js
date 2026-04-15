const router = require("express").Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const JWT_SECRET = process.env.JWT_SECRET || "gc-motors-secret-key";
const JWT_EXPIRES = process.env.JWT_EXPIRES || "7d";

// REGISTRO
router.post("/register", async (req, res) => {
  try {
    const { nome, email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ msg: "Email e senha são obrigatórios" });
    }

    const existe = await User.findOne({ email });
    if (existe) {
      return res.status(409).json({ msg: "Email já cadastrado" });
    }

    const user = await User.create({ nome, email, password });

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES,
    });

    res.status(201).json({
      token,
      user: { id: user._id, nome: user.nome, email: user.email },
    });
  } catch (err) {
    res.status(500).json({ msg: "Erro ao registrar usuário", error: err.message });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ msg: "Email e senha são obrigatórios" });
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ msg: "Email ou senha incorretos" });
    }

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES,
    });

    res.json({
      token,
      user: { id: user._id, nome: user.nome, email: user.email },
    });
  } catch (err) {
    res.status(500).json({ msg: "Erro ao fazer login", error: err.message });
  }
});

module.exports = router;
