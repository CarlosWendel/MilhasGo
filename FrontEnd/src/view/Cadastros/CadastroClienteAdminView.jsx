import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Switch,
} from "react-native";
import cadastrarCliente from "../../service/CadastroClienteService";
import DateTimePicker from '@react-native-community/datetimepicker';
import { Platform } from 'react-native';

export default function CadastroClienteAdminView({ navigation }) {
    const [form, setForm] = useState({
        nome: "",
        email: "",
        celular: "",
        dataNascimento: "",
        cpf: "",
        senha: "",
    });

    const [isAdmin, setIsAdmin] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [tempDate, setTempDate] = useState(null);

    const handleChange = (field, value) => {
        setForm({ ...form, [field]: value });
    };

    const getDefaultDate = () => {
        const defaultDate = new Date();
        defaultDate.setFullYear(defaultDate.getFullYear() - 18);
        return defaultDate;
    };

    const onDateChange = (event, selectedDate) => {
        if (Platform.OS === 'android') {
            setShowDatePicker(false);
        }
        
        if (selectedDate) {
            setTempDate(selectedDate);
           
            const day = selectedDate.getDate().toString().padStart(2, '0');
            const month = (selectedDate.getMonth() + 1).toString().padStart(2, '0');
            const year = selectedDate.getFullYear();
            const dataFormatada = `${day}/${month}/${year}`;
            
            setForm({ ...form, dataNascimento: dataFormatada });
        }
    };

    const confirmDateIOS = () => {
        setShowDatePicker(false);
        if (tempDate) {
            const day = tempDate.getDate().toString().padStart(2, '0');
            const month = (tempDate.getMonth() + 1).toString().padStart(2, '0');
            const year = tempDate.getFullYear();
            const dataFormatada = `${day}/${month}/${year}`;
            
            setForm({ ...form, dataNascimento: dataFormatada });
        }
    };

    async function handlerRegistar() {
        try {
            const tipo = isAdmin ? "admin" : "cliente";

            await cadastrarCliente(
                form.nome,
                form.email,
                form.celular,
                form.dataNascimento, 
                form.cpf,
                form.senha,
                tipo
            );

            alert("✅ Cadastro realizado com sucesso!");

            setForm({
                nome: "",
                email: "",
                celular: "",
                dataNascimento: "",
                cpf: "",
                senha: "",
            });

            setIsAdmin(false);

        } catch (err) {
            alert("❌Erro ao cadastrar!");
        }
    }

   
    const parseDateString = (dateString) => {
        if (!dateString) return getDefaultDate();
        
        const parts = dateString.split('/');
        if (parts.length === 3) {
            const day = parseInt(parts[0], 10);
            const month = parseInt(parts[1], 10) - 1;
            const year = parseInt(parts[2], 10);
            return new Date(year, month, day);
        }
        return getDefaultDate();
    };

    return (
        <ScrollView contentContainerStyle={styles.scroll}>
            <View style={styles.container}>

                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.backText}>← Voltar</Text>
                </TouchableOpacity>

                <Text style={styles.title}>Cadastro de Usuário</Text>

                <View style={styles.card}>
                    <View style={styles.switchRow}>
                        <Text style={styles.switchLabel}>Cliente</Text>
                        <Switch
                            value={isAdmin}
                            onValueChange={setIsAdmin}
                            trackColor={{ false: "#aaa", true: "#4DA3FF" }}
                            thumbColor={"#fff"}
                        />
                        <Text style={styles.switchLabel}>Admin</Text>
                    </View>

                    <TextInput
                        style={styles.input}
                        placeholder="Nome completo"
                        placeholderTextColor="#777"
                        value={form.nome}
                        onChangeText={(v) => handleChange("nome", v)}
                    />

                    <TextInput
                        style={styles.input}
                        placeholder="E-mail"
                        placeholderTextColor="#777"
                        keyboardType="email-address"
                        value={form.email}
                        onChangeText={(v) => handleChange("email", v)}
                    />

                    <TextInput
                        style={styles.input}
                        placeholder="Celular"
                        placeholderTextColor="#777"
                        keyboardType="phone-pad"
                        value={form.celular}
                        onChangeText={(v) => handleChange("celular", v)}
                    />

                    {/* Campo de Data de Nascimento com DateTimePicker */}
                    <TouchableOpacity
                        style={styles.input}
                        onPress={() => {
                            setTempDate(parseDateString(form.dataNascimento));
                            setShowDatePicker(true);
                        }}
                    >
                        <Text style={{ 
                            color: form.dataNascimento ? "#000" : "#777",
                            paddingVertical: 2 
                        }}>
                            {form.dataNascimento || "Data de nascimento"}
                        </Text>
                    </TouchableOpacity>

                    {showDatePicker && (
                        <DateTimePicker
                            value={tempDate || getDefaultDate()}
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
                                <Text style={styles.iosButtonText}>Cancelar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={[styles.iosButton, styles.iosConfirmButton]}
                                onPress={confirmDateIOS}
                            >
                                <Text style={styles.iosButtonText}>Confirmar</Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    <TextInput
                        style={styles.input}
                        placeholder="CPF"
                        placeholderTextColor="#777"
                        keyboardType="numeric"
                        value={form.cpf}
                        onChangeText={(v) => handleChange("cpf", v)}
                    />

                    <TextInput
                        style={styles.input}
                        placeholder="Senha"
                        placeholderTextColor="#777"
                        secureTextEntry
                        value={form.senha}
                        onChangeText={(v) => handleChange("senha", v)}
                    />

                    <TouchableOpacity style={styles.button} onPress={handlerRegistar}>
                        <Text style={styles.buttonText}>Cadastrar</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    scroll: {
        flexGrow: 1,
        backgroundColor: "#0A1128",
        paddingVertical: 20,
    },
    container: {
        paddingHorizontal: 20,
    },
    backButton: {
        marginBottom: 10,
    },
    backText: {
        color: "#4DA3FF",
        fontSize: 18,
        fontWeight: "600",
    },
    title: {
        fontSize: 28,
        color: "#fff",
        fontWeight: "bold",
        marginVertical: 20,
        textAlign: "center",
    },
    card: {
        backgroundColor: "#fff",
        padding: 20,
        borderRadius: 16,
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowOffset: { width: 0, height: 3 },
        shadowRadius: 6,
        elevation: 5,
    },
    switchRow: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 15,
    },
    switchLabel: {
        fontSize: 16,
        color: "#333",
        marginHorizontal: 10,
    },
    input: {
        backgroundColor: "#F5F5F5",
        padding: 14,
        borderRadius: 12,
        marginBottom: 12,
        fontSize: 16,
        color: "#000",
        justifyContent: 'center',
    },
    button: {
        backgroundColor: "#1E90FF",
        padding: 15,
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
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: 15,
    },
    iosButton: {
        backgroundColor: '#666',
        padding: 12,
        borderRadius: 8,
        flex: 1,
        marginHorizontal: 5,
    },
    iosConfirmButton: {
        backgroundColor: '#1E90FF',
    },
    iosButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        textAlign: 'center',
    },
});