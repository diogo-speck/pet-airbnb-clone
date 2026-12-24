# HospedaPet — cuidado pet com cara de casa

Marketplace de cuidado pet inspirado no Rover e na AllePets: encontre anfitriões para **hospedagem**, **creche**, **passeio**, **visita em casa**, **cuidado na casa do tutor** e **treinamento**, converse por mensagem, agende um **Meet & Greet** gratuito, cadastre seus pets, avalie o cuidado e reserve. Também tem três módulos de nicho: **Toca Sênior** (pets idosos e especiais), **Território Exótico** (aves, roedores e répteis) e **Santuário 1x1** (zero outros pets).

A versão funcional usa **Next.js + Prisma + PostgreSQL (Supabase)**: os dados ficam em um banco de verdade no servidor, com cadastro/login por e-mail e senha. Visitantes recebem uma conta convidada automática e podem explorar, reservar e publicar; ao criar conta, os dados do convidado passam para a conta.

## Como rodar

Requisitos: Node.js 20.9+ e pnpm 11 (o projeto usa `pnpm-lock.yaml`).

```bash
pnpm install
cp .env.example .env   # preencha DATABASE_URL e DIRECT_URL (Supabase)
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Abra `http://localhost:3000`. O seed popula os 17 espaços de exemplo, avaliações e uma conta de demonstração (e é idempotente: pode rodar de novo sem duplicar). O servidor também semeia na primeira requisição se o banco estiver vazio.

### Conta de demonstração

- E-mail: `demo@hospedapet.app`
- Senha: `hospedapet1234`

Ela já vem com a pet Luna, dois favoritos, uma reserva em Florianópolis e uma conversa com a Marina.

## O que dá para fazer

- **Explorar** 17 lugares em 7 cidades, com fotos, avaliações, regras de porte, espécie e quintal.
- **Buscar** em 4 passos: serviço, cidade, datas e quantidade de pets.
- **Filtrar** por serviço e por perfil: casas com quintal, só gatos, cães grandes, aceita filhotes, aceita idosos, aplica medicação, **Toca Sênior**, **Exóticos** e **Santuário 1x1**.
- **Cuidado especializado**: selos de especialidade no cartão e no perfil do anfitrião, com detalhes de acessibilidade, catificação, terrário, exclusividade 1x1 e protocolo de medicação.
- **Protocolo de medicação**: ao reservar com anfitrião que aplica remédio ou insulina, o tutor registra horário, dose e observações; o protocolo aparece na Agenda da Matilha.
- **Publicar com selos**: no formulário de anfitrião, escolha os Selos de Especialidade, as espécies exóticas aceitas e os recursos do espaço (piso antiderrapante, rampas, luz noturna, tomada no terrário, muro alto etc.).
- **Plano B (anfitrião reserva)**: toda reserva nova recebe um anfitrião standby compatível na mesma cidade. Na Agenda da Matilha, o tutor pode acionar o Plano B; a estadia é transferida e a diferença da diária fica por conta da Garantia HospedaPet.
- **Viagem compartilhada**: cada reserva gera um link somente-leitura em `/acompanhar/[token]` para a família ver anfitrião, datas, pets, protocolo de medicação, registros do dia e relatório, sem criar conta.
- **Registro do dia e alerta de anomalia**: o tutor registra água, comida, humor e observação. Se dois registros seguidos saírem do padrão (pouca água, comida parcial ou pet apático), aparece um alerta com atalho para falar com o anfitrião.
- **Relatório de check-out e manual vivo**: o relatório da estadia fica salvo na reserva e aparece no card do pet em `/pets` como manual vivo, para facilitar a próxima hospedagem.
- **Ver detalhes** de cada lugar: galeria com lightbox, anfitrião com selos, experiência, "um dia típico", serviços e preços, comodidades, mapa ilustrado, avaliações e calendário com datas ocupadas bloqueadas.
- **Reservar** escolhendo o serviço, datas, pet do perfil, quantidade de pets e forma de pagamento simulada (Pix ou cartão). O total mostra o preço por unidade e a taxa de serviço de 10%.
- **Agendar Meet & Greet** gratuito direto no perfil do anfitrião; os encontros aparecem em `/reservas`.
- **Conversar por mensagem** com o anfitrião em `/mensagens`. Anfitriões de exemplo respondem automaticamente; um anfitrião com conta pode responder de verdade.
- **Cadastrar pets** em `/pets`: nome, espécie (cão, gato ou exótico), porte, idade, raça e rotina/cuidados.
- **Avaliar** uma reserva em `/reservas`; a avaliação aparece no perfil do anfitrião e atualiza a nota.
- **Salvar favoritos** pelo coração dos cartões e revisar em `/favoritos`.
- **Publicar um espaço** em "Seja anfitrião" (ou em `/seja-anfitriao`): o anúncio fica salvo no banco e aparece para todos os tutores.
- **Criar conta e entrar** pelo botão "Entrar" no topo ou pelo menu.
- **Páginas de serviço** em `/servicos/[servico]`, **central de ajuda** em `/ajuda`, **segurança** em `/seguranca` e **quero ser anfitrião** em `/seja-anfitriao`.

