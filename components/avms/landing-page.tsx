'use client'

import { useState, useCallback } from 'react'
import Link from 'next/link'
import { useStore, PORTAL_CFG, CREDS } from '@/lib/store'
import type { PortalType } from '@/lib/types'
import { PortalIcon, NigeriaCoatOfArms } from './stakeholder-logos'

/* ------------------------------------------------------------------ */
/*  Portal card metadata                                               */
/* ------------------------------------------------------------------ */
const PORTALS: { key: PortalType; desc: string; long: string }[] = [
  {
    key: 'admin',
    desc: 'System-wide oversight',
    long: 'Full system control, user management, revenue configuration, platform administration and audit trails.',
  },
  {
    key: 'hotel',
    desc: 'Hotel operations',
    long: 'Guest reservations, insurance issuance, payment processing, certificate generation and hotel compliance.',
  },
  {
    key: 'insurer',
    desc: 'Insurance management',
    long: 'Policy management, guest records, wallet disbursement, claims processing and actuarial reports.',
  },
  {
    key: 'ntdc',
    desc: 'Tourism compliance',
    long: 'Compliance monitoring, hotel oversight, audit reports, revenue tracking and regulatory enforcement.',
  },
  {
    key: 'law',
    desc: 'Intelligence & security',
    long: 'Watchlists, persons of interest, missing persons, guest search, triangulation and security alerts.',
  },
]

/* ------------------------------------------------------------------ */
/*  Feature cards                                                      */
/* ------------------------------------------------------------------ */
const FEATURES = [
  {
    icon: '🪪',
    title: 'Identity Verification',
    desc: 'Automated NIN, passport and biometric verification at every hotel check-in point nationwide.',
  },
  {
    icon: '🛡',
    title: 'Insurance Coverage',
    desc: 'Mandatory VisitGuard insurance for every guest — medical, accident, theft and legal coverage.',
  },
  {
    icon: '💰',
    title: 'Compliance Monitoring',
    desc: 'Real-time tracking of hotel insurance compliance across all 36 states and the FCT.',
  },
  {
    icon: '🔍',
    title: 'Law Enforcement Intelligence',
    desc: 'Real-time watchlist matching, missing persons alerts and cross-hotel guest movement tracking.',
  },
]

/* ------------------------------------------------------------------ */
/*  How it works steps                                                 */
/* ------------------------------------------------------------------ */
const STEPS = [
  {
    num: '01',
    title: 'Guest Check-in',
    desc: 'Hotel registers guest with NIN/passport. Identity verified automatically against national databases.',
    icon: '🏨',
  },
  {
    num: '02',
    title: 'Insurance Issued',
    desc: 'VisitGuard policy generated instantly. Digital certificate issued with unique policy number.',
    icon: '📋',
  },
  {
    num: '03',
    title: 'Premium Collected',
    desc: 'Insurance premiums collected and settled automatically through the platform.',
    icon: '💰',
  },
  {
    num: '04',
    title: 'Compliance Monitored',
    desc: 'NTDA and law enforcement receive real-time data. Non-compliance flagged and escalated.',
    icon: '📊',
  },
]

/* ------------------------------------------------------------------ */
/*  Stats                                                              */
/* ------------------------------------------------------------------ */
const STATS = [
  { value: '5,000+', label: 'Registered Hotels' },
  { value: '2M+', label: 'Visitors Insured' },
  { value: '\u20A650B+', label: 'Premiums Processed' },
  { value: '36 + FCT', label: 'States Covered' },
]

/* ------------------------------------------------------------------ */
/*  Nav links                                                          */
/* ------------------------------------------------------------------ */
const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Verify', href: '/verify' },
  { label: 'Contact', href: '#contact' },
  { label: 'FAQs', href: '#faqs' },
]

