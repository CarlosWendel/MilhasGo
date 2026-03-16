import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE = "http://98.94.182.89:8080";
const ENDPOINT = API_BASE + "/pacotes";


// Monta FormData se houver imagem
function montarFormData(dados) {
  const formData = new FormData();

  for (const key in dados) {
    if (key !== "imagem" && dados[key] !== undefined && dados[key] !== null) {
      formData.append(key, String(dados[key]));
    }
  }

  if (dados.imagem && dados.imagem.uri) {
    const safeType = String(dados.imagem.type || "image/jpeg").toLowerCase();
    formData.append("imagem", {
      uri: dados.imagem.uri,
      name: dados.imagem.name || `foto-${Date.now()}.jpg`,
      type: safeType,
    });
  }

  return formData;
}

// Criar pacote
export async function criarPacote(dados) {
  const token = await AsyncStorage.getItem("@token");
  if (!token) throw new Error("Token ausente");

  const isMultipart = !!dados.imagem;
  const body = isMultipart ? montarFormData(dados) : dados;

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
     "Content-Type": isMultipart ? "multipart/form-data" : "application/json",
  };

  const response = await axios.post(ENDPOINT, body, { headers });
  return response.data;
}

// Atualizar pacote
export async function atualizarPacote(id, dados) {
  const token = await AsyncStorage.getItem("@token");
  if (!token) throw new Error("Token ausente");

  const isMultipart = !!dados.imagem;
  const body = isMultipart ? montarFormData(dados) : dados;

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
     "Content-Type": isMultipart ? "multipart/form-data" : "application/json",
  };

  const response = await axios.put(`${ENDPOINT}/${id}`, body, { headers });
  return response.data;
}

// Listar pacotes
export async function listarPacotes() {
  const response = await axios.get(ENDPOINT);
  return response.data;
}

// Buscar por ID
export async function buscarPacote(id) {
  const token = await AsyncStorage.getItem("@token");
  const response = await axios.get(`${ENDPOINT}/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

// Deletar pacote
export async function deletarPacote(id) {
  const token = await AsyncStorage.getItem("@token");
  const response = await axios.delete(`${ENDPOINT}/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}
