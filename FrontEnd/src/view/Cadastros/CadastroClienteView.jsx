import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
} from "react-native";
import cadastrarCliente from "../../service/CadastroClienteService";
import DateTimePicker from '@react-native-community/datetimepicker';
import { Platform } from 'react-native';

export default function CadastroClienteView({ navigation }) {
    const [form, setForm] = useState({
        nome: "",
        email: "",
        celular: "",
        dataNascimento: null,
        cpf: "",
        senha: "",
    });
    const [showDatePicker, setShowDatePicker] = useState(false);


    const getDefaultDate = () => {
        const defaultDate = new Date();
        defaultDate.setFullYear(defaultDate.getFullYear() - 18);
        return defaultDate;
    };

    const handleChange = (field, value) => {
        setForm({ ...form, [field]: value });
    };

    const onDateChange = (event, selectedDate) => {

        if (Platform.OS === 'android') {
            setShowDatePicker(false);
        }

        if (selectedDate) {
            setForm({ ...form, dataNascimento: selectedDate });
        }
    };

    async function handlerRegistar() {
        try {
            const dataNascimentoFormatada = form.dataNascimento
                ? form.dataNascimento.toISOString().split('T')[0] // "YYYY-MM-DD"
                : "";

            await cadastrarCliente(
                form.nome,
                form.email,
                form.celular,
                dataNascimentoFormatada,
                form.cpf,
                form.senha,
                "cliente"
            );

            alert("✅ Cliente cadastrado com sucesso!");

            setForm({
                nome: "",
                email: "",
                celular: "",
                dataNascimento: null,
                cpf: "",
                senha: ""
            });
        } catch (err) {
            console.log(err.response?.data || err.message);
            alert("❌Erro ao cadastrar cliente!");
        }
    }

    return (
        <ScrollView contentContainerStyle={styles.scroll}>
            <View style={styles.container}>

                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.backText}>← Voltar</Text>
                </TouchableOpacity>

                <Text style={styles.title}>Junte-se ao MilhasGo✈️🌍</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Nome completo"
                    value={form.nome}
                    onChangeText={(v) => handleChange("nome", v)}
                />

                <TextInput
                    style={styles.input}
                    placeholder="E-mail"
                    keyboardType="email-address"
                    value={form.email}
                    onChangeText={(v) => handleChange("email", v)}
                />

                <TextInput
                    style={styles.input}
                    placeholder="Celular"
                    keyboardType="phone-pad"
                    value={form.celular}
                    onChangeText={(v) => handleChange("celular", v)}
                />


                <TouchableOpacity
                    style={styles.input}
                    onPress={() => setShowDatePicker(true)}
                >
                    <Text style={{ color: form.dataNascimento ? "#000" : "#aaa", paddingVertical: 14 }}>
                        {form.dataNascimento
                            ? form.dataNascimento.toLocaleDateString('pt-BR')
                            : "Data de Nascimento"
                        }
                    </Text>
                </TouchableOpacity>

                {showDatePicker && (
                    <DateTimePicker
                        value={form.dataNascimento || getDefaultDate()}
                        mode="date"
                        display="spinner"
                        onChange={onDateChange}
                        minimumDate={new Date(1900, 0, 1)}
                        maximumDate={new Date()}
                        locale="pt-BR"
                    />
                )}


                {showDatePicker && Platform.OS === 'ios' && (
                    <View style={styles.iosDatePickerButtons}>
                        <TouchableOpacity
                            style={styles.iosButton}
                            onPress={() => setShowDatePicker(false)}
                        >
                            <Text style={styles.iosButtonText}>Confirmar</Text>
                        </TouchableOpacity>
                    </View>
                )}

                <TextInput
                    style={styles.input}
                    placeholder="CPF"
                    keyboardType="numeric"
                    value={form.cpf}
                    onChangeText={(v) => handleChange("cpf", v)}
                />

                <TextInput
                    style={styles.input}
                    placeholder="Senha"
                    secureTextEntry
                    value={form.senha}
                    onChangeText={(v) => handleChange("senha", v)}
                />

                <TouchableOpacity style={styles.button} onPress={handlerRegistar}>
                    <Text style={styles.buttonText}>Cadastrar</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    scroll: {
        flexGrow: 1,
        justifyContent: "center",
        backgroundColor: "#0B1220",
        paddingVertical: 20,
    },
    container: {
        marginHorizontal: 20,
        alignItems: "center",
    },
    backButton: {
        alignSelf: "flex-start",
        marginBottom: 20,
    },
    backText: {
        color: "#b81b1b",
        fontSize: 16,
        fontWeight: "bold",
    },
    title: {
        fontSize: 26,
        fontWeight: "bold",
        color: "#fff",
        marginBottom: 30,
        textAlign: "center",
    },
    input: {
        width: "100%",
        backgroundColor: "#fff",
        padding: 14,
        borderRadius: 12,
        marginBottom: 15,
        fontSize: 16,
    },
    button: {
        width: "100%",
        backgroundColor: "#1E90FF",
        padding: 16,
        borderRadius: 12,
        marginTop: 10,
    },
    buttonText: {
        color: "#fff",
        textAlign: "center",
        fontSize: 18,
        fontWeight: "bold",
    },
    iosDatePickerButtons: {
        flexDirection: 'row',
        justifyContent: 'center',
        width: '100%',
        marginBottom: 15,
    },
    iosButton: {
        backgroundColor: '#1E90FF',
        padding: 12,
        borderRadius: 8,
        marginHorizontal: 10,
    },
    iosButtonText: {
        color: '#fff',
        fontWeight: 'bold',
    },
});