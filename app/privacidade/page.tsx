export const metadata = {
  title: "Privacidade e LGPD | HospedaPet",
  description: "Como o HospedaPet trata dados pessoais (rascunho para revisão).",
};

const sections: [string, string][] = [
  ["Dados que coletamos", "Nome, e-mail, telefone opcional, foto de perfil, dados e fotos dos pets, espaços publicados, reservas, mensagens, avaliações e registros de pagamento (valores, status e identificadores do provedor — nunca número de cartão). A localização do espaço é aproximada (cerca de 100 metros); o endereço exato não é exibido."],
  ["Para que usamos", "Operar reservas e pagamentos, aproximar tutores e anfitriões, prevenir fraude e abuso, cumprir obrigações legais e melhorar o serviço. Não vendemos dados pessoais."],
  ["Compartilhamento", "O anfitrião recebe os dados necessários à reserva (nome, foto, pets e cuidados), sem e-mail ou telefone. O provedor de pagamento recebe os dados necessários à cobrança e ao repasse. Fora isso, só compartilhamos por obrigação legal ou com seu consentimento."],
  ["Seus direitos (LGPD)", "Você pode pedir acesso, correção, portabilidade e exclusão dos seus dados. No perfil há a opção de excluir seus dados do app; pedidos pelo canal de suporte serão respondidos nos prazos da lei. Registros que a lei manda guardar (por exemplo, fiscais) podem ser mantidos pelo prazo legal."],
  ["Segurança", "Senhas ficam com o provedor de autenticação, o acesso aos dados é isolado por usuário e segredos de pagamento ficam só no servidor, nunca no aplicativo."],
  ["Contato", "Dúvidas sobre privacidade podem ser enviadas pelo suporte do HospedaPet. Este texto será atualizado com o canal oficial e o encarregado de dados antes do lançamento."],
];

export default function PrivacidadePage() {
  return (
    <div className="mx-auto w-full max-w-[820px] px-5 py-10 sm:px-8">
      <p className="rounded-xl bg-sun/30 px-4 py-3 text-sm font-bold text-ink">
        Rascunho para revisão do responsável pelo HospedaPet — ainda não é o
        texto jurídico final.
      </p>
      <h1 className="mt-6 font-display text-4xl font-semibold text-ink">Privacidade e LGPD</h1>
      {sections.map(([title, body]) => (
        <section key={title} className="mt-6">
          <h2 className="text-lg font-extrabold text-ink">{title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
        </section>
      ))}
    </div>
  );
}
