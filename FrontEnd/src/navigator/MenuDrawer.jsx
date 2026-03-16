import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItemList,
  DrawerItem
} from "@react-navigation/drawer";

import { MaterialCommunityIcons } from "@expo/vector-icons";
import HomeView from "../view/home/HomeView";
import PerfilView from "../view/home/PerfilView";
import CadastroClienteAdminView from "../view/Cadastros/CadastroClienteAdminView";
import CadastroPacoteView from "../view/home/CadastroPacotesView";
import CarrinhoView from "../view/home/CarrinhoView";
import { useAuth } from "../AuthProvider/AuthProvider";
import { View, Text, StyleSheet } from "react-native";
import React from "react";
import CarteiraView from "../view/home/CarteiraView";

const Drawer = createDrawerNavigator();

function CustomDrawerContent(props) {
  const { logout, user } = useAuth();

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={styles.drawerContainer}>


      <View style={styles.userInfo}>
        <MaterialCommunityIcons name="account-circle" size={48} color="#0B1220" />
        <Text style={styles.userEmail}>{user?.email || "Usuário"}</Text>
        <Text style={styles.userRole}>
          {user?.role === "admin" ? "Administrador" : "Cliente"}
        </Text>
      </View>

      <View style={styles.separator} />

      <DrawerItemList {...props} />

      <View style={styles.footer}>
        <View style={styles.separator} />
        <DrawerItem
          label="Sair"
          icon={({ size }) => (
            <MaterialCommunityIcons name="logout" size={size} color="#dc2626" />
          )}
          onPress={logout}
          labelStyle={styles.logoutLabel}
        />
      </View>

    </DrawerContentScrollView>
  );
}

const MenuDrawer = () => {
  const { user } = useAuth();

  return (
    <Drawer.Navigator
      initialRouteName="Home"
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerStyle: { backgroundColor: "#0B1220" },
        headerTintColor: "#fff",
        drawerActiveTintColor: "#0B1220",
        drawerInactiveTintColor: "#666",
        drawerStyle: { width: 280 },
        drawerLabelStyle: { fontSize: 14, fontWeight: "500" },
      }}
    >

      {/* HOME */}
      <Drawer.Screen
        name="Home"
        component={HomeView}
        options={{
          title: "Início",
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="home-outline" size={size} color={color} />
          ),
        }}
      />

      <Drawer.Screen
        name="Carrinho"
        component={CarrinhoView}
        options={{
          title: "Meu Carrinho",
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="cart" size={size} color={color} />
          ),
        }}
      />


      {/* CADASTRAR PACOTE: Só admin */}
      {user?.role === "admin" && (
        <Drawer.Screen
          name="CadastrarPacote"
          component={CadastroPacoteView}
          options={{
            title: "Cadastrar Pacote",
            drawerIcon: ({ color, size }) => (
              <MaterialCommunityIcons name="wallet-travel" size={size} color={color} />
            ),
          }}
        />
      )}

      {/* CADASTRAR CLIENTE: Só admin */}
      {user?.role === "admin" && (
        <Drawer.Screen
          name="CadastroCliente"
          component={CadastroClienteAdminView}
          options={{
            title: "Cadastrar Cliente",
            drawerIcon: ({ color, size }) => (
              <MaterialCommunityIcons name="account-plus-outline" size={size} color={color} />
            ),
          }}
        />
      )}
      <Drawer.Screen
        name="Carteira"
        component={CarteiraView}
        options={{
          title: "Minha Carteira",
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="wallet" size={size} color={color} />
          ),
        }}
      />


      {/* PERFIL */}
      <Drawer.Screen
        name="Perfil"
        component={PerfilView}
        options={{
          title: "Meu Perfil",
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="account-circle-outline" size={size} color={color} />
          ),
        }}
      />

    </Drawer.Navigator>
  );
};

const styles = StyleSheet.create({
  drawerContainer: { flex: 1 },
  userInfo: {
    padding: 20, paddingTop: 40, paddingBottom: 16, alignItems: "center",
  },
  userEmail: { fontSize: 16, fontWeight: "600", color: "#0B1220", marginTop: 8 },
  userRole: { fontSize: 12, color: "#666", marginTop: 4 },
  separator: { height: 1, backgroundColor: "#e5e5e5", marginVertical: 8 },
  footer: { marginTop: "auto" },
  logoutLabel: { color: "#dc2626", fontWeight: "600" },
});

export default MenuDrawer;
