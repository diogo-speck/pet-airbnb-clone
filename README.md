# Colo — cuidado pet com cara de casa

Uma versão demonstrável de um marketplace de cuidado pet inspirado no Rover: encontre anfitriões para **hospedagem**, **creche**, **passeio**, **visita em casa**, **cuidado na casa do tutor** e **treinamento**, converse por mensagem, agende um **Meet & Greet** gratuito, cadastre seus pets, avalie o cuidado e reserve em poucos toques.

O projeto nasceu de um clone de aluguel de imóveis. A experiência principal foi redesenhada para pets e roda **sem banco de dados, sem login e sem variáveis de ambiente**: os dados da demonstração ficam no navegador.

## Como rodar

Requisitos: Node.js 20.9+ e pnpm 11 (o projeto usa `pnpm-lock.yaml`).

```bash
pnpm install
pnpm dev
```

Abra `http://localhost:3000`.

Para gerar a versão estática (Space/demo navegável, sem servidor):

```bash
pnpm build
```

A saída fica em `out/` e pode ser servida por qualquer hospedagem estática. Os 14 lugares conhecidos são pré-gerados; um espaço publicado em "Seja anfitrião" usa a rota cliente `/listings/local?id=...`, pois ele só existe no navegador.

## O que dá para fazer na demonstração

- **Explorar** 14 lugares em 7 cidades, com fotos, avaliações, regras de porte, espécie e quintal.
- **Buscar** em 4 passos: serviço, cidade, datas e quantidade de pets.
- **Filtrar** por serviço (hospedagem, creche, passeio, visita, cuidado na casa do tutor e treinamento) e por perfil: casas com quintal, só gatos, cães grandes, aceita filhotes, aceita idosos e aplica medicação.
- **Ver detalhes** de cada lugar: galeria com lightbox, anfitrião com selos (Star Sitter e verificação de antecedentes básica ou avançada), experiência, "um dia típico", serviços e preços, comodidades, mapa ilustrado, avaliações e calendário com datas ocupadas bloqueadas.
- **Reservar** escolhendo o serviço (quando o anfitrião oferece mais de um, cada um com seu preço), datas, pet do perfil, quantidade de pets e forma de pagamento simulada (Pix ou cartão). O total mostra o preço por unidade e a taxa de serviço de 10%.
- **Agendar Meet & Greet** gratuito direto no perfil do anfitrião; os encontros aparecem em `/reservas`.
- **Conversar por mensagem** com o anfitrião em `/mensagens`, com respostas rápidas, respostas simuladas, bloqueio e denúncia.
- **Cadastrar pets** em `/pets`: nome, espécie, porte, idade, raça e rotina/cuidados.
- **Avaliar** uma reserva em `/reservas`; a avaliação aparece no perfil do anfitrião.
- **Páginas de serviço** em `/servicos/[servico]` (hospedagem, creche, passeio, visita, casa e treino), com o que está incluído, anfitriões disponíveis e como funciona.
- **Central de ajuda** em `/ajuda`, página de **segurança e garantia** em `/seguranca` e página **quero ser anfitrião** em `/seja-anfitriao` com calculadora de ganhos.
- **Gerenciar reservas** em `/reservas` (a rota antiga `/viagens` redireciona para ela): reservas, Meet & Greets agendados, cancelamento e avaliação.
- **Salvar favoritos** pelo coração dos cartões e revisar em `/favoritos`.
- **Publicar um espaço** em "Seja anfitrião" (ou pela página `/seja-anfitriao`): escolha o serviço, cidade, texto, preço, capacidade, pets aceitos, quintal e uma foto de capa.
- **Tema responsivo** para celular, tablet e desktop, com navegação por teclado e foco visível.

### Onde os dados ficam

Favoritos, reservas, espaços publicados, pets, mensagens, Meet & Greets e avaliações ficam em `localStorage`, na chave `colo-demo-v1`. Nada é enviado a um servidor. Para voltar ao estado inicial, apague essa chave no console do navegador:

```js
localStorage.removeItem("colo-demo-v1");
```

