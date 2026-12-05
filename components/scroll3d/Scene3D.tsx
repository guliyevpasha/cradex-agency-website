'use client'
/**
 * Wraps a page section so it travels through 3D space while you scroll:
 * it comes up out of depth when entering and tips away when leaving.
 * Styles: ".s3-*" in app/globals.css.
 * @author Paşa Quliyev — Cradex Agency
 */
import { useEffect, useRef, type ReactNode } from 'react'
import { track } from './scrollProgress'

export type SceneMotion = 'tilt' | 'rise' | 'swing' | 'zoom'

export function Scene3D({ motion = 'tilt', children }: { motion?: SceneMotion; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    return track(el, 'scene')
  }, [])

  return (
    <div className="s3-stage">
      <div ref={ref} className={`s3-scene s3-${motion}`}>
        {children}
      </div>
    </div>
  )
}
