import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL = "http://98.94.182.89:8080/auth";

export default async function login(email, senha) {
  try {
    const response = await axios.post(`${API_URL}/login`, { email, senha });

    const token = response.data.token;

    await AsyncStorage.setItem("@token", token);

    console.log("TOKEN SALVO:", token);

    return response.data;
  } catch (error) {
    if (error.response && error.response.status === 401) {
      throw new Error("Login ou senha inválidos");
    }

    throw new Error("Não foi possível conectar ao servidor.");
  }
}
