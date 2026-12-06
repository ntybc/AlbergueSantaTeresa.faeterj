<?php
require "funcoes.php";

$id_cliente = exigir_login();
$acao = $_GET["acao"] ?? "";

switch ($acao) {
    case "listar":
        $sql = $pdo->prepare(
            "SELECT a.grupo, a.data_inicio, a.data_fim, a.status, q.nome AS quarto, q.capacidade,
                    COUNT(*) AS qtd_vagas, SUM(a.valor) AS total,
                    GROUP_CONCAT(c.numero ORDER BY c.numero) AS vagas
             FROM agendamentos a
             JOIN camas c ON c.id_cama = a.id_cama
             JOIN quartos q ON q.id_quarto = c.id_quarto
             WHERE a.id_cliente = ?
             GROUP BY a.grupo, a.data_inicio, a.data_fim, a.status, q.nome, q.capacidade
             ORDER BY a.data_inicio"
        );
        $sql->execute([$id_cliente]);
        $reservas = $sql->fetchAll();

        foreach ($reservas as $i => $r) {
            $dias = (strtotime($r["data_inicio"]) - strtotime(date("Y-m-d"))) / 86400;
            $reservas[$i]["pode_cancelar"] = $r["status"] != "cancelado" && $dias >= 3;
            $reservas[$i]["entrada"] = data_br($r["data_inicio"]) . " às 12:00";
            $reservas[$i]["saida"] = data_br($r["data_fim"]) . " às 12:00";
        }

        responder(["reservas" => $reservas]);
        break;

    case "criar":
        $dados = ler_json();
        $id_quarto = (int) ($dados["id_quarto"] ?? 0);
        $data_inicio = $dados["data_inicio"] ?? "";
        $diarias = (int) ($dados["diarias"] ?? 0);
        $data_fim = calcular_saida($data_inicio, $diarias);

        if (!empty($dados["quarto_inteiro"])) {
            $sql = $pdo->prepare("SELECT id_cama FROM camas WHERE id_quarto = ?");
            $sql->execute([$id_quarto]);
            $vagas = $sql->fetchAll(PDO::FETCH_COLUMN);
        } else {
            $vagas = $dados["vagas"] ?? [];
        }

        if (empty($vagas)) {
            responder_erro("Escolha pelo menos uma vaga.");
        }

        foreach ($vagas as $id_cama) {
            $sql = $pdo->prepare("SELECT COUNT(*) FROM camas WHERE id_cama = ? AND id_quarto = ?");
            $sql->execute([$id_cama, $id_quarto]);
            if ($sql->fetchColumn() == 0) {
                responder_erro("Vaga inválida para esse quarto.");
            }
            if (!vaga_livre($pdo, $id_cama, $data_inicio, $data_fim)) {
                responder_erro("Alguma vaga escolhida já está reservada nesse período.", 409);
            }
        }

        $sql = $pdo->prepare("SELECT valor_diaria FROM quartos WHERE id_quarto = ?");
        $sql->execute([$id_quarto]);
        $valor = $sql->fetchColumn() * $diarias;

        $grupo = null;
        foreach ($vagas as $id_cama) {
            $sql = $pdo->prepare(
                "INSERT INTO agendamentos (data_inicio, data_fim, id_cama, id_cliente, grupo, valor)
                 VALUES (?, ?, ?, ?, ?, ?)"
            );
            $sql->execute([$data_inicio, $data_fim, $id_cama, $id_cliente, $grupo, $valor]);

            if ($grupo == null) {
                $grupo = (int) $pdo->lastInsertId();
                $pdo->prepare("UPDATE agendamentos SET grupo = ? WHERE id_agendamento = ?")->execute([$grupo, $grupo]);
            }
        }

        atualizar_status($pdo);
        responder([
            "mensagem" => "Reserva feita! Agora falta o pagamento.",
            "grupo" => $grupo,
            "total" => $valor * count($vagas)
        ], 201);
        break;

    case "cancelar":
        $dados = ler_json();
        $grupo = (int) ($dados["grupo"] ?? 0);

        $sql = $pdo->prepare("SELECT * FROM agendamentos WHERE grupo = ? AND id_cliente = ? LIMIT 1");
        $sql->execute([$grupo, $id_cliente]);
        $reserva = $sql->fetch();

        if (!$reserva) {
            responder_erro("Reserva não encontrada.", 404);
        }
        if ($reserva["status"] == "cancelado") {
            responder_erro("Essa reserva já foi cancelada.");
        }

        $dias = (strtotime($reserva["data_inicio"]) - strtotime(date("Y-m-d"))) / 86400;
        if ($dias < 3) {
            responder_erro("O cancelamento só pode ser feito até 3 dias antes da entrada.");
        }

        $pdo->prepare("UPDATE agendamentos SET status = 'cancelado' WHERE grupo = ?")->execute([$grupo]);
        atualizar_status($pdo);

        $mensagem = "Reserva cancelada.";
        if ($reserva["status"] == "pago") {
            $mensagem .= " O valor será estornado no cartão.";
        }
        responder(["mensagem" => $mensagem]);
        break;

    default:
        responder_erro("Ação inválida.");
}
