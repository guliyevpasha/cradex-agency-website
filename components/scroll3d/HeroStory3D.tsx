'use client'
/**
 * Pinned hero that tells the real "demo in 2 hours" story while you scroll,
 * using a real client site (Nesreen Magazine):
 *   request (WhatsApp message on the phone) → design → code with live
 *   preview → the finished site on laptop and phone, clock at 02:00.
 * Progress comes from scrollProgress.ts as CSS variables; styles ".hs-*",
 * ".mb-*", ".ph-*" in app/globals.css.
 * @author Paşa Quliyev — Cradex Agency
 */
import { useEffect, useRef, type CSSProperties } from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Check, Clock3 } from 'lucide-react'
import { WhatsAppButton } from '@/components/ui/WhatsAppButton'
import { useCurrency } from '@/lib/hooks/useCurrency'
import { track } from './scrollProgress'

const STEPS = ['request', 'design', 'code', 'ready'] as const
const CDN = 'https://cdn.sanity.io/images/7ia9tt83/production/'
// real captures of nesreenmagazine.com from the portfolio
const SITE = {
  name: 'Nesreen Magazine',
  url: 'nesreenmagazine.com',
  desktop: `${CDN}4a40da09c6ca0ef5b2dc4b3a2c5607ae85e4032e-1920x1200.jpg`,
  mobile: `${CDN}b19d597efc74608b3b9fe4e3a2ea0df07daabea4-780x1690.jpg`,
}

// what the editor "types" during the code chapter
const CODE: [string, string][][] = [
  [['k', 'export default '], ['f', 'function '], ['n', 'Home'], ['p', '() {']],
  [['p', '  '], ['k', 'return '], ['p', '(']],
  [['t', '    <Header '], ['a', 'logo'], ['p', '='], ['s', '"Nesreen"'], ['t', ' />']],
  [['t', '    <LangBar '], ['a', 'langs'], ['p', '='], ['s', "{['az','en','ru','tr','ar']}"], ['t', ' />']],
  [['t', '    <Nav '], ['a', 'items'], ['p', '='], ['n', '{rubrics}'], ['t', ' />']],
  [['t', '    <CoverStory '], ['a', 'post'], ['p', '='], ['n', '{featured}'], ['t', ' />']],
  [['t', '    <Slider '], ['a', 'autoplay'], ['t', ' />']],
  [['t', '    <Subscribe />']],
  [['p', '  )']],
  [['p', '}']],
]

function Clock() {
  return <Clock3 size={14} strokeWidth={2.4} aria-hidden="true" />
}

