let cliente_logado = false;

async function chamarApi(endereco, dados) {
    let opcoes = { method: "GET" };
    if (dados) {
        opcoes = {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dados)
        };
    }

    const resposta = await fetch(endereco, opcoes);
    const json = await resposta.json();

    if (!resposta.ok) {
        throw new Error(json.erro);
    }
    return json;
}

function abrirModal(id) {
    document.getElementById(id).classList.remove("escondido");
}

function fecharModal(id) {
    document.getElementById(id).classList.add("escondido");
}

function trocarModal(fechar, abrir) {
    fecharModal(fechar);
    abrirModal(abrir);
}

function mostrarErro(id, texto) {
    const caixa = document.getElementById(id);
    caixa.textContent = texto;
    caixa.classList.toggle("escondido", texto == "");
}

function dinheiro(valor) {
    return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function desenharIcones() {
    lucide.createIcons();
}

function mostrarCliente(nome) {
    cliente_logado = nome != null;
    document.getElementById("botao-entrar").classList.toggle("escondido", cliente_logado);
    document.getElementById("area-cliente").classList.toggle("escondido", !cliente_logado);
    document.getElementById("nome-cliente").textContent = nome;
}

async function entrar(evento) {
    evento.preventDefault();
    try {
        const json = await chamarApi("api/login.php?acao=entrar", {
            email: document.getElementById("login-email").value,
            senha: document.getElementById("login-senha").value
        });
        mostrarCliente(json.nome);
        mostrarErro("erro-login", "");
        fecharModal("modal-login");
    } catch (erro) {
        mostrarErro("erro-login", erro.message);
    }
}

async function cadastrar(evento) {
    evento.preventDefault();
    try {
        const json = await chamarApi("api/login.php?acao=cadastrar", {
            nome: document.getElementById("cad-nome").value,
            email: document.getElementById("cad-email").value,
            telefone: document.getElementById("cad-telefone").value,
            senha: document.getElementById("cad-senha").value
        });
        mostrarCliente(json.nome);
        mostrarErro("erro-cadastro", "");
        fecharModal("modal-cadastro");
    } catch (erro) {
        mostrarErro("erro-cadastro", erro.message);
    }
}

async function sair() {
    await chamarApi("api/login.php?acao=sair");
    mostrarCliente(null);
}

async function verificarSessao() {
    const json = await chamarApi("api/login.php?acao=sessao");
    mostrarCliente(json.logado ? json.nome : null);
}

function detalhesQuarto(quarto) {
    return `
        <div class="detalhes">
            <span><i data-lucide="bed"></i> ${quarto.capacidade} vagas</span>
            <span><i data-lucide="users"></i> ${quarto.vagas_livres} livres</span>
            <span><i data-lucide="bath"></i> ${quarto.tem_banheiro == 1 ? "Com banheiro" : "Sem banheiro"}</span>
            <span><i data-lucide="sun"></i> ${quarto.pega_sol == 1 ? "Sol da manhã" : "Sem sol"}</span>
        </div>`;
}

async function abrirQuartos() {
    abrirModal("modal-quartos");
    const json = await chamarApi("api/quartos.php?acao=listar");
    document.getElementById("quartos-periodo").textContent = json.entrada + " até " + json.saida;

    let html = "";
    for (const quarto of json.quartos) {
        html += `
            <div class="quarto-card">
                <div class="quarto-foto">
                    <img src="img/${quarto.imagem}" alt="${quarto.nome}">
                    <span class="preco">${dinheiro(quarto.valor_diaria)}/diária</span>
                </div>
                <div class="quarto-info">
                    <h3>${quarto.nome}</h3>
                    <p>${quarto.descricao}</p>
                    ${detalhesQuarto(quarto)}
                    <div class="dois-botoes">
                        <button class="botao contorno" onclick="verDetalhes(${quarto.id_quarto}, '${quarto.nome}')">Ver Detalhes</button>
                        <button class="botao amarelo" onclick="abrirReserva(${quarto.id_quarto})">Reservar</button>
                    </div>
                </div>
            </div>`;
    }
    document.getElementById("lista-quartos").innerHTML = html;
    desenharIcones();
}

function descreverVaga(vaga) {
    let texto = vaga.tipo == "beliche" ? "Beliche, parte de " + vaga.posicao : "Cama normal";
    if (vaga.perto_janela == 1) texto += ", perto da janela";
    if (vaga.perto_porta == 1) texto += ", perto da porta";
    if (vaga.sol_manha == 1) texto += ", pega sol da manhã";
    return texto;
}

async function verDetalhes(id_quarto, nome) {
    const json = await chamarApi("api/quartos.php?acao=vagas&id_quarto=" + id_quarto);

    let html = `<p class="texto-cinza" style="margin-bottom:12px">Situação das vagas para hoje:</p><div class="vagas">`;
    for (const vaga of json.vagas) {
        html += `
            <div class="vaga ${vaga.livre ? "" : "ocupada"}">
                <i data-lucide="bed"></i>
                <div>Vaga ${vaga.numero} ${vaga.livre ? "(livre)" : "(ocupada)"}<small>${descreverVaga(vaga)}</small></div>
            </div>`;
    }
    html += `</div><br><button class="botao amarelo largura-toda titulo" onclick="fecharModal('modal-detalhes'); abrirReserva(${id_quarto})">Reservar Agora</button>`;

    document.getElementById("detalhes-titulo").textContent = nome;
    document.getElementById("detalhes-corpo").innerHTML = html;
    abrirModal("modal-detalhes");
    desenharIcones();
}

desenharIcones();
verificarSessao();
