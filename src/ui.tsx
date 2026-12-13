import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowRight, Bell, Calendar, Camera, Car, Check, ChevronRight, CreditCard,
  Eye, EyeOff, FileText, Home, Monitor, Moon, Pencil, Plus, Repeat, Send,
  ShoppingBag, SlidersHorizontal, Sparkles, Sun, Target, Trash2, Upload, Wallet, X,
  type LucideIcon,
} from 'lucide-react'
import type { IconName } from './finance'

const LUCIDE_ICONS: Record<IconName, LucideIcon> = {
  plus: Plus,
  card: CreditCard,
  target: Target,
  file: FileText,
  eye: Eye,
  eyeOff: EyeOff,
  home: Home,
  arrow: ArrowRight,
  close: X,
  market: ShoppingBag,
  repeat: Repeat,
  car: Car,
  wallet: Wallet,
  spark: Sparkles,
  trash: Trash2,
  edit: Pencil,
  chevron: ChevronRight,
  send: Send,
  camera: Camera,
  upload: Upload,
  calendar: Calendar,
  check: Check,
  moon: Moon,
  sun: Sun,
  monitor: Monitor,
  bell: Bell,
  tune: SlidersHorizontal,
}

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const LucideComponent = LUCIDE_ICONS[name]
  return <LucideComponent size={size} strokeWidth={1.75} aria-hidden="true" />
}
export type BrandTone = 'auto' | 'black' | 'white' | 'mist' | 'blue' | 'pear'

const BRAND_TONE_HEX: Record<Exclude<BrandTone, 'auto'>, string> = {
  black: '#121212',
  white: '#FBFBF8',
  mist: '#DBE3E9',
  blue: '#6AA6DA',
  pear: '#E1E5AC',
}

