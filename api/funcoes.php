<?php
header("Content-Type: application/json; charset=utf-8");
date_default_timezone_set("America/Sao_Paulo");

session_start();

require __DIR__ . "/../conexao.php";

function responder($dados, $codigo_http = 200)
{
    http_response_code($codigo_http);
    echo json_encode($dados, JSON_UNESCAPED_UNICODE);
    exit;
}

function responder_erro($mensagem, $codigo_http = 400)
{
    responder(["erro" => $mensagem], $codigo_http);
}

function ler_json()
{
    $dados = json_decode(file_get_contents("php://input"), true);
    return is_array($dados) ? $dados : [];
}

function exigir_login()
{
    if (!isset($_SESSION["id_cliente"])) {
        responder_erro("Faça login para continuar.", 401);
    }
    return $_SESSION["id_cliente"];
}

function vaga_livre($pdo, $id_cama, $data_inicio, $data_fim)
{
    $sql = $pdo->prepare(
        "SELECT COUNT(*) FROM agendamentos
         WHERE id_cama = ? AND status <> 'cancelado'
           AND data_inicio < ? AND data_fim > ?"
    );
    $sql->execute([$id_cama, $data_fim, $data_inicio]);
    return $sql->fetchColumn() == 0;
}

function atualizar_status($pdo)
{
    $pdo->query("UPDATE camas SET status = 'livre'");
    $pdo->query(
        "UPDATE camas SET status = 'alugada' WHERE id_cama IN (
            SELECT id_cama FROM agendamentos
            WHERE status <> 'cancelado' AND data_inicio <= CURDATE() AND data_fim > CURDATE()
        )"
    );
}

function calcular_saida($data_inicio, $diarias)
{
    $data_valida = strtotime($data_inicio) && date("Y-m-d", strtotime($data_inicio)) == $data_inicio;

    if (!$data_valida || $data_inicio < date("Y-m-d")) {
        responder_erro("Escolha uma data de entrada a partir de hoje.");
    }
    if ($diarias < 1 || $diarias > 30) {
        responder_erro("Escolha de 1 a 30 diárias.");
    }
    return date("Y-m-d", strtotime($data_inicio . " +" . $diarias . " days"));
}

function data_br($data)
{
    return date("d/m/Y", strtotime($data));
}
