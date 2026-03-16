const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();


const usersPath = path.join(__dirname, "../users/usersDB.json");


function loadUsers() {
  const data = fs.readFileSync(usersPath, "utf-8");
  return JSON.parse(data);
}

router.get("/", (req, res) => {
  const users = loadUsers(); 

  const usuariosSemSenha = users.map(u => ({
    id: u.id,
    nome: u.nome,
    email: u.email,
  }));

  res.json(usuariosSemSenha);
});

router.get("/:id", (req, res) => {
  const users = loadUsers(); 
  const id = parseInt(req.params.id);

  const user = users.find(u => u.id === id);

  if (!user) {
    return res.status(404).json({ error: "Usuário não encontrado" });
  }

  const { senha, ...userSemSenha } = user;

  res.json(userSemSenha);
});

module.exports = router;
