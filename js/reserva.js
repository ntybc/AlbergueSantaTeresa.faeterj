let reserva = {
    data_inicio: "",
    diarias: 1,
    banheiro: "",
    id_quarto: null,
    vagas: [],
    quarto_inteiro: false,
    grupo: null
};
let quartos_encontrados = [];
let vagas_do_quarto = [];

function abrirReserva(id_quarto) {
    if (!cliente_logado) {
        mostrarErro("erro-login", "Faça login para fazer uma reserva.");
        abrirModal("modal-login");
        return;
    }
    fecharModal("modal-quartos");
    reserva.id_quarto = id_quarto || null;
    document.getElementById("data-inicio").value = new Date().toLocaleDateString("en-CA");
    document.getElementById("data-inicio").min = document.getElementById("data-inicio").value;
    mostrarErro("erro-reserva", "");
    mostrarPasso(1);
    abrirModal("modal-reserva");
}

function mostrarPasso(numero) {
    for (const passo of ["passo-1", "passo-2", "passo-3", "passo-fim"]) {
        document.getElementById(passo).classList.add("escondido");
    }
    document.getElementById(numero == 4 ? "passo-fim" : "passo-" + numero).classList.remove("escondido");
    document.getElementById("numero-passo").textContent = Math.min(numero, 3);
}

function escolherBanheiro(botao) {
    document.querySelectorAll(".opcao").forEach(b => b.classList.remove("marcada"));
    botao.classList.add("marcada");
    reserva.banheiro = botao.dataset.banheiro;
}

async function verificarDisponibilidade() {
    reserva.data_inicio = document.getElementById("data-inicio").value;
    reserva.diarias = Number(document.getElementById("numero-diarias").value);

    try {
        const json = await chamarApi("api/quartos.php?acao=listar&data_inicio=" + reserva.data_inicio +
            "&diarias=" + reserva.diarias + "&banheiro=" + reserva.banheiro);

        quartos_encontrados = json.quartos;
        document.getElementById("texto-periodo").textContent =
            "Entrada " + json.entrada + ", saída " + json.saida + " (" + reserva.diarias + " diária(s))";

        let html = "";
        for (const quarto of json.quartos) {
            const cheio = quarto.vagas_livres == 0;
            html += `
                <div class="quarto-opcao ${cheio ? "cheio" : ""}" id="opcao-${quarto.id_quarto}"
                     onclick="${cheio ? "" : "escolherQuarto(" + quarto.id_quarto + ")"}">
                    <h3>${quarto.nome}</h3>
                    <p>Vagas livres: <b>${quarto.vagas_livres} de ${quarto.capacidade}</b></p>
                    <p>${quarto.tem_banheiro == 1 ? "Com banheiro" : "Sem banheiro"}, ${quarto.pega_sol == 1 ? "pega sol" : "sem sol"}</p>
                    <p>${dinheiro(quarto.valor_diaria)} por vaga/diária</p>
                </div>`;
        }
        if (html == "") html = "<p>Nenhum quarto encontrado com esse filtro.</p>";

        document.getElementById("quartos-disponiveis").innerHTML = html;
        document.getElementById("config").classList.add("escondido");
        mostrarErro("erro-reserva", "");
        mostrarPasso(2);

        const sugerido = quartos_encontrados.find(q => q.id_quarto == reserva.id_quarto && q.vagas_livres > 0);
        if (sugerido) escolherQuarto(sugerido.id_quarto);
        else reserva.id_quarto = null;
    } catch (erro) {
        mostrarErro("erro-reserva", erro.message);
    }
}

