let minhas_reservas = [];

async function abrirPainel() {
    fecharModal("modal-reserva");
    abrirModal("modal-painel");
    await carregarReservas();
}

async function carregarReservas() {
    const json = await chamarApi("api/agendamentos.php?acao=listar");
    minhas_reservas = json.reservas;

    let html = "";
    for (const r of minhas_reservas) {
        const vagas = r.qtd_vagas == r.capacidade ? "Quarto inteiro" : r.qtd_vagas + " vaga(s): " + r.vagas;

        let botoes = "";
        if (r.status == "pendente") {
            botoes += `<button class="botao amarelo" onclick="pagarReserva(${r.grupo})">Pagar</button>`;
        }
        if (r.pode_cancelar) {
            botoes += `<button class="botao contorno-vermelho" onclick="cancelarReserva(${r.grupo})">Cancelar</button>`;
        }

        html += `
            <div class="reserva">
                <div>
                    <h3>${r.quarto} <span class="status ${r.status}">${r.status}</span></h3>
                    <div class="info">
                        <span><b>Entrada:</b> ${r.entrada}</span>
                        <span><b>Saída:</b> ${r.saida}</span>
                        <span><b>Vagas:</b> ${vagas}</span>
                        <span><b>Total:</b> ${dinheiro(r.total)}</span>
                    </div>
                </div>
                <div class="acoes">${botoes}</div>
            </div>`;
    }
    if (html == "") html = "<p class='texto-cinza'>Você ainda não tem reservas.</p>";
    document.getElementById("lista-reservas").innerHTML = html;
}

function mensagemPainel(texto, classe) {
    const caixa = document.getElementById("mensagem-painel");
    caixa.textContent = texto;
    caixa.className = classe;
}

async function cancelarReserva(grupo) {
    if (!confirm("Deseja mesmo cancelar essa reserva?")) return;
    try {
        const json = await chamarApi("api/agendamentos.php?acao=cancelar", { grupo: grupo });
        mensagemPainel(json.mensagem, "sucesso");
    } catch (erro) {
        mensagemPainel(erro.message, "erro");
    }
    carregarReservas();
}

function pagarReserva(grupo) {
    const r = minhas_reservas.find(item => item.grupo == grupo);
    fecharModal("modal-painel");
    abrirModal("modal-reserva");
    mostrarPagamento(grupo, `
        <p><b>Quarto:</b> ${r.quarto} (${r.qtd_vagas} vaga(s))</p>
        <p><b>Entrada:</b> ${r.entrada}, <b>saída:</b> ${r.saida}</p>
        <p class="total">Total: ${dinheiro(r.total)}</p>`);
}
