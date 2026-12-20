# Guia de Configuração do Firebase (`SETUP.md`)

Este projeto foi estruturado para funcionar em **qualquer projeto Firebase** sem precisar caçar IDs, domínios ou chaves espalhados no código.

Toda a configuração do Firebase vem de **um único lugar**:
- Variáveis de ambiente `VITE_FIREBASE_*` (prioridade), **ou**
- Arquivo `firebase-applet-config.json` (fallback automático).

O e-mail do administrador vem de:
- `shared/adminConfig.ts` (ou variável `VITE_ADMIN_EMAIL`), **e**
- Função `adminEmail()` no topo de `firestore.rules` (as regras do Firestore não importam TypeScript, portanto mantenha os dois valores iguais).

---

## Passo a passo para conectar um projeto Firebase novo

### 1. Criar o projeto
1. Acesse [console.firebase.google.com](https://console.firebase.google.com).
2. Clique em **Adicionar projeto**, dê um nome e conclua a criação.
3. Em **Configurações do projeto → Seus apps → Web (`</>`)**, registre o app Web e copie o objeto `firebaseConfig`.

### 2. Criar o banco Firestore
1. No menu lateral, clique em **Build → Firestore Database → Criar banco de dados**.
2. Escolha a região mais próxima (ex.: `southamerica-east1` ou `us-east1`).
3. Anote o **ID do banco** (`(default)` se for o banco padrão, ou o ID nomeado criado).
4. Comece em modo de produção (as regras completas deste repositório serão publicadas no passo 5).

### 3. Ativar E-mail/senha e Login Anônimo
1. Acesse **Build → Authentication → Primeiros passos**.
2. Na aba **Sign-in method**, ative:
   - **E-mail/senha** (usado para o painel e agendamentos com e-mail verificado).
   - **Anônimo** (obrigatório: usado exclusivamente quando um visitante toca em **Enviar avaliação** ou confirma um pedido em **Finalizar compra** nas 4 lojas, sem exigir cadastro).

### 4. Autorizar o domínio do app
1. Em **Authentication → Settings → Authorized domains**, clique em **Adicionar domínio**.
2. Adicione o domínio onde o app vai rodar (ex.: seu domínio próprio, subdomínio de deploy ou `localhost` em desenvolvimento).

### 5. Publicar as regras e os índices
Com o Firebase CLI instalado (`npm i -g firebase-tools`):

```bash
firebase login
firebase use SEU_PROJECT_ID
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

Os arquivos já estão prontos na raiz do repositório:
- `firestore.rules` — todas as regras de segurança do app (incluindo avaliações 1-por-aparelho, resumo atômico em batch, moderação pelo dono/admin e verificação do Admin).
- `firestore.indexes.json` — todos os índices compostos exigidos (incluindo `reviews`: `itemId` ASC, `createdAt` DESC e `pedidos`: `status` ASC, `createdAt` DESC).

> **Observação:** se usar um banco nomeado (diferente de `(default)`), especifique o ID do banco no `firebase.json` ou selecione-o no console ao colar as regras e criar os índices.

### 6. Colar a configuração do app
Escolha **uma** das duas opções abaixo:

**Opção A — Variáveis de ambiente (recomendado para deploy):**
Copie `.env.example` para `.env` e preencha:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_FIREBASE_DATABASE_ID=(default)
VITE_ADMIN_EMAIL=seu-email-admin@exemplo.com
```

**Opção B — Arquivo único `firebase-applet-config.json`:**
Substitua os valores de `projectId`, `appId`, `apiKey`, `authDomain`, `firestoreDatabaseId`, `storageBucket` e `messagingSenderId`.

### 7. Definir o e-mail de administrador
1. Em `shared/adminConfig.ts`, altere `DEFAULT_ADMIN_EMAIL` (ou defina `VITE_ADMIN_EMAIL`).
2. Em `firestore.rules`, atualize o retorno de `function adminEmail()` para **o mesmo e-mail** em letras minúsculas.
3. Republique as regras: `firebase deploy --only firestore:rules`.

### 8. Validar tudo pelo painel Admin
1. Entre no app com o e-mail de administrador e confirme o e-mail.
2. Abra a aba **Admin → Verificar configuração**.
3. Clique em **Executar verificação** e confirme se todos os itens ficam verdes:
   - Configuração centralizada
   - Conexão com o Firestore
   - Login anônimo ativado
   - Login por E-mail e senha ativado
   - Regras publicadas (escrita permitida e escrita bloqueada)
   - Índices compostos publicados

---

## Coleções utilizadas no Firestore

| Coleção / Caminho | Finalidade |
| --- | --- |
| `users/{uid}` | Perfil privado de usuários autenticados do painel |
| `usuarios/{uid}` | Perfil de clientes de agendamentos |
| `allowedEmails/{email}` | Lista de e-mails liberados para usar o painel |
| `menus/{menuId}` | Cardápios e lojas do dono (editor) |
| `menus/{menuId}/categories/{categoryId}` | Categorias do editor |
| `menus/{menuId}/items/{itemId}` | Itens/produtos do editor |
| `menus/{menuId}/reviews/{reviewId}` | Avaliações legadas do editor |
| `published_sites/{slug}` | Snapshot público de cardápios e lojas publicados |
| `published_sites/{slug}/categories/{categoryId}` | Categorias públicas |
| `published_sites/{slug}/items/{itemId}` | Itens/produtos públicos |
| `published_sites/{slug}/reviews/{reviewId}` | Avaliações legadas (somente leitura e moderação pelo dono/admin) |
| `sites/{slug}` | Registro do site indexado por slug |
| `sites/{slug}/photoPacks/{packId}` | Pacotes de miniaturas compactadas (160px) |
| `sites/{slug}/photosLarge/{itemId}` | Fotos otimizadas do modal (360px) |
| `sites/{slug}/reviews/{itemId}_{uid}` | Avaliações novas (1 por aparelho/item, sem edição/exclusão por visitante) |
| `sites/{slug}/ratings/summary` | Resumo agregado `{ items: { [itemId]: { soma, contagem } } }` |
| `sites/{slug}/pedidos/{pedidoId}` | Pedidos das 4 lojas (criação com login anônimo ou normal; leitura e status apenas dono/admin) |
| `rascunhos/{draftId}` | Rascunhos salvos no painel |
| `agendas/{slug}` | Páginas de agendamento |
| `agendas/{slug}/dias/{dateStr}` | Disponibilidade de horários por dia |
| `agendas/{slug}/reservas/{reservaId}` | Reservas dos clientes |
| `agendas/{slug}/avaliacoes/{reviewId}` | Avaliações de agendamentos concluídos |
| `estatisticas/{slug}/dias/{dateStr}` | Contadores anônimos diários de visitas e cliques |
| `test/connection` | Teste simples de conexão com o servidor |
| `_config_checks/{docId}` | Documento temporário do verificador do Admin (apagado em seguida) |
| `_config_checks_blocked/{docId}` | Caminho sempre bloqueado para testar se as regras estão ativas |
