import { criarPacote, atualizarPacote } from "../service/PacoteViagemservice.js";

export default class PacoteController {

    async criarPacoteComImagem(pacote) {
  console.log('🔍 Dados recebidos no criarPacoteComImagem:', pacote);

  try {
    const formData = new FormData();

    // Adiciona campos textuais
    Object.keys(pacote).forEach(key => {
      if (key !== 'imagem' && pacote[key] !== undefined && pacote[key] !== null) {
        formData.append(key, String(pacote[key]));
      }
    });

    // Adiciona a imagem 
    if (pacote.imagem && pacote.imagem.uri) {
      const filename = pacote.imagem.name || `imagem-${Date.now()}.jpg`;
      
      formData.append('imagem', {
        uri: pacote.imagem.uri,
        type: pacote.imagem.type || 'image/jpeg',
        name: filename
      });
    }

    console.log('🔍 Enviando FormData...');
    const resposta = await criarPacote(formData, true);
    return resposta;

  } catch (error) {
    console.error('❌ Erro no criarPacoteComImagem:', error);
    throw new Error(error.message || "Erro ao salvar pacote");
  }
}
    async atualizarPacoteComImagem(id, pacote) {
        console.log('🔍 Dados recebidos no atualizarPacoteComImagem:', pacote);
        console.log("📸 DADOS DA IMAGEM QUE ESTÃO SENDO PARA O BACK:", pacote.imagem);


        try {
            const formData = new FormData();
            console.log('🔍 Criando FormData para atualização...');

            Object.entries(pacote).forEach(([key, value]) => {
                console.log(`🔍 Campo ${key}:`, value, 'Tipo:', typeof value);
                if (key !== 'imagem' && value !== undefined && value !== null) {
                    formData.append(key, value.toString());
                }
            });

            if (pacote.imagem && pacote.imagem.uri) {
                console.log('🔍 Objeto imagem completo (atualização):', pacote.imagem);

                
                const safeType = this.getSafeImageType(pacote.imagem.type);
                console.log('🔍 Tipo seguro da imagem (atualização):', safeType);

                formData.append("imagem", {
                    uri: pacote.imagem.uri,
                    name: pacote.imagem.name || "pacote.jpg",
                    type: safeType
                });
            }

            console.log('🔍 Enviando atualização para service...');
            const resposta = await atualizarPacote(id, formData, true);
            return resposta;

        } catch (error) {
            console.error('❌ Erro no atualizarPacoteComImagem:', error);
            throw new Error(error.message || "Erro ao atualizar pacote");
        }
    }

    
    getSafeImageType(type) {
        const safeType = (type && typeof type === 'string') ? type.toLowerCase() : 'image/jpeg';

        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

        return validTypes.includes(safeType) ? safeType : 'image/jpeg';
    }


    // 🔹 Mantém a versão SEM imagem
    async salvarPacote(pacote) {
        if (!pacote.titulo || !pacote.destino || !pacote.preco) {
            throw new Error("Preencha pelo menos título, destino e preço!");
        }

        if (isNaN(pacote.preco)) throw new Error("Preço inválido");
        if (pacote.milhasNecessarias && isNaN(pacote.milhasNecessarias))
            throw new Error("Milhas inválidas");

        try {
           
            const { imagem, ...pacoteSemImagem } = pacote;
            const resposta = await criarPacote(pacoteSemImagem);
            return resposta;
        } catch (error) {
            throw new Error(error.message || "Erro ao salvar pacote");
        }
    }

    async atualizarPacote(id, dados) {
        try {
           
            const { imagem, ...dadosSemImagem } = dados;
            const resposta = await atualizarPacote(id, dadosSemImagem);
            return resposta;
        } catch (error) {
            throw new Error(error.message || "Erro ao atualizar pacote");
        }
    }
}