export function Brand({
  showMark = true,
  variant = 'lockup',
  tone = 'auto',
  height = 22,
}: {
  showMark?: boolean
  variant?: 'lockup' | 'symbol'
  tone?: BrandTone
  height?: number
}) {
  const color = tone === 'auto' ? 'currentColor' : BRAND_TONE_HEX[tone]
  if (variant === 'symbol') {
    const width = Math.round((23.6796 / 23.741) * height * 100) / 100
    return (
      <span className="brand-mark brand-mark--symbol" style={{ color }} aria-label="Flux">
        <svg width={width} height={height} viewBox="0 0 23.6796 23.741" fill="none" aria-hidden="true">
          <path d="M23.103 8.23438C22.6486 8.76455 22.4123 9.13125 21.856 9.61775C19.8708 11.354 17.0463 11.843 14.5799 10.9207C13.2891 10.4379 12.0965 9.77629 10.7984 9.31641C9.11445 8.71732 7.02285 8.43572 5.24297 8.69939C3.03887 9.0259 1.32031 10.0802 0.000192642 11.8628C0.506834 12.6628 1.34512 13.3827 2.12969 13.8991C4.75273 15.5837 8.30469 15.3854 11.1049 14.3137C13.688 13.3251 15.3947 11.9466 18.3438 12.4673C20.3706 12.8253 21.9119 13.8554 23.1053 15.5177C23.8071 13.1778 23.9333 10.5646 23.103 8.23438Z" fill="currentColor" />
          <path d="M7.3111 17.5041C5.38962 17.3971 3.76696 17.7143 2.12224 18.7248C3.39157 20.568 5.29021 22.0389 7.35876 22.8779C10.3039 24.066 13.6019 24.026 16.5172 22.7666C18.5667 21.8803 20.0256 20.6274 21.3827 18.8861C19.1433 20.4053 16.7775 20.6613 14.2492 19.6777C13.0933 19.2281 12.0047 18.6299 10.834 18.211C9.68454 17.7994 8.52692 17.5852 7.3111 17.5041Z" fill="currentColor" />
          <path d="M12.1353 0.00402586C11.4357 -0.0140015 10.7359 0.0285378 10.0435 0.131174C7.48903 0.512678 5.12927 1.71953 3.32478 3.56756C2.85856 4.04571 2.5152 4.4766 2.12165 5.00885C2.48356 5.2425 2.8652 5.44391 3.26208 5.61076C5.08942 6.3828 7.09899 6.38307 9.02692 6.02789C9.94626 5.85854 10.7912 5.56278 11.6539 5.2116C13.0278 4.63932 14.3359 3.87522 15.8133 3.59705C17.3424 3.32092 18.9196 3.53817 20.317 4.21737C20.7244 4.41715 21.0341 4.61772 21.4062 4.87178C21.103 4.51612 20.8686 4.18961 20.5402 3.83867C18.257 1.39875 15.4443 0.14762 12.1353 0.00402586Z" fill="currentColor" />
          <path d="M21.2313 18.8006C20.8615 19.1126 20.3545 19.411 19.7661 19.6411C19.2395 19.8471 18.7238 19.9686 18.2748 20.0073C19.3638 19.5957 20.1554 18.679 20.2816 17.5859C20.4621 18.0943 20.7995 18.5213 21.2313 18.8006Z" fill="currentColor" />
          <path d="M21.2313 4.9514C20.8615 4.63934 20.3545 4.34098 19.7661 4.11083C19.2395 3.90488 18.7238 3.78337 18.2748 3.74461C19.3638 4.15623 20.1554 5.07295 20.2816 6.16602C20.4621 5.65763 20.7995 5.23066 21.2313 4.9514Z" fill="currentColor" />
        </svg>
      </span>
    )
  }
  if (!showMark) {
    return <span className="brand-mark" style={{ color }}>flux</span>
  }
  const width = Math.round((76.125 / 23.741) * height * 100) / 100
  return (
    <span className="brand-mark" style={{ color }} aria-label="Flux">
      <svg width={width} height={height} viewBox="0 0 76.125 23.741" fill="none" aria-hidden="true">
        <path d="M34.2234 19.001V10.937H32.2314V8.39297L35.5914 8.53697V8.08097C35.0314 7.95297 34.5674 7.75297 34.1994 7.48097C33.8474 7.19297 33.5914 6.84897 33.4314 6.44897C33.2714 6.04897 33.1914 5.62497 33.1914 5.17697C33.1914 4.48897 33.3674 3.89697 33.7194 3.40097C34.0714 2.88897 34.5674 2.49697 35.2074 2.22497C35.8474 1.93697 36.5994 1.79297 37.4634 1.79297C38.1994 1.79297 38.8634 1.88897 39.4554 2.08097C40.0634 2.25697 40.5514 2.48097 40.9194 2.75297L40.7034 5.87297C40.3194 5.60097 39.8874 5.37697 39.4074 5.20097C38.9274 5.02497 38.4714 4.93697 38.0394 4.93697C37.5594 4.93697 37.1594 5.06497 36.8394 5.32097C36.5354 5.57697 36.3834 5.99297 36.3834 6.56897C36.3834 6.96897 36.4634 7.28897 36.6234 7.52897C36.7994 7.75297 37.0074 7.92097 37.2474 8.03297C37.5034 8.12897 37.7514 8.19297 37.9914 8.22497H40.8714V10.937H37.5834V19.001H34.2234Z" fill="currentColor" />
        <path d="M42.8494 19.001V1.84097H46.2574V19.001H42.8494Z" fill="currentColor" />
        <path d="M53.7073 19.337C52.2353 19.337 51.1233 18.841 50.3713 17.849C49.6353 16.841 49.2673 15.313 49.2673 13.265V6.40097H52.7233V12.833C52.7233 14.065 52.9073 14.985 53.2753 15.593C53.6433 16.185 54.2033 16.481 54.9553 16.481C55.4033 16.481 55.7953 16.369 56.1313 16.145C56.4673 15.921 56.7553 15.609 56.9953 15.209C57.2353 14.809 57.4113 14.337 57.5233 13.793C57.6513 13.249 57.7233 12.665 57.7393 12.041V6.40097H61.1953V19.001H58.4113L58.3873 15.065H57.9553C57.7153 16.057 57.4113 16.873 57.0433 17.513C56.6913 18.137 56.2353 18.601 55.6753 18.905C55.1313 19.193 54.4753 19.337 53.7073 19.337Z" fill="currentColor" />
        <path d="M63.117 19.001L67.293 12.689L63.117 6.40097H67.101L69.405 11.153H69.813L72.117 6.40097H76.077L71.901 12.689L76.125 19.001H72.165L69.813 14.225H69.405L67.101 19.001H63.117Z" fill="currentColor" />
        <path d="M23.1028 8.23438C22.6484 8.76455 22.4121 9.13125 21.8558 9.61775C19.8706 11.354 17.0461 11.843 14.5797 10.9207C13.2889 10.4379 12.0963 9.77629 10.7982 9.31641C9.11426 8.71732 7.02266 8.43572 5.24277 8.69939C3.03867 9.0259 1.32012 10.0802 0 11.8628C0.506641 12.6628 1.34492 13.3827 2.12949 13.8991C4.75254 15.5837 8.30449 15.3854 11.1047 14.3137C13.6878 13.3251 15.3945 11.9466 18.3437 12.4673C20.3704 12.8253 21.9117 13.8554 23.1051 15.5177C23.8069 13.1778 23.9331 10.5646 23.1028 8.23438Z" fill="currentColor" />
        <path d="M7.31091 17.5041C5.38943 17.3971 3.76677 17.7143 2.12204 18.7248C3.39138 20.568 5.29001 22.0389 7.35857 22.8779C10.3037 24.066 13.6017 24.026 16.517 22.7666C18.5665 21.8803 20.0254 20.6274 21.3826 18.8861C19.1431 20.4053 16.7773 20.6613 14.249 19.6777C13.0931 19.2281 12.0045 18.6299 10.8338 18.211C9.68435 17.7994 8.52673 17.5852 7.31091 17.5041Z" fill="currentColor" />
        <path d="M12.1351 0.00402586C11.4355 -0.0140015 10.7357 0.0285378 10.0433 0.131174C7.48884 0.512678 5.12908 1.71953 3.32458 3.56756C2.85837 4.04571 2.51501 4.4766 2.12146 5.00885C2.48337 5.2425 2.86501 5.44391 3.26189 5.61076C5.08923 6.3828 7.0988 6.38307 9.02673 6.02789C9.94607 5.85854 10.791 5.56278 11.6537 5.2116C13.0276 4.63932 14.3358 3.87522 15.8132 3.59705C17.3422 3.32092 18.9194 3.53817 20.3168 4.21737C20.7243 4.41715 21.0339 4.61772 21.406 4.87178C21.1028 4.51612 20.8684 4.18961 20.54 3.83867C18.2568 1.39875 15.4441 0.14762 12.1351 0.00402586Z" fill="currentColor" />
        <path d="M21.2311 18.8006C20.8613 19.1126 20.3544 19.411 19.7659 19.6411C19.2393 19.8471 18.7236 19.9686 18.2746 20.0073C19.3636 19.5957 20.1552 18.679 20.2814 17.5859C20.4619 18.0943 20.7993 18.5213 21.2311 18.8006Z" fill="currentColor" />
        <path d="M21.2311 4.9514C20.8613 4.63934 20.3544 4.34098 19.7659 4.11083C19.2393 3.90488 18.7236 3.78337 18.2746 3.74461C19.3636 4.15623 20.1552 5.07295 20.2814 6.16602C20.4619 5.65763 20.7993 5.23066 21.2311 4.9514Z" fill="currentColor" />
      </svg>
    </span>
  )
}
export function Avatar({ name, src, alt = '' }: { name?: string; src?: string; alt?: string }) {
  const [failed, setFailed] = useState(false)
  useEffect(() => { setFailed(false) }, [src])
  if (src && !failed) return <img src={src} alt={alt} onError={() => setFailed(true)} />
  const initial = (name || '').trim().charAt(0).toUpperCase() || 'F'
  return <span className="avatar-initial" aria-label={alt || undefined} aria-hidden={alt ? undefined : true}>{initial}</span>
}
export function SplashScreen({ message = 'Preparando seu espaço Flux…' }: { message?: string }) {
  return <div className="splash-screen" role="status" aria-live="polite">
    <div className="splash-content">
      <div className="splash-badge"><Brand height={36} /></div>
      <div className="splash-bar" aria-hidden="true"><span /></div>
      <p>{message}</p>
    </div>
  </div>
}
export function AccessTransition() {
  return (
    <div className="access-transition" aria-hidden="true">
      <div className="access-transition-aura" />
      <div className="access-transition-mark">
        <Brand height={38} />
      </div>
    </div>
  )
}
export function PageHeader({ title, onBack, action }: { title: string; onBack: () => void; action?: ReactNode }) {
  return <header className="page-header"><button className="icon-button" onClick={onBack} aria-label="Voltar"><Icon name="arrow" /></button><h1 tabIndex={-1}>{title}</h1>{action ?? <span />}</header>
}
export function Progress({ value, tone = 'lime', label = 'Progresso' }: { value: number; tone?: string; label?: string }) {
  return <div className="progress" role="progressbar" aria-label={label} aria-valuenow={Math.min(100, Math.max(0, value))} aria-valuemin={0} aria-valuemax={100}><span className={tone} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></div>
}
export function Empty({ icon = 'wallet', title, children }: { icon?: IconName; title: string; children?: ReactNode }) {
  return <div className="empty-state"><span className="row-icon"><Icon name={icon} size={25} /></span><h3>{title}</h3>{children}</div>
}
export function SuccessState({
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
  icon = 'check',
}: {
  title: string
  description: ReactNode
  actionLabel: string
  onAction: () => void
  secondaryLabel?: string
  onSecondary?: () => void
  icon?: IconName
}) {
  return (
    <div className="auth-confirmation" role="status" aria-live="polite">
      <span className="auth-confirmation-icon"><Icon name={icon} size={22} /></span>
      <h3>{title}</h3>
      <p>{description}</p>
      <div className="success-state-actions">
        <button type="button" className="primary-button" onClick={onAction}>
          {actionLabel}
          <Icon name="arrow" size={18} />
        </button>
        {secondaryLabel && onSecondary && (
          <button type="button" className="secondary-button" onClick={onSecondary}>
            {secondaryLabel}
          </button>
        )}
      </div>
    </div>
  )
}
export type ToastTone = 'success' | 'error'
export function Toast({ message, tone = 'success', onClose }: { message: string; tone?: ToastTone; onClose?: () => void }) {
  return (
    <div className={`toast toast--${tone}`} role={tone === 'error' ? 'alert' : 'status'} aria-live="polite">
      <span className="toast-icon" aria-hidden="true">
        <Icon name={tone === 'error' ? 'close' : 'check'} size={15} />
      </span>
      <span className="toast-message">{message}</span>
      {onClose && (
        <button type="button" className="toast-close" onClick={onClose} aria-label="Fechar aviso">
          <Icon name="close" size={14} />
        </button>
      )}
    </div>
  )
}
export function Sheet({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const closeRef = useRef(close)
  closeRef.current = close
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    ref.current?.querySelector<HTMLElement>('input, select, button')?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); closeRef.current(); return }
      if (event.key !== 'Tab') return
      const nodes = ref.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex="0"]')
      if (!nodes?.length) return
      const first = nodes[0], last = nodes[nodes.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', onKey); previous?.focus() }
  }, [])
  return createPortal(
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && close()}><section ref={ref} className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><div className="sheet-handle" /><div className="sheet-header"><h2 id="sheet-title">{title}</h2><button onClick={close} aria-label="Fechar"><Icon name="close" /></button></div>{children}</section></div>,
    document.body,
  )
}
