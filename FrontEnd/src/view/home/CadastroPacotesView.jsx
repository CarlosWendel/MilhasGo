import React, { useState, useEffect, useCallback } from "react";
import { ScrollView, StyleSheet, KeyboardAvoidingView, Platform, Image } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { TextInput, Button, Text, Card } from "react-native-paper";
import PacoteController from "../../controller/PacoteController.js";
import DateTimePicker from '@react-native-community/datetimepicker';


export default function CadastroPacoteView({ navigation, route }) {
  const pacoteEditar = route.params?.pacote;
  const controller = new PacoteController();

  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [destino, setDestino] = useState("");
  const [preco, setPreco] = useState("");
  const [milhas, setMilhas] = useState("");
  const [dataIda, setDataIda] = useState(null);
  const [dataVolta, setDataVolta] = useState(null);
  const [categoria, setCategoria] = useState("");
  const [vagas, setVagas] = useState("");
  const [imagem, setImagem] = useState(null);
  const [showDataIdaPicker, setShowDataIdaPicker] = useState(false);
  const [showDataVoltaPicker, setShowDataVoltaPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [modoEdicao, setModoEdicao] = useState(false);
  const API_BASE = "http://192.168.1.8:3001";

  function formatarDataParaISO(date) {
    if (!date) return "";
    const d = new Date(date);
    const dia = String(d.getDate()).padStart(2, "0");
    const mes = String(d.getMonth() + 1).padStart(2, "0");
    const ano = d.getFullYear();
    return `${ano}-${mes}-${dia}`; 
  }


  const escolherImagem = async () => {
    try {
      
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        setMsg("Permissão para acessar a galeria negada.");
        return;
      }

      // Abrir galeria
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images, 
        quality: 1,
      });

      if (result.canceled) return;

      const asset = result.assets[0];
      if (!asset) {
        setMsg("Nenhuma imagem selecionada.");
        return;
      }

      // Tipo da imagem, sempre seguro
      const tipoSeguro =
        asset.mimeType?.toLowerCase() ||
        (asset.type ? `image/${asset.type.toLowerCase()}` : "image/jpeg");

      setImagem({
        uri: asset.uri,
        name: asset.fileName || `foto-${Date.now()}.jpg`,
        type: tipoSeguro, 
      });

      setMsg("");
    } catch (err) {
      console.log("Erro ao escolher imagem:", err);
      setMsg("Erro ao selecionar imagem.");
    }
  };


  const resetarCampos = useCallback(() => {
    setTitulo("");
    setDescricao("");
    setDestino("");
    setPreco("");
    setMilhas("");
    setDataIda("");
    setDataVolta("");
    setCategoria("");
    setVagas("");
    setImagem(null);
    setMsg("");
    setModoEdicao(false);
  }, []);

  const preencherCamposEdicao = useCallback((pacote) => {
    setTitulo(pacote.titulo);
    setDescricao(pacote.descricao);
    setDestino(pacote.destino);
    setPreco(pacote.preco?.toString() || "");
    setMilhas(pacote.milhasNecessarias?.toString() || "");
    setDataIda(pacote.dataIda ? new Date(pacote.dataIda) : null);   
    setDataVolta(pacote.dataVolta ? new Date(pacote.dataVolta) : null); 
    setCategoria(pacote.categoria || "");
    setVagas(pacote.vagas?.toString() || "");

    if (pacote.imagem) {
      setImagem({
        uri: API_BASE + pacote.imagem,
        name: pacote.imagem.split("/").pop(),
        type: "image/jpeg"
      });
    }
  }, []);

  useEffect(() => {
    if (pacoteEditar) {
      preencherCamposEdicao(pacoteEditar);
      setModoEdicao(true);
    } else {
      resetarCampos();
    }
  }, [route.params]);

  async function salvarPacote() {
    setLoading(true);
    setMsg("");

    try {
      console.log('🔍 Validando dados antes do envio...');

      // Monta o pacote para enviar
      const pacoteParaEnviar = {
        titulo: titulo || "",
        descricao: descricao || "",
        destino: destino || "",
        preco: preco ? String(preco) : "0",
        milhasNecessarias: milhas ? String(milhas) : "0",
        dataIda: formatarDataParaISO(dataIda),
        dataVolta: formatarDataParaISO(dataVolta),
        categoria: categoria || "",
        vagas: vagas ? String(vagas) : "0",
        imagem: imagem
      };

      console.log('🔍 Pacote validado:', pacoteParaEnviar);

      if (modoEdicao) {
        await controller.atualizarPacoteComImagem(pacoteEditar.id, pacoteParaEnviar);
        setMsg("Pacote atualizado com sucesso!");
      } else {
        await controller.criarPacoteComImagem(pacoteParaEnviar);
        setMsg("Pacote criado com sucesso!");
      }

      resetarCampos();
      setTimeout(() => navigation.goBack(), 1000);
    } catch (err) {
      console.log("❌ Erro salvarPacote:", err);
      setMsg(err.message || "Erro ao salvar pacote");
    }

    setLoading(false);
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView contentContainerStyle={styles.container}>
        <Card style={styles.card}>
          <Card.Content>
            <Button mode="outlined" onPress={escolherImagem}>
              Escolher imagem
            </Button>

            {imagem && (
              <>
                <Image source={{ uri: imagem.uri }} style={styles.preview} />
                <Button mode="text" onPress={() => setImagem(null)} style={{ marginVertical: 4 }}>
                  Remover imagem
                </Button>
              </>
            )}

            <TextInput label="Título" value={titulo} onChangeText={setTitulo} style={styles.input} />
            <TextInput label="Descrição" value={descricao} onChangeText={setDescricao} style={styles.input} multiline />
            <TextInput label="Destino" value={destino} onChangeText={setDestino} style={styles.input} />
            <TextInput label="Preço" value={preco} onChangeText={setPreco} style={styles.input} keyboardType="numeric" />
            <TextInput label="Milhas" value={milhas} onChangeText={setMilhas} style={styles.input} keyboardType="numeric" />
            <Button mode="outlined" onPress={() => setShowDataIdaPicker(true)} style={styles.input}>
              Data Ida: {dataIda ? dataIda.toLocaleDateString() : "Selecione"}
            </Button>
            {showDataIdaPicker && (
              <DateTimePicker
                value={dataIda || new Date()}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={(event, selectedDate) => {
                  setShowDataIdaPicker(Platform.OS === "ios"); 
                  if (selectedDate) setDataIda(selectedDate);
                }}
              />
            )}

            <Button mode="outlined" onPress={() => setShowDataVoltaPicker(true)} style={styles.input}>
              Data Volta: {dataVolta ? dataVolta.toLocaleDateString() : "Selecione"}
            </Button>
            {showDataVoltaPicker && (
              <DateTimePicker
                value={dataVolta || new Date()}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={(event, selectedDate) => {
                  setShowDataVoltaPicker(Platform.OS === "ios"); 
                  if (selectedDate) setDataVolta(selectedDate);
                }}
              />
            )}

            <TextInput label="Categoria" value={categoria} onChangeText={setCategoria} style={styles.input} />
            <TextInput label="Vagas" value={vagas} onChangeText={setVagas} style={styles.input} keyboardType="numeric" />

            {msg ? <Text style={styles.msg}>{msg}</Text> : null}

            <Button mode="contained" onPress={salvarPacote} loading={loading} style={styles.button}>
              {modoEdicao ? "Atualizar" : "Salvar"}
            </Button>

            <Button mode="outlined" onPress={resetarCampos} style={{ marginTop: 10 }}>
              Limpar tudo
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  card: { padding: 16 },
  input: { marginBottom: 12 },
  button: { marginTop: 16 },
  preview: { width: "100%", height: 180, marginVertical: 12, borderRadius: 10 },
  msg: { textAlign: "center", marginVertical: 10 },
});