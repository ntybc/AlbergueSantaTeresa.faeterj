ALBERGUE SANTA TERESA - RESERVA DE VAGAS PELA WEB (HTML + JavaScript + PHP + MySQL)
AV2 de Análise e Projeto de Sistemas: sistema que implementa o minimundo do albergue do Sr. Almeida.

SITE NO AR (para testar sem instalar nada)
http://alberguesantateresa.free.nf/sistema/

COMO RODAR NO XAMPP
1. Copie a pasta AlbergueSantaTeresa inteira para C:\xampp\htdocs
2. Abra o XAMPP Control Panel e clique em Start no Apache e no MySQL
3. Abra http://localhost/phpmyadmin, clique em Importar, escolha o arquivo
   sql\banco.sql e clique em Importar (ele cria o banco
   "albergue_santa_teresa" com os quartos, as vagas e os dados de teste)
4. Abra no navegador: http://localhost/AlbergueSantaTeresa/

O sistema usa o usuário root sem senha (padrão do XAMPP). Se for diferente,
mude só o arquivo conexao.php.
As datas dos dados de teste são calculadas a partir do dia em que o banco.sql
foi importado. Para voltar ao começo, é só importar de novo.
O arquivo sql\banco_hospedagem.sql é o mesmo banco sem o CREATE DATABASE,
para importar em hospedagens onde o banco é criado pelo painel.

LOGINS DE TESTE
maria@email.com   senha: 123456
joao@email.com    senha: 123456
Também dá para criar uma conta nova em "Primeiro Acesso".

CARTÃO DE TESTE (o pagamento é simulado, nada é cobrado)
4111 1111 1111 1111, qualquer nome, validade futura (ex.: 12/29), CVV 123

ARQUIVOS
index.html               a página com as janelas de login, cadastro, quartos,
                         reserva e minhas reservas
css/estilo.css           cores, fontes e layout
js/funcoes.js            chamarApi (fetch + JSON), janelas, login e quartos
js/reserva.js            os 3 passos da reserva e o pagamento
js/painel.js             minhas reservas: pagar e cancelar
js/lucide.min.js         biblioteca de ícones
conexao.php              conexão com o banco (PDO)
api/funcoes.php          funções usadas por toda a API (JSON, login, vaga livre)
api/login.php            entrar, cadastrar, sair e sessão
api/quartos.php          quartos e vagas livres num período (filtro de banheiro)
api/agendamentos.php     reservas: listar, criar e cancelar
api/pagamentos.php       pagamento com cartão de crédito
sql/banco.sql            cria o banco, as tabelas e os dados de teste
img, fontes              fotos e fontes do site

REGRAS (do minimundo)
- Quartos de 4 e 12 vagas têm banheiro, os de 8 não. Dá para filtrar por
  quartos com ou sem banheiro.
- Cada vaga mostra: cama normal ou beliche (em cima ou em baixo), perto da
  porta, perto da janela e sol da manhã. O quarto mostra se pega sol.
- O cliente reserva as vagas que quiser ou o quarto inteiro (só se todas as
  vagas estiverem livres no período). Cada vaga vira um agendamento e todos
  os agendamentos da mesma reserva têm o mesmo "grupo".
- O cliente escolhe o dia de entrada e quantas diárias. Entrada e saída
  sempre ao meio-dia (entrada dia 10 e 2 diárias = saída dia 12 às 12:00).
- A mesma vaga não pode ter duas reservas com períodos que se cruzam.
- Valor = vagas x diárias x R$ 80,00.
- Pagamento só por cartão de crédito. O sistema guarda só os 4 últimos números.
- A reserva nasce "pendente" e vira "pago" depois do pagamento.
- Cancelamento só até 3 dias antes da entrada (status "cancelado", a vaga
  volta a ficar livre).
- O status da vaga ("livre" ou "alugada") mostra se ela está ocupada hoje.