export function HeroStory3D() {
  const t = useTranslations('site.hero')
  const tCta = useTranslations('site.cta')
  const ref = useRef<HTMLElement>(null)
  const clockRef = useRef<HTMLSpanElement>(null)
  const { convertPrice, loading } = useCurrency()
  const price = convertPrice(25)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // the clock runs from 00:00 to 02:00 across the story
    const setClock = (p: number) => {
      const m = Math.round(p * 120)
      if (clockRef.current) clockRef.current.textContent = `0${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.classList.add('hs-static')
      setClock(1)
      return
    }
    return track(el, 'story', setClock)
  }, [])

  return (
    <section ref={ref} className="hs" data-stage="0">
      <div className="hs-pin">
        <div className="container-x hs-grid">
          <div className="hs-copy">
            <span className="inline-flex items-center gap-2 rounded-full bg-accent-primary/10 py-1.5 pl-2.5 pr-3.5 text-[13px] font-semibold text-accent-ink">
              <span className="h-2 w-2 rounded-full bg-brand shadow-[0_0_0_4px_rgb(36_160_255/0.2)]" />
              {t('eyebrow')}
            </span>
            <h1 className="mt-4 text-[1.9rem] font-extrabold leading-[1.05] tracking-[-0.045em] text-text-primary sm:text-5xl xl:text-[3.4rem]">
              {t('titleStart')} <span className="whitespace-nowrap text-accent-ink">{t('titleAccent')}</span> {t('titleEnd')}{' '}
              <span className="text-accent-ink">{t('titleFree')}</span>
            </h1>
            <p className="mt-5 hidden max-w-[520px] text-base font-semibold leading-relaxed text-text-primary lg:block">{t('subtitle')}</p>

            <div className="mt-5 hidden items-baseline gap-2 lg:flex">
              {!loading && (
                <>
                  <span className="text-5xl font-extrabold tabular-nums tracking-tight text-text-primary">
                    {price.currency === 'AZN' ? `${t('pricing.amount')} ${t('pricing.currency')}` : `${price.amount} $`}
                  </span>
                  <span className="text-lg font-medium text-text-secondary">{t('pricing.period')}</span>
                  <span className="ml-1 text-sm font-semibold uppercase tracking-wider text-accent-ink">{t('pricing.label')}</span>
                </>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2 lg:mt-7">
              <span className="hs-clock">
                <Clock />
                <span className="hs-clock-label">{t('story.elapsed')}</span>
                <span ref={clockRef} className="tabular-nums">00:00</span>
                <span className="hs-clock-max">/ 02:00</span>
              </span>
            </div>
            <ol className="hs-steps mt-3">
              {STEPS.map((s) => (
                <li key={s} className="hs-step">
                  <span className="hs-step-dot">
                    <Check size={11} strokeWidth={3.5} aria-hidden="true" />
                  </span>
                  {t(`story.steps.${s}`)}
                </li>
              ))}
            </ol>

            <div className="mt-7 hidden lg:block">
              <WhatsAppButton />
            </div>
          </div>

          <div className="hs-world" aria-hidden="true">
            <div className="hs-rig">
              {/* laptop */}
              <div className="mb">
                <div className="mb-lid">
                  <span className="mb-notch" />
                  <div className="mb-screen">
                    {/* design chapter: a design tool with the page being laid out */}
                    <div className="scr scr-design">
                      <div className="dz-bar"><i /><i /><i /><b /></div>
                      <div className="dz-body">
                        <div className="dz-side">{[70, 55, 62, 48, 66, 40, 58].map((w, i) => <i key={i} style={{ width: `${w}%` }} />)}</div>
                        <div className="dz-canvas">
                          <div className="dz-frame">
                            <Image quality={85} src={SITE.desktop} alt="" fill sizes="(min-width: 1024px) 480px, 70vw" className="dz-shot" />
                            <span className="dz-select"><i /><i /><i /><i /></span>
                            <svg className="dz-cursor" viewBox="0 0 16 16"><path d="M2 1l11 6-5 1.4L6.2 14z" /></svg>
                          </div>
                        </div>
                        <div className="dz-props">{[80, 60, 70, 45, 65].map((w, i) => <i key={i} style={{ width: `${w}%` }} />)}</div>
                      </div>
                    </div>

                    {/* code chapter: editor on the left, live preview fills in on the right */}
                    <div className="scr scr-code">
                      <div className="cd-editor">
                        <div className="cd-tabs"><span>page.tsx</span><span>globals.css</span></div>
                        <pre>
                          {CODE.map((line, i) => (
                            <code key={i} style={{ '--i': i } as CSSProperties}>
                              <em>{i + 1}</em>
                              {line.map(([kind, text], j) => <span key={j} className={`c-${kind}`}>{text}</span>)}
                            </code>
                          ))}
                        </pre>
                      </div>
                      <div className="cd-preview">
                        <div className="cd-url">localhost:3000</div>
                        <div className="cd-page">
                          <Image quality={85} src={SITE.desktop} alt="" fill sizes="(min-width: 1024px) 320px, 45vw" className="cd-shot" />
                        </div>
                      </div>
                    </div>

                    {/* ready: the real site in a browser */}
                    <div className="scr scr-live">
                      <div className="br-bar">
                        <i /><i /><i />
                        <span>{SITE.url}</span>
                      </div>
                      <div className="br-page">
                        <Image quality={85} src={SITE.desktop} alt="" fill sizes="(min-width: 1024px) 640px, 90vw" className="br-shot" />
                      </div>
                    </div>

                    <span className="mb-glare" />
                  </div>
                </div>
                <div className="mb-base"><span /></div>
              </div>

              {/* phone: the request comes in here, later it shows the mobile site */}
              <div className="ph">
                <span className="ph-btn ph-btn-1" />
                <span className="ph-btn ph-btn-2" />
                <div className="ph-screen">
                  <span className="ph-island" />
                  <div className="ph-chat">
                    <div className="ph-chat-head">
                      <span className="ph-avatar">N</span>
                      <b>{SITE.name}</b>
                    </div>
                    <div className="ph-chat-body">
                      <p className="ph-msg">
                        {tCta('whatsappMessage')}
                        <small>10:00</small>
                      </p>
                      <p className="ph-typing"><i /><i /><i /></p>
                    </div>
                  </div>
                  <div className="ph-site">
                    <Image quality={85} src={SITE.mobile} alt="" fill sizes="180px" className="ph-shot" />
                  </div>
                </div>
              </div>

              <span className="hs-ready">
                <Check size={14} strokeWidth={3} />
                {t('story.steps.ready')} · 02:00
              </span>
            </div>
            <span className="hs-floor" />
          </div>
        </div>

        <span className="hs-hint" aria-hidden="true" />
      </div>
    </section>
  )
}
