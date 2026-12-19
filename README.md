# MenuForge

Plataforma SaaS para restaurantes criarem, personalizarem e publicarem cardápios digitais completos em link próprio a partir de texto colado ou envio de arquivos `.txt` / `.csv`.

## Arquitetura & Estrutura de Pastas

```text
/
├── server.ts                  # Servidor Express + Vite (porta 3000)
├── server/
│   ├── schema.sql             # Script SQL das tabelas SQLite (usuarios, cardapios, categorias, itens)
│   ├── db.ts                  # Conexão SQLite (better-sqlite3) e consultas parametrizadas
│   ├── auth.ts                # Autenticação com hash scrypt e tokens Bearer HMAC-SHA256
│   ├── gemini.ts              # Parser de texto com Gemini (@google/genai) - somente texto
│   ├── images.ts              # Busca de fotos (Unsplash/Pexels + acervo local) e upload via Multer
│   ├── renderer.ts            # Compilador Handlebars + Regra de Escala Adaptativa
│   ├── pdf.ts                 # Exportação em PDF (PDFKit)
│   ├── seed.ts                # Exemplo inicial "Imai Izakaya" (Modelo 1 - Japonês)
│   └── routes.ts              # Rotas REST (/api/*) e entrega pública (/cardapio/:slug)
├── templates/                 # Os 5 modelos Handlebars (.hbs) e seus respectivos CSS (.css)
│   ├── japones.hbs / .css
│   ├── brasileiro.hbs / .css
│   ├── arabe.hbs / .css
│   ├── neutro.hbs / .css
│   └── bar-hamburgueria.hbs / .css
├── client/                    # Frontend React + Tailwind CSS (mobile-first)
│   ├── App.tsx
│   ├── types.ts
│   ├── lib/
│   │   ├── api.ts
│   │   └── adaptiveScale.ts   # Regra de Escala Adaptativa no cliente
│   └── components/
│       ├── Navbar.tsx
│       ├── Dashboard.tsx
│       ├── ImportWizard.tsx
│       ├── ImageModeSelector.tsx
│       ├── MenuEditor.tsx
│       ├── MenuPreviewRenderer.tsx
│       └── AuthModal.tsx
├── menus/                     # Snapshots HTML gerados na publicação (ex: imai-izakaya.html)
└── uploads/                   # Fotos próprias enviadas pelos restaurantes
```

## Recursos Principais

1. **Importação Inteligente (Somente Texto)**: Cole texto livre ou envie `.txt`/`.csv`. A IA Gemini (`gemini-4-hydrogen`) extrai categorias, traduções, descrições e preços em uma prévia editável.
2. **Escolha Obrigatória do Modo de Imagens (Sem Geração por IA)**:
   - **Opção A — Todas as imagens**: Busca automática de fotos prontas no banco para cada item.
   - **Opção B — Sem imagens**: Layout limpo focado em tipografia e ícones, sem fotos.
   - **Opção C — Escolher imagem por imagem**: Exibe 3 sugestões por prato, botão **Pular este item** e botão **Enviar foto própria**.
   - **Edição Pós-Publicação**: Mesmo após publicar no modo "Sem imagens", o dono pode adicionar ou trocar fotos de qualquer item pelo painel.
3. **Regra de Escala Adaptativa (Obrigatória)**:
   - `1 a 10 itens`: Cards Grandes (`96×96px`, título `20px`)
   - `11 a 30 itens`: Cards Médios (`72×72px`, título `18px`)
   - `Mais de 30 itens`: Cards Compactos (`56×56px`, título `16px`, descrição truncada mantendo nome e preço visíveis)
4. **5 Modelos Temáticos**: Japonês, Brasileiro, Árabe, Neutro Clássico (com destaque configurável) e Bar & Hamburgueria.
5. **Painel Completo**: Contagem de itens com/sem imagem, Editar, Ver, Duplicar, Excluir, Baixar PDF e Gerar QR Code.

## Instalação e Execução

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Configure as variáveis de ambiente (copie `.env.example` para `.env`):
   - `GEMINI_API_KEY`: Obrigatória para análise de texto e estruturação com Gemini.
   - `UNSPLASH_ACCESS_KEY` e `PEXELS_API_KEY` *(opcionais)*: Habilitam busca direta nas APIs do Unsplash/Pexels. Quando não definidas, a plataforma utiliza o acervo gastronômico local integrado.
3. Execute em desenvolvimento:
   ```bash
   npm run dev
   ```
4. Para produção:
   ```bash
   npm run build
   npm start
   ```