## Nichos e Selos de Especialidade

| Selo | Para quem | O que o anfitrião pode marcar |
| :--- | :--- | :--- |
| **Toca Sênior** | Pets idosos, cegos, surdos ou com mobilidade reduzida | Casa térrea/sem escadas, piso antiderrapante, rampas, luz noturna, insulina e medicação em horário rígido |
| **Território Exótico** | Aves, roedores e répteis | Espécies aceitas, tomada junto ao terrário, controle de temperatura/umidade, alimento vivo, ambiente silencioso |
| **Santuário 1x1** | Pets reativos, medrosos ou que não dividem espaço | Exclusividade garantida (capacidade 1), muro alto, ambiente silencioso, passeios em horários alternativos |
| **Selo Vet** | Anfitriões estudantes ou técnicos de veterinária | Aparece como selo de confiança no perfil |

Os selos ficam no banco (`Listing.specialties` e campos de nicho), aparecem nos cartões e no perfil do anfitrião e alimentam os filtros da home e da busca. O formulário de publicação força capacidade 1 quando o selo Santuário 1x1 é escolhido e troca a espécie para `exoticos` quando o selo Território Exótico está ativo.

### Microcopy com tema pet

A interface usa termos como **Farejar anfitriões**, **Cantinhos favoritos**, **Agenda da Matilha**, **Carteirinha dos pets**, **Latidos & Miau**, **Pulo do gato** (voltar ao topo), **5 patinhas** nas avaliações, **Espalhando os petiscos...** no carregamento, **Oops! O cachorro enterrou essa página no quintal** no 404 e **Ops, alguém mordeu o cabo da internet** no erro. Pagamento, medicação e contrato de exclusividade continuam com texto direto e sério.

## Banco de dados

PostgreSQL no **Supabase** (plano gratuito), acessado via Prisma. O schema fica em `prisma/schema.prisma` e as migrations versionadas em `prisma/migrations/`.

Duas variáveis no `.env` (modelo em `.env.example`, nunca versione o `.env`):

- `DATABASE_URL` — conexão via **pooler** do Supabase (porta 6543, `?pgbouncer=true`), usada pelo app.
- `DIRECT_URL` — conexão **direta** (porta 5432), usada só pelas migrations.

| Comando | O que faz |
| :--- | :--- |
| `pnpm db:migrate` | Aplica as migrations (`prisma migrate deploy`) |
| `pnpm db:migrate:dev` | Cria/aplica migration nova em desenvolvimento |
| `pnpm db:seed` | Popula os dados de demonstração (idempotente) |
| `pnpm db:studio` | Abre o Prisma Studio para ver os dados |
| `pnpm prisma generate` | Regenera o cliente Prisma |

Sem Supabase, qualquer PostgreSQL serve (ex.: Docker local) — basta apontar as duas variáveis para ele, como mostra o `.env.example`.

