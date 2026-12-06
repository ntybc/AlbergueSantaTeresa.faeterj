CREATE DATABASE IF NOT EXISTS albergue_santa_teresa
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE albergue_santa_teresa;

DROP TABLE IF EXISTS pagamentos;
DROP TABLE IF EXISTS agendamentos;
DROP TABLE IF EXISTS camas;
DROP TABLE IF EXISTS quartos;
DROP TABLE IF EXISTS clientes;

CREATE TABLE clientes (
    id_cliente INT AUTO_INCREMENT PRIMARY KEY,
    nome       VARCHAR(150) NOT NULL,
    email      VARCHAR(150) NOT NULL UNIQUE,
    telefone   VARCHAR(20) NOT NULL,
    senha      VARCHAR(255) NOT NULL
);

CREATE TABLE quartos (
    id_quarto    INT AUTO_INCREMENT PRIMARY KEY,
    nome         VARCHAR(50) NOT NULL,
    capacidade   INT NOT NULL,
    tem_banheiro TINYINT(1) NOT NULL,
    pega_sol     TINYINT(1) NOT NULL,
    valor_diaria DECIMAL(10, 2) NOT NULL,
    descricao    VARCHAR(255) NOT NULL,
    imagem       VARCHAR(50) NOT NULL
);

CREATE TABLE camas (
    id_cama      INT AUTO_INCREMENT PRIMARY KEY,
    id_quarto    INT NOT NULL,
    numero       INT NOT NULL,
    tipo         ENUM('normal', 'beliche') NOT NULL,
    posicao      ENUM('cima', 'baixo') NULL,
    perto_porta  TINYINT(1) NOT NULL DEFAULT 0,
    perto_janela TINYINT(1) NOT NULL DEFAULT 0,
    sol_manha    TINYINT(1) NOT NULL DEFAULT 0,
    status       ENUM('livre', 'alugada') NOT NULL DEFAULT 'livre',
    FOREIGN KEY (id_quarto) REFERENCES quartos (id_quarto)
);

CREATE TABLE agendamentos (
    id_agendamento INT AUTO_INCREMENT PRIMARY KEY,
    data_inicio    DATE NOT NULL,
    data_fim       DATE NOT NULL,
    id_cama        INT NOT NULL,
    id_cliente     INT NOT NULL,
    grupo          INT NULL,
    valor          DECIMAL(10, 2) NOT NULL,
    status         ENUM('pendente', 'pago', 'cancelado') NOT NULL DEFAULT 'pendente',
    FOREIGN KEY (id_cama) REFERENCES camas (id_cama),
    FOREIGN KEY (id_cliente) REFERENCES clientes (id_cliente)
);

CREATE TABLE pagamentos (
    id_pagamento   INT AUTO_INCREMENT PRIMARY KEY,
    grupo          INT NOT NULL,
    valor          DECIMAL(10, 2) NOT NULL,
    final_cartao   CHAR(4) NOT NULL,
    nome_cartao    VARCHAR(150) NOT NULL,
    data_pagamento DATETIME NOT NULL,
    FOREIGN KEY (grupo) REFERENCES agendamentos (id_agendamento)
);

INSERT INTO clientes (id_cliente, nome, email, telefone, senha) VALUES
(1, 'Maria Sousa', 'maria@email.com', '(21) 98888-1111', '$2y$12$Df/ZQVpE3ZpRj.iJrFfGJuHuHcsvfW35weq7J98FN8D3iv1mKZlP6'),
(2, 'João Lima', 'joao@email.com', '(21) 97777-2222', '$2y$12$Df/ZQVpE3ZpRj.iJrFfGJuHuHcsvfW35weq7J98FN8D3iv1mKZlP6');

