import React, { useEffect, useState } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { Text, Button, Card, TextInput, RadioButton } from "react-native-paper";
import { listarExtrato } from "../../service/CarteiraService";
import { finalizarCompra } from "../../service/CarrinhoService";

export default function FormaPagamentoView({ navigation, route }) {
  const { itens, totalDinheiro } = route.params;

  const [saldo, setSaldo] = useState(0);
  const [milhas, setMilhas] = useState(0);

  const [usarDinheiro, setUsarDinheiro] = useState(totalDinheiro);
  const [usarMilhas, setUsarMilhas] = useState(0);

  const [modo, setModo] = useState("saldo"); // saldo | milhas | misto

  async function carregarCarteira() {
    try {
      const carteira = await listarExtrato();
      setSaldo(carteira.saldo);
      setMilhas(carteira.milhas);
    } catch (e) {
      console.log(e);
    }
  }

  useEffect(() => {
    carregarCarteira();
  }, []);

  /** Muda automaticamente os valores conforme o modo */
  useEffect(() => {
    if (modo === "saldo") {
      setUsarDinheiro(totalDinheiro);
      setUsarMilhas(0);
      return;
    }

    if (modo === "milhas") {
      setUsarDinheiro(0);
      setUsarMilhas(totalDinheiro);
      return;
    }

    if (modo === "misto") {
      const metade = totalDinheiro / 2;
      setUsarDinheiro(metade);
      setUsarMilhas(metade);
    }
  }, [modo]);

  /** Quando usuário altera o dinheiro no modo misto */
  function handleEditarDinheiro(valor) {
    const v = Number(valor);

    if (isNaN(v)) return;

    if (v < 0) return;
    if (v > totalDinheiro) return;

    setUsarDinheiro(v);
    setUsarMilhas(totalDinheiro - v);
  }

  /** Quando usuário altera as milhas no modo misto */
  function handleEditarMilhas(valor) {
    const v = Number(valor);

    if (isNaN(v)) return;

    if (v < 0) return;
    if (v > totalDinheiro) return;

    setUsarMilhas(v);
    setUsarDinheiro(totalDinheiro - v);
  }

  async function handleConfirmar() {
    if (usarDinheiro > saldo)
      return Alert.alert("Erro", "Saldo insuficiente.");

    if (usarMilhas > milhas)
      return Alert.alert("Erro", "Milhas insuficientes.");

    try {
      const compra = {
        itens,
        pagarDinheiro: usarDinheiro,
        pagarMilhas: usarMilhas,
      };

      const resp = await finalizarCompra(compra);

      Alert.alert("Sucesso!", resp.message || "Compra finalizada!");
      navigation.navigate("MenuDrawer");
    } catch (e) {
      Alert.alert("Erro", e.response?.data?.error || "Falha ao pagar");
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Forma de Pagamento</Text>

      <Card style={styles.card}>
        <Card.Content>
          <Text>Total da Compra: R$ {totalDinheiro}</Text>
          <Text>Saldo: R$ {saldo}</Text>
          <Text>Milhas: {milhas}</Text>
        </Card.Content>
      </Card>

      {/* 🔥 Escolha de forma de pagamento */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.subtitulo}>Escolher forma de pagamento</Text>

          <RadioButton.Group
            onValueChange={(value) => setModo(value)}
            value={modo}
          >
            <RadioButton.Item label="Saldo" value="saldo" />
            <RadioButton.Item label="Milhas" value="milhas" />
            <RadioButton.Item label="Misto (editar valores)" value="misto" />
          </RadioButton.Group>
        </Card.Content>
      </Card>

      {/* 🔥 Inputs de valores */}
      <Card style={styles.card}>
        <Card.Content>
          <TextInput
            label="Usar Dinheiro"
            keyboardType="numeric"
            value={String(usarDinheiro)}
            editable={modo === "misto"}
            onChangeText={handleEditarDinheiro}
          />

          <TextInput
            label="Usar Milhas"
            keyboardType="numeric"
            value={String(usarMilhas)}
            editable={modo === "misto"}
            onChangeText={handleEditarMilhas}
            style={{ marginTop: 10 }}
          />
        </Card.Content>
      </Card>

      <Button mode="contained" onPress={handleConfirmar}>
        Confirmar Pagamento
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15 },
  titulo: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
  },
  card: { padding: 10, marginBottom: 10 },
  subtitulo: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
  },
});
