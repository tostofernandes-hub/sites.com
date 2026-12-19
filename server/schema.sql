-- MenuForge: Script SQL das tabelas (SQLite)
-- Armazena usuários (restaurantes), cardápios, categorias e itens.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  senha_hash TEXT NOT NULL,
  criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cardapios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  nome_restaurante TEXT NOT NULL,
  subtitulo TEXT DEFAULT '',
  descricao_experiencia TEXT DEFAULT '',
  endereco TEXT DEFAULT '',
  horario_funcionamento TEXT DEFAULT '',
  modelo_tema TEXT NOT NULL DEFAULT 'japones' CHECK (modelo_tema IN ('japones', 'brasileiro', 'arabe', 'neutro', 'bar-hamburgueria')),
  store_type TEXT NOT NULL DEFAULT 'food' CHECK (store_type IN ('food', 'roupas', 'joias', 'petshop', 'cosmeticos')),
  cor_destaque TEXT DEFAULT '#2563eb',
  theme_json TEXT DEFAULT '',
  modo_imagem TEXT NOT NULL DEFAULT 'all' CHECK (modo_imagem IN ('all', 'none', 'pick')),
  reviews_enabled INTEGER NOT NULL DEFAULT 1,
  publicado INTEGER NOT NULL DEFAULT 1,
  criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
  atualizado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS categorias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cardapio_id INTEGER NOT NULL,
  nome TEXT NOT NULL,
  nome_traduzido TEXT DEFAULT '',
  icone TEXT DEFAULT 'utensils',
  descricao TEXT DEFAULT '',
  ordem INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (cardapio_id) REFERENCES cardapios(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS itens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  categoria_id INTEGER NOT NULL,
  nome TEXT NOT NULL,
  descricao TEXT DEFAULT '',
  preco REAL NOT NULL DEFAULT 0,
  imagem_url TEXT DEFAULT '',
  imagem_fonte TEXT DEFAULT 'none' CHECK (imagem_fonte IN ('none', 'stock', 'upload')),
  mais_pedido INTEGER NOT NULL DEFAULT 0,
  especialidade INTEGER NOT NULL DEFAULT 0,
  disponivel INTEGER NOT NULL DEFAULT 1,
  ordem INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_cardapios_usuario ON cardapios(usuario_id);
CREATE INDEX IF NOT EXISTS idx_cardapios_slug ON cardapios(slug);
CREATE INDEX IF NOT EXISTS idx_categorias_cardapio ON categorias(cardapio_id);
CREATE INDEX IF NOT EXISTS idx_itens_categoria ON itens(categoria_id);
