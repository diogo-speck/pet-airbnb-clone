# Navegação, ícone, tutorial e acessibilidade (26/12/2026)

Pedidos do Diogo: ícone com a pata do header, menos telas/recarregamentos
com vistas reativas à conta, arrastar entre abas do rodapé, inclusão para
leitor de tela e tutorial breve pulável.

## Ícone

A pata é a mesma do header (`LuPawPrint`, Lucide), em creme sobre o coral
da marca, como no `Logo`. `scripts/gerar-icone.py` regenera tudo:
adaptive icon Android (foreground transparente na zona segura + fundo
coral), ícones legados quadrado/redondo em 5 densidades, vetor legado e
favicon/PWA (`public/icons/` + `public/manifest.webmanifest`).

## Menos telas, sem quebrar rotas

- Tocar num card abre o detalhe como **folha sobreposta** à lista
  (`ListingSheet`): sem trocar de página, sem perder rolagem/busca;
  fechar no botão, no Esc, tocando fora ou no voltar do aparelho
  (entrada no histórico). Ctrl/cmd/clique do meio seguem o link normal.
- A rota `/listings/<slug>` continua existindo e renderiza o mesmo
  componente — link compartilhado e abertura direta não mudam.
- As abas já navegavam sem recarregar o documento (Next client-side);
  o ganho desta rodada é o detalhe não ser mais uma troca de página a
  partir da lista, que era o caminho mais usado.
- Reativo à conta: barra inferior anuncia selos ("Mensagens, 2 não
  lidas"), marca quem também é anfitrião no Perfil, visitante arrastando
  até o Perfil abre o login em vez de uma tela morta, e a área de
  anfitrião continua no perfil para quem hospeda.
- Caminho futuro (não feito): shell SPA única com as 5 abas montadas e
  estado preservado entre trocas. Exige reestruturar as rotas atuais e
  revalidar o build estático do APK; a folha + swipe entregam a maior
  parte da sensação sem esse risco.

## Arrastar entre abas

Nas raízes das abas (Início, Favoritos, Reservas, Mensagens, Perfil) e
em telas estreitas, arrastar horizontalmente troca de aba na ordem da
barra, com deslize na direção do gesto. Não dispara sobre botões, links,
campos, diálogos, mapas nem áreas com rolagem horizontal própria
(categorias, fotos). A aba nova é anunciada para leitor de tela e a
animação some com `prefers-reduced-motion`.

## Acessibilidade (leitor de tela)

Verificado nesta rodada: landmarks (`header`/`nav` rotulada/`main`/
`footer`), link "Pular para o conteúdo", foco visível forte, foco preso
e devolvido em folha/tutorial, aba atual com `aria-current`, selos com
rótulo falado, campos que faltavam rotulados (denúncia, check-in,
relatório, exclusão), alt nas fotos, erros com `role="alert"`, toasts e
anúncios `aria-live`. Contraste calculado: texto principal 12,9:1,
secundário 5,0:1, branco sobre coral 4,7:1, coral escuro sobre creme
5,8:1 — todos acima de 4,5:1 para texto normal.

Limite honesto: não há TalkBack/VoiceOver nesta VM. A verificação foi
por DOM, testes automatizados e cálculo de contraste; o teste real é
com o TalkBack no aparelho (roteiro no PR).

## Tutorial

Primeira abertura de verdade: 5 passos curtos (bem-vindo, buscar,
reservar/pagar, conversar, hospedar), Pular sempre visível, voltar/
avançar, concluir. Guardado em `localStorage`
(`hospedapet:tutorial-v1`); quem já tinha dados de uso não é
interrompido. Reabre em Perfil → "Ver tutorial". Para forçar o
reaparecimento num teste: apagar os dados do app ou remover a chave
`hospedapet:tutorial-v1` do armazenamento local.

## Ajuste 26/12/2026: swipe sensível, Configurações e alto contraste

Pedido do Diogo após testar o v15 ("só o swipe mesmo, pode deixar ele
mais sensível, se quiser até nas configurações habilitar isso, já pode
até adicionar um modo alto contraste que funciona como dark mode").

- **Swipe mais sensível**: antes exigia 72px em até 700ms (ângulo
  1,6x). Agora, sensibilidade **alta** (padrão): 32px ou flick de
  16px a ≥0,25px/ms; **normal**: 48px ou flick de 24px a
  ≥0,35px/ms; ângulo 1,4x, desvio vertical máx. 64px, gesto até
  600ms. Proteções mantidas (botões, links, campos, diálogos, mapa,
  rolagem horizontal própria). Lógica pura `decideSwipe` testada.
- **Configurações** (Perfil → Configurações, persistido no aparelho
  em `hospedapet:preferencias-v1`): interruptor "Arrastar para trocar
  de aba" (ligado por padrão; desligado, o gesto não troca),
  sensibilidade Normal/Alta e interruptor "Alto contraste (modo
  escuro)" liga/desliga.
- **Alto contraste**: enquanto a pessoa nunca escolheu, segue o tema
  do sistema; ao mexer no interruptor, a escolha fica guardada.
  Script inline no `<head>` aplica antes da primeira pintura (sem
  piscar). Cobre fundo, cards, header, barra inferior, folha,
  tutorial, formulários, modais, toasts (já escuros), calendário e
  mapa (tiles invertidos). Identidade mantida: coral, pata creme,
  musgo. Contraste calculado: texto principal 16,9:1 (fundo) e
  15,0:1 (card), secundário 9,4:1, coral texto 8,4:1, branco sobre
  coral 4,7:1, foco amarelo 13,0:1 — acima do WCAG AA.

## Ajuste 26/12/2026 (v18): Mensagens→Perfil, sensibilidade única e transição

Pedido do Diogo após testar o v17: de Mensagens para o Perfil o
arrasto "travou um pouco, só em cima do card estava indo"; deixar só
o modo mais sensível; e uma transição durante o arrasto, "loading
screen com fade" na cor principal — esclarecido: o bege/creme no tema
claro e a cor correspondente no escuro.

- **Causa do travamento**: o gesto era escutado só no contêiner do
  conteúdo da página. Em Mensagens com poucas conversas o conteúdo é
  curto e a área vazia abaixo dos cards fica fora desse contêiner —
  arrastar ali não fazia nada; sobre o card funcionava. Correção: o
  gesto é escutado na janela (header, barra inferior, rodapé,
  diálogos, campos, mapa e rolagem horizontal própria continuam de
  fora), então pega em qualquer área da tela, ida e volta.
- **Sensibilidade única**: saiu a opção Normal das Configurações;
  fica o modo mais sensível (32px ou flick de 16px). Quem tinha
  Normal guardado migra sozinho (campo antigo ignorado na leitura).
  O interruptor liga/desliga do arrastar continua.
- **Transição**: camada bege/creme (`bg-cream`, que no alto
  contraste vira o fundo escuro correspondente) com a pata no centro,
  em fade acompanhando o dedo (progresso até ~120px de arrasto). Ao
  passar do limiar e soltar, completa o fade e a aba troca por baixo
  dela, que sai em fade na tela nova — sem renderizar as outras
  abas, só opacity/transform, sem re-render por movimento. Soltando
  antes, volta suave. `prefers-reduced-motion`: sem camada, troca
  direta. Aba nova anunciada para leitor de tela; clique após o
  arrasto segue suprimido.
