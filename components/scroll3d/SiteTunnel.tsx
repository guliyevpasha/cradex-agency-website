'use client'
/**
 * Hero as a fly-through: a hexagonal shaft lined with screenshots of real
 * client websites; scrolling moves the camera down the shaft. Headline at the
 * start, call to action at the end. Progress (--p) from scrollProgress.ts;
 * styles ".tn-*" in app/globals.css.
 * @author Paşa Quliyev — Cradex Agency
 */
import { useEffect, useRef, type CSSProperties } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { ArrowUpRight } from 'lucide-react'
import { WhatsAppButton } from '@/components/ui/WhatsAppButton'
import { track } from './scrollProgress'

export type TunnelShot = { name: string; src: string }

const SIDES = 6
const RINGS = 8

export function SiteTunnel({ shots }: { shots: TunnelShot[] }) {
  const t = useTranslations('site.hero')
  const tCta = useTranslations('site.cta')
  const locale = useLocale()
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.classList.add('tn-static')
      return
    }
    return track(el, 'story')
  }, [])

  // every panel gets its own site while there are enough, then they repeat
  const panels = Array.from({ length: SIDES * RINGS }, (_, i) => ({
    shot: shots[i % Math.max(1, shots.length)],
    side: i % SIDES,
    ring: Math.floor(i / SIDES),
  }))

  return (
    <section ref={ref} className="tn">
      <div className="tn-pin">
        <div className="tn-stage" aria-hidden="true">
          <div className="tn-world">
            {shots.length > 0 &&
              panels.map(({ shot, side, ring }, i) => (
                <div key={i} className="tn-panel" style={{ '--a': `${side * (360 / SIDES) + (ring % 2) * 30}deg`, '--k': ring } as CSSProperties}>
                  <Image
                    quality={85}
                    src={shot.src}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 560px, 300px"
                    loading={ring < 2 ? 'eager' : 'lazy'}
                    className="tn-shot"
                  />
                </div>
              ))}
          </div>
        </div>
        <div className="tn-fog" aria-hidden="true" />

        {/* opening headline */}
        <div className="tn-copy tn-copy-start container-x">
          <span className="inline-flex items-center gap-2 rounded-full bg-accent-primary/10 py-1.5 pl-2.5 pr-3.5 text-[13px] font-semibold text-accent-ink backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-brand shadow-[0_0_0_4px_rgb(36_160_255/0.2)]" />
            {t('eyebrow')}
          </span>
          <h1 className="mt-5 text-[2.2rem] font-extrabold leading-[1.04] tracking-[-0.045em] text-text-primary sm:text-6xl lg:text-7xl">
            {t('titleStart')} <span className="whitespace-nowrap text-accent-ink">{t('titleAccent')}</span> {t('titleEnd')}{' '}
            <span className="text-accent-ink">{t('titleFree')}</span>
          </h1>
        </div>

        {/* closing call to action */}
        <div className="tn-copy tn-copy-end container-x">
          <p className="mx-auto max-w-[620px] text-base font-semibold leading-relaxed text-text-primary sm:text-lg">{t('subtitle')}</p>
          <div className="mt-7 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
            <WhatsAppButton />
            <Link href={`/${locale}/portfolio`} className="group inline-flex items-center gap-1.5 text-[15px] font-semibold text-text-primary underline-offset-[6px] hover:underline">
              {tCta('work')}
              <ArrowUpRight size={16} aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        <span className="tn-hint" aria-hidden="true" />
      </div>
    </section>
  )
}