## Hospedagem

### Opção recomendada: Vercel + Supabase

- **Vercel Hobby** é grátis, mas o plano é pessoal e não comercial; para uso comercial, o plano Pro é pago. A Vercel não oferece mais Postgres próprio: o banco vem do Marketplace.
- **Neon** (grátis): 1 GB de armazenamento, 100 CU-hours por projeto, sem cartão, com scale-to-zero. Bom para começar.
- **Prisma Postgres** (grátis): 2 GB, 200 mil operações por mês, sem cartão, e integra bem com o Prisma que o projeto já usa.
- **Supabase** (grátis): 500 MB, mas o projeto pausa depois de 1 semana sem uso.

Passos: crie o projeto no Supabase, defina `DATABASE_URL` (pooler) e `DIRECT_URL` (direta) nas variáveis de ambiente da Vercel, rode `pnpm db:migrate` e `pnpm db:seed` apontando para o banco e publique o repositório na Vercel.

### Alternativas

- **Prisma Compute + Prisma Postgres**: hospeda o app e o banco no mesmo lugar, com plano gratuito para projetos pequenos.
- **Render**: web service grátis, mas dorme depois de 15 minutos sem acesso (o primeiro acesso fica lento); precisa de um Postgres externo ou pago.
- **Railway / Fly.io**: bons para quem quer container sempre ligado; têm crédito gratuito limitado e custo baixo depois.
- **VPS próprio (Hetzner, DigitalOcean, Contabo)**: mais controle e custo previsível, mas exige configurar servidor, HTTPS e backup.

Para uma demonstração ou MVP, **Vercel Hobby + Supabase** é o caminho mais rápido e gratuito; para uso comercial na Vercel, considere o plano Pro ou uma das alternativas acima.

## App Android (APK)

A versão Android usa **Capacitor** e fica na pasta `android/`. O APK carrega a exportação estática do HospedaPet embarcada no próprio app (sem depender de site publicado) e fala direto com o **mesmo Supabase** do Space/site: catálogo, login por e-mail e senha e escrita real (pets, favoritos, reservas, mensagens, Meet & Greet, avaliações e publicar espaço). Entrar com a mesma conta no app traz os registros gravados no banco; o que ainda fica só no aparelho é o uso como visitante (sem login), que migra para a conta ao entrar.

Requisitos para gerar o APK: Node.js 20.9+, JDK 21 e Android SDK (Android Studio ou `sdkmanager` com platform/build-tools do `compileSdk` em `android/variables.gradle`).

```bash
pnpm install
# Chave anon/publishable do projeto Supabase (pública por desenho, o
# RLS protege; nunca use service_role nem a senha do banco)
export NEXT_PUBLIC_SUPABASE_ANON_KEY="sua-chave-anon-publishable"
# NEXT_PUBLIC_SUPABASE_URL é opcional: o padrão é o projeto hospedapet
pnpm android:sync     # gera a exportação estática (out/) e sincroniza
pnpm android:build    # gera android/app/build/outputs/apk/debug/app-debug.apk
```

- `pnpm android:static` sozinho gera só a exportação estática em `out/` (a variante sem rotas de servidor fica em `android/static-overlay/` + `scripts/build-android-static.mjs`; a fonte da `main` não muda).
- Para desenvolver contra um servidor Next.js em vez do bundle, defina `CAPACITOR_SERVER_URL` (ex.: `http://10.0.2.2:3000` no emulador) antes do `pnpm android:sync`.
- `pnpm android:open` abre o projeto no Android Studio para rodar em aparelho ou gerar um APK/AAB assinado (Build → Generate Signed Bundle/APK).
- O APK `debug` é instalável direto no aparelho (permita instalar de fontes desconhecidas), mas não é build de loja. Para publicar na Play Store, gere o build assinado no Android Studio.
- Pagamento segue simulado e a confirmação de e-mail do Supabase Auth está desligada para a demo — revisitar antes de uso real. O projeto Supabase gratuito pode pausar por baixa atividade; se pausar, login e escrita param até reativar no painel.
- O `android/` já vem com ícone e splash do HospedaPet nas cores da marca.