INSERT INTO quartos (id_quarto, nome, capacidade, tem_banheiro, pega_sol, valor_diaria, descricao, imagem) VALUES
(1, 'Quarto Privativo A1', 4, 1, 1, 80.00, 'Quarto privativo com 4 vagas, banheiro no quarto e armários individuais.', 'quarto4.jpg'),
(2, 'Quarto Privativo A2', 4, 1, 1, 80.00, 'Quarto privativo com 4 vagas em 2 beliches, banheiro no quarto e armários individuais.', 'quarto4.jpg'),
(3, 'Quarto Privativo A3', 4, 1, 0, 80.00, 'Quarto privativo com 4 vagas em 2 beliches e banheiro no quarto. Não pega sol, é mais fresquinho.', 'quarto4.jpg'),
(4, 'Quarto Compartilhado A4', 8, 0, 1, 80.00, 'Quarto compartilhado com 8 vagas em beliches. Banheiro no corredor.', 'quarto8.jpg'),
(5, 'Quarto Compartilhado A5', 8, 0, 1, 80.00, 'Quarto compartilhado com 8 vagas em beliches. Banheiro no corredor.', 'quarto8.jpg'),
(6, 'Quarto Compartilhado A6', 8, 0, 0, 80.00, 'Quarto compartilhado com 8 vagas em beliches. Banheiro no corredor. Não pega sol.', 'quarto8.jpg'),
(7, 'Quarto Grande A7', 12, 1, 1, 80.00, 'Quarto amplo com 12 vagas (beliches e camas normais) e banheiro no quarto.', 'quarto12.jpg'),
(8, 'Quarto Grande A8', 12, 1, 1, 80.00, 'Quarto amplo com 12 vagas (beliches e camas normais) e banheiro no quarto.', 'quarto12.jpg'),
(9, 'Quarto Grande A9', 12, 1, 0, 80.00, 'Quarto amplo com 12 vagas (beliches e camas normais) e banheiro no quarto. Não pega sol.', 'quarto12.jpg');

