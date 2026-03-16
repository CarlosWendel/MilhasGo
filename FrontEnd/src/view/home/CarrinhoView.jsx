import React, { useEffect, useState } from "react";
import { View, ScrollView, StyleSheet, Alert } from "react-native";
import { Text, Button, Card, IconButton } from "react-native-paper";
import {
  listarCarrinho,
  limparCarrinho,
} from "../../service/CarrinhoService";

export default function CarrinhoView({ navigation }) {
  const [itens, setItens] = useState([]);
  const [loading, setLoading] = useState(false);

  async function carregarCarrinho() {
    try {
      const data = await listarCarrinho();

      if (!Array.isArray(data)) {
        console.log("Erro: dados retornados não são um array", data);
        setItens([]);
        return;
      }

      const itensComQuantidade = data.map((item) => ({
        ...item,
        quantidade: item.quantidade || 1,
      }));

      setItens(itensComQuantidade);
    } catch (e) {
      console.log("Erro ao carregar carrinho:", e);
    }
  }

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", carregarCarrinho);
    return unsubscribe;
  }, [navigation]);

  function aumentar(item) {
    setItens((prev) =>
      prev.map((i) =>
        i.id === item.id ? { ...i, quantidade: i.quantidade + 1 } : i
      )
    );
  }

  function diminuir(item) {
    setItens((prev) =>
      prev.map((i) =>
        i.id === item.id
          ? { ...i, quantidade: i.quantidade > 1 ? i.quantidade - 1 : 1 }
          : i
      )
    );
  }

  async function handleLimparCarrinho() {
    Alert.alert("Confirmar", "Deseja limpar o carrinho?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Limpar",
        style: "destructive",
        onPress: async () => {
          try {
            const resultado = await limparCarrinho();
            console.log("Resposta do backend:", resultado);

            await carregarCarrinho();

            Alert.alert("Sucesso", "Carrinho limpo com sucesso!");
          } catch (error) {
            console.error("Erro detalhado:", error);
            Alert.alert(
              "Erro",
              error.response?.data?.error ||
                error.message ||
                "Falha ao limpar carrinho."
            );
          }
        },
      },
    ]);
  }

  const totalDinheiro = itens.reduce(
    (soma, i) => soma + (i.pagoDinheiro || 0) * i.quantidade,
    0
  );

  const totalMilhas = itens.reduce(
    (soma, i) => soma + (i.pagoMilhas || 0) * i.quantidade,
    0
  );

  async function handleFinalizar() {
    navigation.navigate("Pagamento", {
      itens,
      totalDinheiro,
      totalMilhas,
    });
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Meu Carrinho</Text>

      <ScrollView>
        {itens.length === 0 ? (
          <Text style={{ textAlign: "center", marginTop: 30 }}>
            Seu carrinho está vazio.
          </Text>
        ) : (
          itens.map((item) => (
            <Card style={styles.card} key={item.id}>
              <Card.Title title={item.titulo} subtitle={item.destino} />

              <Card.Content>
                <Text>💵 Preço: R$ {item.pagoDinheiro}</Text>
                <Text>✈️ Milhas: {item.pagoMilhas}</Text>
              </Card.Content>

              <Card.Actions>
                <View style={styles.quantidade}>
                  <IconButton icon="minus" onPress={() => diminuir(item)} />
                  <Text style={styles.qtdTexto}>{item.quantidade}</Text>
                  <IconButton icon="plus" onPress={() => aumentar(item)} />
                </View>
              </Card.Actions>
            </Card>
          ))
        )}
      </ScrollView>

      {itens.length > 0 && (
        <View style={styles.resumo}>
          <Text style={styles.total}>
            Total: R$ {totalDinheiro.toFixed(2)} | {totalMilhas} milhas
          </Text>

          <Button
            mode="contained"
            style={{ marginTop: 10 }}
            loading={loading}
            onPress={handleFinalizar}
          >
            Finalizar Compra
          </Button>

          <Button
            mode="text"
            textColor="red"
            style={{ marginTop: 5 }}
            onPress={handleLimparCarrinho}
          >
            Limpar Carrinho
          </Button>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15 },
  titulo: {
    fontSize: 22,
    textAlign: "center",
    fontWeight: "bold",
    marginBottom: 15,
  },
  card: { marginBottom: 10 },
  quantidade: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  qtdTexto: { fontSize: 18, paddingHorizontal: 10 },
  resumo: { borderTopWidth: 1, borderColor: "#ddd", paddingTop: 10 },
  total: { fontSize: 20, fontWeight: "bold", textAlign: "center" },
});
