import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View, Image, Alert } from "react-native";
import { Card, Text, Button, ActivityIndicator, TextInput, IconButton } from "react-native-paper";
import { listarPacotes, deletarPacote } from "../../service/PacoteViagemservice";
import { useAuth } from "../../AuthProvider/AuthProvider";
import { adicionarCarrinhoAPI } from "../../service/CarrinhoService";
import { listarExtrato } from "../../service/CarteiraService";
import { buscarVoos } from "../../service/VoosService";

export default function HomeView({ navigation }) {
  const [pacotes, setPacotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const [pesquisa, setPesquisa] = useState("");
  const [carteira, setCarteira] = useState({ saldo: 0, milhas: 0 });

  const carregarPacotes = async () => {
    setLoading(true);
    try {
      const data = await listarPacotes();
      setPacotes(data);
    } catch (error) {
      console.log("Erro ao carregar pacotes:", error);
    } finally {
      setLoading(false);
    }
  };

  const carregarCarteira = async () => {
    setLoading(true);
    try {
      const data = await listarExtrato();
      setCarteira({
        saldo: Number(data.saldo),
        milhas: Number(data.milhas),
      });
    } catch (e) {
      console.log("Erro ao carregar carteira:", e);
    } finally {
      setLoading(false);
    }
  };

  const carregarVoosExternos = async () => {
    setLoading(true);
    try {
      const voosExternos = await buscarVoos("GRU", "MIA", "2025-12-10");
      setPacotes((prevPacotes) => [...prevPacotes, ...voosExternos]);
    } catch (error) {
      console.log("Erro ao carregar voos externos:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", async () => {
      try {
        await carregarPacotes();
        await carregarCarteira();
      } catch (e) {
        console.log("Erro ao carregar dados:", e);
      }
    });
    return () => unsubscribe();
  }, [navigation]);

  const handleExcluir = async (id) => {
    Alert.alert("Confirmação", "Deseja realmente excluir este pacote?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            await deletarPacote(id);
            carregarPacotes();
          } catch (error) {
            console.log("Erro ao excluir pacote:", error);
          }
        },
      },
    ]);
  };

  const handleAdicionarCarrinho = async (pacote) => {
    try {
      const resultado = await adicionarCarrinhoAPI(pacote);
      Alert.alert("Sucesso", "Pacote adicionado ao carrinho!");
    } catch (error) {
      const mensagemErro =
        error.response?.data?.error ||
        "Não foi possível adicionar ao carrinho.";
      Alert.alert("Erro", mensagemErro);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size={40} />
      </View>
    );
  }

  const pacotesFiltrados = pacotes.filter((item) => {
    const titulo = item.titulo || "";
    const destino = item.destino || "";
    return (
      titulo.toLowerCase().includes(pesquisa.toLowerCase()) ||
      destino.toLowerCase().includes(pesquisa.toLowerCase())
    );
  });

  return (
    <View style={{ flex: 1 }}>
      <Card style={{ margin: 10, padding: 10 }}>
        <Card.Content>
          <Text style={{ fontSize: 16, fontWeight: "bold" }}>
            💰 Saldo disponível: R$ {carteira.saldo}
          </Text>
          <Text style={{ fontSize: 14 }}>✈️ Milhas: {carteira.milhas}</Text>
        </Card.Content>
      </Card>

      <TextInput
        label="Pesquisar pacotes..."
        mode="outlined"
        value={pesquisa}
        onChangeText={setPesquisa}
        style={{ marginHorizontal: 10, marginBottom: 10 }}
        left={<IconButton icon="magnify" size={20} />}
      />

      <Button
        mode="contained"
        onPress={carregarVoosExternos}
        style={{ margin: 10 }}
      >
        Buscar Voos
      </Button>

      <ScrollView style={styles.container}>
        <Text style={styles.titulo}>Pacotes Disponíveis</Text>

        {pacotesFiltrados.map((item) => (
          <Card key={item.id} style={styles.card}>
            {item.imagem ? (
              <Image source={{ uri: item.imagem }} style={styles.imagem} />
            ) : (
              <View style={styles.semImagem}>
                <Text style={{ color: "#666" }}>Sem imagem</Text>
              </View>
            )}

            <Card.Content>
              <Text style={styles.cardTitulo}>{item.titulo}</Text>
              <Text>Destino: {item.destino}</Text>
              <Text>Preço: R$ {item.preco}</Text>
              <Text>Milhas: {item.milhasNecessarias}</Text>
              <Text>Ida: {item.dataIda}</Text>
              <Text>Volta: {item.dataVolta}</Text>
            </Card.Content>

            <Card.Actions>
              <Button
                mode="contained"
                onPress={() => handleAdicionarCarrinho(item)}
              >
                Comprar
              </Button>

              {user?.role === "admin" && (
                <View style={{ flexDirection: "row", marginLeft: 5 }}>
                  <Button
                    mode="outlined"
                    onPress={() =>
                      navigation.navigate("CadastrarPacote", { pacote: item })
                    }
                    style={{ marginRight: 5 }}
                  >
                    Editar
                  </Button>

                  <Button
                    mode="text"
                    onPress={() => handleExcluir(item.id)}
                    textColor="red"
                  >
                    Excluir
                  </Button>
                </View>
              )}

            </Card.Actions>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 10 },
  titulo: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },
  card: { marginBottom: 15, paddingBottom: 10 },
  cardTitulo: { fontSize: 18, fontWeight: "bold", marginBottom: 4 },
  imagem: {
    width: "100%",
    height: 150,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  semImagem: {
    width: "100%",
    height: 150,
    backgroundColor: "#eee",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
});
