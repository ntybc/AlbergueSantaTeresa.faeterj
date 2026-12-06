<?php
require "funcoes.php";

$id_cliente = exigir_login();
$acao = $_GET["acao"] ?? "";

if ($acao != "pagar") {
    responder_erro("Ação inválida.");
}

$dados = ler_json();
$grupo = (int) ($dados["grupo"] ?? 0);
$numero = preg_replace("/\D/", "", $dados["numero"] ?? "");
$nome = strtoupper(trim($dados["nome"] ?? ""));
$validade = trim($dados["validade"] ?? "");
$cvv = trim($dados["cvv"] ?? "");

if (strlen($numero) < 13 || strlen($numero) > 19) {
    responder_erro("Número do cartão inválido.");
}
if ($nome == "") {
    responder_erro("Digite o nome impresso no cartão.");
}
if (!preg_match("/^(0[1-9]|1[0-2])\/(\d{2})$/", $validade, $partes)) {
    responder_erro("Validade inválida, use MM/AA.");
}
if ("20" . $partes[2] . $partes[1] < date("Ym")) {
    responder_erro("Cartão vencido.");
}
if (!preg_match("/^\d{3,4}$/", $cvv)) {
    responder_erro("CVV inválido.");
}

$sql = $pdo->prepare("SELECT status, SUM(valor) AS total FROM agendamentos WHERE grupo = ? AND id_cliente = ? GROUP BY status");
$sql->execute([$grupo, $id_cliente]);
$reserva = $sql->fetch();

if (!$reserva) {
    responder_erro("Reserva não encontrada.", 404);
}
if ($reserva["status"] != "pendente") {
    responder_erro("Essa reserva não está pendente de pagamento.");
}

$final = substr($numero, -4);
$sql = $pdo->prepare("INSERT INTO pagamentos (grupo, valor, final_cartao, nome_cartao, data_pagamento) VALUES (?, ?, ?, ?, NOW())");
$sql->execute([$grupo, $reserva["total"], $final, $nome]);

$pdo->prepare("UPDATE agendamentos SET status = 'pago' WHERE grupo = ?")->execute([$grupo]);

responder(["mensagem" => "Pagamento aprovado no cartão final " . $final . "!"], 201);
