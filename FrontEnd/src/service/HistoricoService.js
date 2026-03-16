import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

export async function listarHistorico() {
  try {
    const token = await AsyncStorage.getItem("@token");
    if (!token) throw new Error("Token ausente");

    const response = await axios.get(
      "http://98.94.182.89:8080/carrinho/historico",
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    return response.data;
  } catch (error) {
    console.log(
      "❌ ERRO listarHistorico:",
      error.response?.data || error.message
    );
    throw error;
  }
}
export async function listarDashboard() {
  try {
    const token = await AsyncStorage.getItem("@token");
    if (!token) throw new Error("Token ausente");

    const response = await axios.get(
      "http://98.94.182.89:8080/historico/dashboard",
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    return response.data;
  } catch (error) {
    console.log(
      "❌ ERRO listarDashboard:",
      error.response?.data || error.message
    );
    throw error;
  }
}
