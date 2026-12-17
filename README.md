# Colo — hospedagem pet com cara de casa

Uma versão demonstrável de um marketplace de cuidado pet no estilo Airbnb: encontre anfitriões para **hospedagem**, **creche**, **passeio** e **visita em casa**, salve favoritos e faça reservas em poucos toques.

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

A saída fica em `out/` e pode ser servida por qualquer hospedagem estática. Os 11 lugares conhecidos são pré-gerados; um espaço publicado em "Seja anfitrião" usa a rota cliente `/listings/local?id=...`, pois ele só existe no navegador.

## O que dá para fazer na demonstração

- **Explorar** 11 lugares em 7 cidades, com fotos, avaliações, regras de porte, espécie e quintal.
- **Buscar** por cidade, datas e quantidade de pets no modal de busca do cabeçalho.
- **Filtrar** por serviço e perfil: hospedagem, creche, passeio, visita em casa, casas com quintal, só gatos e cães grandes.
- **Ver detalhes** de cada lugar: galeria com lightbox, anfitrião, comodidades, mapa ilustrado, avaliações e calendário com datas já ocupadas bloqueadas.
- **Reservar** escolhendo datas e quantidade de pets. O total mostra o preço por unidade e a taxa de serviço de 10%.
- **Gerenciar reservas** em `/reservas` (a rota antiga `/viagens` redireciona para ela): a reserva inicial é uma demonstração e pode ser cancelada; novas reservas entram no topo da lista.
- **Salvar favoritos** pelo coração dos cartões e revisar em `/favoritos`.
- **Publicar um espaço** em "Seja anfitrião": escolha o serviço, cidade, texto, preço, capacidade, pets aceitos, quintal e uma foto de capa. O novo lugar entra na grade e ganha página própria.
- **Tema responsivo** para celular, tablet e desktop, com navegação por teclado e foco visível.

### Onde os dados ficam

Favoritos, reservas e espaços publicados ficam em `localStorage`, na chave `colo-demo-v1`. Nada é enviado a um servidor. Para voltar ao estado inicial, apague essa chave no console do navegador:

```js
localStorage.removeItem("colo-demo-v1");
```

O estado inicial traz dois favoritos e uma reserva de demonstração em Florianópolis. As avaliações, os anfitriões e os preços são fictícios; reservas, pagamentos e avaliações são simulados.

## Rotas novas

| Rota | Descrição |
| :--- | :--- |
| `/` | Página inicial, categorias, grade de resultados, como funciona, chamada para anfitriões e depoimentos |
| `/listings/[listingId]` | Detalhes do lugar, galeria, avaliações e reserva |
| `/reservas` | Minhas reservas, com cancelamento (`/viagens` redireciona para cá) |
| `/favoritos` | Lugares salvos |

Nesta branch estática, as rotas antigas (`/trips`, `/favorites`, `/reservations`, `/properties`) só redirecionam para a demo atual, e as APIs legadas em `/api/*` respondem que estão indisponíveis. O código legado continua no repositório para referência, isolado do build, dos tipos e do lint; ele não faz parte do fluxo demonstrável nem exige banco, login ou variáveis de ambiente.

## Estrutura principal

```text
app/
├── components/pet/        # UI e dados da demo (data, DemoProvider, busca, anfitrião, cartões, rodapé)
├── listings/[listingId]/  # Página de detalhes (PetListingClient, galeria e reserva)
├── reservas/              # Minhas reservas
├── favoritos/             # Favoritos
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

A UI nova da demo é validada no navegador (busca, filtros, calendário, reserva, cancelamento, favoritos e publicação de anfitrião) e fica fora da meta de cobertura, que continua valendo para o backend original e seus componentes.

## Tecnologia

Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4, Zustand, date-fns, react-date-range e react-icons. Prisma, NextAuth, MongoDB e Cloudinary seguem instalados para o código legado.

## Créditos das imagens

As fotos de cães, gatos e casas foram geradas para esta demonstração ou baixadas do Unsplash e ficam locais em `public/images/pet`. Os avatares vêm do Random User Generator e ficam em `public/images/avatars`. O logotipo e o favicon são SVGs do projeto.
