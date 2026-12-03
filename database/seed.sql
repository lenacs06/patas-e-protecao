SET NAMES utf8mb4;
USE patas_e_protecao;

INSERT INTO usuario (nome, email, senha_hash) VALUES
  ('Voluntário Demo', 'voluntario@exemplo.com', '$2b$10$2Oj.80ikK/BOe9PRkQXJWOfXYts4qyxKEN.LrfPJ2UvmMnW2gwnoO');

INSERT INTO Pessoa (nome, cpf, email, telefone) VALUES
  ('Ana Souza', '111.222.333-44', 'ana.souza@exemplo.com', '(11) 99999-1111'),
  ('Carlos Mendes', '222.333.444-55', 'carlos.mendes@exemplo.com', '(11) 99999-2222');

INSERT INTO Animal (nome, especie, porte, status) VALUES
  ('Thor', 'cachorro', 'grande', 'disponivel'),
  ('Mia', 'gato', 'pequeno', 'disponivel'),
  ('Bob', 'cachorro', 'medio', 'em_tratamento');

INSERT INTO Categoria (nome) VALUES
  ('Ração'),
  ('Medicamentos'),
  ('Higiene'),
  ('Acessórios');

INSERT INTO Insumo (id_categoria, nome, quantidade) VALUES
  (1, 'Ração Cães Adultos 15kg', 12),
  (1, 'Ração Gatos Castrados 10kg', 8),
  (2, 'Antipulgas e Carrapatos', 15),
  (3, 'Areia Sanitária 4kg', 20);

INSERT INTO Doacao (id_pessoa, data_doacao, descricao) VALUES
  (1, '2026-11-10', 'Doação mensal de ração e areia'),
  (2, '2026-11-15', 'Doação de medicamentos para o abrigo');

INSERT INTO Doacao_Insumo (id_doacao, id_insumo, quantidade) VALUES
  (1, 1, 2),
  (1, 4, 3),
  (2, 3, 5);