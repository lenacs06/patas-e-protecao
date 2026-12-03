DROP DATABASE IF EXISTS patas_e_protecao;
CREATE DATABASE patas_e_protecao CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE patas_e_protecao;

CREATE TABLE usuario ( 
  id_usuario  INT AUTO_INCREMENT PRIMARY KEY, 
  nome        VARCHAR(100) NOT NULL, 
  email       VARCHAR(100) NOT NULL UNIQUE, 
  senha_hash  CHAR(60) NOT NULL, 
  criado_em   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP 
);

CREATE TABLE Pessoa (
  id_pessoa INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  cpf VARCHAR(14) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  telefone VARCHAR(20),
  data_cadastro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ativo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE Animal (
  id_animal INT AUTO_INCREMENT PRIMARY KEY,
  id_adotante INT NULL,
  nome VARCHAR(100) NOT NULL,
  especie ENUM('cachorro', 'gato') NOT NULL,
  porte ENUM('pequeno', 'medio', 'grande') NOT NULL,
  status ENUM('disponivel', 'adotado', 'em_tratamento') NOT NULL DEFAULT 'disponivel',
  data_cadastro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_adotante) REFERENCES Pessoa (id_pessoa)
);

CREATE TABLE Categoria (
  id_categoria INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE Insumo (
  id_insumo INT AUTO_INCREMENT PRIMARY KEY,
  id_categoria INT NOT NULL,
  nome VARCHAR(150) NOT NULL,
  quantidade INT NOT NULL DEFAULT 0,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (id_categoria) REFERENCES Categoria (id_categoria)
);

CREATE TABLE Doacao (
  id_doacao INT AUTO_INCREMENT PRIMARY KEY,
  id_pessoa INT NULL,
  data_doacao DATE NOT NULL,
  descricao TEXT NOT NULL,
  FOREIGN KEY (id_pessoa) REFERENCES Pessoa (id_pessoa)
);

CREATE TABLE Doacao_Insumo (
  id_doacao INT NOT NULL,
  id_insumo INT NOT NULL,
  quantidade INT NOT NULL CHECK (quantidade > 0),
  PRIMARY KEY (id_doacao, id_insumo),
  FOREIGN KEY (id_doacao) REFERENCES Doacao (id_doacao) ON DELETE CASCADE,
  FOREIGN KEY (id_insumo) REFERENCES Insumo (id_insumo)
);