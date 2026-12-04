import { useCallback, useEffect, useRef, useState } from 'react'
import { LangCtx, type Lang, useT } from './i18n'
import { PremiumCard, RoundList, Sidebar, Tabs, Toasts, TopBar, type ToastMsg } from './components'
import { Overview } from './Overview'
import { Settings, type SchedulePayload, type SingleEditPayload } from './Settings'
import {
  clearState,
  fmtCountdown,
  isFixedPrice,
  loadState,
  multiplierOf,
  round2,
  roundStatus,
  saveState,
  seedState,
  syncLive,
  type CmsState,
  type DigitalEdition,
} from './data'

const DAY = 86_400_000
const isFuture = (iso: string, now: number) => new Date(iso).getTime() > now
/** drop scheduled (future) entries of a DE */
const pastOnly = (de: DigitalEdition, now: number) => de.history.filter((h) => !isFuture(h.time, now))

type Tab = 'overview' | 'settings'

function readPref<T extends string>(key: string, fallback: T): T {
  try {
    return (localStorage.getItem(key) as T) || fallback
  } catch {
    return fallback
  }
}
function writePref(key: string, v: string) {
  try {
    localStorage.setItem(key, v)
  } catch {
    /* ignore */
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => readPref<Lang>('atok.cms.lang', 'en'))
  useEffect(() => writePref('atok.cms.lang', lang), [lang])
  return (
    <LangCtx.Provider value={lang}>
      <Shell lang={lang} setLang={setLang} />
    </LangCtx.Provider>
  )
}

function Shell({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  const t = useT()
  const [state, setState] = useState<CmsState>(loadState)
  const [tab, setTab] = useState<Tab>(() => readPref<Tab>('atok.cms.tab', 'overview'))
  const [collapsed, setCollapsed] = useState(() => readPref<string>('atok.cms.sidebar', '0') === '1')
  const [toasts, setToasts] = useState<ToastMsg[]>([])

  useEffect(() => saveState(state), [state])
  useEffect(() => writePref('atok.cms.tab', tab), [tab])
  useEffect(() => writePref('atok.cms.sidebar', collapsed ? '1' : '0'), [collapsed])

  const toast = useCallback((kind: ToastMsg['kind'], text: string) => {
    setToasts((l) => [...l.slice(-2), { id: Date.now() + Math.random(), kind, text }])
  }, [])
  const dismiss = useCallback((id: number) => setToasts((l) => l.filter((m) => m.id !== id)), [])

  // clock: drives the countdown and switches rounds when it reaches zero
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const { live, next } = roundStatus(state, now)
  useEffect(() => {
    setState((s) => syncLive(s, now))
  }, [live.round, now])
  const prevLive = useRef(live.round)
  useEffect(() => {
    if (live.round > prevLive.current) toast('success', t('Round {n} is now live').replace('{n}', String(live.round)))
    prevLive.current = live.round
  }, [live.round, toast, t])

  const roundName = (n: number) => t('Round {n} (X{m} Original price)').replace('{n}', String(n)).replace('{m}', String(multiplierOf(n)))
  const minDate = new Date(now).toISOString().slice(0, 10)

  const onSingle = (p: SingleEditPayload): boolean => {
    const valid =
      p.price > 0 && p.bdr >= 0 && Number.isInteger(p.tier) && p.tier >= 0 && p.discount >= 0 && p.discount <= 100
    if (!valid) {
      toast('error', t('Update failed. Please try again'))
      return false
    }
    const cur = state.editions[p.level]
    const priceChanged = !isFixedPrice(p.level) && p.price !== cur.price
    const changed =
      priceChanged || p.bdr !== cur.bdr || p.tier !== cur.tier || p.discount !== cur.discount || p.image !== cur.image
    if (!changed) {
      toast('success', t('No changes to update'))
      return true
    }
    const stamp = Date.now()
    const time = new Date(stamp).toISOString()
    setNow(stamp)
    setState((s) => ({
      ...s,
      editions: s.editions.map((de) => {
        if (de.level !== p.level) return de
        let history = de.history
        if (priceChanged) {
          history = [...pastOnly(de, now), { time, price: p.price, round: live.round, kind: 'single' as const }]
          // keep a scheduled round consistent with the new original price
          if (next)
            history.push({
              time: next.liveAt,
              price: round2((p.price / multiplierOf(live.round)) * multiplierOf(next.round)),
              round: next.round,
              kind: 'round',
            })
        }
        return {
          ...de,
          price: priceChanged ? p.price : de.price,
          bdr: p.bdr,
          tier: p.tier,
          discount: p.discount,
          image: p.image,
          history,
        }
      }),
    }))
    toast('success', t('Uploaded successfully'))
    return true
  }

  const onMultiple = ({ kickoff, days }: SchedulePayload) => {
    const target = next ? next.round : live.round + 1
    const liveAt = new Date(Date.parse(kickoff + 'T00:00:00Z') + days * DAY).toISOString()
    setState((s) => ({
      rounds: [...s.rounds.filter((r) => r.round <= live.round), { round: target, kickoff, days, liveAt }],
      editions: s.editions.map((de) => {
        if (isFixedPrice(de.level)) return de
        const original = de.price / multiplierOf(live.round)
        return {
          ...de,
          history: [
            ...pastOnly(de, now),
            { time: liveAt, price: round2(original * multiplierOf(target)), round: target, kind: 'round' as const },
          ],
        }
      }),
    }))
    toast('success', t('Uploaded successfully'))
  }

  /** demo helper: finish the running countdown in 5 seconds */
  const onSkip = () => {
    if (!next) {
      toast('error', t('No round is scheduled'))
      return
    }
    const at = new Date(Date.now() + 5000).toISOString()
    setState((s) => ({
      rounds: s.rounds.map((r) => (r.round === next.round ? { ...r, liveAt: at } : r)),
      editions: s.editions.map((de) => ({
        ...de,
        history: de.history.map((h) => (h.round === next.round && h.kind === 'round' ? { ...h, time: at } : h)),
      })),
    }))
    toast('success', t('Countdown ends in 5 seconds'))
  }

  const onReset = () => {
    clearState()
    setState(seedState())
    toast('success', t('Demo data has been reset'))
  }

  return (
    <div className={'app' + (collapsed ? ' is-collapsed' : '')}>
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
        onDisabled={() => toast('error', t('This demo only covers Digital Edition'))}
      />
      <div className="main">
        <TopBar lang={lang} setLang={setLang} onReset={onReset} onSkip={onSkip} canSkip={!!next} />
        <main className="content">
          <Tabs<Tab>
            value={tab}
            onChange={setTab}
            items={[
              { id: 'overview', label: t('Overview') },
              { id: 'settings', label: t('Settings') },
            ]}
          />
          {tab === 'overview' ? (
            <div className="premium-row">
              <PremiumCard
                current={live.round}
                next={next?.round}
                remainingMs={next ? new Date(next.liveAt).getTime() - now : undefined}
              />
            </div>
          ) : (
            <RoundList
            liveLabel={roundName(live.round)}
            next={
              next && {
                label: roundName(next.round),
                kickoff: next.kickoff,
                remaining: fmtCountdown(new Date(next.liveAt).getTime() - now),
              }
            }
            />
          )}
          {tab === 'overview' ? (
            <Overview key={live.round} state={state} liveRound={live.round} now={now} />
          ) : (
            <Settings
              state={state}
              live={live}
              next={next}
              minDate={minDate}
              onSingle={onSingle}
              onMultiple={onMultiple}
            />
          )}
        </main>
      </div>
      <Toasts items={toasts} dismiss={dismiss} />
    </div>
  )
}