INSERT INTO camas (id_quarto, numero, tipo, posicao, perto_porta, perto_janela, sol_manha) VALUES
(1, 1, 'normal', NULL, 0, 1, 1),
(1, 2, 'normal', NULL, 0, 1, 1),
(1, 3, 'normal', NULL, 0, 0, 0),
(1, 4, 'normal', NULL, 1, 0, 0),
(2, 1, 'beliche', 'baixo', 0, 1, 1),
(2, 2, 'beliche', 'cima', 0, 1, 1),
(2, 3, 'beliche', 'baixo', 1, 0, 0),
(2, 4, 'beliche', 'cima', 1, 0, 0),
(3, 1, 'beliche', 'baixo', 0, 1, 0),
(3, 2, 'beliche', 'cima', 0, 1, 0),
(3, 3, 'beliche', 'baixo', 1, 0, 0),
(3, 4, 'beliche', 'cima', 1, 0, 0),
(4, 1, 'beliche', 'baixo', 0, 1, 1),
(4, 2, 'beliche', 'cima', 0, 1, 1),
(4, 3, 'beliche', 'baixo', 0, 1, 1),
(4, 4, 'beliche', 'cima', 0, 1, 1),
(4, 5, 'beliche', 'baixo', 0, 0, 0),
(4, 6, 'beliche', 'cima', 0, 0, 0),
(4, 7, 'beliche', 'baixo', 1, 0, 0),
(4, 8, 'beliche', 'cima', 1, 0, 0),
(5, 1, 'beliche', 'baixo', 0, 1, 1),
(5, 2, 'beliche', 'cima', 0, 1, 1),
(5, 3, 'beliche', 'baixo', 0, 1, 1),
(5, 4, 'beliche', 'cima', 0, 1, 1),
(5, 5, 'beliche', 'baixo', 0, 0, 0),
(5, 6, 'beliche', 'cima', 0, 0, 0),
(5, 7, 'beliche', 'baixo', 1, 0, 0),
(5, 8, 'beliche', 'cima', 1, 0, 0),
(6, 1, 'beliche', 'baixo', 0, 1, 0),
(6, 2, 'beliche', 'cima', 0, 1, 0),
(6, 3, 'beliche', 'baixo', 0, 1, 0),
(6, 4, 'beliche', 'cima', 0, 1, 0),
(6, 5, 'beliche', 'baixo', 0, 0, 0),
(6, 6, 'beliche', 'cima', 0, 0, 0),
(6, 7, 'beliche', 'baixo', 1, 0, 0),
(6, 8, 'beliche', 'cima', 1, 0, 0),
(7, 1, 'beliche', 'baixo', 0, 1, 1),
(7, 2, 'beliche', 'cima', 0, 1, 1),
(7, 3, 'beliche', 'baixo', 0, 1, 1),
(7, 4, 'beliche', 'cima', 0, 1, 1),
(7, 5, 'beliche', 'baixo', 0, 0, 0),
(7, 6, 'beliche', 'cima', 0, 0, 0),
(7, 7, 'beliche', 'baixo', 1, 0, 0),
(7, 8, 'beliche', 'cima', 1, 0, 0),
(7, 9, 'normal', NULL, 0, 1, 1),
(7, 10, 'normal', NULL, 0, 1, 1),
(7, 11, 'normal', NULL, 0, 0, 0),
(7, 12, 'normal', NULL, 1, 0, 0),
(8, 1, 'beliche', 'baixo', 0, 1, 1),
(8, 2, 'beliche', 'cima', 0, 1, 1),
(8, 3, 'beliche', 'baixo', 0, 1, 1),
(8, 4, 'beliche', 'cima', 0, 1, 1),
(8, 5, 'beliche', 'baixo', 0, 0, 0),
(8, 6, 'beliche', 'cima', 0, 0, 0),
(8, 7, 'beliche', 'baixo', 1, 0, 0),
(8, 8, 'beliche', 'cima', 1, 0, 0),
(8, 9, 'normal', NULL, 0, 1, 1),
(8, 10, 'normal', NULL, 0, 1, 1),
(8, 11, 'normal', NULL, 0, 0, 0),
(8, 12, 'normal', NULL, 1, 0, 0),
(9, 1, 'beliche', 'baixo', 0, 1, 0),
(9, 2, 'beliche', 'cima', 0, 1, 0),
(9, 3, 'beliche', 'baixo', 0, 1, 0),
(9, 4, 'beliche', 'cima', 0, 1, 0),
(9, 5, 'beliche', 'baixo', 0, 0, 0),
(9, 6, 'beliche', 'cima', 0, 0, 0),
(9, 7, 'beliche', 'baixo', 1, 0, 0),
(9, 8, 'beliche', 'cima', 1, 0, 0),
(9, 9, 'normal', NULL, 0, 1, 0),
(9, 10, 'normal', NULL, 0, 1, 0),
(9, 11, 'normal', NULL, 0, 0, 0),
(9, 12, 'normal', NULL, 1, 0, 0);

INSERT INTO agendamentos (id_agendamento, data_inicio, data_fim, id_cama, id_cliente, grupo, valor, status) VALUES
(1, CURDATE(), CURDATE() + INTERVAL 3 DAY, 1, 1, 1, 240.00, 'pago'),
(2, CURDATE(), CURDATE() + INTERVAL 3 DAY, 2, 1, 1, 240.00, 'pago'),
(3, CURDATE() + INTERVAL 10 DAY, CURDATE() + INTERVAL 12 DAY, 13, 2, 3, 160.00, 'pendente'),
(4, CURDATE() + INTERVAL 20 DAY, CURDATE() + INTERVAL 22 DAY, 5, 2, 4, 160.00, 'pago'),
(5, CURDATE() + INTERVAL 20 DAY, CURDATE() + INTERVAL 22 DAY, 6, 2, 4, 160.00, 'pago'),
(6, CURDATE() + INTERVAL 20 DAY, CURDATE() + INTERVAL 22 DAY, 7, 2, 4, 160.00, 'pago'),
(7, CURDATE() + INTERVAL 20 DAY, CURDATE() + INTERVAL 22 DAY, 8, 2, 4, 160.00, 'pago');

INSERT INTO pagamentos (grupo, valor, final_cartao, nome_cartao, data_pagamento) VALUES
(1, 480.00, '1111', 'MARIA SOUSA', NOW()),
(4, 640.00, '4444', 'JOAO LIMA', NOW());

UPDATE camas SET status = 'alugada' WHERE id_cama IN (1, 2);
