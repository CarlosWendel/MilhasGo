import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import loginService from "../service/LoginService";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const logoutInProgress = useRef(false);

  useEffect(() => {
    const loadStorage = async () => {
      const storagedUser = await AsyncStorage.getItem("@user");
      const storagedToken = await AsyncStorage.getItem("@token");

      if (storagedUser && storagedToken) {
        setUser(JSON.parse(storagedUser));
        setToken(storagedToken);
      }
      setLoading(false);
    };

    loadStorage();
  }, []);

  useEffect(() => {
    // 🔹 REGISTRA O LOGOUT GLOBAL — usado pelo Axios ao dar 401
    global.appLogout = logout;
  }, [logout]);

  const login = useCallback(async (email, senha) => {
    try {
      const data = await loginService(email, senha);

      if (!data || !data.token) {
        return { success: false, message: "Token não recebido" };
      }

      const authToken = data.token;
      const userData = {
        id: data.id,
        email,
        role: data.role,
      };

      await AsyncStorage.setItem("@user", JSON.stringify(userData));
      await AsyncStorage.setItem("@token", authToken);

      setUser(userData);
      setToken(authToken);

      return { success: true };
    } catch (err) {
      console.log("❌ Erro no AuthProvider:", err);
      return {
        success: false,
        message: err.message,
      };
    }
  }, []);

  const logout = useCallback(async () => {
    if (logoutInProgress.current) {
      console.log("Logout já em andamento...");
      return;
    }

    logoutInProgress.current = true;
    console.log("🛑 Executando logout...");
    try {
      await AsyncStorage.removeItem("@user");
      await AsyncStorage.removeItem("@token");
      setUser(null);
      setToken(null);
    } catch (error) {
      console.error("Erro no logout:", error);
    } finally {
      logoutInProgress.current = false;
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

