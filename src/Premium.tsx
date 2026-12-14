import { money } from './finance'
import { Brand, Icon, PageHeader } from './ui'

export default function Premium({
  onBack,
  onOpenAssistant,
  subscriptionsTotal = 0,
}: {
  onBack: () => void
  onOpenAssistant?: () => void
  subscriptionsTotal?: number
}) {
  return <div className="view-page premium-page">
    <PageHeader title="Flux Plus" onBack={onBack} />
    <section className="premium-hero" aria-labelledby="premium-title">
      <div className="premium-hero-top"><span className="premium-wordmark"><Brand height={26} /> <span>PLUS</span></span><span className="premium-spark"><Icon name="spark" size={26} /></span></div>
      <div className="premium-content">
        <div className="premium-copy">
          <h2 id="premium-title">Mais clareza hoje.<br /><span>Maiores conquistas amanhã.</span></h2>
          <p>Conheça o Flux Plus. Seu próximo aliado para transformar números em decisões e planos em conquistas.</p>
          <span className="premium-coming-soon">EM BREVE NO FLUX</span>
        </div>
        <div className="premium-benefits">
          <article><span className="premium-benefit-icon"><Icon name="camera" /></span><div><h3>Do comprovante ao lançamento.</h3><p>Escaneamento ilimitado de notinhas, prints de Pix e PDFs — você só revisa e salva.</p></div></article>
          <article><span className="premium-benefit-icon"><Icon name="spark" /></span><div><h3>Seus números fazem sentido.</h3><p>Insights automáticos sobre gastos e assinaturas para enxergar onde economizar.</p></div></article>
          <article><span className="premium-benefit-icon"><Icon name="target" /></span><div><h3>Uma conversa. Um próximo passo.</h3><p>Assistente ilimitado com o contexto real do seu saldo, carteira e metas.</p></div></article>
        </div>
      </div>
      <div className="premium-hero-bottom"><p>Seu dinheiro continua nas suas mãos.<br /><strong>O Plus vem para simplificar o caminho.</strong></p><button className="premium-back" onClick={onBack}>Continuar no flux</button></div>
    </section>
    {onOpenAssistant && (
      <div className="premium-assistant-wrap">
        <button className="assistant-card" onClick={onOpenAssistant}>
          <div>
            <span className="eyebrow dark">ASSISTENTE FLUX</span>
            <strong>
              {subscriptionsTotal > 0
                ? `Você registrou ${money(subscriptionsTotal)} em assinaturas. Vamos olhar de perto?`
                : 'Seus planos começam com clareza. Vamos olhar seus números?'}
            </strong>
          </div>
          <span className="round-arrow"><Icon name="arrow" /></span>
        </button>
      </div>
    )}
  </div>
}
