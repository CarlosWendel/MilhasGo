import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";

import SplashView from "./src/view/splash/SplashView.jsx";
import LoginView from "./src/view/login/LoginView.jsx";
import MenuDrawer from "./src/navigator/MenuDrawer.jsx";
import CadastroClienteView from "./src/view/Cadastros/CadastroClienteView.jsx";

import AppStack from "./src/navigator/AppStack";

import { AuthProvider, useAuth } from "./src/AuthProvider/AuthProvider.jsx";

const Stack = createStackNavigator();

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Splash" component={SplashRoute} />
      <Stack.Screen name="Login" component={LoginView} />
      <Stack.Screen name="CadastroCliente" component={CadastroClienteView} />
    </Stack.Navigator>
  );
}

function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) return null;

  return user ? <AppStack /> : <AuthStack />;
}

function SplashRoute({ navigation }) {
  return <SplashView onFinish={() => navigation.navigate("Login")} />;
}
