/**
 * 3D scroll prototype of the home page: the hero flies through a shaft of real
 * client sites, and every other section moves through 3D space as it enters
 * and leaves.
 * Not linked anywhere and not indexed; the live home page is unchanged.
 * @author Paşa Quliyev — Cradex Agency
 */
import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { ProcessSteps } from '@/components/home/ProcessSteps'
import { ServicesGrid } from '@/components/home/ServicesGrid'
import { ProductsShowcase } from '@/components/home/ProductsShowcase'
import { CorporateEmail } from '@/components/home/CorporateEmail'
import { MapsListing } from '@/components/home/MapsListing'
import { DemoFaq } from '@/components/home/DemoFaq'
import { FinalCta } from '@/components/home/FinalCta'
import { LogoMarquee } from '@/components/sections/LogoMarquee'
import { WorkShowcase } from '@/components/home/WorkShowcase'
import { ReviewsSection } from '@/components/home/ReviewsSection'
import { BlogShowcase } from '@/components/home/BlogShowcase'
import { TechStack } from '@/components/home/TechStack'
import { SiteTunnel, type TunnelShot } from '@/components/scroll3d/SiteTunnel'
import { Scene3D } from '@/components/scroll3d/Scene3D'
import { getAllTestimonials } from '@/lib/data/testimonials'
import { getPartners } from '@/lib/data/partners'
import { getAllPortfolio } from '@/lib/data/portfolio'
import { clientName, isWebsite, shotsFor } from '@/lib/site/portfolio'
import { getRecentBlogPosts } from '@/sanity/lib/queries'

export const revalidate = 3600

export const metadata: Metadata = {
  title: { absolute: 'Cradex Agency — 3D' },
  robots: { index: false, follow: false },
}

export default async function Prototype3DPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)

  const [testimonials, partners, recentArticles, portfolio] = await Promise.all([
    getAllTestimonials(),
    getPartners(),
    getRecentBlogPosts(3, locale),
    getAllPortfolio(locale),
  ])
  // desktop captures of real client sites line the tunnel
  const shots: TunnelShot[] = portfolio
    .filter(isWebsite)
    .map((item) => ({ name: clientName(item, locale), src: shotsFor(item).desktop }))
    .filter((s) => Boolean(s.src))
  const homeReviews = testimonials.some((r) => r.services?.includes('home'))
    ? testimonials.filter((r) => r.services?.includes('home'))
    : testimonials

  return (
    <>
      <SiteTunnel shots={shots} />
      <Scene3D motion="rise"><LogoMarquee partners={partners} /></Scene3D>
      <Scene3D motion="tilt"><ProcessSteps /></Scene3D>
      <Scene3D motion="swing"><ServicesGrid /></Scene3D>
      <Scene3D motion="tilt"><WorkShowcase /></Scene3D>
      <Scene3D motion="zoom"><ProductsShowcase /></Scene3D>
      <Scene3D motion="swing"><CorporateEmail /></Scene3D>
      <Scene3D motion="rise"><MapsListing /></Scene3D>
      <Scene3D motion="tilt"><ReviewsSection testimonials={homeReviews} /></Scene3D>
      <Scene3D motion="swing"><DemoFaq /></Scene3D>
      <Scene3D motion="zoom"><TechStack /></Scene3D>
      <Scene3D motion="tilt"><BlogShowcase articles={recentArticles} /></Scene3D>
      <Scene3D motion="rise"><FinalCta /></Scene3D>
    </>
  )
}
