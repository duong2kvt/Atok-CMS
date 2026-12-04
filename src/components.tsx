import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useT, type Lang } from './i18n'
import { DE_IMAGES, LV_BADGES, LV_RIGHT } from './data'

import logo from './assets/logo.svg'
import icChart from './assets/chart.svg'
import icQuestion from './assets/question.svg'
import icArrowDown from './assets/arrowDown.svg'
import icVideo from './assets/video.svg'
import icBox from './assets/box.svg'
import icUser from './assets/user.svg'
import icBanner from './assets/banner.svg'
import icJoystick from './assets/joystick.svg'
import icTransaction from './assets/transaction.svg'
import icCollect from './assets/collect.svg'
import icWallet from './assets/wallet.svg'
import icSettings from './assets/settings.svg'
import icReferral from './assets/referral.svg'
import icCoins from './assets/coins.svg'
import icNoti from './assets/noti.svg'
import icArrowLeft from './assets/arrowLeft.svg'
import icEarth from './assets/earth.svg'
import icExit from './assets/exit.svg'
import icClose from './assets/close.svg'
import icCheck from './assets/check.svg'
import icDeleteCircle from './assets/deleteCircle.svg'
import icClearInput from './assets/clearInput.svg'
import icDdArrow from './assets/ddArrow.svg'
import subtract from './assets/subtract.svg'
import symbol from './assets/symbol.svg'
import deLogo from './assets/deLogo.svg'
import icCalendar from './assets/calendar.svg'
import icDblLeft from './assets/dblLeft.svg'
import icDblRight from './assets/dblRight.svg'
import icPickLeft from './assets/pickLeft.svg'
import icPickRight from './assets/pickRight.svg'
import icClockBlue from './assets/clockBlue.svg'

/* ───────────────────────── Sidebar ───────────────────────── */

const NAV: { label: string; icon: string; caret?: boolean; active?: boolean }[] = [
  { label: 'Dashboard', icon: icChart },
  { label: 'Quiz Management', icon: icQuestion, caret: true },
  { label: 'Ads Management', icon: icVideo },
  { label: 'Digital Edition', icon: icBox, active: true },
  { label: 'Account', icon: icUser, caret: true },
  { label: 'Banner', icon: icBanner, caret: true },
  { label: 'Games', icon: icJoystick, caret: true },
  { label: 'Transactions', icon: icTransaction },
  { label: 'Collect Token', icon: icCollect },
  { label: 'Balance', icon: icWallet },
  { label: 'Configurations', icon: icSettings },
  { label: 'Referral', icon: icReferral },
  { label: 'Top up', icon: icCoins },
  { label: 'Announcements', icon: icNoti },
]

export function Sidebar({
  collapsed,
  onToggle,
  onDisabled,
}: {
  collapsed: boolean
  onToggle: () => void
  onDisabled: () => void
}) {
  const t = useT()
  return (
    <aside className={'sidebar' + (collapsed ? ' is-collapsed' : '')}>
      <div className="sidebar__top">
        <div className="sidebar__logo">
          <img src={logo} width={92} height={32} alt="Atok" />
        </div>
        <nav className="sidebar__list">
          {NAV.map((n) => (
            <button
              key={n.label}
              className={'side-item' + (n.active ? ' is-active' : '')}
              title={collapsed ? t(n.label) : undefined}
              onClick={n.active ? undefined : onDisabled}
            >
              <img className={'side-item__icon' + (n.active ? ' is-dark' : '')} src={n.active ? icBox : n.icon} alt="" />
              <span className="side-item__label">{t(n.label)}</span>
              {n.caret && <img className="side-item__caret" src={icArrowDown} alt="" />}
            </button>
          ))}
        </nav>
      </div>
      <button className="sidebar__toggle" onClick={onToggle} aria-label="Toggle sidebar">
        <img src={icArrowLeft} alt="" />
      </button>
    </aside>
  )
}

/* ───────────────────────── Flyout helper ───────────────────────── */

function useOutside(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close()
    }
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('mousedown', h)
    document.addEventListener('keydown', k)
    return () => {
      document.removeEventListener('mousedown', h)
      document.removeEventListener('keydown', k)
    }
  }, [open, close])
  return ref
}

/* ───────────────────────── Top bar ───────────────────────── */

