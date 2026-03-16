import React, { useEffect, useState } from "react";
import { Button, Card, Snackbar, Text, TextInput } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import {
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  Keyboard,
  View,
  Image,
  Animated,
  Easing,
} from "react-native";
import { useAuth } from "../../AuthProvider/AuthProvider";

const LoginView = ({ navigation }) => {
  const [showPass, setShowPass] = useState(true);
  const [campos, setCampos] = useState({ email: "", senha: "" });
  const [showSnack, setShowSnack] = useState({
    show: false,
    message: "Login ou senha incorreta."
  });
  const [loading, setLoading] = useState(false);
  const { login, user } = useAuth();

  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(50))[0];
  const scaleAnim = useState(new Animated.Value(0.9))[0];

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      setShowSnack({ ...showSnack, show: false });
    }, 4000);
    return () => clearTimeout(id);
  }, [showSnack]);

  useEffect(() => {
    user
  }, [user, navigation]);

 const handleLogin = async () => {
  setLoading(true);
  try {
    const result = await login(campos.email, campos.senha);

    if (result.success) {
      setShowSnack({
        show: true,
        message: "Login realizado com sucesso!",
      });

      console.log("Login bem-sucedido");
      
    } else {
      setCampos({ email: "", senha: "" });
      setShowSnack({ 
        show: true, 
        message: result.message || "E-mail ou senha incorretos." 
      });
      console.log("error");
    }
  } catch (err) {
    console.error("Erro ao fazer login:", err);
    setShowSnack({
      show: true,
      message: "Erro ao conectar. Tente novamente.",
    });
  } finally {
    setLoading(false);
  }
};

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

     
      <View style={styles.background}>
        <View style={styles.overlay} />
        <View style={styles.circleBlue} />
        <View style={styles.circleGold} />
      </View>

      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <Pressable style={{ flex: 1 }} onPress={() => Keyboard.dismiss()}>
          <View style={styles.centerBox}>
           
            <Animated.View
              style={[
                styles.logoWrapper,
                { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
              ]}
            >
              <View style={styles.logoContainer}>
                <Image
                  source={require("../../../assets/slogan.png")} 
                  style={styles.logo}
                  resizeMode="cover"
                />
                <View style={styles.logoGlow} />
              </View>
              <Text style={styles.appName}>MilhasGo</Text>
              <Text style={styles.appSlogan}>Viaje mais, gaste menos 🌍✈️</Text>
            </Animated.View>

            
            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
              }}
            >
              <Card style={styles.card} mode="elevated">
                <Card.Content>
                  <Text variant="headlineMedium" style={styles.title}>
                    Bem-vindo à MilhasGo! ✈️
                  </Text>
                  <Text variant="bodyMedium" style={styles.subtitle}>
                    Faça login e gerencie suas viagens
                  </Text>

                  <TextInput
                    mode="outlined"
                    label="E-mail"
                    left={<TextInput.Icon icon="email" color="#93c5fd" />}
                    value={campos.email}
                    onChangeText={(e) => setCampos({ ...campos, email: e })}
                    style={styles.input}
                    keyboardType="email-address"
                    textColor="#fff"
                    autoCapitalize="none"
                    disabled={loading}
                    theme={{
                      colors: {
                        primary: "#60a5fa",
                        background: "transparent",
                        text: "#fff",
                        placeholder: "#93c5fd",
                      },
                    }}
                  />

                  <TextInput
                    mode="outlined"
                    label="Senha"
                    secureTextEntry={showPass}
                    value={campos.senha}
                    onChangeText={(e) => setCampos({ ...campos, senha: e })}
                    left={<TextInput.Icon icon="lock" color="#93c5fd" />}
                    right={
                      <TextInput.Icon
                        icon={showPass ? "eye-off" : "eye"}
                        color="#93c5fd"
                        onPress={() => setShowPass(!showPass)}
                      />
                    }
                    style={styles.input}
                    textColor="#fff"
                    disabled={loading}
                    theme={{
                      colors: {
                        primary: "#60a5fa",
                        background: "transparent",
                        text: "#fff",
                        placeholder: "#93c5fd",
                      },
                    }}
                  />

                  <Button
                    mode="contained"
                    onPress={handleLogin}
                    style={styles.button}
                    loading={loading}
                    disabled={loading}
                    contentStyle={styles.buttonContent}
                    labelStyle={styles.buttonLabel}
                    icon="login"
                  >
                    {loading ? "Entrando..." : "Entrar"}
                  </Button>

                  <View style={styles.divider}>
                    <View style={styles.dividerLine} />
                    <Text style={styles.dividerText}>ou</Text>
                    <View style={styles.dividerLine} />
                  </View>

                  <Pressable
                    onPress={() =>
                      !loading && navigation.navigate("CadastroCliente")
                    }
                    disabled={loading}
                    style={({ pressed }) => [
                      styles.signupButton,
                      pressed && styles.signupButtonPressed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.signupText,
                        loading && { opacity: 0.5 },
                      ]}
                    >
                      Ainda não tem conta?{" "}
                      <Text style={styles.signupHighlight}>Cadastre-se</Text>
                    </Text>
                  </Pressable>
                </Card.Content>
              </Card>
            </Animated.View>

            {/* Rodapé */}
            <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
              <Text style={styles.footerText}>
                © 2025 MilhasGo • Viaje mais, gaste menos
              </Text>
            </Animated.View>
          </View>
        </Pressable>
      </KeyboardAvoidingView>

      <Snackbar
        visible={showSnack.show}
        onDismiss={() => setShowSnack({ ...showSnack, show: false })}
        duration={4000}
        style={styles.snackbar}
        action={{
          label: "OK",
          textColor: "#60a5fa",
        }}
      >
        {showSnack.message}
      </Snackbar>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f172a" },
  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#0f172a",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(15, 23, 42, 0.85)",
  },
  circleBlue: {
    position: "absolute",
    top: -80,
    right: -80,
    width: 250,
    height: 250,
    backgroundColor: "rgba(37, 99, 235, 0.2)",
    borderRadius: 200,
  },
  circleGold: {
    position: "absolute",
    bottom: -60,
    left: -60,
    width: 180,
    height: 180,
    backgroundColor: "rgba(251, 191, 36, 0.25)",
    borderRadius: 150,
  },
  centerBox: { flex: 1, justifyContent: "center", padding: 24 },
  logoWrapper: { alignItems: "center", marginBottom: 30 },
  logoContainer: { position: "relative", marginBottom: 12 },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 999,
    borderWidth: 3,
    borderColor: "rgba(251, 191, 36, 0.4)",
  },
  logoGlow: {
    position: "absolute",
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    backgroundColor: "rgba(37, 99, 235, 0.1)",
    borderRadius: 999,
  },
  appName: {
    color: "#fbbf24",
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 4,
  },
  appSlogan: {
    color: "#93c5fd",
    fontSize: 14,
    fontStyle: "italic",
  },
  card: {
    backgroundColor: "rgba(30, 41, 59, 0.85)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  title: { textAlign: "center", color: "#fbbf24", marginBottom: 6 },
  subtitle: { textAlign: "center", color: "#cbd5e1", marginBottom: 24 },
  input: {
    marginBottom: 16,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
  },
  button: {
    backgroundColor: "#2563eb",
    borderRadius: 12,
    marginTop: 8,
  },
  buttonContent: { paddingVertical: 6 },
  buttonLabel: { fontSize: 16, fontWeight: "bold" },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  dividerText: {
    color: "#93c5fd",
    paddingHorizontal: 12,
    fontSize: 12,
  },
  signupButton: { padding: 12, alignItems: "center" },
  signupButtonPressed: { backgroundColor: "rgba(255,255,255,0.05)" },
  signupText: { color: "#cbd5e1", fontSize: 14 },
  signupHighlight: { color: "#60a5fa", fontWeight: "bold" },
  footer: { marginTop: 30, alignItems: "center" },
  footerText: { color: "#64748b", fontSize: 12 },
  snackbar: {
    backgroundColor: "#1e293b",
    borderLeftWidth: 4,
    borderLeftColor: "#60a5fa",
    marginBottom: 20,
  },
});

export default LoginView;
