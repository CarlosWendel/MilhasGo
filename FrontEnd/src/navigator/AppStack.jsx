import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MenuDrawer from "./MenuDrawer";
import FormaPagamentoView from "../view/FormaPagamentoView/FormaPagamentoView";

const Stack = createNativeStackNavigator();

export default function AppStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MenuDrawer" component={MenuDrawer} />
      <Stack.Screen name="Pagamento" component={FormaPagamentoView} />
    </Stack.Navigator>
  );
}
