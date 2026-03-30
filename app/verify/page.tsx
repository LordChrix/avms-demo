'use client'

import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { useStore, formatCurrency, formatDate } from '@/lib/store'
import Link from 'next/link'

export default function VerifyPage() {
  const { insuranceRecords, guests, hotels, insurers } = useStore()
  const [query, setQuery] = useState('')
  const [searched, setSearched] = useState(false)
  const [toastMsg, setToastMsg] = useState<string | null>(null)

  const record = searched
    ? insuranceRecords.find(
        (r) =>
          r.pno.toLowerCase() === query.trim().toLowerCase() ||
          r.cert.toLowerCase() === query.trim().toLowerCase()
      )
    : null

  const guest = record ? guests.find((g) => g.id === record.gid) : null
  const hotel = record ? hotels.find((h) => h.id === record.hid) : null
  const insurer = record ? insurers.find((i) => i.id === record.iid) : null

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    setSearched(true)
  }

  const handleReset = () => {
    setQuery('')
    setSearched(false)
  }

  const showToast = (msg: string) => {
    setToastMsg(msg)
    setTimeout(() => setToastMsg(null), 3000)
  }

  const isExpiredOrCancelled = record?.status === 'expired' || record?.status === 'cancelled'

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Toast */}
      {toastMsg && (
        <div className="fixed top-6 right-6 z-50 bg-gray-800 text-white px-5 py-3 rounded-lg shadow-xl text-sm font-medium animate-in fade-in slide-in-from-top-2">
          {toastMsg}
        </div>
      )}

      {/* Government-style header */}
      <header className="bg-[#004d2a] border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/15 text-white rounded-md px-3 py-1.5 text-base font-extrabold tracking-wide">
              AVMS
            </div>
            <div className="bg-[#b5860d] text-[#1a0e00] rounded-md px-2.5 py-1 text-xs font-extrabold">
              NTDA
            </div>
            <div className="bg-[#b82c1f]/70 text-white rounded-md px-2.5 py-1 text-xs font-extrabold">
              VG
            </div>
            <div className="hidden sm:block w-px h-6 bg-white/15 mx-2" />
            <div className="hidden sm:block">
              <div className="text-sm font-bold text-white">
                VisitGuard Insurance
              </div>
              <div className="text-[10px] text-white/55 tracking-wider uppercase">
                Certificate Verification Portal
              </div>
            </div>
          </div>
          <Link
            href="/"
            className="text-white/70 hover:text-white text-xs font-medium transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center px-4 sm:px-6 py-10 sm:py-16">
        <div className="w-full max-w-2xl">
          {/* Title section */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-[#004d2a]/10 text-[#004d2a] px-4 py-1.5 rounded-full text-xs font-semibold mb-4 tracking-wide uppercase">
              Public Verification Service
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight mb-3">
              Verify Insurance Certificate
            </h1>
            <p className="text-gray-500 text-sm sm:text-base max-w-md mx-auto leading-relaxed">
              Enter your policy number or certificate number to verify coverage
            </p>
          </div>

          {/* Search form */}
          <form onSubmit={handleVerify} className="mb-8">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                </div>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    if (searched) setSearched(false)
                  }}
                  placeholder="e.g. AIICO-VG-2026-00441 or VGC-2026-00441"
                  className="w-full pl-11 pr-4 py-3.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#004d2a]/30 focus:border-[#004d2a] bg-white shadow-sm placeholder:text-gray-400"
                />
              </div>
              <button
                type="submit"
                className="bg-[#004d2a] hover:bg-[#003d22] text-white font-semibold px-8 py-3.5 rounded-xl text-sm transition-colors shadow-sm shrink-0"
              >
                Verify
              </button>
            </div>
            {searched && (
              <button
                type="button"
                onClick={handleReset}
                className="mt-3 text-xs text-gray-500 hover:text-gray-700 underline underline-offset-2 transition-colors"
              >
                Clear and search again
              </button>
            )}
          </form>

          {/* Results */}
          {searched && record && (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              {/* Status banner */}
              {!isExpiredOrCancelled ? (
                <div className="bg-emerald-600 px-6 py-4 flex items-center gap-3">
                  <div className="bg-white/20 rounded-full p-1.5">
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="white"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-white font-bold text-lg">
                      Valid Insurance Certificate
                    </div>
                    <div className="text-white/75 text-xs">
                      This certificate is active and verified in the AVMS system
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-red-600 px-6 py-4 flex items-center gap-3">
                  <div className="bg-white/20 rounded-full p-1.5">
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="white"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="m15 9-6 6" />
                      <path d="m9 9 6 6" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-white font-bold text-lg">
                      Certificate {record.status === 'expired' ? 'Expired' : 'Cancelled'}
                    </div>
                    <div className="text-white/75 text-xs">
                      This certificate is no longer valid
                    </div>
                  </div>
                </div>
              )}

              {/* Certificate details */}
              <div className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
                  <DetailField
                    label="Policy Number"
                    value={record.pno}
                    mono
                  />
                  <DetailField
                    label="Certificate Number"
                    value={record.cert}
                    mono
                  />
                  <DetailField
                    label="Guest Name"
                    value={guest ? `${guest.fn} ${guest.ln}` : 'N/A'}
                  />
                  <DetailField
                    label="Hotel"
                    value={hotel?.name ?? 'N/A'}
                  />
                  <DetailField
                    label="Insurer"
                    value={insurer?.name ?? 'N/A'}
                  />
                  <DetailField
                    label="Coverage Type"
                    value={record.cover}
                  />
                  <DetailField
                    label="Premium Amount"
                    value={formatCurrency(record.prem)}
                  />
                  <DetailField
                    label="Payment Status"
                    value={record.paid ? 'Paid' : 'Unpaid'}
                    badge={record.paid ? 'green' : 'red'}
                  />
                  <DetailField
                    label="Issue Date"
                    value={formatDate(record.iss)}
                  />
                  <DetailField
                    label="Expiry Date"
                    value={formatDate(record.exp)}
                  />
                  <div className="sm:col-span-2">
                    <DetailField
                      label="Status"
                      value={record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                      badge={
                        record.status === 'active'
                          ? 'green'
                          : record.status === 'expired'
                            ? 'yellow'
                            : 'red'
                      }
                    />
                  </div>
                </div>

                {/* Divider */}
                <div className="border-t border-gray-100 my-6" />

                {/* Actions row */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={() => showToast('Certificate download coming soon')}
                    className="flex-1 flex items-center justify-center gap-2 bg-[#004d2a] hover:bg-[#003d22] text-white font-semibold px-5 py-3 rounded-xl text-sm transition-colors"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    Download Certificate
                  </button>

                  {/* QR code */}
                  <div className="flex items-center justify-center gap-3 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
                    <QRCodeSVG
                      value={JSON.stringify({ pol: record.pno, cert: record.cert, status: record.status })}
                      size={48}
                      bgColor="transparent"
                      fgColor="#004d2a"
                      level="M"
                    />
                    <div className="text-[10px] text-gray-500 leading-tight font-mono">
                      {record.cert}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Not found */}
          {searched && !record && (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="bg-red-600 px-6 py-4 flex items-center gap-3">
                <div className="bg-white/20 rounded-full p-1.5">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
                <div>
                  <div className="text-white font-bold text-lg">
                    Certificate Not Found
                  </div>
                  <div className="text-white/75 text-xs">
                    No matching record in the AVMS system
                  </div>
                </div>
              </div>
              <div className="p-6">
                <p className="text-gray-600 text-sm mb-4">
                  The policy or certificate number you entered could not be found
                  in our system.
                </p>
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <p className="text-amber-800 text-sm font-semibold mb-2">
                    Please check the following:
                  </p>
                  <ul className="text-amber-700 text-sm space-y-1.5 list-disc list-inside">
                    <li>
                      Ensure the policy number is correct (e.g. AIICO-VG-2026-00441)
                    </li>
                    <li>
                      Ensure the certificate number is correct (e.g.
                      VGC-2026-00441)
                    </li>
                    <li>Check for any typos or extra spaces</li>
                    <li>
                      Contact your hotel or insurer if the issue persists
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Initial state hint */}
          {!searched && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#9ca3af"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </div>
              <p className="text-gray-400 text-sm">
                Enter a policy or certificate number above to verify coverage
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-gray-400">
            AVMS VisitGuard Insurance Verification Portal &middot; Nigerian
            Tourism Development Authority
          </div>
          <Link
            href="/"
            className="text-xs text-[#004d2a] hover:underline font-medium"
          >
            Go to AVMS Home
          </Link>
        </div>
      </footer>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Helper: detail field renderer                                      */
/* ------------------------------------------------------------------ */

function DetailField({
  label,
  value,
  mono,
  badge,
}: {
  label: string
  value: string
  mono?: boolean
  badge?: 'green' | 'red' | 'yellow'
}) {
  return (
    <div>
      <div className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold mb-1">
        {label}
      </div>
      {badge ? (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
            badge === 'green'
              ? 'bg-emerald-100 text-emerald-700'
              : badge === 'yellow'
                ? 'bg-amber-100 text-amber-700'
                : 'bg-red-100 text-red-700'
          }`}
        >
          {value}
        </span>
      ) : (
        <div
          className={`text-sm font-medium text-gray-900 ${mono ? 'font-mono' : ''}`}
        >
          {value}
        </div>
      )}
    </div>
  )
}
