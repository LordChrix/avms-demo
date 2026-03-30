'use client'

import { useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { formatCurrency, formatDate } from '@/lib/store'
import { Button } from '@/components/ui/button'
import type { InsuranceRecord, Guest, Hotel, Insurer } from '@/lib/types'

interface InsuranceCertificateProps {
  record: InsuranceRecord
  guest: Guest | undefined
  hotel: Hotel | undefined
  insurer: Insurer | undefined
  onClose?: () => void
}

export function InsuranceCertificate({ record, guest, hotel, insurer, onClose }: InsuranceCertificateProps) {
  const printRef = useRef<HTMLDivElement>(null)

  const handlePrint = () => {
    const content = printRef.current
    if (!content) return
    const w = window.open('', '_blank', 'width=800,height=1000')
    if (!w) return
    w.document.write(`<!DOCTYPE html><html><head>
      <title>VisitGuard Certificate - ${record.pno}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        *{margin:0;padding:0;box-sizing:border-box}body{font-family:'DM Sans',system-ui,sans-serif;background:#fff;color:#0f1f12}
        @media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}.no-print{display:none!important}}
      </style></head><body>${content.outerHTML}</body></html>`)
    w.document.close()
    setTimeout(() => w.print(), 300)
  }

  const qrData = JSON.stringify({
    pol: record.pno, cert: record.cert,
    guest: guest ? `${guest.fn} ${guest.ln}` : '',
    hotel: hotel?.name || '', status: record.status, exp: record.exp,
  })

  const isValid = record.status === 'active' && record.paid

  return (
    <div>
      {/* Action bar */}
      <div className="flex flex-wrap gap-2 mb-5">
        <Button onClick={handlePrint} className="bg-[#006d3c] hover:bg-[#004d2a] text-white">Print Certificate</Button>
        <Button variant="outline" onClick={() => navigator.clipboard?.writeText(record.pno)}>Copy Policy #</Button>
        {onClose && <Button variant="outline" onClick={onClose}>Close</Button>}
      </div>

      {/* Certificate (rendered with Tailwind — also used for print innerHTML) */}
      <div ref={printRef} style={{ maxWidth: 720, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ background: '#004d2a', color: '#fff', padding: '20px 28px', borderRadius: '12px 12px 0 0', display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ background: 'rgba(255,255,255,.15)', padding: '6px 14px', borderRadius: 6, fontWeight: 800, fontSize: 15, letterSpacing: 1 }}>AVMS</div>
          <div>
            <div style={{ fontSize: 17, fontWeight: 800 }}>VisitGuard Insurance Certificate</div>
            <div style={{ fontSize: 10, opacity: .6, marginTop: 2 }}>Federal Republic of Nigeria &middot; NTDA &middot; FR008 Compliant</div>
          </div>
        </div>

        {/* Body */}
        <div style={{ border: '2px solid #d0dbd2', borderTop: 'none', borderRadius: '0 0 12px 12px', padding: 28, background: '#fff' }}>
          {/* Status */}
          <div style={{
            textAlign: 'center', padding: 14, marginBottom: 20, borderRadius: 8,
            background: isValid ? '#e6f2ec' : '#fdf1ef',
            border: `1px solid ${isValid ? '#b3d9c4' : '#f0a89f'}`,
            color: isValid ? '#006d3c' : '#b82c1f',
          }}>
            <div style={{ fontSize: 17, fontWeight: 800 }}>
              {isValid ? 'Valid Insurance Certificate' : record.status === 'expired' ? 'Certificate Expired' : record.status === 'cancelled' ? 'Certificate Cancelled' : 'Payment Pending'}
            </div>
          </div>

          {/* Premium */}
          <div style={{ background: '#f0f4f1', border: '1px solid #d0dbd2', borderRadius: 8, padding: 16, textAlign: 'center', marginBottom: 20 }}>
            <div style={{ fontSize: 10, color: '#546459', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700 }}>Total Premium</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#006d3c' }}>{formatCurrency(record.prem)}</div>
            <div style={{ fontSize: 10, color: '#546459', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700, marginTop: 4 }}>{record.cover}</div>
          </div>

          {/* Details grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 20 }}>
            <Field label="Policy Number" value={record.pno} mono />
            <Field label="Certificate Number" value={record.cert} mono />
            <Field label="Policyholder" value={guest ? `${guest.fn} ${guest.ln}` : '—'} />
            <Field label="Nationality" value={guest?.nat || '—'} />
            <Field label="NIN / Passport" value={guest?.nin || guest?.pass || '—'} mono />
            <Field label="Hotel" value={hotel?.name || '—'} />
            <Field label="Insurance Provider" value={insurer?.name || '—'} />
            <Field label="NAICOM License" value={insurer?.naicom || '—'} mono />
            <Field label="Date Issued" value={formatDate(record.iss)} />
            <Field label="Expiry Date" value={formatDate(record.exp)} />
            <Field label="Payment Status" value={record.paid ? 'PAID' : 'PENDING'} color={record.paid ? '#006d3c' : '#b82c1f'} />
            <Field label="Coverage Status" value={record.status.toUpperCase()} color={record.status === 'active' ? '#006d3c' : '#b82c1f'} />
          </div>

          {/* Divider */}
          <hr style={{ border: 'none', borderTop: '1px dashed #d0dbd2', margin: '20px 0' }} />

          {/* QR Code */}
          <div style={{ textAlign: 'center', padding: '12px 0' }}>
            <QRCodeSVG value={qrData} size={130} bgColor="white" fgColor="#004d2a" level="M" />
            <div style={{ fontSize: 10, color: '#546459', marginTop: 8 }}>Scan to verify &middot; {record.pno}</div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px dashed #d0dbd2', margin: '20px 0' }} />

          {/* Footer */}
          <div style={{ textAlign: 'center', paddingTop: 12, fontSize: 10, color: '#8fa694' }}>
            <div><strong style={{ color: '#006d3c' }}>AVMS VisitGuard Insurance</strong> &middot; Nigerian Tourism Development Authority (NTDA)</div>
            <div style={{ marginTop: 4 }}>Federal Ministry of Art, Culture, Tourism and Creative Economy</div>
            <div style={{ marginTop: 4 }}>DSS &middot; NAICOM &middot; CBN &middot; NDPR Compliant &middot; FR008</div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({ label, value, mono, color }: { label: string; value: string; mono?: boolean; color?: string }) {
  return (
    <div>
      <div style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, color: '#546459', marginBottom: 3 }}>{label}</div>
      <div style={{
        fontSize: 13, fontWeight: 600,
        fontFamily: mono ? "'DM Mono', monospace" : 'inherit',
        color: color || (mono ? '#006d3c' : '#0f1f12'),
      }}>{value}</div>
    </div>
  )
}
