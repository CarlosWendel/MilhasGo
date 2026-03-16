import React, { useState, useCallback, useRef } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { useAuth } from "../../AuthProvider/AuthProvider";
import { listarDashboard, listarHistorico } from "../../service//HistoricoService";
import { ActivityIndicator } from "react-native-paper";
import { useFocusEffect } from "@react-navigation/native";


const PerfilView = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [historico, setHistorico] = useState([]);
  const [loadingHistorico, setLoadingHistorico] = useState(false);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [dashboardData, setDashboardData] = useState({
    totalDinheiro: 0,
    totalMilhas: 0,
    milhasAcumuladas: 0,
    totalPedidos: 0,
    pedidos: [],
  });


  const scrollRef = useRef(null);

  useFocusEffect(
    useCallback(() => {
      if (activeTab === "dashboard") {
        carregarDashboard();
      } else if (activeTab === "history") {
        carregarHistorico();
      }
    }, [activeTab])
  );

  const carregarHistorico = async () => {
    try {
      setLoadingHistorico(true);
      let data = await listarHistorico();

      
      data = data.sort((a, b) => new Date(b.data) - new Date(a.data));

      setHistorico(data);

     
      setTimeout(() => {
        scrollRef.current?.scrollTo({ y: 0, animated: true });
      }, 50);

    } catch (error) {
      console.log("Erro ao carregar histórico:", error);
    } finally {
      setLoadingHistorico(false);
    }
  };
  const carregarDashboard = async () => {
    try {
      setLoadingDashboard(true);
      const data = await listarDashboard(); // <-- vem um OBJETO

      // pedidos está AQUI dentro
      const pedidosOrdenados = (data.pedidos || []).sort(
        (a, b) => new Date(b.data) - new Date(a.data)
      );

      setDashboardData({
        totalDinheiro: Number(data.totalDinheiro) || 0,
        totalMilhas: Number(data.totalMilhas) || 0,
        milhasAcumuladas: Number(data.milhasAcumuladas) || 0,
        totalPedidos: data.totalPedidos,
        pedidos: pedidosOrdenados,
      });


    } catch (error) {
      console.log("Erro ao carregar dashboard:", error);
    } finally {
      setLoadingDashboard(false);
    }
  };




  const renderDashboard = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Dashboard</Text>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{dashboardData.totalPedidos}</Text>
          <Text style={styles.statLabel}>Pedidos</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>R$ {dashboardData.totalDinheiro.toFixed(2)}</Text>
          <Text style={styles.statLabel}>Total Gasto</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{dashboardData.totalMilhas}</Text>
          <Text style={styles.statLabel}>Milhas Gastas</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{dashboardData.milhasAcumuladas}</Text>
          <Text style={styles.statLabel}>Milhas Acumuladas</Text>
        </View>
      </View>

      <View style={styles.recentActivity}>
        <Text style={styles.sectionTitle}>Últimos Pedidos</Text>
        {dashboardData.pedidos.slice(0, 5).map((item) => (
          <View key={item.id} style={{ marginBottom: 5 }}>
            <Text>• {item.itens[0]?.titulo} - R$ {item.itens[0]?.pagoDinheiro ?? 0} - Milhas: {item.itens[0]?.pagoMilhas ?? 0}</Text>
          </View>
        ))}
      </View>
    </View>
  );



  const renderHistory = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Histórico</Text>

      {loadingHistorico ? (
        <ActivityIndicator size="large" color="purple" />
      ) : (
        <ScrollView ref={scrollRef} style={styles.historyList}>
          {historico.length === 0 ? (
            <Text>Nenhuma compra encontrada.</Text>
          ) : (
            historico.map((item) => (
              <View style={styles.historyItem} key={item.id}>

                <Text style={styles.historyDate}>
                  {new Date(item.data).toLocaleDateString()}
                </Text>

                <Text>{item.itens[0]?.titulo}</Text>
                <Text>Destino: {item.itens[0]?.destino}</Text>

                <Text>Milhas usadas: {item.itens[0]?.pagoMilhas ?? 0}</Text>
                <Text>Dinheiro pago: R$ {item.itens[0]?.pagoDinheiro ?? 0}</Text>

                <Text style={styles.statusCompleted}>Concluído</Text>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );


  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Meu Perfil</Text>
        <Text style={styles.role}>{user?.role?.toUpperCase()}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "dashboard" && styles.activeTab]}
          onPress={() => setActiveTab("dashboard")}
        >
          <Text style={[styles.tabText, activeTab === "dashboard" && styles.activeTabText]}>
            Dashboard
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === "history" && styles.activeTab]}
          onPress={() => setActiveTab("history")}
        >
          <Text style={[styles.tabText, activeTab === "history" && styles.activeTabText]}>
            Histórico
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === "dashboard" ? renderDashboard() : renderHistory()}
    </View>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5"
  },

  header: {
    backgroundColor: "white",
    paddingVertical: 25,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#ddd"
  },
  title: { fontSize: 26, fontWeight: "bold", marginBottom: 5 },
  role: { fontWeight: "bold", fontSize: 15, color: "purple", marginBottom: 3 },
  email: { fontSize: 14, color: "#666" },

  /** TABS */
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "white",
    elevation: 3
  },
  tab: {
    flex: 1,
    padding: 15,
    alignItems: "center"
  },
  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: "purple"
  },
  tabText: { fontSize: 16, color: "#666" },
  activeTabText: { color: "purple", fontWeight: "bold" },

  /** CONTEÚDO */
  tabContent: {
    flex: 1,
    padding: 20
  },
  tabTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20
  },

  /** DASHBOARD */
  statsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 25
  },

  statCard: {
    backgroundColor: "white",
    width: "48%",     
    paddingVertical: 25,
    paddingHorizontal: 15,
    borderRadius: 15,
    alignItems: "center",
    marginBottom: 15,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#eee"
  },

  statNumber: {
    fontSize: 26,
    fontWeight: "bold",
    color: "purple"
  },
  statLabel: {
    fontSize: 14,
    color: "#666",
    marginTop: 6
  },

  recentActivity: {
    backgroundColor: "white",
    padding: 18,
    borderRadius: 15,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#eee"
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15
  },

  /** HISTÓRICO */
  historyList: { flex: 1, marginTop: 10 },
  historyItem: {
    backgroundColor: "white",
    padding: 18,
    borderRadius: 15,
    marginBottom: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#eee"
  },
  historyDate: { fontWeight: "bold", marginBottom: 5 },
  statusCompleted: { color: "green", marginTop: 8, fontWeight: "600" }
});


export default PerfilView;
