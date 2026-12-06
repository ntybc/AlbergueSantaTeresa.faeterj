<?php
require "funcoes.php";

$acao = $_GET["acao"] ?? "";

switch ($acao) {
    case "entrar":
        $dados = ler_json();
        $email = trim($dados["email"] ?? "");
        $senha = $dados["senha"] ?? "";

        $sql = $pdo->prepare("SELECT * FROM clientes WHERE email = ?");
        $sql->execute([$email]);
        $cliente = $sql->fetch();

        if (!$cliente || !password_verify($senha, $cliente["senha"])) {
            responder_erro("E-mail ou senha incorretos.", 401);
        }

        $_SESSION["id_cliente"] = $cliente["id_cliente"];
        $_SESSION["nome"] = $cliente["nome"];
        responder(["mensagem" => "Bem-vindo(a)!", "nome" => $cliente["nome"]]);
        break;

    case "cadastrar":
        $dados = ler_json();
        $nome = trim($dados["nome"] ?? "");
        $email = trim($dados["email"] ?? "");
        $telefone = trim($dados["telefone"] ?? "");
        $senha = $dados["senha"] ?? "";

        if ($nome == "" || $telefone == "" || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            responder_erro("Preencha nome, e-mail válido e telefone.");
        }
        if (strlen($senha) < 6) {
            responder_erro("A senha precisa ter pelo menos 6 caracteres.");
        }

        $sql = $pdo->prepare("SELECT COUNT(*) FROM clientes WHERE email = ?");
        $sql->execute([$email]);
        if ($sql->fetchColumn() > 0) {
            responder_erro("Já existe uma conta com esse e-mail.");
        }

        $hash = password_hash($senha, PASSWORD_DEFAULT);
        $sql = $pdo->prepare("INSERT INTO clientes (nome, email, telefone, senha) VALUES (?, ?, ?, ?)");
        $sql->execute([$nome, $email, $telefone, $hash]);

        $_SESSION["id_cliente"] = $pdo->lastInsertId();
        $_SESSION["nome"] = $nome;
        responder(["mensagem" => "Conta criada!", "nome" => $nome], 201);
        break;

    case "sair":
        session_destroy();
        responder(["mensagem" => "Você saiu."]);
        break;

    case "sessao":
        if (isset($_SESSION["id_cliente"])) {
            responder(["logado" => true, "nome" => $_SESSION["nome"]]);
        }
        responder(["logado" => false]);
        break;

    default:
        responder_erro("Ação inválida.");
}