/* ================================================================== */
/*  COMPONENT                                                          */
/* ================================================================== */
export function LandingPage() {
  const setLoginTarget = useStore((s) => s.setLoginTarget)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const openPortal = useCallback(
    (key: PortalType) => {
      setLoginTarget(key)
    },
    [setLoginTarget],
  )

  const openAnyPortal = useCallback(() => {
    setLoginTarget('admin')
  }, [setLoginTarget])

  const toggleMenu = useCallback(() => {
    setMobileMenuOpen((prev) => !prev)
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-white font-sans">
      {/* ============================================================ */}
      {/*  TOP NAVIGATION BAR                                          */}
      {/* ============================================================ */}
      <header className="sticky top-0 z-50 bg-[#004d2a] shadow-lg">
        {/* Thin gold accent line */}
        <div className="h-1 bg-gradient-to-r from-[#b5860d] via-[#e8c97a] to-[#b5860d]" />

        <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-10 py-3">
          {/* Logo cluster */}
          <div className="flex items-center gap-3">
            <div className="bg-white/15 backdrop-blur rounded-lg px-3 py-1.5 text-white font-extrabold text-lg tracking-wider select-none">
              AVMS
            </div>
            <div className="hidden sm:block">
              <div className="text-white font-bold text-sm leading-tight">
                VisitGuard Insurance
              </div>
              <div className="text-white/50 text-[10px] tracking-widest uppercase">
                Federal Republic of Nigeria
              </div>
            </div>
          </div>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) =>
              link.href === '/verify' ? (
                <Link
                  key={link.label}
                  href={link.href}
                  className="px-4 py-2 text-sm font-semibold text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  className="px-4 py-2 text-sm font-semibold text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  {link.label}
                </a>
              ),
            )}
          </nav>

          {/* Desktop CTA */}
          <button
            onClick={openAnyPortal}
            className="hidden md:inline-flex items-center gap-2 bg-[#b5860d] hover:bg-[#9a7209] text-white font-bold text-sm px-5 py-2.5 rounded-lg transition-colors shadow-md"
          >
            Access Portal
            <span className="text-lg leading-none">&rarr;</span>
          </button>

          {/* Mobile hamburger */}
          <button
            onClick={toggleMenu}
            className="md:hidden flex flex-col items-center justify-center w-10 h-10 rounded-lg hover:bg-white/10 transition-colors"
            aria-label="Toggle navigation menu"
          >
            <span
              className={`block w-5 h-0.5 bg-white transition-all duration-300 ${mobileMenuOpen ? 'rotate-45 translate-y-[3px]' : ''}`}
            />
            <span
              className={`block w-5 h-0.5 bg-white mt-1 transition-all duration-300 ${mobileMenuOpen ? 'opacity-0' : ''}`}
            />
            <span
              className={`block w-5 h-0.5 bg-white mt-1 transition-all duration-300 ${mobileMenuOpen ? '-rotate-45 -translate-y-[7px]' : ''}`}
            />
          </button>
        </div>

        {/* Mobile dropdown menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#003d22] px-4 pb-4">
            {NAV_LINKS.map((link) =>
              link.href === '/verify' ? (
                <Link
                  key={link.label}
                  href={link.href}
                  className="block px-4 py-3 text-sm font-semibold text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                  onClick={toggleMenu}
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  className="block px-4 py-3 text-sm font-semibold text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                  onClick={toggleMenu}
                >
                  {link.label}
                </a>
              ),
            )}
            <button
              onClick={() => {
                openAnyPortal()
                toggleMenu()
              }}
              className="mt-2 w-full bg-[#b5860d] hover:bg-[#9a7209] text-white font-bold text-sm px-5 py-3 rounded-lg transition-colors"
            >
              Access Portal &rarr;
            </button>
          </div>
        )}
      </header>

      {/* ============================================================ */}
      {/*  HERO SECTION                                                 */}
      {/* ============================================================ */}
      <section
        id="home"
        className="relative bg-[#004d2a] overflow-hidden"
      >
        {/* Pattern overlay */}
        <div className="absolute inset-0 landing-pattern pointer-events-none" />

        {/* Decorative radial glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#008751]/20 rounded-full blur-[200px] pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-24 lg:py-32 text-center">
          {/* Gold badge with coat of arms */}
          <div className="inline-flex items-center gap-3 bg-[#b5860d]/20 border border-[#b5860d]/40 rounded-full px-5 py-2 mb-8">
            <NigeriaCoatOfArms size={28} />
            <span className="text-[#e8c97a] text-xs sm:text-sm font-bold tracking-wider uppercase">
              Federal Republic of Nigeria
            </span>
          </div>

          {/* Main heading */}
          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.05] mb-4">
            Automated Visitors
            <br />
            Management System
          </h1>

          {/* Gold subheading */}
          <p className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold text-[#e8c97a] mb-6">
            VisitGuard Insurance
          </p>

          {/* Description */}
          <p className="text-white/65 text-sm sm:text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-10">
            Nigeria&apos;s national visitor management platform &mdash; automated identity
            verification, mandatory visitor insurance, premium collection and
            law enforcement intelligence across all 36 states and the FCT.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={openAnyPortal}
              className="w-full sm:w-auto bg-[#b5860d] hover:bg-[#9a7209] text-white font-bold text-base px-8 py-4 rounded-xl transition-colors shadow-lg shadow-[#b5860d]/25"
            >
              Access Portal &rarr;
            </button>
            <Link
              href="/verify"
              className="w-full sm:w-auto text-center border-2 border-white/30 hover:border-white/60 text-white font-bold text-base px-8 py-4 rounded-xl transition-colors hover:bg-white/5"
            >
              Verify Insurance
            </Link>
          </div>

          {/* Ministry line */}
          <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-3 text-white/40 text-xs">
            <span>An initiative of the</span>
            <span className="font-bold text-white/60">
              Nigerian Tourism Development Authority (NTDA)
            </span>
            <span className="hidden sm:inline">&middot;</span>
            <span>
              Federal Ministry of Art, Culture, Tourism and Creative Economy
            </span>
          </div>
        </div>

        {/* Bottom wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg
            viewBox="0 0 1440 60"
            className="w-full h-8 sm:h-12"
            preserveAspectRatio="none"
          >
            <path
              d="M0,40 C360,80 720,0 1080,40 C1260,60 1380,50 1440,40 L1440,60 L0,60 Z"
              fill="white"
            />
          </svg>
        </div>
      </section>

      {/* ============================================================ */}
      {/*  STATS SECTION                                                */}
      {/* ============================================================ */}
      <section className="bg-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {STATS.map((stat) => (
              <div
                key={stat.label}
                className="text-center p-4 sm:p-6 rounded-2xl bg-[#f0f4f1] border border-[#d0dbd2]"
              >
                <div className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-[#004d2a] mb-1">
                  {stat.value}
                </div>
                <div className="text-xs sm:text-sm font-semibold text-[#546459] uppercase tracking-wider">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/*  ABOUT SECTION                                                */}
      {/* ============================================================ */}
      <section id="about" className="bg-[#f0f4f1] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          {/* Section header */}
          <div className="text-center mb-12 sm:mb-16">
            <div className="inline-block bg-[#008751]/10 text-[#006d3c] text-xs font-bold tracking-widest uppercase px-4 py-2 rounded-full mb-4">
              About the Platform
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#0f1f12] mb-4">
              What is AVMS VisitGuard?
            </h2>
            <p className="text-[#546459] text-sm sm:text-base md:text-lg max-w-3xl mx-auto leading-relaxed">
              The Automated Visitors Management System (AVMS) is a federally
              mandated platform that ensures every hotel guest in Nigeria is
              properly identified, insured and tracked. Operating under the
              authority of the Nigerian Tourism Development Authority (NTDA), the
              system integrates hotel operations, insurance underwriting, revenue
              collection and law enforcement intelligence into a single
              comprehensive platform.
            </p>
          </div>

          {/* Feature grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="bg-white rounded-2xl border border-[#d0dbd2] p-6 sm:p-8 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-lg sm:text-xl font-extrabold text-[#0f1f12] mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-[#546459] leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/*  STAKEHOLDERS / PORTAL CARDS SECTION                         */}
      {/* ============================================================ */}
      <section className="bg-white py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          {/* Section header */}
          <div className="text-center mb-12 sm:mb-16">
            <div className="inline-block bg-[#b5860d]/10 text-[#b5860d] text-xs font-bold tracking-widest uppercase px-4 py-2 rounded-full mb-4">
              Stakeholder Access
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#0f1f12] mb-4">
              Platform Stakeholders
            </h2>
            <p className="text-[#546459] text-sm sm:text-base max-w-2xl mx-auto">
              Five distinct portals serve different stakeholder groups within the
              AVMS ecosystem. Click any card to access the demo portal.
            </p>
          </div>

          {/* Portal cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {PORTALS.map(({ key, desc, long }) => {
              const cfg = PORTAL_CFG[key]
              const cred = CREDS[key]
              return (
                <div
                  key={key}
                  className="group relative bg-white rounded-2xl border-2 border-[#d0dbd2] hover:border-[#008751] p-6 sm:p-8 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col"
                >
                  {/* Top row: icon + badge */}
                  <div className="flex items-start justify-between mb-4">
                    <PortalIcon portal={key} size={56} />
                    <span
                      className="text-[10px] font-bold tracking-wider uppercase px-3 py-1 rounded-full"
                      style={{
                        backgroundColor: cfg.color + '15',
                        color: cfg.color,
                      }}
                    >
                      {desc}
                    </span>
                  </div>

                  {/* Name */}
                  <h3 className="text-xl font-extrabold text-[#0f1f12] mb-2">
                    {cfg.name}
                  </h3>

                  {/* Description */}
                  <p className="text-sm text-[#546459] leading-relaxed mb-4 flex-1">
                    {long}
                  </p>

                  {/* Demo credentials */}
                  <div className="bg-[#f0f4f1] border border-[#d0dbd2] rounded-xl p-3 mb-5">
                    <div className="text-[10px] font-bold text-[#546459] uppercase tracking-wider mb-1.5">
                      Demo Credentials
                    </div>
                    <div className="font-mono text-xs text-[#2d4035] leading-relaxed">
                      <span className="text-[#546459]">Email:</span>{' '}
                      {cred.email}
                      <br />
                      <span className="text-[#546459]">Pass:</span> {cred.pass}
                    </div>
                  </div>

                  {/* Access button */}
                  <button
                    onClick={() => openPortal(key)}
                    className="w-full font-bold text-sm py-3 rounded-xl transition-all duration-200 text-white shadow-md hover:shadow-lg"
                    style={{ backgroundColor: cfg.color }}
                  >
                    Access {cfg.name} &rarr;
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/*  HOW IT WORKS SECTION                                        */}
      {/* ============================================================ */}
      <section className="bg-[#004d2a] relative overflow-hidden py-16 sm:py-24">
        <div className="absolute inset-0 landing-pattern pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          {/* Section header */}
          <div className="text-center mb-12 sm:mb-16">
            <div className="inline-block bg-white/10 text-[#e8c97a] text-xs font-bold tracking-widest uppercase px-4 py-2 rounded-full mb-4 border border-[#e8c97a]/30">
              Process Flow
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white mb-4">
              How It Works
            </h2>
            <p className="text-white/55 text-sm sm:text-base max-w-2xl mx-auto">
              From guest check-in to compliance monitoring &mdash; the entire
              process is automated, transparent and secure.
            </p>
          </div>

          {/* Steps grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((step, idx) => (
              <div
                key={step.num}
                className="relative bg-white/[0.07] border border-white/[0.12] rounded-2xl p-6 sm:p-8 hover:bg-white/[0.12] transition-all duration-300"
              >
                {/* Step number */}
                <div className="text-[#e8c97a] text-5xl sm:text-6xl font-extrabold opacity-30 absolute top-4 right-5 leading-none select-none">
                  {step.num}
                </div>

                {/* Icon */}
                <div className="text-4xl mb-4">{step.icon}</div>

                {/* Title */}
                <h3 className="text-lg sm:text-xl font-extrabold text-white mb-2">
                  {step.title}
                </h3>

                {/* Description */}
                <p className="text-sm text-white/55 leading-relaxed">
                  {step.desc}
                </p>

                {/* Connector arrow (not on last) */}
                {idx < STEPS.length - 1 && (
                  <div className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-[#b5860d] items-center justify-center text-white text-xs font-bold">
                    &rarr;
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/*  FOOTER                                                       */}
      {/* ============================================================ */}
      <footer id="contact" className="bg-[#0f1f12] text-white/60">
        {/* Top border accent */}
        <div className="h-1 bg-gradient-to-r from-[#008751] via-[#b5860d] to-[#008751]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 sm:gap-8">
            {/* Col 1: Brand */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-white/15 rounded-lg px-3 py-1.5 text-white font-extrabold text-base tracking-wider">
                  AVMS
                </div>
                <div className="bg-[#b5860d]/80 rounded-lg px-2.5 py-1 text-white font-bold text-xs">
                  VG
                </div>
              </div>
              <p className="text-sm leading-relaxed mb-4">
                Automated Visitors Management System &mdash; VisitGuard Insurance
                Platform. A Public&ndash;Private Partnership initiative of the
                Federal Republic of Nigeria.
              </p>
              <div className="text-xs text-white/30">
                Under the authority of the Nigerian Tourism Development Authority
                (NTDA)
              </div>
            </div>

            {/* Col 2: Quick Links */}
            <div>
              <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
                Quick Links
              </h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a
                    href="#home"
                    className="hover:text-white transition-colors"
                  >
                    Home
                  </a>
                </li>
                <li>
                  <a
                    href="#about"
                    className="hover:text-white transition-colors"
                  >
                    About AVMS
                  </a>
                </li>
                <li>
                  <Link
                    href="/verify"
                    className="hover:text-white transition-colors"
                  >
                    Verify Insurance
                  </Link>
                </li>
                <li>
                  <a
                    href="#faqs"
                    className="hover:text-white transition-colors"
                  >
                    FAQs
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 3: Regulatory */}
            <div>
              <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
                Regulatory Bodies
              </h4>
              <ul className="space-y-2.5 text-sm">
                <li>Nigerian Tourism Development Authority (NTDA)</li>
                <li>National Insurance Commission (NAICOM)</li>
                <li>Central Bank of Nigeria (CBN)</li>
                <li>Department of State Services (DSS)</li>
                <li>Nigeria Data Protection Commission (NDPC)</li>
              </ul>
            </div>

            {/* Col 4: Contact */}
            <div>
              <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
                Contact
              </h4>
              <ul className="space-y-2.5 text-sm">
                <li>Federal Secretariat Complex</li>
                <li>Shehu Shagari Way, Abuja FCT</li>
                <li>info@avms.gov.ng</li>
                <li>+234 9 290 0000</li>
              </ul>
            </div>
          </div>

          {/* Compliance badges */}
          <div className="mt-12 pt-8 border-t border-white/10 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            {[
              'NDPR Compliant',
              'NAICOM Licensed',
              'CBN Approved',
              'DSS Cleared',
              'ISO 27001',
              'FR008 Certified',
            ].map((badge) => (
              <span
                key={badge}
                className="bg-white/[0.06] border border-white/10 text-white/50 text-[10px] sm:text-xs font-semibold px-3 py-1.5 rounded-full"
              >
                {badge}
              </span>
            ))}
          </div>

          {/* Copyright */}
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/30">
            <span>
              &copy; {new Date().getFullYear()} Federal Republic of Nigeria
              &middot; NTDA &middot; AVMS VisitGuard Insurance Platform
            </span>
            <span>
              All rights reserved &middot;
              FR008
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
