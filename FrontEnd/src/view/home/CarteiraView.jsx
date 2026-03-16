import React, { useEffect, useMemo } from "react";
import { View, StyleSheet, Platform, KeyboardAvoidingView, ScrollView, FlatList, Text } from "react-native";
import { Appbar, Card, Button, TextInput, Snackbar, ActivityIndicator } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CarteiraController from "../../controller/CarteiraController";
import { useState } from "react";

export default function CarteiraView() {

    const insets = useSafeAreaInsets();
    const keyboardOffset = useMemo(() => insets.top + 56 + 56, [insets.top]);
    const [valorDeposito, setValorDeposito] = useState("");


    const { state, actions } = CarteiraController();

    useEffect(() => {
        actions.loadCarteira();
    }, []);

    const renderItem = ({ item }) => {
        const isDeposito = item.tipo === "depósito";
        const isCompraOuSaque = item.tipo === "compra" || item.tipo === "saque";

        return (
            <Card style={styles.card}>
                <Card.Content>
                    <Text style={styles.transacaoTipo}>{item.tipo}</Text>

                    {item.valor && (
                        <Text
                            style={[
                                styles.transacaoValor,
                                isDeposito && { color: "#16a34a" },     // VERDE
                                isCompraOuSaque && { color: "#dc2626" } // VERMELHO
                            ]}
                        >
                            R$ {(Number(item.valor) || 0).toFixed(2)}
                        </Text>
                    )}

                    {item.milhasGanhas !== undefined && (
                        <Text style={styles.transacaoMilhas}>
                            Milhas: {item.milhasGanhas}
                        </Text>
                    )}

                    <Text style={styles.transacaoData}>
                        {new Date(item.data).toLocaleString()}
                    </Text>
                </Card.Content>
            </Card>
        );
    };
    const handleDepositar = async () => {
        await actions.depositar(valorDeposito);
        setValorDeposito(""); // limpa o input
    };



    return (
        <View style={styles.root}>
            <Appbar.Header>
                <Appbar.Content title="Carteira" />
            </Appbar.Header>

            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                keyboardVerticalOffset={keyboardOffset}
            >
                <ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
                    showsVerticalScrollIndicator={false}
                >

                    {/* CARD SALDO */}
                    <Card style={styles.saldoCard} elevation={4}>
                        <Card.Content>
                            <Text style={styles.saldoTitle}>Saldo disponível</Text>

                            <Text style={styles.saldoDinheiro}>
                                R$ {(Number(state.saldoDinheiro) || 0).toFixed(2)}
                            </Text>

                            <Text style={styles.saldoMilhas}>
                                {state.saldoMilhas} Milhas
                            </Text>
                        </Card.Content>
                    </Card>

                    {/* CARD DEPÓSITO */}
                    <Card style={styles.formCard} elevation={4}>
                        <Card.Content>
                            <Text style={styles.formTitle}>Depositar dinheiro</Text>

                            <TextInput
                                label="Valor do depósito"
                                mode="outlined"
                                keyboardType="decimal-pad"
                                value={valorDeposito}
                                onChangeText={setValorDeposito}
                                style={styles.input}
                                left={<TextInput.Icon icon="currency-brl" />}
                            />

                            <Button
                                mode="contained"
                                onPress={handleDepositar}
                                style={styles.botaoDepositar}
                                loading={state.loading}
                                icon="bank-transfer-in"
                            >
                                Depositar
                            </Button>
                        </Card.Content>
                    </Card>

                    {/* EXTRATO */}
                    <Text style={styles.extratoTitulo}>Extrato</Text>

                    {state.loading ? (
                        <View style={styles.center}>
                            <ActivityIndicator size="large" />
                            <Text style={styles.loadingText}>Carregando extrato...</Text>
                        </View>
                    ) : (
                        <FlatList
                            data={state.extrato}
                            keyExtractor={(item, index) => String(index)}
                            renderItem={renderItem}
                            scrollEnabled={false}
                            ListEmptyComponent={
                                <View style={styles.emptyContainer}>
                                    <Text style={styles.emptyText}>Nenhuma transação registrada.</Text>
                                </View>
                            }
                        />
                    )}
                </ScrollView>
            </KeyboardAvoidingView>

            <Snackbar
                visible={state.snack.visible}
                onDismiss={actions.hideSnack}
                duration={3000}
                style={styles.snackbar}
            >
                {state.snack.msg}
            </Snackbar>
        </View>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: "#f5f5f5",
    },
    container: {
        flex: 1,
        backgroundColor: "#f5f5f5",
    },

    /** SALDO */
    saldoCard: {
        marginBottom: 20,
        borderRadius: 10,
    },
    saldoTitle: {
        fontSize: 16,
        color: "#666",
        marginBottom: 6,
    },
    saldoDinheiro: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#3b82f6",
    },
    saldoMilhas: {
        fontSize: 18,
        marginTop: 4,
        color: "#92400e",
        fontWeight: "bold",
    },

    /** FORM DEPÓSITO */
    formCard: {
        borderRadius: 10,
        paddingBottom: 10,
        marginBottom: 26,
    },
    formTitle: {
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 16,
        color: "#000",
        textAlign: "center",
    },
    input: {
        backgroundColor: "#fff",
        marginBottom: 12,
    },
    botaoDepositar: {
        marginTop: 10,
    },

    /** EXTRATO */
    extratoTitulo: {
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 16,
        color: "#000",
    },

    card: {
        borderRadius: 10,
        marginBottom: 12,
        elevation: 3,
    },
    transacaoTipo: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#000",
        marginBottom: 4,
    },
    transacaoValor: {
        fontSize: 16,
        color: "#3b82f6",
        fontWeight: "bold",
    },
    transacaoMilhas: {
        fontSize: 14,
        color: "#92400e",
        marginTop: 4,
    },
    transacaoData: {
        fontSize: 12,
        color: "#666",
        marginTop: 4,
    },

    /** EMPTY LIST */
    emptyContainer: {
        alignItems: "center",
        padding: 20,
    },
    emptyText: {
        fontSize: 16,
        color: "#666",
    },

    /** LOADING */
    center: {
        alignItems: "center",
        justifyContent: "center",
        marginTop: 40,
    },
    loadingText: {
        color: "#666",
        marginTop: 12,
        fontSize: 16,
    },

    /** SNACK */
    snackbar: {
        backgroundColor: "#323232",
        marginBottom: 20,
    },
});