async function escolherQuarto(id_quarto) {
    reserva.id_quarto = id_quarto;
    reserva.vagas = [];
    reserva.quarto_inteiro = false;
    document.getElementById("quarto-inteiro").checked = false;

    document.querySelectorAll(".quarto-opcao").forEach(q => q.classList.remove("marcada"));
    document.getElementById("opcao-" + id_quarto).classList.add("marcada");

    const json = await chamarApi("api/quartos.php?acao=vagas&id_quarto=" + id_quarto +
        "&data_inicio=" + reserva.data_inicio + "&diarias=" + reserva.diarias);
    vagas_do_quarto = json.vagas;

    const todas_livres = vagas_do_quarto.every(v => v.livre);
    document.getElementById("quarto-inteiro").disabled = !todas_livres;

    let html = "";
    for (const vaga of vagas_do_quarto) {
        html += `
            <button type="button" class="vaga ${vaga.livre ? "" : "ocupada"}" id="vaga-${vaga.id_cama}"
                    ${vaga.livre ? "" : "disabled"} onclick="escolherVaga(${vaga.id_cama})">
                <i data-lucide="bed"></i>
                <div>Vaga ${vaga.numero}<small>${descreverVaga(vaga)}</small></div>
            </button>`;
    }
    const quarto = quartos_encontrados.find(q => q.id_quarto == id_quarto);
    document.getElementById("config-titulo").textContent = "Configuração: " + quarto.nome;
    document.getElementById("lista-vagas").innerHTML = html;
    document.getElementById("config").classList.remove("escondido");
    desenharIcones();
    atualizarTotal();
}

function escolherVaga(id_cama) {
    if (reserva.quarto_inteiro) return;
    if (reserva.vagas.includes(id_cama)) {
        reserva.vagas = reserva.vagas.filter(v => v != id_cama);
    } else {
        reserva.vagas.push(id_cama);
    }
    document.getElementById("vaga-" + id_cama).classList.toggle("marcada");
    atualizarTotal();
}

function marcarQuartoInteiro() {
    reserva.quarto_inteiro = document.getElementById("quarto-inteiro").checked;
    reserva.vagas = reserva.quarto_inteiro ? vagas_do_quarto.map(v => v.id_cama) : [];
    for (const vaga of vagas_do_quarto) {
        document.getElementById("vaga-" + vaga.id_cama).classList.toggle("marcada", reserva.quarto_inteiro);
    }
    atualizarTotal();
}

function atualizarTotal() {
    const quarto = quartos_encontrados.find(q => q.id_quarto == reserva.id_quarto);
    const total = reserva.vagas.length * reserva.diarias * quarto.valor_diaria;
    document.getElementById("total-passo2").textContent = dinheiro(total);
}

async function criarReserva() {
    if (reserva.id_quarto == null || reserva.vagas.length == 0) {
        mostrarErro("erro-reserva", "Escolha um quarto e pelo menos uma vaga.");
        return;
    }
    try {
        const json = await chamarApi("api/agendamentos.php?acao=criar", {
            id_quarto: reserva.id_quarto,
            data_inicio: reserva.data_inicio,
            diarias: reserva.diarias,
            vagas: reserva.vagas,
            quarto_inteiro: reserva.quarto_inteiro
        });

        const quarto = quartos_encontrados.find(q => q.id_quarto == reserva.id_quarto);
        const vagas = reserva.quarto_inteiro ? "quarto inteiro" : reserva.vagas.length + " vaga(s)";
        mostrarPagamento(json.grupo, `
            <p><b>Quarto:</b> ${quarto.nome} (${vagas})</p>
            <p><b>${document.getElementById("texto-periodo").textContent}</b></p>
            <p class="total">Total: ${dinheiro(json.total)}</p>`);
    } catch (erro) {
        mostrarErro("erro-reserva", erro.message);
    }
}

function mostrarPagamento(grupo, resumo) {
    reserva.grupo = grupo;
    document.getElementById("resumo").innerHTML = resumo;
    mostrarErro("erro-reserva", "");
    mostrarPasso(3);
}

async function pagar(evento) {
    evento.preventDefault();
    try {
        const json = await chamarApi("api/pagamentos.php?acao=pagar", {
            grupo: reserva.grupo,
            numero: document.getElementById("cartao-numero").value,
            nome: document.getElementById("cartao-nome").value,
            validade: document.getElementById("cartao-validade").value,
            cvv: document.getElementById("cartao-cvv").value
        });
        evento.target.reset();
        document.getElementById("mensagem-fim").textContent = json.mensagem;
        mostrarErro("erro-reserva", "");
        mostrarPasso(4);
    } catch (erro) {
        mostrarErro("erro-reserva", erro.message);
    }
}

function pagarDepois() {
    fecharModal("modal-reserva");
    abrirPainel();
}
