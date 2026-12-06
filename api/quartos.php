<?php
require "funcoes.php";

$acao = $_GET["acao"] ?? "";

$data_inicio = $_GET["data_inicio"] ?? date("Y-m-d");
$diarias = (int) ($_GET["diarias"] ?? 1);
$data_fim = calcular_saida($data_inicio, $diarias);

atualizar_status($pdo);

switch ($acao) {
    case "listar":
        $banheiro = $_GET["banheiro"] ?? "";
        if ($banheiro == "com") {
            $quartos = $pdo->query("SELECT * FROM quartos WHERE tem_banheiro = 1")->fetchAll();
        } elseif ($banheiro == "sem") {
            $quartos = $pdo->query("SELECT * FROM quartos WHERE tem_banheiro = 0")->fetchAll();
        } else {
            $quartos = $pdo->query("SELECT * FROM quartos")->fetchAll();
        }

        foreach ($quartos as $i => $quarto) {
            $sql = $pdo->prepare("SELECT id_cama FROM camas WHERE id_quarto = ?");
            $sql->execute([$quarto["id_quarto"]]);

            $livres = 0;
            foreach ($sql->fetchAll() as $cama) {
                if (vaga_livre($pdo, $cama["id_cama"], $data_inicio, $data_fim)) {
                    $livres++;
                }
            }
            $quartos[$i]["vagas_livres"] = $livres;
        }

        responder([
            "quartos" => $quartos,
            "entrada" => data_br($data_inicio) . " às 12:00",
            "saida" => data_br($data_fim) . " às 12:00"
        ]);
        break;

    case "vagas":
        $sql = $pdo->prepare("SELECT * FROM camas WHERE id_quarto = ? ORDER BY numero");
        $sql->execute([$_GET["id_quarto"] ?? 0]);
        $vagas = $sql->fetchAll();

        foreach ($vagas as $i => $vaga) {
            $vagas[$i]["livre"] = vaga_livre($pdo, $vaga["id_cama"], $data_inicio, $data_fim);
        }

        responder(["vagas" => $vagas]);
        break;

    default:
        responder_erro("Ação inválida.");
}
