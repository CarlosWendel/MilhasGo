import axios from "axios";

const API_URL = "http://98.94.182.89:8080/cadastro";

export default async function cadastrarCliente(
  nome,
  email,
  celular,
  dataNascimento,
  cpf,
  senha,
  tipo = "cliente"
) {
  try {
    const response = await axios.post(API_URL, {
      nome,
      email,
      celular,
      dataNascimento,
      cpf,
      senha,
      tipo,
    });

    return response.data;
  } catch (error) {
    throw error;
  }
}