export function TopBar({
  lang,
  setLang,
  onReset,
  onSkip,
  canSkip,
}: {
  lang: Lang
  setLang: (l: Lang) => void
  onReset: () => void
  onSkip: () => void
  canSkip: boolean
}) {
  const t = useT()
  const [menu, setMenu] = useState<'none' | 'account' | 'lang'>('none')
  const close = () => setMenu('none')
  const ref = useOutside(menu !== 'none', close)
  return (
    <header className="topbar">
      <h1 className="topbar__title">{t('Digital Edition')}</h1>
      <div className="topbar__right" ref={ref}>
        <div className="topbar__group">
          <button className="topbar__account" onClick={() => setMenu(menu === 'account' ? 'none' : 'account')}>
            <span className="avatar" />
            <span className="topbar__name">Atok Admin</span>
          </button>
          {menu === 'account' && (
            <div className="flyout flyout--account">
              <button
                className="flyout__item flyout__item--muted"
                onClick={() => {
                  close()
                  onReset()
                }}
              >
                {t('Reset demo data')}
              </button>
              {canSkip && (
                <button
                  className="flyout__item flyout__item--muted"
                  onClick={() => {
                    close()
                    onSkip()
                  }}
                >
                  {t('Skip countdown (demo)')}
                </button>
              )}
              <button className="flyout__logout" onClick={close}>
                <img src={icExit} alt="" />
                {t('Logout')}
              </button>
            </div>
          )}
        </div>
        <div className="topbar__group">
          <button className="topbar__lang" onClick={() => setMenu(menu === 'lang' ? 'none' : 'lang')}>
            <img src={icEarth} width={32} height={32} alt="" />
            <span>{lang.toUpperCase()}</span>
          </button>
          {menu === 'lang' && (
            <div className="flyout flyout--lang">
              {(['en', 'vi'] as Lang[]).map((l) => (
                <button
                  key={l}
                  className={'flyout__item' + (lang === l ? ' is-selected' : '')}
                  onClick={() => {
                    setLang(l)
                    close()
                  }}
                >
                  {l === 'en' ? 'English' : 'Tiếng Việt'}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

/* ───────────────────────── Segmented tab ───────────────────────── */

export function Tabs<T extends string>({
  value,
  items,
  onChange,
}: {
  value: T
  items: { id: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div className="tabs" role="tablist">
      {items.map((it) => (
        <button
          key={it.id}
          role="tab"
          aria-selected={value === it.id}
          className={'tabs__item' + (value === it.id ? ' is-active' : '')}
          onClick={() => onChange(it.id)}
        >
          {it.label}
        </button>
      ))}
    </div>
  )
}

/* ───────────────────────── Dropdown ───────────────────────── */

export function Dropdown({
  value,
  options,
  onChange,
}: {
  value: number
  options: { value: number; label: string }[]
  onChange: (v: number) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useOutside(open, () => setOpen(false))
  const cur = options.find((o) => o.value === value)
  return (
    <div className="dropdown" ref={ref}>
      <button className={'dropdown__input' + (open ? ' is-open' : '')} onClick={() => setOpen(!open)}>
        <span>{cur?.label}</span>
        <img src={icDdArrow} alt="" />
      </button>
      {open && (
        <div className="flyout flyout--dropdown">
          {options.map((o) => (
            <button
              key={o.value}
              className={'flyout__item' + (o.value === value ? ' is-selected' : '')}
              onClick={() => {
                onChange(o.value)
                setOpen(false)
              }}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/* ───────────────────────── NFT thumbnail (table) ───────────────────────── */

export function NftThumb({ level, image }: { level: number; image?: string }) {
  return (
    <div className="nft">
      <img className="nft__frame" src={subtract} alt="" />
      <img className="nft__img" src={image || DE_IMAGES[level]} alt={`DE level ${level}`} />
      <div className="nft__badge">
        <img className="nft__lv" style={{ right: LV_RIGHT[level] + '%' }} src={LV_BADGES[level]} alt="" />
        <img className="nft__symbol" src={symbol} alt="" />
        <span className="nft__bar" />
      </div>
    </div>
  )
}

/* ───────────────────────── DE image (settings) ───────────────────────── */

export function DeImage({ level, image, children }: { level: number; image?: string; children?: ReactNode }) {
  return (
    <div className="de-image">
      <img className="de-image__img" src={image || DE_IMAGES[level]} alt={`DE level ${level}`} />
      <img className="de-image__logo" src={deLogo} alt="" />
      {children}
    </div>
  )
}

/* ───────────────────────── Field (input) ───────────────────────── */

export function Field({
  label,
  value,
  suffix,
  readOnly,
  muted,
  invalid,
  onChange,
  inputMode = 'decimal',
  autoFocus,
}: {
  label: string
  value: string
  suffix?: string
  readOnly?: boolean
  muted?: boolean
  invalid?: boolean
  onChange?: (v: string) => void
  inputMode?: 'decimal' | 'numeric'
  autoFocus?: boolean
}) {
  const [focus, setFocus] = useState(false)
  const ref = useRef<HTMLInputElement>(null)
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      <span
        className={
          'field__box' +
          (focus && !readOnly ? ' is-focus' : '') +
          (readOnly ? ' is-readonly' : '') +
          (muted ? ' is-muted' : '') +
          (invalid ? ' is-invalid' : '')
        }
      >
        <input
          ref={ref}
          className="field__input"
          value={value}
          readOnly={readOnly}
          tabIndex={readOnly ? -1 : 0}
          inputMode={inputMode}
          autoFocus={autoFocus}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          onChange={(e) => onChange?.(e.target.value.replace(/[^0-9.,]/g, ''))}
        />
        {suffix && <span className="field__suffix">{suffix}</span>}
        {focus && !readOnly && value !== '' && (
          <button
            type="button"
            className="field__clear"
            onMouseDown={(e) => {
              e.preventDefault()
              onChange?.('')
              ref.current?.focus()
            }}
            aria-label="Clear"
          >
            <img src={icClearInput} alt="" />
          </button>
        )}
      </span>
    </label>
  )
}

/* ───────────────────────── Modal + Drawer shells ───────────────────────── */

export function Modal({
  width,
  title,
  desc,
  onClose,
  children,
  overflowVisible,
}: {
  width: number
  title: string
  desc: string
  onClose: () => void
  children: ReactNode
  overflowVisible?: boolean
}) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={'modal' + (overflowVisible ? ' modal--visible' : '')} style={{ width }} role="dialog" aria-modal="true">
        <div className="modal__header">
          <h2 className="modal__title">{title}</h2>
          <p className="modal__desc">{desc}</p>
        </div>
        {children}
        <button className="modal__close" onClick={onClose} aria-label="Close">
          <img src={icClose} alt="" />
        </button>
      </div>
    </div>
  )
}

export function Drawer({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const t = useT()
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="overlay overlay--drawer" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="drawer" role="dialog" aria-modal="true">
        <div className="drawer__header">
          <button className="drawer__x" onClick={onClose} aria-label="Close">
            <img src={icClose} alt="" />
          </button>
          <span>{title}</span>
        </div>
        <div className="drawer__body">{children}</div>
        <div className="drawer__footer">
          <button className="btn btn--sm" onClick={onClose}>
            {t('Close')}
          </button>
        </div>
      </aside>
    </div>
  )
}

/* ───────────────────────── Toast ───────────────────────── */

export type ToastMsg = { id: number; kind: 'success' | 'error'; text: string }

export function Toasts({ items, dismiss }: { items: ToastMsg[]; dismiss: (id: number) => void }) {
  return (
    <div className="toasts">
      {items.map((m) => (
        <ToastItem key={m.id} msg={m} dismiss={dismiss} />
      ))}
    </div>
  )
}

function ToastItem({ msg, dismiss }: { msg: ToastMsg; dismiss: (id: number) => void }) {
  useEffect(() => {
    const id = setTimeout(() => dismiss(msg.id), 3200)
    return () => clearTimeout(id)
  }, [msg.id, dismiss])
  return (
    <div className={'toast toast--' + msg.kind} onClick={() => dismiss(msg.id)} role="status">
      <img src={msg.kind === 'success' ? icCheck : icDeleteCircle} width={20} height={20} alt="" />
      <span>{msg.text}</span>
      <i className="toast__bar" />
    </div>
  )
}

/* ───────────────────────── Date picker (UTC dates) ───────────────────────── */

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const ymd = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`

export function DatePicker({
  value,
  min,
  placeholder,
  onChange,
}: {
  value: string
  min: string
  placeholder: string
  onChange: (v: string) => void
}) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const base = value || min
  const [view, setView] = useState(() => ({ y: +base.slice(0, 4), m: +base.slice(5, 7) - 1 }))
  const ref = useOutside(open, () => setOpen(false))
  const move = (dm: number) =>
    setView((v) => {
      const d = new Date(Date.UTC(v.y, v.m + dm, 1))
      return { y: d.getUTCFullYear(), m: d.getUTCMonth() }
    })
  const first = new Date(Date.UTC(view.y, view.m, 1)).getUTCDay()
  const dim = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate()
  const prevDim = new Date(Date.UTC(view.y, view.m, 0)).getUTCDate()
  const cells: { y: number; m: number; d: number; out: boolean }[] = []
  for (let i = first - 1; i >= 0; i--) cells.push({ y: view.y, m: view.m - 1, d: prevDim - i, out: true })
  for (let d = 1; d <= dim; d++) cells.push({ y: view.y, m: view.m, d, out: false })
  let nd = 1
  while (cells.length % 7) cells.push({ y: view.y, m: view.m + 1, d: nd++, out: true })
  return (
    <div className="dp" ref={ref}>
      <button type="button" className={'dp__input' + (open ? ' is-open' : '')} onClick={() => setOpen(!open)}>
        <span className={value ? 'dp__value' : 'dp__ph'}>{value || placeholder}</span>
        <img src={icCalendar} width={20} height={20} alt="" />
      </button>
      {open && (
        <div className="dp__pop">
          <div className="dp__head">
            <span className="dp__nav">
              <button type="button" onClick={() => move(-12)} aria-label="Previous year">
                <img src={icDblLeft} alt="" />
              </button>
              <button type="button" onClick={() => move(-1)} aria-label="Previous month">
                <img src={icPickLeft} alt="" />
              </button>
            </span>
            <strong>
              {MONTHS[view.m]} {view.y}
            </strong>
            <span className="dp__nav">
              <button type="button" onClick={() => move(1)} aria-label="Next month">
                <img src={icPickRight} alt="" />
              </button>
              <button type="button" onClick={() => move(12)} aria-label="Next year">
                <img src={icDblRight} alt="" />
              </button>
            </span>
          </div>
          <div className="dp__body">
            <div className="dp__row dp__dow">
              {DOW.map((d) => (
                <span key={d}>{t(d)}</span>
              ))}
            </div>
            <div className="dp__grid">
              {cells.map((c, i) => {
                const dt = new Date(Date.UTC(c.y, c.m, c.d))
                const key = ymd(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate())
                const disabled = key < min
                return (
                  <button
                    type="button"
                    key={i}
                    disabled={disabled}
                    className={
                      'dp__day' +
                      (c.out ? ' is-out' : '') +
                      (key === value ? ' is-selected' : '') +
                      (key === min ? ' is-today' : '')
                    }
                    onClick={() => {
                      onChange(key)
                      setOpen(false)
                    }}
                  >
                    {dt.getUTCDate()}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ───────────────────────── Round list (current / next) ───────────────────────── */

export function RoundList({
  liveLabel,
  next,
}: {
  liveLabel: string
  next?: { label: string; kickoff: string; remaining: string }
}) {
  const t = useT()
  return (
    <div className="round-list">
      <div className={'round-card' + (next ? ' round-card--fixed' : '')}>
        <span className="round-card__k">{t('Current round')}</span>
        <strong className="round-card__v">{liveLabel}</strong>
      </div>
      {next && (
        <div className="round-card round-card--next">
          <div className="round-card__col">
            <span className="round-card__k">{t('Next round')}</span>
            <strong className="round-card__v">{next.label}</strong>
          </div>
          <i className="round-card__divider" />
          <div className="round-card__col">
            <span className="round-card__time">
              <span className="round-card__k">{t('Kickoff time')}</span>
              <b>{next.kickoff}</b>
            </span>
            <span className="round-card__timer">
              <img src={icClockBlue} width={24} height={24} alt="" />
              {next.remaining}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

/* ───────────────────────── +PREMIUM card (Overview) ───────────────────────── */

function Chip({ v }: { v: string }) {
  return <span className="cd-chip">{v}</span>
}

export function PremiumCard({ current, next, remainingMs }: { current: number; next?: number; remainingMs?: number }) {
  const t = useT()
  const x = Math.max(0, Math.floor((remainingMs ?? 0) / 1000))
  const p = (n: number) => String(n).padStart(2, '0')
  return (
    <div className="premium">
      <h3 className="premium__title">+PREMIUM</h3>
      <div className="premium__cols">
        <div className="premium__col">
          <span className="premium__k">{t('Current')}</span>
          <span className="mult">x{current}</span>
        </div>
        <div className="premium__col">
          <span className="premium__k">{t('Next update')}</span>
          {next ? (
            <span className="premium__next">
              <span className="mult">x{next}</span>
              <span className="cooldown">
                <span className="cooldown__label">{t('Starts in')}</span>
                <span className="cooldown__grp cooldown__grp--d">
                  <Chip v={String(Math.floor(x / 86400))} />
                  <i>D</i>
                </span>
                <span className="cooldown__grp">
                  <Chip v={p(Math.floor((x % 86400) / 3600))} />
                  <i>:</i>
                  <Chip v={p(Math.floor((x % 3600) / 60))} />
                  <i>:</i>
                  <Chip v={p(x % 60)} />
                </span>
              </span>
            </span>
          ) : (
            <span className="premium__none">{t('Not scheduled')}</span>
          )}
        </div>
      </div>
    </div>
  )
}
