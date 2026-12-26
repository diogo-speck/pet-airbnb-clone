export const metadata = {
  title: "Termos de Uso | HospedaPet",
  description: "Termos de uso do HospedaPet (rascunho para revisão).",
};

const sections: [string, string][] = [
  ["1. O que é o HospedaPet", "O HospedaPet é uma plataforma que aproxima tutores de pets e anfitriões que oferecem hospedagem, creche, passeio, visita em casa, cuidado na casa do tutor e treino. O HospedaPet intermedia a reserva e o pagamento; o serviço de cuidado é prestado pelo anfitrião escolhido."],
  ["2. Conta e responsabilidade", "Para reservar ou anunciar é preciso criar uma conta com dados verdadeiros e manter a senha em sigilo. Você é responsável pelas informações do seu pet (saúde, medicação, comportamento) e por manter o cadastro atualizado."],
  ["3. Reservas e pagamento", "A reserva só é confirmada após a confirmação do pagamento pelo provedor. Reservas aguardando pagamento expiram no prazo mostrado no checkout e liberam as datas. O valor total mostra o preço do serviço e a taxa de serviço da plataforma; o repasse ao anfitrião e a taxa ficam registrados na reserva."],
  ["4. Cancelamento e reembolso", "Cancelamentos seguem a política exibida na reserva: reembolso integral com 7 dias ou mais de antecedência, 50% entre 3 e 6 dias e sem reembolso a menos de 3 dias do início, salvo acordo com o anfitrião ou falha do serviço. Prazos de estorno dependem do provedor e do meio de pagamento."],
  ["5. Conduta", "É proibido usar a plataforma para fins ilícitos, assediar outros usuários, publicar informações falsas ou tentar burlar pagamentos e avaliações. Conversas podem ser bloqueadas e denúncias são registradas para análise."],
  ["6. Limitações", "O HospedaPet não presta diretamente o serviço de cuidado e não substitui atendimento veterinário. Em emergência, o anfitrião deve acionar o tutor e, se necessário, um veterinário."],
  ["7. Alterações", "Estes termos podem ser atualizados; mudanças relevantes serão avisadas no app antes de valerem para novas reservas."],
];

export default function TermosPage() {
  return (
    <div className="mx-auto w-full max-w-[820px] px-5 py-10 sm:px-8">
      <p className="rounded-xl bg-sun/30 px-4 py-3 text-sm font-bold text-ink">
        Rascunho para revisão do responsável pelo HospedaPet — ainda não é o
        texto jurídico final.
      </p>
      <h1 className="mt-6 font-display text-4xl font-semibold text-ink">Termos de Uso</h1>
      {sections.map(([title, body]) => (
        <section key={title} className="mt-6">
          <h2 className="text-lg font-extrabold text-ink">{title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
        </section>
      ))}
    </div>
  );
}