## Rotas principais

| Rota | Descrição |
| :--- | :--- |
| `/` | Página inicial com busca rápida, serviços, resultados, como funciona, segurança, depoimentos e FAQ |
| `/listings/[listingId]` | Detalhes do lugar, galeria, serviços e preços, avaliações, Meet & Greet, mensagem e reserva |
| `/servicos/[service]` | Página de cada serviço (`hospedagem`, `creche`, `passeio`, `visita`, `casa`, `treino`) |
| `/reservas` | Agenda da Matilha: reservas, Plano B, link para a família, registro do dia, relatório de check-out, Meet & Greets, cancelamento e avaliação |
| `/acompanhar/[token]` | Página pública somente-leitura para a família acompanhar a estadia |
| `/favoritos` | Lugares salvos |
| `/pets` | Perfis dos pets do tutor (criar, editar e remover) |
| `/mensagens` e `/mensagens/[conversationId]` | Caixa de entrada e conversa com o anfitrião |
| `/ajuda` | Central de ajuda com perguntas frequentes |
| `/seguranca` | Segurança, verificação, Garantia HospedaPet e boas práticas |
| `/seja-anfitriao` | Como ser anfitrião, calculadora de ganhos e publicação de espaço |

## Estrutura principal

```text
app/
├── api/                   # Rotas de servidor (auth, state, favorites, trips, spaces, pets, conversations, meet-greets, reviews)
├── components/pet/        # UI da demo (data, DemoProvider, busca, anfitrião, cartões, modais, AuthModal, rodapé)
├── listings/[listingId]/  # Página de detalhes
├── servicos/[service]/    # Páginas de serviço
├── reservas/              # Agenda da Matilha, Plano B, diário, relatório, Meet & Greets e avaliações
├── acompanhar/[token]/    # Link público somente-leitura da estadia
├── favoritos/             # Favoritos
├── pets/                  # Perfis dos pets
├── mensagens/             # Caixa de entrada e conversa
├── ajuda/                 # Central de ajuda
├── seguranca/             # Segurança e garantia
├── seja-anfitriao/        # Quero ser anfitrião
├── hooks/usePetUI.ts      # Stores Zustand dos modais
├── layout.tsx             # Fontes, provider, navbar, modais e rodapé
└── globals.css            # Tokens de cor/fonte, calendário e utilitários visuais
lib/
├── db.ts                  # Cliente Prisma
├── auth.ts                # Sessões, hash de senha e usuário convidado
├── seed.ts                # Dados iniciais (17 espaços, avaliações, conta demo)
├── state.ts               # Monta o estado do usuário para o app
├── serializers.ts         # Converte registros do banco para os tipos da UI
└── pet-types.ts           # Tipos compartilhados entre servidor e cliente
prisma/schema.prisma       # Modelos do banco
```

## Scripts

| Comando | O que faz |
| :--- | :--- |
| `pnpm dev` | Servidor de desenvolvimento |
| `pnpm build` | Build de produção |
| `pnpm start` | Servidor de produção |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Gera os tipos das rotas e roda o TypeScript |
| `pnpm db:push` | Sincroniza o schema com o banco |
| `pnpm test` | Vitest (testes legados do backend antigo) |

O código legado do clone de imóveis (NextAuth, APIs antigas e testes correspondentes) continua no repositório isolado do build, dos tipos e do lint.

## Tecnologia

Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4, Prisma 6, PostgreSQL (Supabase), bcrypt, Zustand, date-fns, react-date-range, react-icons e Capacitor 9 (app Android).

## Créditos das imagens

As fotos de cães, gatos e casas foram geradas para esta demonstração ou baixadas do Unsplash e ficam locais em `public/images/pet`. Os avatares vêm do Random User Generator e ficam em `public/images/avatars`. O logotipo e o favicon são SVGs do projeto.
