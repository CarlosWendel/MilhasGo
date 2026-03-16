const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const router = require("express").Router();

const usersFile = path.join(__dirname, "../users/usersDB.json");
let users = JSON.parse(fs.readFileSync(usersFile, "utf-8"));


function salvarUsuarios() {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

router.post("/", (req, res) => {
  let { nome, email, celular, dataNascimento, cpf, senha, tipo } = req.body;

  if (!email || !senha) {
    return res.status(400).json({ message: "Email e senha são obrigatórios" });
  }

  
  email = email.trim().toLowerCase();

  
  if (users.find(u => u.email.toLowerCase() === email)) {
    return res.status(400).json({ message: "Usuário já existe" });
  }

  
  const senhaHash = bcrypt.hashSync(senha, 10);

  const novoUsuario = {
    id: users.length + 1,
    nome,
    email,
    celular,
    dataNascimento,
    cpf,
    senha: senhaHash,
    tipo: tipo || "cliente",
  };

  users.push(novoUsuario);
  salvarUsuarios();

  res.status(201).json({ message: "Usuário cadastrado com sucesso!", usuario: novoUsuario });
});

router.get("/", (req, res) => {
  res.json(users);
});

module.exports = router;
