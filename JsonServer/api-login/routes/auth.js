const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");
const { OAuth2Client } = require("google-auth-library");
const googleClient = new OAuth2Client("SEU_CLIENT_ID.apps.googleusercontent.com");

const router = express.Router();
const SECRET = "chave-super-secreta";

const usersFile = path.join(__dirname, "../users/usersDB.json");

router.post("/login", (req, res) => {
  const { email, senha } = req.body;

  const users = JSON.parse(fs.readFileSync(usersFile, "utf-8"));

  const user = users.find((u) => u.email === email.trim());

  if (!user) {
    return res.status(401).json({ message: "Usuario não encontrado" });
  }

  const passwordIsValid = bcrypt.compareSync(senha.trim(), user.senha.trim());

  if (!passwordIsValid) {
    return res.status(401).json({ message: "senha invalida" });
  }

  const token = jwt.sign({ id: user.id, role: user.tipo }, SECRET, {
    expiresIn: "1h",
  });

  return res.json({
    id: user.id, 
    token,
    role: user.tipo,
  });
});

function verificaToken(req, res, next) {
  const authHeader = req.headers["authorization"];

  if (!authHeader) {
    return res.status(403).json({ message: "Token não informado" });
  }

  // Extrair o token corretamente
  const parts = authHeader.split(" ");

  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return res.status(401).json({ message: "Formato de token inválido" });
  }

  const token = parts[1]; 

  jwt.verify(token, SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ message: "Token inválido" });
    }

    req.user = {
      id: decoded.id,
      role: decoded.role,
    };

    next();
  });
}

function verificarRole(roleNecessaria) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== roleNecessaria) {
      return res
        .status(403)
        .json({ message: "Acesso negado: precisa ser " + roleNecessaria });
    }
    next();
  };
}

router.get("/me", verificaToken, (req, res) => {
  res.json({
    message: "Usuário autenticado!",
    user: req.user,
  });
});



module.exports = {
  router,
  verificaToken,
  verificarRole,
};

