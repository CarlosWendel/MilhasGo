# ✈️ MilhasGo

O **MilhasGo** é um aplicativo mobile que simula um programa de milhas aéreas.  
O usuário pode acumular milhas a partir de compras e utilizá-las para adquirir pacotes de viagem.

O projeto foi desenvolvido com o objetivo de praticar desenvolvimento mobile, integração com APIs externas e implementação de regras de negócio.

---

## 📱 Funcionalidades

- Consulta de pacotes de viagem através de API externa
- Conversão de dinheiro em milhas
- Compra de pacotes com dinheiro ou milhas
- Sistema de recompensas
- Histórico de transações
- Gerenciamento de saldo de milhas

---

## ⚙️ Regras de negócio

O sistema possui uma lógica de conversão de milhas:

- A cada **R$100 gastos → o usuário ganha 20 milhas**
- O usuário pode ganhar milhas através de recompensas
- Pacotes podem ser comprados:
  - 💰 com dinheiro
  - ✈️ com milhas

---

## 🔗 Integrações

O aplicativo utiliza uma **API externa** para buscar pacotes de viagem cadastrados.

API externa:
- Aviator (pacotes de viagem com preço e quantidade de milhas)

Também possui uma **API interna** criada para:

- gerenciamento de saldo de milhas
- registro de transações
- cálculo de recompensas
- validação de compras

---

## 🛠 Tecnologias utilizadas

Mobile

- React Native
- TypeScript
- Expo

Backend

- Node.js
- Express

Outros

- API REST
- Integração com API externa

---

## 📊 Funcionalidades do aplicativo

### Consulta de pacotes

O aplicativo consulta uma API externa que retorna:

- destino
- preço em dinheiro
- preço em milhas

---

### Conversão de milhas

Exemplo de regra aplicada:

R$100 gastos → +20 milhas

---

### Histórico de transações

O sistema registra todas as operações do usuário:

- compras
- ganhos de milhas
- utilização de milhas

---

## 🚀 Como executar o projeto

Clone o repositório

git clone https://github.com/seuusuario/milhasgo

Entre na pasta

cd milhasgo

Instale as dependências

npm install

Execute o projeto

npx expo start

Abra no celular utilizando o aplicativo **Expo Go**.

---

## 🎯 Objetivo do projeto

Este projeto foi desenvolvido para praticar:

- desenvolvimento mobile com React Native
- integração com APIs externas
- criação de APIs REST
- implementação de regras de negócio

---

## 👨‍💻 Autor

Carlos Wendel
