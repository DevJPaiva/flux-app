import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  CATEGORY_NAMES, INCOME_CATEGORIES, PAYMENT_METHOD_LABELS, cents, isDebitCard, isIncome,
  money, numberValue, resolvePaymentMethod, today,
  type Card, type CardBrand, type CardTone, type CardType, type Goal, type PaymentMethod, type Transaction, type TransactionType,
} from './finance'
import { Icon } from './ui'
import { searchMerchantSuggestions, type MerchantSuggestion } from './lib/merchantLogo'
import { FREE_MONTHLY_SCANS, extractDemoReceipt } from './lib/receiptScanner'
import { BANK_CATALOG, CARD_BRAND_OPTIONS, CARD_TONE_OPTIONS, getBankLogoUrl, searchBankSuggestions, type BankEntry, type BankSuggestion } from './lib/bankCatalog'

const get = (data: FormData, key: string) => String(data.get(key) || '').trim()
const validAmount = (value: number) => Number.isFinite(value) && value > 0 && value <= 1_000_000_000

function FormError({ text }: { text: string }) { return text ? <p className="form-error" role="alert">{text}</p> : null }
export function ExpenseForm({
  transaction,
  cards,
  categories = CATEGORY_NAMES,
  initialType,
  remainingFreeScans = FREE_MONTHLY_SCANS,
  onConsumeScan,
  onOpenPlus,
  onSave,
}: {
  transaction?: Transaction
  cards: Card[]
  categories?: string[]
  initialType?: TransactionType
  remainingFreeScans?: number
  onConsumeScan?: () => void
  onOpenPlus?: () => void
  onSave: (transaction: Transaction) => void
}) {
  const [type, setType] = useState<TransactionType>(transaction ? (isIncome(transaction) ? 'income' : 'expense') : (initialType || 'expense'))
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(() => {
    if (transaction && isIncome(transaction)) return transaction.paymentMethod === 'cash' ? 'cash' : 'pix'
    return transaction ? resolvePaymentMethod(transaction, cards) : 'pix'
  })
  const [cardId, setCardId] = useState<string>(() => transaction?.cardId || '')
  const [amountValue, setAmountValue] = useState<string>(() => (transaction ? transaction.amount.toFixed(2).replace('.', ',') : ''))
  const [nameValue, setNameValue] = useState<string>(() => transaction?.name || '')
  const [dateValue, setDateValue] = useState<string>(() => transaction?.date || today())
  const [nameFocused, setNameFocused] = useState(false)
  const [scanStep, setScanStep] = useState<'closed' | 'pick' | 'reading'>('closed')
  const [scannedNotice, setScannedNotice] = useState<string>('')
  const [error, setError] = useState('')
  const scanTimerRef = useRef<number | null>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  useEffect(() => () => { if (scanTimerRef.current) window.clearTimeout(scanTimerRef.current) }, [])
  const income = type === 'income'
  const categoryOptions = income ? INCOME_CATEGORIES : categories
  const defaultCategory = transaction && ((income && isIncome(transaction)) || (!income && !isIncome(transaction)))
    ? transaction.category
    : (income ? INCOME_CATEGORIES[0] : (categories.includes('Alimentação') ? 'Alimentação' : categories[0]))
  const [categoryValue, setCategoryValue] = useState<string>(defaultCategory)

  const runDemoScan = (fileName?: string) => {
    if (remainingFreeScans <= 0) {
      onOpenPlus?.()
      return
    }
    setScanStep('reading')
    setError('')
    scanTimerRef.current = window.setTimeout(() => {
      const draft = extractDemoReceipt(fileName)
      setType(draft.type)
      setAmountValue(draft.amount.toFixed(2).replace('.', ','))
      setNameValue(draft.name)
      setDateValue(draft.date)
      const nextOptions = draft.type === 'income' ? INCOME_CATEGORIES : categories
      setCategoryValue(nextOptions.includes(draft.category) ? draft.category : nextOptions[0])
      if (draft.type === 'expense') {
        setPaymentMethod(draft.paymentMethod)
        if (draft.paymentMethod === 'credit' || draft.paymentMethod === 'debit') {
          const match = cards.find((c) => (draft.paymentMethod === 'debit' ? isDebitCard(c) : !isDebitCard(c)))
          setCardId(match?.id || '')
        } else {
          setCardId('')
        }
      } else {
        setCardId('')
      }
      onConsumeScan?.()
      setScannedNotice(`${draft.sourceLabel} lido em modo demonstração. Revise e salve.`)
      setScanStep('closed')
    }, 650)
  }

  const handleScanFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    runDemoScan(file.name)
  }

  const suggestions = !income && nameFocused ? searchMerchantSuggestions(nameValue, 4) : []
  const showSuggestions = suggestions.length > 0 && !(suggestions.length === 1 && suggestions[0].label.toLowerCase() === nameValue.trim().toLowerCase())

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType)
    setError('')
    const nextOptions = nextType === 'income' ? INCOME_CATEGORIES : categories
    if (!nextOptions.includes(categoryValue)) {
      setCategoryValue(nextType === 'income' ? INCOME_CATEGORIES[0] : (categories.includes('Alimentação') ? 'Alimentação' : categories[0]))
    }
  }

  const pickSuggestion = (item: MerchantSuggestion) => {
    setNameValue(item.label)
    if (item.category && categoryOptions.includes(item.category)) {
      setCategoryValue(item.category)
    }
    setNameFocused(false)
  }

  const matchingCards = cards.filter((c) => (paymentMethod === 'debit' ? isDebitCard(c) : !isDebitCard(c)))
  const showCardSelect = !income && (paymentMethod === 'credit' || paymentMethod === 'debit')

  const handleMethodChange = (next: PaymentMethod) => {
    setPaymentMethod(next)
    if (next === 'pix' || next === 'cash') {
      setCardId('')
      return
    }
    const candidates = cards.filter((c) => (next === 'debit' ? isDebitCard(c) : !isDebitCard(c)))
    if (!candidates.some((c) => c.id === cardId)) {
      setCardId(candidates[0]?.id || '')
    }
  }

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const amount = cents(numberValue(get(fields, 'amount')))
    if (!validAmount(amount)) return setError('Digite um valor maior que zero, com até 2 casas decimais.')
    if (!get(fields, 'name')) return setError(income ? 'Dê um nome à receita para identificá-la depois.' : 'Dê um nome à compra para identificá-la depois.')
    if (!get(fields, 'date') || get(fields, 'date') > today()) return setError('Escolha uma data até hoje.')
    onSave({
      ...transaction,
      id: transaction?.id || crypto.randomUUID(),
      type,
      paymentMethod: income ? (paymentMethod === 'cash' ? 'cash' : 'pix') : paymentMethod,
      amount,
      name: get(fields, 'name'),
      date: get(fields, 'date'),
      category: get(fields, 'category'),
      cardId: income || paymentMethod === 'pix' || paymentMethod === 'cash' ? '' : cardId,
    })
  }
  if (scanStep !== 'closed') {
    return (
      <div className="scan-panel">
        <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" hidden onChange={handleScanFile} />
        <input ref={fileInputRef} type="file" accept="image/*,.pdf" hidden onChange={handleScanFile} />
        {scanStep === 'reading' ? (
          <div className="scan-reading" role="status" aria-live="polite">
            <span className="scan-reading-badge"><Icon name="spark" size={22} /></span>
            <h3>Lendo comprovante…</h3>
            <p>Extraindo estabelecimento, valor, data e forma de pagamento.</p>
          </div>
        ) : (
          <>
            <div className="scan-panel-head">
              <div>
                <h3>Escanear comprovante</h3>
                <p>Envie foto de notinha, print de Pix ou PDF para preencher o lançamento automaticamente.</p>
              </div>
              <span className="scan-quota-pill">
                {remainingFreeScans > 0 ? `${remainingFreeScans}/${FREE_MONTHLY_SCANS} grátis` : 'Limite atingido'}
              </span>
            </div>
            {remainingFreeScans > 0 ? (
              <>
                <div className="scan-actions">
                  <button type="button" className="scan-action-primary" onClick={() => cameraInputRef.current?.click()}>
                    <Icon name="camera" size={18} />
                    <span>Tirar foto</span>
                  </button>
                  <button type="button" className="scan-action-secondary" onClick={() => fileInputRef.current?.click()}>
                    <Icon name="upload" size={18} />
                    <span>Galeria ou PDF</span>
                  </button>
                </div>
                <button type="button" className="secondary-button scan-demo-btn" onClick={() => runDemoScan()}>
                  <Icon name="spark" size={16} />
                  Testar com comprovante de exemplo
                </button>
                <p className="scan-demo-note">
                  Modo demonstração: leitura simulada enquanto a API do Gemini não está conectada.
                </p>
              </>
            ) : (
              <div className="scan-limit-box">
                <p>Você usou seus <strong>{FREE_MONTHLY_SCANS} escaneamentos grátis</strong> deste mês. No Flux Plus, a leitura de comprovantes é ilimitada.</p>
                {onOpenPlus && (
                  <button type="button" className="primary-button" onClick={onOpenPlus}>
                    Conhecer o Flux Plus
                  </button>
                )}
              </div>
            )}
            <button type="button" className="text-button scan-back-link" onClick={() => setScanStep('closed')}>
              Voltar ao preenchimento manual
            </button>
          </>
        )}
      </div>
    )
  }

  return <form className="form" onSubmit={save}>
    {!transaction && (
      <div className="scan-entry-wrap">
        <button
          type="button"
          className="scan-entry-card"
          onClick={() => (remainingFreeScans > 0 ? setScanStep('pick') : onOpenPlus ? onOpenPlus() : setScanStep('pick'))}
        >
          <span className="scan-entry-icon"><Icon name="camera" size={19} /></span>
          <span className="scan-entry-copy">
            <strong>Escanear comprovante</strong>
            <small>
              {remainingFreeScans > 0
                ? `Foto, print de Pix ou PDF · ${remainingFreeScans} ${remainingFreeScans === 1 ? 'grátis' : 'grátis'} no mês`
                : 'Limite grátis atingido · Liberar no Flux Plus'}
            </small>
          </span>
          <Icon name="chevron" size={18} />
        </button>
        {scannedNotice ? (
          <p className="scan-filled-note" role="status"><Icon name="check" size={14} />{scannedNotice}</p>
        ) : (
          <span className="scan-divider">ou preencha manualmente</span>
        )}
      </div>
    )}
    <div className="type-toggle" role="group" aria-label="Tipo de movimentação">
      <button type="button" aria-pressed={!income} onClick={() => handleTypeChange('expense')}>Gasto</button>
      <button type="button" aria-pressed={income} onClick={() => handleTypeChange('income')}>Receita</button>
    </div>
    <label className="amount-field"><span>{income ? 'Valor da receita' : 'Valor da compra'}</span><div><b>R$</b><input name="amount" aria-label={income ? 'Valor da receita' : 'Valor da compra'} inputMode="decimal" value={amountValue} onChange={(e) => setAmountValue(e.target.value)} placeholder="0,00" required /></div></label>
    <div className="merchant-field">
      <label>
        <span>{income ? 'Descrição da receita' : 'Nome da compra'}</span>
        <input
          name="name"
          value={nameValue}
          onChange={(e) => setNameValue(e.target.value)}
          onFocus={() => setNameFocused(true)}
          onBlur={() => setNameFocused(false)}
          onKeyDown={(e) => { if (e.key === 'Escape' && showSuggestions) { e.stopPropagation(); setNameFocused(false) } }}
          placeholder={income ? 'Ex.: Salário ou Freelance' : 'Ex.: Uber, Spotify, Mercado'}
          autoComplete="off"
          required
          maxLength={70}
        />
      </label>
      {showSuggestions && (
        <ul className="merchant-suggestions" role="listbox" aria-label="Sugestões de empresas">
          {suggestions.map((item) => (
            <li key={item.domain}>
              <button
                type="button"
                className="merchant-suggestion"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pickSuggestion(item)}
              >
                <span className="merchant-suggestion-logo">
                  {item.logoUrl ? <img src={item.logoUrl} alt="" width={26} height={26} loading="lazy" decoding="async" /> : <Icon name="wallet" size={14} />}
                </span>
                <span className="merchant-suggestion-name">{item.label}</span>
                {item.category && <small>{item.category}</small>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
    <div className="field-grid">
      <label><span>Categoria</span><select key={type} name="category" aria-label="Categoria" value={categoryValue} onChange={(e) => setCategoryValue(e.target.value)}>{categoryOptions.map((name) => <option key={name}>{name}</option>)}</select></label>
      {income ? (
        <label>
          <span>Recebido via</span>
          <select
            name="paymentMethod"
            aria-label="Recebido via"
            value={paymentMethod === 'cash' ? 'cash' : 'pix'}
            onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
          >
            <option value="pix">Pix</option>
            <option value="cash">Dinheiro / Outros</option>
          </select>
        </label>
      ) : (
        <label>
          <span>Forma de pagamento</span>
          <select name="paymentMethod" aria-label="Forma de pagamento" value={paymentMethod} onChange={(e) => handleMethodChange(e.target.value as PaymentMethod)}>
            {(['pix', 'cash', 'debit', 'credit'] as PaymentMethod[]).map((method) => (
              <option key={method} value={method}>{PAYMENT_METHOD_LABELS[method]}</option>
            ))}
          </select>
        </label>
      )}
    </div>
    {showCardSelect && (
      <label>
        <span>{paymentMethod === 'debit' ? 'Cartão de débito' : 'Cartão de crédito'}</span>
        <select name="cardId" aria-label="Cartão" value={cardId} onChange={(e) => setCardId(e.target.value)}>
          <option value="">{paymentMethod === 'debit' ? 'Débito (sem cartão cadastrado)' : 'Crédito (sem cartão cadastrado)'}</option>
          {matchingCards.map((card) => <option key={card.id} value={card.id}>{card.name} •• {card.end}</option>)}
        </select>
      </label>
    )}
    <label><span>{income ? 'Data da receita' : 'Data da compra'}</span><input type="date" name="date" value={dateValue} onChange={(e) => setDateValue(e.target.value)} max={today()} required /></label>
    <FormError text={error} />
    <button className="primary-button">Salvar {transaction ? 'alterações' : income ? 'receita' : 'gasto'}<Icon name="check" /></button>
  </form>
}
export function BalanceForm({ value, onSave }: { value: number; onSave: (value: number) => void }) {
  const [error, setError] = useState('')
  return <form className="form" onSubmit={(event) => {
    event.preventDefault()
    const amount = cents(numberValue(get(new FormData(event.currentTarget), 'amount')))
    if (!Number.isFinite(amount) || amount < 0 || amount > 1_000_000_000) return setError('Informe um saldo inicial válido, a partir de zero.')
    onSave(amount)
  }}>
    <p className="helper-text">Defina o saldo base da sua conta. Receitas somam e gastos ou valores guardados em metas são descontados automaticamente.</p>
    <label className="amount-field"><span>Saldo inicial (R$)</span><div><b>R$</b><input name="amount" aria-label="Saldo inicial" inputMode="decimal" defaultValue={value.toFixed(2).replace('.', ',')} required /></div></label>
    <FormError text={error} /><button className="primary-button">Salvar saldo inicial<Icon name="check" /></button>
  </form>
}
export function CardForm({ card, onSave, onDelete }: { card?: Card; onSave: (card: Card) => void; onDelete?: () => void }) {
  const [cardType, setCardType] = useState<CardType>(() => (card && isDebitCard(card) ? 'debit' : 'credit'))
  const [nameValue, setNameValue] = useState<string>(() => card?.name || '')
  const initialIsOtherBank = Boolean(card?.bank && !BANK_CATALOG.some((b) => b.name === card.bank))
  const [selectedBank, setSelectedBank] = useState<string>(() => card?.bank || '')
  const [otherBankMode, setOtherBankMode] = useState<boolean>(initialIsOtherBank)
  const [otherBankName, setOtherBankName] = useState<string>(() => (initialIsOtherBank ? (card?.bank || '') : ''))
  const [otherBankFocused, setOtherBankFocused] = useState(false)
  const [tone, setTone] = useState<CardTone>(() => card?.tone || 'gradient')
  const [customColor, setCustomColor] = useState<string>(() => card?.customColor || '#facc15')
  const [brand, setBrand] = useState<CardBrand>(() => card?.brand || 'none')
  const [error, setError] = useState('')
  const debit = cardType === 'debit'

  const bankSuggestions = otherBankMode && otherBankFocused ? searchBankSuggestions(otherBankName, 5) : []
  const showBankSuggestions = bankSuggestions.length > 0 && !(bankSuggestions.length === 1 && bankSuggestions[0].name.toLowerCase() === otherBankName.trim().toLowerCase())

  const pickOtherBankSuggestion = (item: BankSuggestion) => {
    const prev = otherBankName.trim()
    setOtherBankName(item.name)
    if (!nameValue.trim() || nameValue.trim() === prev || BANK_CATALOG.some((b) => b.name === nameValue.trim())) {
      setNameValue(item.name)
    }
    setTone(item.defaultTone)
    setOtherBankFocused(false)
  }

  const isAutoFilledBankName = (value: string) => {
    const trimmed = value.trim()
    if (!trimmed) return true
    return BANK_CATALOG.some((b) => b.name === trimmed) || (otherBankName.trim() !== '' && trimmed === otherBankName.trim())
  }

  const selectBank = (entry: BankEntry) => {
    setOtherBankMode(false)
    if (selectedBank === entry.name) {
      if (nameValue.trim() === entry.name) setNameValue('')
      setSelectedBank('')
      return
    }
    if (isAutoFilledBankName(nameValue)) {
      setNameValue(entry.name)
    }
    setSelectedBank(entry.name)
    setTone(entry.defaultTone)
  }

  const toggleOtherBank = () => {
    if (otherBankMode) {
      setOtherBankMode(false)
      if (otherBankName.trim() && nameValue.trim() === otherBankName.trim()) setNameValue('')
      setOtherBankName('')
      setSelectedBank('')
      return
    }
    if (BANK_CATALOG.some((b) => b.name === nameValue.trim())) {
      setNameValue('')
    }
    setSelectedBank('')
    setOtherBankMode(true)
  }

  const resolvedBank = otherBankMode ? otherBankName.trim() : selectedBank

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const cleanName = nameValue.trim()
    if (!cleanName) return setError('Informe um apelido para o cartão.')
    if (!/^\d{4}$/.test(get(fields, 'end'))) return setError('O final precisa ter exatamente 4 números.')
    if (debit) {
      onSave({
        id: card?.id || crypto.randomUUID(),
        type: 'debit',
        name: cleanName,
        end: get(fields, 'end'),
        limit: 0,
        bill: 0,
        due: 1,
        tone,
        customColor: tone === 'custom' ? customColor : undefined,
        bank: resolvedBank || undefined,
        brand,
      })
      return
    }
    const limit = cents(numberValue(get(fields, 'limit'))), bill = cents(numberValue(get(fields, 'bill')))
    if (!validAmount(limit)) return setError('Informe um limite maior que zero.')
    if (!Number.isFinite(bill) || bill < 0 || bill > 1e9) return setError('Informe uma fatura válida, a partir de zero.')
    onSave({
      id: card?.id || crypto.randomUUID(),
      type: 'credit',
      name: cleanName,
      end: get(fields, 'end'),
      limit,
      bill,
      due: Number(get(fields, 'due')),
      tone,
      bank: resolvedBank || undefined,
      brand,
    })
  }
  return <form className="form" onSubmit={save}>
    <div className="type-toggle" role="group" aria-label="Tipo de cartão">
      <button type="button" aria-pressed={!debit} onClick={() => { setCardType('credit'); setError('') }}>Crédito</button>
      <button type="button" aria-pressed={debit} onClick={() => { setCardType('debit'); setError('') }}>Débito</button>
    </div>
    <p className="helper-text">
      {debit
        ? 'Cartões de débito não possuem fatura nem limite de crédito: seus gastos abatem direto do saldo.'
        : 'Registre os dados manualmente. Não precisamos do número completo nem do código de segurança.'}
    </p>
    <div className="card-picker-group">
      <span className="card-picker-label">Banco ou instituição <small>(opcional)</small></span>
      <div className="bank-chip-grid" role="group" aria-label="Escolher banco">
        {BANK_CATALOG.map((entry) => {
          const logoUrl = getBankLogoUrl(entry.name, 48)
          const active = !otherBankMode && selectedBank === entry.name
          return (
            <button
              key={entry.id}
              type="button"
              className={`bank-chip${active ? ' active' : ''}`}
              aria-pressed={active}
              onClick={() => selectBank(entry)}
            >
              {logoUrl && <img src={logoUrl} alt="" width={18} height={18} loading="lazy" decoding="async" />}
              <span>{entry.name}</span>
            </button>
          )
        })}
        <button
          type="button"
          className={`bank-chip${otherBankMode ? ' active' : ''}`}
          aria-pressed={otherBankMode}
          onClick={toggleOtherBank}
        >
          <span>Outro</span>
        </button>
      </div>
      {otherBankMode && (
        <div className="merchant-field other-bank-field">
          <label>
            <span>Nome do banco ou instituição</span>
            <input
              value={otherBankName}
              onChange={(e) => {
                const prev = otherBankName.trim()
                const next = e.target.value
                setOtherBankName(next)
                if (!nameValue.trim() || nameValue.trim() === prev) {
                  setNameValue(next)
                }
              }}
              onFocus={() => setOtherBankFocused(true)}
              onBlur={() => setOtherBankFocused(false)}
              onKeyDown={(e) => { if (e.key === 'Escape' && showBankSuggestions) { e.stopPropagation(); setOtherBankFocused(false) } }}
              placeholder="Ex.: Sicredi, PagBank, Neon, Nomad"
              autoComplete="off"
              maxLength={32}
            />
          </label>
          {showBankSuggestions && (
            <ul className="merchant-suggestions" role="listbox" aria-label="Sugestões de bancos">
              {bankSuggestions.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="merchant-suggestion"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pickOtherBankSuggestion(item)}
                  >
                    <span className="merchant-suggestion-logo">
                      {item.logoUrl ? <img src={item.logoUrl} alt="" width={26} height={26} loading="lazy" decoding="async" /> : <Icon name="card" size={14} />}
                    </span>
                    <span className="merchant-suggestion-name">{item.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
    <label><span>Apelido</span><input name="name" value={nameValue} onChange={(e) => setNameValue(e.target.value)} placeholder={debit ? 'Ex.: Nubank Débito' : 'Ex.: Principal'} required maxLength={24} /></label>
    {debit ? (
      <label><span>Últimos 4 dígitos</span><input name="end" defaultValue={card?.end} inputMode="numeric" pattern="[0-9]{4}" maxLength={4} placeholder="0000" required /></label>
    ) : (
      <>
        <div className="field-grid"><label><span>Últimos 4 dígitos</span><input name="end" defaultValue={card?.end} inputMode="numeric" pattern="[0-9]{4}" maxLength={4} placeholder="0000" required /></label><label><span>Vence em quantos dias?</span><input type="number" name="due" defaultValue={card?.due ?? 8} min={1} max={31} required /></label></div>
        <div className="field-grid"><label><span>Limite total (R$)</span><input name="limit" defaultValue={card?.limit || ''} inputMode="decimal" placeholder="3.000,00" required /></label><label><span>Fatura atual (R$)</span><input name="bill" defaultValue={card?.bill ?? 0} inputMode="decimal" required /></label></div>
      </>
    )}
    <div className="card-picker-group">
      <span className="card-picker-label">Cor do cartão</span>
      <div className="color-swatch-row" role="group" aria-label="Cor do cartão">
        {CARD_TONE_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`color-swatch${tone === option.value ? ' active' : ''}`}
            aria-label={option.label}
            title={option.label}
            aria-pressed={tone === option.value}
            style={{ background: option.swatch }}
            onClick={() => setTone(option.value)}
          />
        ))}
        <label
          className={`color-swatch color-swatch--custom${tone === 'custom' ? ' active' : ''}`}
          title="Escolher outra cor"
          aria-label="Escolher outra cor"
          style={tone === 'custom' ? { background: customColor } : undefined}
        >
          <input
            type="color"
            value={customColor}
            onChange={(e) => {
              setCustomColor(e.target.value)
              setTone('custom')
            }}
          />
          <span aria-hidden="true">+</span>
        </label>
      </div>
    </div>
    <div className="card-picker-group">
      <span className="card-picker-label">Bandeira <small>(opcional)</small></span>
      <div className="brand-pill-row" role="group" aria-label="Bandeira do cartão">
        {CARD_BRAND_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`brand-pill${brand === option.value ? ' active' : ''}`}
            aria-pressed={brand === option.value}
            onClick={() => setBrand(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
    <FormError text={error} />
    <button className="primary-button">Salvar {card ? 'alterações' : 'cartão'}<Icon name="check" /></button>
    {card && onDelete && <button className="danger-button form-danger-button" type="button" onClick={onDelete}><Icon name="trash" size={16} />Excluir cartão</button>}
  </form>
}
export function GoalForm({ goal, onSave, onDelete }: { goal?: Goal; onSave: (goal: Goal) => void; onDelete?: () => void }) {
  const [error, setError] = useState('')
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const name = get(fields, 'name')
    const target = cents(numberValue(get(fields, 'target')))
    const saved = goal ? cents(numberValue(get(fields, 'saved'))) : 0
    if (!name) return setError('Dê um nome ao objetivo.')
    if (!validAmount(target)) return setError('Defina um valor alvo maior que zero.')
    if (!Number.isFinite(saved) || saved < 0 || saved > 1_000_000_000) return setError('Informe um valor guardado válido, a partir de zero.')
    if (saved > target) return setError('O valor guardado não pode ser maior que o valor alvo.')
    onSave({ id: goal?.id || crypto.randomUUID(), name, target, saved, date: get(fields, 'date') })
  }
  return <form className="form" onSubmit={save}>
    <p className="helper-text">{goal ? 'Atualize o nome, valor alvo, valor guardado ou a data da sua meta.' : 'Uma conquista começa com um destino. Depois você guarda no seu ritmo.'}</p>
    <label><span>Nome do objetivo</span><input name="name" defaultValue={goal?.name} placeholder="Ex.: Viagem ao Japão" required maxLength={60} /></label>
    <label className="amount-field"><span>Quanto quer guardar?</span><div><b>R$</b><input name="target" aria-label="Valor alvo" inputMode="decimal" defaultValue={goal?.target.toFixed(2).replace('.', ',')} placeholder="0,00" required /></div></label>
    {goal && <label><span>Já guardado (R$)</span><input name="saved" aria-label="Valor já guardado" inputMode="decimal" defaultValue={goal.saved.toFixed(2).replace('.', ',')} required /></label>}
    <label><span>Data desejada (opcional)</span><input name="date" type="date" defaultValue={goal?.date || ''} min={goal ? undefined : today()} /></label>
    <FormError text={error} />
    <button className="primary-button">{goal ? 'Salvar alterações' : 'Criar meta'}<Icon name={goal ? 'check' : 'target'} /></button>
    {goal && onDelete && <button className="danger-button form-danger-button" type="button" onClick={onDelete}><Icon name="trash" size={16} />Excluir meta</button>}
  </form>
}
export function SaveForm({ goal, balance, onSave }: { goal: Goal; balance: number; onSave: (amount: number) => void }) {
  const [error, setError] = useState('')
  return <form className="form" onSubmit={(event) => {
    event.preventDefault()
    const amount = cents(numberValue(get(new FormData(event.currentTarget), 'amount')))
    if (!validAmount(amount)) return setError('Digite um valor maior que zero.')
    if (amount > balance) return setError('Esse valor ultrapassa seu saldo disponível.')
    if (amount > cents(goal.target - goal.saved)) return setError(`Faltam apenas ${money(cents(goal.target - goal.saved))} para concluir esta meta.`)
    onSave(amount)
  }}>
    <p className="helper-text">Para <strong>{goal.name}</strong>. Esse valor sai do saldo disponível, mas não conta como gasto do mês.</p>
    <label className="amount-field"><span>Quanto vai guardar?</span><div><b>R$</b><input name="amount" aria-label="Valor a guardar" inputMode="decimal" defaultValue={Math.min(500, Math.max(0, cents(goal.target - goal.saved)))} required /></div></label>
    <p className="helper-text">Saldo disponível: {money(balance)}</p><FormError text={error} /><button className="primary-button">Confirmar valor<Icon name="check" /></button>
  </form>
}
export function BudgetForm({
  name,
  value,
  isCustom = false,
  existingCategories = [],
  onSave,
  onDelete,
}: {
  name: string
  value: number
  isCustom?: boolean
  existingCategories?: string[]
  onSave: (value: number, newName?: string) => void
  onDelete?: () => void
}) {
  const [error, setError] = useState('')
  return <form className="form" onSubmit={(event) => {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const amount = cents(numberValue(get(fields, 'amount')))
    if (!validAmount(amount)) return setError('Informe um teto maior que zero.')
    if (isCustom) {
      const nextName = get(fields, 'categoryName')
      if (!nextName) return setError('Informe um nome para a categoria.')
      if (nextName.toLowerCase() !== name.toLowerCase() && existingCategories.some((c) => c.toLowerCase() === nextName.toLowerCase())) {
        return setError('Já existe uma categoria com esse nome.')
      }
      onSave(amount, nextName)
      return
    }
    onSave(amount)
  }}>
    <p className="helper-text">Defina o máximo que pretende gastar em <strong>{name}</strong>. Os gastos já registrados continuam iguais.</p>
    {isCustom && <label><span>Nome da categoria</span><input name="categoryName" defaultValue={name} required maxLength={30} placeholder="Ex.: Pets" /></label>}
    <label className="amount-field"><span>Teto (R$)</span><div><b>R$</b><input name="amount" aria-label="Teto" inputMode="decimal" defaultValue={value} required /></div></label>
    <FormError text={error} />
    <button className="primary-button">Salvar teto<Icon name="check" /></button>
    {isCustom && onDelete && <button className="danger-button form-danger-button" type="button" onClick={onDelete}><Icon name="trash" size={16} />Excluir categoria</button>}
  </form>
}
export function CategoryForm({ existingCategories, onSave }: { existingCategories: string[]; onSave: (name: string, limit: number) => void }) {
  const [error, setError] = useState('')
  return <form className="form" onSubmit={(event) => {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const name = get(fields, 'name')
    const limit = cents(numberValue(get(fields, 'limit')))
    if (!name) return setError('Dê um nome à nova categoria.')
    if (existingCategories.some((c) => c.toLowerCase() === name.toLowerCase())) return setError('Já existe uma categoria com esse nome.')
    if (!validAmount(limit)) return setError('Informe um teto mensal maior que zero.')
    onSave(name, limit)
  }}>
    <p className="helper-text">Crie uma categoria do seu jeito para organizar limites e acompanhar gastos separadamente.</p>
    <label><span>Nome da categoria</span><input name="name" placeholder="Ex.: Pets, Saúde, Educação" required maxLength={30} /></label>
    <label className="amount-field"><span>Teto mensal (R$)</span><div><b>R$</b><input name="limit" aria-label="Teto mensal" inputMode="decimal" placeholder="300,00" required /></div></label>
    <FormError text={error} /><button className="primary-button">Criar categoria<Icon name="check" /></button>
  </form>
}
