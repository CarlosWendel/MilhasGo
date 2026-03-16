export default class HomeController {

    transformarVooEmPacote(voo) {
        const precoBase = Math.floor(Math.random() * 2000) + 800;
        const milhas = Math.floor(precoBase / 10);

        const dataIda = voo.departure?.scheduled?.slice(0, 10) || "2025-12-10";

        const d = new Date(dataIda);
        d.setDate(d.getDate() + (Math.floor(Math.random() * 7) + 3));
        const dataVolta = d.toISOString().slice(0, 10);

        return {
            id: `externo-${voo.flight?.iata}-${Math.random()}`,
            titulo: `${voo.airline?.name || "Companhia"} - ${voo.flight?.iata}`,
            destino: voo.arrival?.airport || "Destino desconhecido",
            preco: precoBase,
            milhasNecessarias: milhas,
            dataIda,
            dataVolta,
            imagem: `https://picsum.photos/400/200?random=${Math.random()}`
        };
    }
}
