import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API = "http://98.94.182.89:8080/carteira";


 // GET /carteira
 
export async function listarExtrato() {
  try {
    const token = await AsyncStorage.getItem("@token");
    console.log("TOKEN SALVO:", token);

    const response = await axios.get(`${API}/`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return response.data;
  } catch (error) {
    console.log("❌ ERRO listarExtrato:", error.response?.data || error);
    throw error;
  }
}

// * POST /carteira/depositar

export async function depositarDinheiro(valor) {
  try {
    const token = await AsyncStorage.getItem("@token");

    const response = await axios.post(
      `${API}/depositar`,
      { valor: Number(valor) },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    return response.data;
  } catch (error) {
    console.log("❌ ERRO depositarDinheiro:", error.response?.data || error);
    throw error;
  }
}


 //* POST /carteira/debitar

export async function sacarDinheiro(valor) {
  try {
    const token = await AsyncStorage.getItem("@token");

    const response = await axios.post(
      `${API}/debitar`,
      { valor: Number(valor) },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    return response.data;
  } catch (error) {
    console.log("❌ ERRO sacarDinheiro:", error.response?.data || error);
    throw error;
  }
}