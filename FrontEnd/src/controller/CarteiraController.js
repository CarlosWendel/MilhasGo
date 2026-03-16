import { useState, useCallback } from "react";
import {
  depositarDinheiro,
  comprarPacote,
  listarExtrato,
} from "../service/CarteiraService";

export default function CarteiraController() {
  const [state, setState] = useState({
    saldoDinheiro: 0,
    saldoMilhas: 0,
    extrato: [],
    loading: false,
    snack: { visible: false, msg: "" },
  });

  const setSnack = (msg) => {
    setState((s) => ({ ...s, snack: { visible: true, msg } }));
  };
  const hideSnack = () => {
    setState((s) => ({ ...s, snack: { visible: false, msg: "" } }));
  };

  //🔹 CARREGAR CARTEIRA

  const loadCarteira = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));

    try {
      const data = await listarExtrato();
      setState((s) => ({
        ...s,
        saldoDinheiro: Number(data.saldo),
        saldoMilhas: Number(data.milhas),
        extrato: data.transacoes,
      }));
    } catch (e) {
      setSnack("Erro ao carregar carteira");
    }

    setState((s) => ({ ...s, loading: false }));
  }, []);

  /**
   * 🔹 DEPOSITAR DINHEIRO
   * Regra:
   *    R$ 1000 → 100 milhas (10 milhas por 100 reais)
   */
  const depositar = async (valor) => {
    if (!valor || isNaN(Number(valor)) || Number(valor) <= 0) {
      return setSnack("Digite um valor válido.");
    }

    setState((s) => ({ ...s, loading: true }));

    try {
      const resp = await depositarDinheiro(Number(valor));

      setState((s) => ({
        ...s,
        saldoDinheiro: resp.saldo,
        saldoMilhas: resp.milhas,
        extrato: resp.transacoes,
      }));

      setSnack("Depósito realizado!");
    } catch (e) {
      setSnack("Erro ao depositar");
    }

    setState((s) => ({ ...s, loading: false }));
  };

  /**
   * 🔹 COMPRAR PACOTE
   * Regras:
   *   - Pacote 1000 → ganha 200 milhas
   *   - Pode pagar metade dinheiro e metade milhas
   */
 const comprarPacote = async (pacote, pagarDinheiro, pagarMilhas) => {
  setState((s) => ({ ...s, loading: true }));

  try {
    const milhasGanhas = Math.floor(pacote.preco / 5);

    const resp = await comprarPacoteAPI({
      pacoteId: pacote.id,
      pagarDinheiro,
      pagarMilhas,
      milhasGanhas,
    });

    setState((s) => ({
      ...s,
      saldoDinheiro: resp.saldo,
      saldoMilhas: resp.milhas,
      extrato: resp.transacoes,
    }));

    setSnack("Compra realizada!");
  } catch (e) {
    setSnack("Saldo insuficiente ou erro na compra.");
  }

  setState((s) => ({ ...s, loading: false }));
};


  return {
    state,
    actions: {
      loadCarteira,
      depositar,
      comprarPacote,
      setSnack,
      hideSnack,
    },
  };
}