O estado inicial traz dois favoritos, uma reserva de demonstração em Florianópolis, um pet (Luna), uma conversa com a Marina e nenhum Meet & Greet. Anfitriões, preços, avaliações, pagamentos e respostas são fictícios e simulados.

## Rotas novas

| Rota | Descrição |
| :--- | :--- |
| `/` | Página inicial com busca rápida, serviços, categorias, resultados, como funciona, segurança, chamada para anfitriões, depoimentos e FAQ |
| `/listings/[listingId]` | Detalhes do lugar, galeria, serviços e preços, avaliações, Meet & Greet, mensagem e reserva |
| `/servicos/[service]` | Página de cada serviço (`hospedagem`, `creche`, `passeio`, `visita`, `casa`, `treino`) |
| `/viagens` | Reservas, Meet & Greets agendados, cancelamento e avaliação |
| `/favoritos` | Lugares salvos |
| `/pets` | Perfis dos pets do tutor (criar, editar e remover) |
| `/mensagens` e `/mensagens/[conversationId]` | Caixa de entrada e conversa com o anfitrião |
| `/ajuda` | Central de ajuda com perguntas frequentes |
| `/seguranca` | Segurança, verificação, Garantia Colo, suporte 24/7 e boas práticas |
| `/seja-anfitriao` | Como ser anfitrião, calculadora de ganhos e publicação de espaço |

Nesta branch estática, as rotas antigas (`/trips`, `/favorites`, `/reservations`, `/properties`) só redirecionam para a demo atual, e as APIs legadas em `/api/*` respondem que estão indisponíveis. O código legado continua no repositório para referência, isolado do build, dos tipos e do lint; ele não faz parte do fluxo demonstrável nem exige banco, login ou variáveis de ambiente.

## Estrutura principal

```text
app/
├── components/pet/        # UI e dados da demo (data, DemoProvider, busca, anfitrião, cartões, modais, rodapé)
├── listings/[listingId]/  # Página de detalhes (PetListingClient, galeria e reserva)
├── servicos/[service]/    # Páginas de serviço
├── reservas/              # Minhas reservas, Meet & Greets e avaliações
├── favoritos/             # Favoritos
├── pets/                  # Perfis dos pets
├── mensagens/             # Caixa de entrada e conversa
├── ajuda/                 # Central de ajuda
├── seguranca/             # Segurança e garantia
├── seja-anfitriao/        # Quero ser anfitrião
├── hooks/usePetUI.ts      # Stores Zustand dos modais de busca e anfitrião
├── layout.tsx             # Fontes, provider, navbar, modais e rodapé
├── page.tsx               # Lê os parâmetros de busca e entrega à página inicial
└── globals.css            # Tokens de cor/fonte, calendário e utilitários visuais
public/images/
├── pet/                   # Fotos dos lugares e da página inicial
└── avatars/               # Avatares dos anfitriões
```

## Scripts

| Comando | O que faz |
| :--- | :--- |
| `pnpm dev` | Servidor de desenvolvimento |
| `pnpm build` | Exporta a demo estática para `out/` |
| `pnpm start` | Servidor Next (não é necessário para a saída estática) |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Gera os tipos das rotas e roda o TypeScript |
| `pnpm test` | Vitest (28 arquivos, 224 testes) |
| `pnpm test:coverage` | Vitest com cobertura; a camada antiga de servidor/API segue com meta de 100% |

A UI nova da demo (pet, serviços, pets, mensagens, ajuda, segurança e seja anfitrião) é validada no navegador e fica fora da meta de cobertura, que continua valendo para o backend original e seus componentes.

## Tecnologia

Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4, Zustand, date-fns, react-date-range e react-icons. Prisma, NextAuth, MongoDB e Cloudinary seguem instalados para o código legado.

## Créditos das imagens

As fotos de cães, gatos e casas foram geradas para esta demonstração ou baixadas do Unsplash e ficam locais em `public/images/pet`. Os avatares vêm do Random User Generator e ficam em `public/images/avatars`. O logotipo e o favicon são SVGs do projeto.
