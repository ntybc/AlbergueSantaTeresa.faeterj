<?php
$servidor = "127.0.0.1";
$porta = "3306";
$nome_banco = "albergue_santa_teresa";
$usuario_banco = "root";
$senha_banco = "";

try {
    $pdo = new PDO(
        "mysql:host=" . $servidor . ";port=" . $porta . ";dbname=" . $nome_banco . ";charset=utf8mb4",
        $usuario_banco,
        $senha_banco,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false
        ]
    );
} catch (PDOException $erro) {
    header("Content-Type: application/json; charset=utf-8");
    http_response_code(500);
    echo json_encode(
        ["erro" => "Não foi possível conectar ao banco de dados. Confira se o MySQL está ligado e se o banco foi criado (sql/banco.sql)."],
        JSON_UNESCAPED_UNICODE
    );
    exit;
}
