import { useRef, useState } from 'react'
import { useT } from './i18n'
import { DatePicker, DeImage, Field, Modal } from './components'
import { fmtNum, fmtPlain, isFixedPrice, multiplierOf, type CmsState, type DigitalEdition, type Round } from './data'
import icPen from './assets/penEdit.svg'
import icBtnSettings from './assets/btnSettings.svg'
import icArrowBlue from './assets/arrowBlue.svg'
import icClockGrey from './assets/clockGrey.svg'

export type SingleEditPayload = { level: number; price: number; bdr: number; tier: number; discount: number; image?: string }

const pad = (n: number) => (n === 0 ? '0' : String(n).padStart(2, '0'))

function DeStats({ de }: { de: DigitalEdition }) {
  const t = useT()
  return (
    <div className="de-stat">
      <div className="de-stat__col">
        <Field label={t('Price')} value={fmtNum(de.price)} suffix="USD" readOnly muted={isFixedPrice(de.level)} />
        <div className="field field--grow">
          <span className="field__label">{t('DE image')}</span>
          <DeImage level={de.level} image={de.image} />
        </div>
      </div>
      <div className="de-stat__col">
        <Field label={t('Basic daily rewards')} value={fmtNum(de.bdr)} suffix="ATOK" readOnly />
        <Field label={t('Referral tier apply')} value={String(de.tier)} readOnly />
        <Field label={t('Discount')} value={String(de.discount)} suffix="%" readOnly />
      </div>
    </div>
  )
}

export function Settings({
  state,
  live,
  next,
  minDate,
  onSingle,
  onMultiple,
}: {
  state: CmsState
  live: Round
  next?: Round
  minDate: string
  onSingle: (p: SingleEditPayload) => boolean
  onMultiple: (p: SchedulePayload) => void
}) {
  const t = useT()
  const [editing, setEditing] = useState<DigitalEdition | null>(null)
  const [multi, setMulti] = useState(false)

  return (
    <div className="card form">
      <div className="section-head">
        <h2 className="section-title">{t('Digital Edition Configuration')}</h2>
        <button className="btn btn--primary" onClick={() => setMulti(true)}>
          <img src={icBtnSettings} width={20} height={20} alt="" />
          {t('Mutiple Edit')}
        </button>
      </div>
      <div className="de-grid">
        {state.editions.map((de) => (
          <section className="de-block" key={de.level}>
            <div className="de-block__top">
              <h3>DE level {pad(de.level)}</h3>
              <button className="pen-btn" onClick={() => setEditing(de)} aria-label={`Edit DE level ${de.level}`}>
                <img src={icPen} width={24} height={24} alt="" />
              </button>
            </div>
            <DeStats de={de} />
          </section>
        ))}
      </div>

      {editing && (
        <SingleEditModal
          de={editing}
          onClose={() => setEditing(null)}
          onSubmit={(p) => {
            if (onSingle(p)) setEditing(null)
          }}
        />
      )}
      {multi && (
        <MultipleEditModal
          from={live.round}
          to={next ? next.round : live.round + 1}
          initial={next ? { kickoff: next.kickoff, days: next.days } : undefined}
          minDate={minDate}
          onClose={() => setMulti(false)}
          onSubmit={(p) => {
            onMultiple(p)
            setMulti(false)
          }}
        />
      )}
    </div>
  )
}

/* ───────────────── Single Edit ───────────────── */

const toNum = (s: string) => (s.trim() === '' ? NaN : Number(s.replace(/,/g, '')))

