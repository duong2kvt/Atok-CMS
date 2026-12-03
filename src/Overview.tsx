import { useMemo, useState } from 'react'
import { useContext } from 'react'
import { LangCtx, roundLabel, useT } from './i18n'
import { Drawer, Dropdown, NftThumb } from './components'
import { entryAtRound, fmtNum, fmtUsd, splitTime, type CmsState, type HistoryEntry } from './data'
import icEye from './assets/eye.svg'

function Sorter({ dir }: { dir: 'asc' | 'desc' }) {
  const on = '#170205'
  const off = '#D8D4D5'
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <g transform="translate(5.32 2.667)">
        <path
          d="M2.35464 0.166677C2.48294 -0.0555452 2.80369 -0.0555454 2.93199 0.166677L5.24139 4.16668C5.36969 4.3889 5.20932 4.66668 4.95272 4.66668H0.333913C0.0773124 4.66668 -0.0830632 4.3889 0.0452368 4.16668L2.35464 0.166677Z"
          fill={dir === 'desc' ? on : off}
        />
        <path
          d="M2.93199 10.5C2.80369 10.7222 2.48294 10.7222 2.35464 10.5L0.045237 6.50001C-0.0830631 6.27779 0.0773118 6.00001 0.333912 6.00001H4.95271C5.20931 6.00001 5.36969 6.27779 5.24139 6.50001L2.93199 10.5Z"
          fill={dir === 'asc' ? on : off}
        />
      </g>
    </svg>
  )
}

export function Overview({ state, liveRound, now }: { state: CmsState; liveRound: number; now: number }) {
  const t = useT()
  const lang = useContext(LangCtx)
  const [round, setRound] = useState(liveRound)
  const [dir, setDir] = useState<'asc' | 'desc'>('asc')
  const [historyOf, setHistoryOf] = useState<number | null>(null)
  const viewRound = Math.min(round, liveRound)

  const rows = useMemo(() => {
    const r = state.editions.map((de) => ({ de, ...entryAtRound(de, viewRound, now) }))
    r.sort((a, b) => (dir === 'asc' ? 1 : -1) * (a.cur.price - b.cur.price || a.de.level - b.de.level))
    return r
  }, [state, viewRound, dir, now])

  const roundOptions = Array.from({ length: liveRound }, (_, i) => ({ value: i + 1, label: roundLabel(i + 1, lang) }))
  const hist = historyOf === null ? null : state.editions[historyOf]
  const sub = (h: HistoryEntry) => {
    const future = new Date(h.time).getTime() > now
    const base = h.kind === 'single' ? t('Single edit') : roundLabel(h.round, lang)
    return future ? `${base} · ${t('Scheduled')}` : base
  }

  return (
    <>
      <div className="section-head">
        <h2 className="section-title">{t('Digital Edition List')}</h2>
        <Dropdown value={viewRound} options={roundOptions} onChange={setRound} />
      </div>

      <div className="table card">
        <div className="table__head">
          <div className="grid">
            <span>{t('Level')}</span>
            <span>{t('DE Image')}</span>
            <button className="th-sort" onClick={() => setDir(dir === 'asc' ? 'desc' : 'asc')}>
              {t('Current price')}
              <Sorter dir={dir} />
            </button>
            <span>{t('Previous price')}</span>
            <span>{t('Basic daily rewards')}</span>
            <span>{t('Tier applied')}</span>
            <span>{t('Discount')}</span>
            <span>{t('Date')}</span>
            <span>{t('History')}</span>
          </div>
        </div>
        {rows.map(({ de, cur, prev }) => {
          const d = splitTime(cur.time)
          return (
            <div className="table__row grid" key={de.level}>
              <span className="cell-text">{de.level}</span>
              <span className="cell-img">
                <NftThumb level={de.level} image={de.image} />
              </span>
              <span className="cell-price">{fmtUsd(cur.price)}</span>
              <span className="cell-price">{prev ? fmtUsd(prev.price) : '-'}</span>
              <span className="cell-line">{fmtNum(de.bdr)} ATOK</span>
              <span className="cell-line">{de.tier}</span>
              <span className="cell-line">{de.discount}%</span>
              <span className="cell-date">
                <span>{d.date}</span>
                <span className="muted">{d.time}</span>
              </span>
              <span className="cell-action">
                <button className="icon-btn" onClick={() => setHistoryOf(de.level)} aria-label="History">
                  <img src={icEye} width={20} height={20} alt="" />
                </button>
              </span>
            </div>
          )
        })}
      </div>

      {hist && (
        <Drawer title={t('History')} onClose={() => setHistoryOf(null)}>
          <div className="drawer__section">
            <h3 className="section-title section-title--box">DE Level {hist.level}</h3>
            <div className="hist card">
              <div className="hist__head">
                <div className="hist__grid">
                  <span>{t('Time')}</span>
                  <span>{t('Latest price update')}</span>
                </div>
              </div>
              {[...hist.history].reverse().map((h, i) => {
                const d = splitTime(h.time)
                return (
                  <div className={'hist__row' + (new Date(h.time).getTime() > now ? ' is-future' : '')} key={i}>
                    <div className="hist__grid">
                      <span className="pair">
                        <span>{d.date}</span>
                        <span className="muted">{d.time}</span>
                      </span>
                      <span className="pair">
                        <span>{fmtUsd(h.price)}</span>
                        <span className={'muted' + (h.kind === 'single' ? ' tag-single' : '')}>({sub(h)})</span>
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </Drawer>
      )}
    </>
  )
}
