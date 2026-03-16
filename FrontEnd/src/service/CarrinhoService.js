import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = "http://98.94.182.89:8080/carrinho";

export async function listarCarrinho() {
  const token = await AsyncStorage.getItem("@token");
  if (!token) {
    throw new Error("Token não encontrado! Usuário não está autenticado.");
  }

  const response = await axios.get(BASE_URL, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export async function finalizarCompra(compra) {
  const token = await AsyncStorage.getItem("@token");
  if (!token) {
    throw new Error("Token não encontrado! Usuário não está autenticado.");
  }

  const response = await axios.post(`${BASE_URL}/finalizar`, compra, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export async function limparCarrinho() {
  const token = await AsyncStorage.getItem("@token");
  if (!token) {
    throw new Error("Token não encontrado! Usuário não está autenticado.");
  }

  console.log("Enviando requisição para limpar carrinho...");
  const response = await axios.delete("http://98.94.182.89:8080/carrinho", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export async function adicionarCarrinhoAPI(pacote) {
  const token = await AsyncStorage.getItem("@token");
  if (!token) {
    throw new Error("Token não encontrado! Usuário não está autenticado.");
  }

  const body = {
    pacoteId: pacote.id,
    pacote: pacote,               
    usarMilhas: 0,                
    usarDinheiro: pacote.preco ?? 0,
  };

  const response = await axios.post(
    BASE_URL,
    body,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  return response.data;
}