function SingleEditModal({
  de,
  onClose,
  onSubmit,
}: {
  de: DigitalEdition
  onClose: () => void
  onSubmit: (p: SingleEditPayload) => void
}) {
  const t = useT()
  const [price, setPrice] = useState(fmtPlain(de.price))
  const [bdr, setBdr] = useState(fmtPlain(de.bdr))
  const [tier, setTier] = useState(String(de.tier))
  const [discount, setDiscount] = useState(String(de.discount))
  const [image, setImage] = useState<string | undefined>(de.image)
  const [tried, setTried] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const fixed = isFixedPrice(de.level)

  const v = { price: toNum(price), bdr: toNum(bdr), tier: toNum(tier), discount: toNum(discount) }
  const bad = {
    price: !(v.price > 0),
    bdr: !(v.bdr >= 0),
    tier: !(Number.isInteger(v.tier) && v.tier >= 0),
    discount: !(v.discount >= 0 && v.discount <= 100),
  }

  const pickImage = async (f: File) => {
    const bmp = await createImageBitmap(f)
    const size = 320
    const c = document.createElement('canvas')
    c.width = c.height = size
    const ctx = c.getContext('2d')!
    const s = Math.max(size / bmp.width, size / bmp.height)
    const w = bmp.width * s
    const h = bmp.height * s
    ctx.drawImage(bmp, (size - w) / 2, (size - h) / 2, w, h)
    setImage(c.toDataURL('image/webp', 0.8))
  }

  return (
    <Modal width={480} title={t('Single Edit')} desc={t('This Edit will update new stats for this particular DE on the App immediately')} onClose={onClose}>
      <div className="de-block de-block--modal">
        <div className="de-block__top">
          <h3>DE level {pad(de.level)}</h3>
        </div>
        <div className="de-stat">
          <div className="de-stat__col">
            <Field
              label={fixed ? `${t('Price')} · ${t('Fixed price')}` : t('Price')}
              value={price}
              suffix="USD"
              readOnly={fixed}
              muted={fixed}
              invalid={tried && bad.price}
              onChange={setPrice}
              autoFocus={!fixed}
            />
            <div className="field field--grow">
              <span className="field__label">{t('DE image')}</span>
              <DeImage level={de.level} image={image}>
                <div className="de-image__mask">
                  <button className="btn btn--sm btn--light" onClick={() => file.current?.click()}>
                    {t('Change image')}
                  </button>
                  {image && (
                    <button className="btn btn--sm btn--ghost" onClick={() => setImage(undefined)}>
                      {t('Reset image')}
                    </button>
                  )}
                </div>
              </DeImage>
              <input
                ref={file}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) pickImage(f)
                  e.target.value = ''
                }}
              />
            </div>
          </div>
          <div className="de-stat__col">
            <Field label={t('Basic daily rewards')} value={bdr} suffix="ATOK" invalid={tried && bad.bdr} onChange={setBdr} autoFocus={fixed} />
            <Field label={t('Referral tier apply')} value={tier} inputMode="numeric" invalid={tried && bad.tier} onChange={setTier} />
            <Field label={t('Discount')} value={discount} suffix="%" invalid={tried && bad.discount} onChange={setDiscount} />
          </div>
        </div>
      </div>
      <div className="modal__actions">
        <button className="btn" onClick={onClose}>
          {t('Cancel')}
        </button>
        <button
          className="btn btn--primary"
          onClick={() => {
            setTried(true)
            onSubmit({ level: de.level, price: v.price, bdr: v.bdr, tier: v.tier, discount: v.discount, image })
          }}
        >
          {t('Update')}
        </button>
      </div>
    </Modal>
  )
}

/* ───────────────── Multiple Edit (schedule next round) ───────────────── */

export type SchedulePayload = { kickoff: string; days: number }

function MultipleEditModal({
  from,
  to,
  initial,
  minDate,
  onClose,
  onSubmit,
}: {
  from: number
  to: number
  initial?: SchedulePayload
  minDate: string
  onClose: () => void
  onSubmit: (p: SchedulePayload) => void
}) {
  const t = useT()
  const [date, setDate] = useState(initial?.kickoff ?? '')
  const [days, setDays] = useState(initial ? String(initial.days) : '')
  const [focus, setFocus] = useState(false)
  const n = Number(days)
  const ok = !!date && Number.isInteger(n) && n >= 1 && n <= 3650
  return (
    <Modal
      width={400}
      title={t('Mutiple Edit')}
      desc={t('This Edit will update prices for all 10 DE levels on the App immediately')}
      onClose={onClose}
      overflowVisible
    >
      <div className="rounds2">
        <div className="rounds2__box">
          <span>{t('Round')}</span>
          <strong>{from}</strong>
        </div>
        <div className="rounds2__arrow">
          <img src={icArrowBlue} width={140} height={12} alt="" />
          <span>{t('X{n} Original Price').replace('{n}', String(multiplierOf(to)))}</span>
        </div>
        <div className="rounds2__box rounds2__box--next">
          <span>{t('Round')}</span>
          <strong>{to}</strong>
        </div>
      </div>
      <div className="schedule">
        <div className="schedule__col">
          <span className="schedule__label">{date ? t('Select date (UTC)') : t('Select date')}</span>
          <DatePicker value={date} min={minDate} placeholder={t('Start date')} onChange={setDate} />
        </div>
        <div className="schedule__col">
          <span className="schedule__label">{t('Countdown')}</span>
          <label className={'cd-input' + (focus ? ' is-focus' : '')}>
            <input
              value={days}
              inputMode="numeric"
              placeholder={date || focus ? '30' : t('30 days')}
              onFocus={() => setFocus(true)}
              onBlur={() => setFocus(false)}
              onChange={(e) => setDays(e.target.value.replace(/\D/g, '').slice(0, 4))}
            />
            {days || date || focus ? (
              <span className="cd-input__suffix">{t('Days')}</span>
            ) : (
              <img src={icClockGrey} width={20} height={20} alt="" />
            )}
          </label>
        </div>
      </div>
      <div className="modal__actions">
        <button className="btn" onClick={onClose}>
          {t('Cancel')}
        </button>
        <button className="btn btn--primary" disabled={!ok} onClick={() => ok && onSubmit({ kickoff: date, days: n })}>
          {t('Update')}
        </button>
      </div>
    </Modal>
  )
}
