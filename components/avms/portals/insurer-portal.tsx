'use client'

import { useState } from 'react'
import { useStore, formatCurrency, formatDate } from '@/lib/store'
import { PageHeader } from '../page-header'
import { StatCard, WalletCard } from '../stat-card'
import { AlertBanner } from '../alert-banner'
import { StatusBadge } from '../status-badge'
import { DataTable, CellMain, CellCode, CellMuted } from '../data-table'
import { Modal } from '../modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Claim } from '@/lib/types'

export function InsurerPortal() {
  const view = useStore((s) => s.view)

  switch (view) {
    case 'dash': return <InsurerDashboard />
    case 'records': return <GuestRecords />
    case 'hotels-view': return <SignedHotels />
    case 'wallet': return <RevenueWallet />
    case 'reports': return <Reports />
    default: return <InsurerDashboard />
  }
}

// ---------------------------------------------------------------------------
// 1. Dashboard
// ---------------------------------------------------------------------------
function InsurerDashboard() {
  const insurer = useStore((s) => s.getMyInsurer())
  const { hotels, insuranceRecords, transactions, claims, getHotel, getGuest, setView } = useStore()

  const partnerHotels = hotels.filter(h => h.insurer === insurer?.id)
  const insurerRecords = insuranceRecords.filter(r => r.iid === insurer?.id)
  const insurerTxns = transactions.filter(t => t.insurerId === insurer?.id)
  const insurerClaims = claims.filter(c => c.insurerId === insurer?.id)

  const activePolicies = insurerRecords.filter(r => r.status === 'active')
  const pendingClaims = insurerClaims.filter(c => c.status === 'pending')
  const approvedClaims = insurerClaims.filter(c => c.status === 'approved')
  const totalPremiumRevenue = insurerTxns.reduce((a, t) => a + t.ins, 0)
  const totalClaimsPaid = insurerClaims.filter(c => c.status === 'paid' || c.status === 'approved').reduce((a, c) => a + c.amt, 0)

  // Build recent policy rows by joining records to guests and hotels
  const recentPolicies = insurerRecords.slice(0, 8).map(r => {
    const guest = getGuest(r.gid)
    const hotel = getHotel(r.hid)
    return { ...r, guestName: guest ? `${guest.fn} ${guest.ln}` : '—', hotelName: hotel?.name || '—' }
  })

  return (
    <>
      <PageHeader
        breadcrumb={`Insurance Portal › <span class='text-[#006d3c] font-semibold'>${insurer?.name || 'Dashboard'}</span>`}
        title="Underwriting Dashboard"
        subtitle={`${insurer?.name} · NAICOM License: ${insurer?.naicom} · AVMS VisitGuard Partner`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setView('wallet')}>Wallet</Button>
            <Button size="sm" onClick={() => setView('records')}>Guest Records</Button>
          </>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Partner Hotels" value={partnerHotels.length} sub="Active partnerships" variant="blue" />
        <StatCard label="Active Policies" value={activePolicies.length} sub="Covered guests" variant="green" />
        <StatCard label="Premium Revenue" value={formatCurrency(totalPremiumRevenue)} sub="Total earned" variant="green" valueClassName="text-lg" />
        <StatCard label="Pending Claims" value={pendingClaims.length} sub="Awaiting review" variant="gold" />
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
        {/* Company Info */}
        <div className="bg-white border border-[#d0dbd2] rounded-lg p-5 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-3.5">Company Information</div>
          <div className="space-y-3">
            <div className="flex justify-between py-1.5 border-b border-[#d0dbd2]/40">
              <span className="text-[13px] text-[#546459]">NAICOM License</span>
              <span className="font-mono font-bold text-[#006d3c]">{insurer?.naicom}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#d0dbd2]/40">
              <span className="text-[13px] text-[#546459]">Status</span>
              <StatusBadge status={insurer?.status || 'active'} />
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#d0dbd2]/40">
              <span className="text-[13px] text-[#546459]">Total Policies Issued</span>
              <span className="font-bold">{insurer?.records}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#d0dbd2]/40">
              <span className="text-[13px] text-[#546459]">Registration Date</span>
              <span className="text-xs">{formatDate(insurer?.regDate || '')}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-[13px] text-[#546459]">Wallet Balance</span>
              <span className="font-bold text-[#006d3c]">{formatCurrency(insurer?.wallet || 0)}</span>
            </div>
          </div>
        </div>

        {/* Financial Summary */}
        <div className="bg-white border border-[#d0dbd2] rounded-lg p-5 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-3.5">Financial Summary</div>
          <div className="space-y-3">
            <div className="flex justify-between py-1.5 border-b border-[#d0dbd2]/40">
              <span className="text-[13px] text-[#546459]">Premium Collected</span>
              <span className="font-bold text-[#006d3c]">{formatCurrency(totalPremiumRevenue)}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#d0dbd2]/40">
              <span className="text-[13px] text-[#546459]">Claims Paid Out</span>
              <span className="font-bold text-[#b82c1f]">{formatCurrency(totalClaimsPaid)}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#d0dbd2]/40">
              <span className="text-[13px] text-[#546459]">Net Position</span>
              <span className={`font-bold ${totalPremiumRevenue - totalClaimsPaid >= 0 ? 'text-[#006d3c]' : 'text-[#b82c1f]'}`}>
                {formatCurrency(totalPremiumRevenue - totalClaimsPaid)}
              </span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-[13px] text-[#546459]">Loss Ratio</span>
              <span className="font-bold">{totalPremiumRevenue > 0 ? ((totalClaimsPaid / totalPremiumRevenue) * 100).toFixed(1) : 0}%</span>
            </div>
          </div>
        </div>

        {/* Claims Overview */}
        <div className="bg-white border border-[#d0dbd2] rounded-lg p-5 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-3.5">Claims Overview</div>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="text-center p-3 bg-[#b5860d]/10 border border-[#b5860d]/20 rounded-lg">
              <span className="text-2xl font-extrabold text-[#b5860d]">{pendingClaims.length}</span>
              <p className="text-[10px] text-[#546459]">Pending Review</p>
            </div>
            <div className="text-center p-3 bg-[#006d3c]/10 border border-[#006d3c]/20 rounded-lg">
              <span className="text-2xl font-extrabold text-[#006d3c]">{approvedClaims.length}</span>
              <p className="text-[10px] text-[#546459]">Approved</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="text-center p-3 bg-[#b82c1f]/10 border border-[#b82c1f]/20 rounded-lg">
              <span className="text-2xl font-extrabold text-[#b82c1f]">{insurerClaims.filter(c => c.status === 'rejected').length}</span>
              <p className="text-[10px] text-[#546459]">Rejected</p>
            </div>
            <div className="text-center p-3 bg-[#2471a3]/10 border border-[#2471a3]/20 rounded-lg">
              <span className="text-2xl font-extrabold text-[#2471a3]">{insurerClaims.length}</span>
              <p className="text-[10px] text-[#546459]">Total Filed</p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="w-full" onClick={() => setView('wallet')}>
            Process Claims →
          </Button>
        </div>
      </div>

      {/* Recent Policies Table */}
      <DataTable
        title="Recent Policy Issuances"
        titleActions={<Button variant="outline" size="sm" onClick={() => setView('records')}>All Records</Button>}
        columns={[
          { key: 'pno', header: 'Policy #', render: (r) => <CellCode>{r.pno}</CellCode> },
          { key: 'guestName', header: 'Guest', render: (r) => <CellMain title={r.guestName} /> },
          { key: 'hotelName', header: 'Hotel', render: (r) => <span className="text-xs">{r.hotelName}</span> },
          { key: 'cover', header: 'Coverage', render: (r) => <span className="text-xs">{r.cover}</span> },
          { key: 'prem', header: 'Premium', render: (r) => <span className="font-bold">{formatCurrency(r.prem)}</span> },
          { key: 'iss', header: 'Issued', render: (r) => <CellMuted>{formatDate(r.iss)}</CellMuted> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
        data={recentPolicies}
        rowKey={(r) => r.id}
      />
    </>
  )
}

// ---------------------------------------------------------------------------
// 2. Guest Records
// ---------------------------------------------------------------------------
function GuestRecords() {
  const insurer = useStore((s) => s.getMyInsurer())
  const { insuranceRecords, getHotel, getGuest, setView } = useStore()
  const [selectedRecord, setSelectedRecord] = useState<string | null>(null)

  const insurerRecords = insuranceRecords.filter(r => r.iid === insurer?.id)
  const activeCount = insurerRecords.filter(r => r.status === 'active').length
  const paidCount = insurerRecords.filter(r => r.paid).length
  const totalPremiums = insurerRecords.reduce((a, r) => a + r.prem, 0)

  // Enrich records with guest and hotel data
  const enrichedRecords = insurerRecords.map(r => {
    const guest = getGuest(r.gid)
    const hotel = getHotel(r.hid)
    return {
      ...r,
      guestName: guest ? `${guest.fn} ${guest.ln}` : '—',
      guestNat: guest?.nat || '—',
      guestPhone: guest?.phone || '—',
      guestEmail: guest?.email || '—',
      guestPass: guest?.pass || '—',
      guestNin: guest?.nin || '—',
      hotelName: hotel?.name || '—',
      hotelLoc: hotel?.loc || '—',
    }
  })

  const selected = selectedRecord ? enrichedRecords.find(r => r.id === selectedRecord) : null

  return (
    <>
      <PageHeader
        breadcrumb={`Insurance › <span class='text-[#006d3c] font-semibold'>Guest Records</span>`}
        title="Guest Insurance Records"
        subtitle={`${insurer?.name} · All insurance records issued to hotel guests`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setView('dash')}>Dashboard</Button>
            <Button variant="outline" size="sm" onClick={() => setView('hotels-view')}>Signed Hotels</Button>
          </>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Total Records" value={insurerRecords.length} sub="All insurance records" variant="blue" />
        <StatCard label="Active Policies" value={activeCount} sub="Currently in force" variant="green" />
        <StatCard label="Premiums Collected" value={formatCurrency(totalPremiums)} sub="Gross premium" variant="green" valueClassName="text-lg" />
        <StatCard label="Payment Rate" value={insurerRecords.length > 0 ? `${Math.round((paidCount / insurerRecords.length) * 100)}%` : '0%'} sub={`${paidCount} of ${insurerRecords.length} paid`} variant={paidCount === insurerRecords.length ? 'green' : 'gold'} />
      </div>

      {/* Data Table */}
      <DataTable
        title="All Guest Insurance Records"
        searchable
        searchPlaceholder="Search by policy, guest, hotel..."
        columns={[
          { key: 'pno', header: 'Policy #', render: (r) => <CellCode>{r.pno}</CellCode> },
          { key: 'guestName', header: 'Guest Name', render: (r) => <CellMain title={r.guestName} subtitle={r.guestNat} /> },
          { key: 'hotelName', header: 'Hotel', render: (r) => <span className="text-xs">{r.hotelName}</span> },
          { key: 'cover', header: 'Coverage', render: (r) => <span className="text-xs">{r.cover}</span> },
          { key: 'prem', header: 'Premium', render: (r) => <span className="font-bold">{formatCurrency(r.prem)}</span> },
          { key: 'iss', header: 'Issued', render: (r) => <CellMuted>{formatDate(r.iss)}</CellMuted> },
          { key: 'exp', header: 'Expiry', render: (r) => <CellMuted>{formatDate(r.exp)}</CellMuted> },
          { key: 'paid', header: 'Paid', render: (r) => <StatusBadge status={r.paid ? 'paid' : 'unpaid'} /> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'actions', header: '', render: (r) => (
            <Button variant="outline" size="sm" onClick={() => setSelectedRecord(r.id)}>View</Button>
          )},
        ]}
        data={enrichedRecords}
        rowKey={(r) => r.id}
      />

      {/* Record Detail Modal */}
      <Modal open={!!selected} onClose={() => setSelectedRecord(null)} title={`Policy: ${selected?.pno || ''}`}>
        {selected && (
          <div className="space-y-5">
            {/* Policy Info */}
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-2">Policy Information</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Policy Number</Label><p className="font-mono font-bold text-[#006d3c]">{selected.pno}</p></div>
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Certificate</Label><p className="font-mono text-xs">{selected.cert}</p></div>
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Status</Label><StatusBadge status={selected.status} /></div>
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Coverage</Label><p className="text-sm">{selected.cover}</p></div>
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Premium</Label><p className="font-bold text-[#006d3c]">{formatCurrency(selected.prem)}</p></div>
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Payment</Label><StatusBadge status={selected.paid ? 'paid' : 'unpaid'} /></div>
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Issue Date</Label><p className="text-sm">{formatDate(selected.iss)}</p></div>
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Expiry Date</Label><p className="text-sm">{formatDate(selected.exp)}</p></div>
              </div>
            </div>

            {/* Guest Info */}
            <div className="border-t border-[#d0dbd2]/40 pt-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-2">Guest Information</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Full Name</Label><p className="font-semibold">{selected.guestName}</p></div>
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Nationality</Label><p>{selected.guestNat}</p></div>
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Phone</Label><p className="text-sm">{selected.guestPhone}</p></div>
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Email</Label><p className="text-sm">{selected.guestEmail}</p></div>
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">NIN</Label><p className="font-mono text-xs">{selected.guestNin || '—'}</p></div>
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Passport</Label><p className="font-mono text-xs">{selected.guestPass || '—'}</p></div>
              </div>
            </div>

            {/* Hotel Info */}
            <div className="border-t border-[#d0dbd2]/40 pt-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-2">Hotel Information</div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Hotel Name</Label><p className="font-semibold">{selected.hotelName}</p></div>
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Location</Label><p className="text-sm">{selected.hotelLoc}</p></div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}

// ---------------------------------------------------------------------------
// 3. Signed Hotels
// ---------------------------------------------------------------------------
function SignedHotels() {
  const insurer = useStore((s) => s.getMyInsurer())
  const { hotels, setView } = useStore()

  const partnerHotels = hotels.filter(h => h.insurer === insurer?.id)
  const compliantCount = partnerHotels.filter(h => h.compliance === 'compliant').length
  const totalGuests = partnerHotels.reduce((a, h) => a + h.guests, 0)
  const totalPremiums = partnerHotels.reduce((a, h) => a + h.prem, 0)

  return (
    <>
      <PageHeader
        breadcrumb={`Insurance › <span class='text-[#006d3c] font-semibold'>Signed Hotels</span>`}
        title="Signed Hotels"
        subtitle={`${insurer?.name} · Hotels registered under your insurance partnership`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setView('dash')}>Dashboard</Button>
            <Button variant="outline" size="sm" onClick={() => setView('records')}>Guest Records</Button>
          </>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Total Partners" value={partnerHotels.length} sub="Signed hotels" variant="blue" />
        <StatCard label="Compliant" value={compliantCount} sub={`of ${partnerHotels.length} hotels`} variant="green" />
        <StatCard label="Total Guests" value={totalGuests.toLocaleString()} sub="Guests served" variant="green" />
        <StatCard label="Total Premiums" value={formatCurrency(totalPremiums)} sub="Gross collection" variant="green" valueClassName="text-lg" />
      </div>

      {/* Hotels Table */}
      <DataTable
        title={`Partner Hotels (${partnerHotels.length})`}
        searchable
        searchPlaceholder="Search hotels..."
        columns={[
          { key: 'name', header: 'Hotel', render: (h) => <CellMain title={h.name} subtitle={h.email} /> },
          { key: 'loc', header: 'Location', render: (h) => <span className="text-sm">{h.loc}</span> },
          { key: 'stars', header: 'Star Rating', render: (h) => <span>{'⭐'.repeat(h.stars)}</span> },
          { key: 'guests', header: 'Total Guests', render: (h) => <span className="font-bold">{h.guests}</span> },
          { key: 'prem', header: 'Premiums Collected', render: (h) => <span className="font-bold text-[#006d3c]">{formatCurrency(h.prem)}</span> },
          { key: 'compliance', header: 'Compliance', render: (h) => <StatusBadge status={h.compliance} /> },
          { key: 'lastPmt', header: 'Last Payment', render: (h) => <CellMuted>{formatDate(h.lastPmt)}</CellMuted> },
        ]}
        data={partnerHotels}
        rowKey={(h) => h.id}
      />
    </>
  )
}

// ---------------------------------------------------------------------------
// 4. Revenue Wallet
// ---------------------------------------------------------------------------
function RevenueWallet() {
  const insurer = useStore((s) => s.getMyInsurer())
  const { transactions, claims, updateClaim, showToast, setView } = useStore()

  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null)
  const [showReview, setShowReview] = useState(false)
  const [showWithdrawal, setShowWithdrawal] = useState(false)
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [decision, setDecision] = useState<'approved' | 'rejected'>('approved')
  const [notes, setNotes] = useState('')

  const insurerTxns = transactions.filter(t => t.insurerId === insurer?.id)
  const insurerClaims = claims.filter(c => c.insurerId === insurer?.id)

  const totalEarned = insurerTxns.filter(t => t.status === 'settled').reduce((a, t) => a + t.ins, 0)
  const thisMonth = insurerTxns
    .filter(t => t.status === 'settled' && t.date.startsWith(new Date().toISOString().slice(0, 7)))
    .reduce((a, t) => a + t.ins, 0)
  const pendingAmount = insurerTxns.filter(t => t.status === 'pending').reduce((a, t) => a + t.amt, 0)
  const claimsPaid = insurerClaims.filter(c => c.status === 'approved' || c.status === 'paid').reduce((a, c) => a + c.amt, 0)
  const pendingClaims = insurerClaims.filter(c => c.status === 'pending')

  const openReview = (claim: Claim) => {
    setSelectedClaim(claim)
    setShowReview(true)
    setDecision('approved')
    setNotes('')
  }

  const submitDecision = () => {
    if (!selectedClaim) return
    updateClaim(selectedClaim.id, {
      status: decision,
      reviewer: 'Current User',
      reviewDate: new Date().toISOString().split('T')[0],
      notes,
    })
    setShowReview(false)
    setSelectedClaim(null)
    showToast(`Claim ${selectedClaim.ref} ${decision === 'approved' ? 'approved' : 'rejected'} successfully`)
  }

  return (
    <>
      <PageHeader
        breadcrumb={`Insurance › <span class='text-[#006d3c] font-semibold'>Revenue Wallet</span>`}
        title="Revenue Wallet"
        subtitle={`${insurer?.name} · Premium revenue and claims processing`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setView('dash')}>Dashboard</Button>
            <Button variant="outline" size="sm" onClick={() => setView('reports')}>Reports</Button>
          </>
        }
      />

      {/* Wallet Card */}
      <div className="mb-5">
        <WalletCard
          balance={formatCurrency(insurer?.wallet || 0)}
          accountInfo={`${insurer?.name} · ${insurer?.naicom}`}
        >
          <Button size="sm" variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-white/20"
            onClick={() => { setWithdrawAmount(''); setShowWithdrawal(true) }}>
            Request Withdrawal
          </Button>
          <Button size="sm" variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-white/20"
            onClick={() => {
              const rows = insurerTxns.map(t => `${t.ref},${t.date},${t.amt},${t.ins},${t.status}`).join('\n')
              const csv = `Reference,Date,Amount,Earned,Status\n${rows}`
              const blob = new Blob([csv], { type: 'text/csv' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url; a.download = `${insurer?.name?.replace(/\s/g, '_')}_statement.csv`; a.click()
              URL.revokeObjectURL(url)
              showToast('Statement downloaded')
            }}>
            Download Statement
          </Button>
        </WalletCard>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Total Earned" value={formatCurrency(totalEarned)} sub="Settled revenue" variant="green" valueClassName="text-lg" />
        <StatCard label="This Month" value={formatCurrency(thisMonth)} sub="Current month revenue" variant="green" valueClassName="text-lg" />
        <StatCard label="Pending Settlement" value={formatCurrency(pendingAmount)} sub="Awaiting settlement" variant="gold" valueClassName="text-lg" />
        <StatCard label="Claims Paid" value={formatCurrency(claimsPaid)} sub={`${insurerClaims.filter(c => c.status === 'approved' || c.status === 'paid').length} claims disbursed`} variant="red" valueClassName="text-lg" />
      </div>

      {/* Two-column: Transactions + Claims */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Transactions */}
        <DataTable
          title="Recent Transactions"
          searchable
          searchPlaceholder="Search transactions..."
          columns={[
            { key: 'ref', header: 'Reference', render: (t) => <CellCode>{t.ref}</CellCode> },
            { key: 'amt', header: 'Amount', render: (t) => <span className="font-bold">{formatCurrency(t.amt)}</span> },
            { key: 'ins', header: 'Insurer Share', render: (t) => <span className="text-[#006d3c] font-semibold">{formatCurrency(t.ins)}</span> },
            { key: 'date', header: 'Date', render: (t) => <CellMuted>{formatDate(t.date)}</CellMuted> },
            { key: 'status', header: 'Status', render: (t) => <StatusBadge status={t.status} /> },
          ]}
          data={insurerTxns}
          rowKey={(t) => t.id}
        />

        {/* Claims Processing */}
        <div className="bg-white border border-[#d0dbd2] rounded-lg overflow-hidden shadow-sm">
          <div className="flex items-center justify-between px-5 py-3.5 bg-[#f0f4f1] border-b border-[#d0dbd2]">
            <h3 className="text-sm font-bold">Claims Processing</h3>
            <StatusBadge status={pendingClaims.length > 0 ? 'pending' : 'active'} className="text-[10px]" />
          </div>

          {pendingClaims.length > 0 ? (
            <div className="divide-y divide-[#e4ebe5]">
              {pendingClaims.map(c => (
                <div key={c.id} className="px-5 py-3.5 hover:bg-[#f2f8f4] transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs font-bold text-[#006d3c]">{c.ref}</span>
                        <StatusBadge status={c.type} />
                      </div>
                      <p className="text-sm font-semibold truncate">{c.guestName}</p>
                      <p className="text-[11px] text-[#546459]">{c.hotel} · Filed {formatDate(c.filed)}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-[#006d3c] mb-1">{formatCurrency(c.amt)}</p>
                      <Button size="sm" onClick={() => openReview(c)}>Review</Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center">
              <AlertBanner variant="green" icon="✓">No pending claims to review</AlertBanner>
            </div>
          )}

          {/* Show approved/rejected below */}
          {insurerClaims.filter(c => c.status !== 'pending').length > 0 && (
            <div className="border-t border-[#d0dbd2]">
              <div className="px-5 py-2.5 bg-[#f0f4f1]">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Processed Claims</span>
              </div>
              <div className="divide-y divide-[#e4ebe5]">
                {insurerClaims.filter(c => c.status !== 'pending').map(c => (
                  <div key={c.id} className="px-5 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-[#546459]">{c.ref}</span>
                        <StatusBadge status={c.status} />
                      </div>
                      <p className="text-[12px] text-[#546459]">{c.guestName} · {formatCurrency(c.amt)}</p>
                    </div>
                    <CellMuted>{c.reviewDate ? formatDate(c.reviewDate) : '—'}</CellMuted>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Claim Review Modal */}
      <Modal
        open={showReview}
        onClose={() => { setShowReview(false); setSelectedClaim(null) }}
        title="Review Claim"
        footer={
          <>
            <Button variant="outline" onClick={() => { setShowReview(false); setSelectedClaim(null) }}>Cancel</Button>
            <Button
              variant={decision === 'approved' ? 'default' : 'destructive'}
              onClick={submitDecision}
            >
              {decision === 'approved' ? 'Approve Claim' : 'Reject Claim'}
            </Button>
          </>
        }
      >
        {selectedClaim && (
          <>
            <div className="bg-[#e4ebe5] rounded-lg p-3 mb-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Claim Ref</Label><p className="font-mono font-bold">{selectedClaim.ref}</p></div>
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Amount</Label><p className="font-bold text-[#006d3c]">{formatCurrency(selectedClaim.amt)}</p></div>
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Type</Label><StatusBadge status={selectedClaim.type} /></div>
              </div>
            </div>

            <div className="mb-3">
              <Label className="text-[10px] font-bold uppercase text-[#8fa694]">Guest</Label>
              <p className="text-sm">{selectedClaim.guestName}</p>
            </div>
            <div className="mb-3">
              <Label className="text-[10px] font-bold uppercase text-[#8fa694]">Hotel</Label>
              <p className="text-sm">{selectedClaim.hotel}</p>
            </div>
            <div className="mb-4">
              <Label className="text-[10px] font-bold uppercase text-[#8fa694]">Description</Label>
              <p className="text-[13px]">{selectedClaim.desc}</p>
            </div>

            <div className="space-y-1.5 mb-3">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Decision *</Label>
              <Select value={decision} onValueChange={(v) => setDecision(v as 'approved' | 'rejected')}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="approved">Approve - Pay Claim</SelectItem>
                  <SelectItem value="rejected">Reject - Deny Claim</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Review Notes</Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add notes for this decision..."
                rows={3}
              />
            </div>

            {decision === 'approved' && (
              <AlertBanner variant="green" icon="✓" className="mt-4">
                Approved amount of {formatCurrency(selectedClaim.amt)} will be disbursed to the guest.
              </AlertBanner>
            )}
            {decision === 'rejected' && (
              <AlertBanner variant="red" icon="✗" className="mt-4">
                Claim will be rejected. Guest will be notified of the decision.
              </AlertBanner>
            )}
          </>
        )}
      </Modal>

      {/* Withdrawal Modal */}
      <Modal
        open={showWithdrawal}
        onClose={() => setShowWithdrawal(false)}
        title="Request Withdrawal"
        small
        footer={
          <>
            <Button variant="outline" onClick={() => setShowWithdrawal(false)}>Cancel</Button>
            <Button onClick={() => {
              const amt = Number(withdrawAmount)
              if (!amt || amt <= 0) { showToast('Enter a valid amount', 'error'); return }
              if (amt > (insurer?.wallet || 0)) { showToast('Amount exceeds wallet balance', 'error'); return }
              setShowWithdrawal(false)
              showToast(`Withdrawal of ${formatCurrency(amt)} submitted — processing within 3 business days`)
            }}>Submit Request</Button>
          </>
        }
      >
        <div className="space-y-4">
          <AlertBanner variant="green" icon="💰">
            Available balance: <strong>{formatCurrency(insurer?.wallet || 0)}</strong>
          </AlertBanner>
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Withdrawal Amount (NGN) *</Label>
            <Input
              type="number"
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              placeholder="Enter amount..."
              min={1}
              max={insurer?.wallet || 0}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Bank Account</Label>
            <div className="bg-[#f0f4f1] border border-[#d0dbd2] rounded-lg p-3 text-sm">
              <p className="font-semibold">{insurer?.name}</p>
              <p className="text-[#546459] text-xs">GTBank · 0012345678 · Verified</p>
            </div>
          </div>
          <AlertBanner variant="gold" icon="ℹ">
            Withdrawals are processed within 3 business days via CBN payment rails.
          </AlertBanner>
        </div>
      </Modal>
    </>
  )
}

// ---------------------------------------------------------------------------
// 5. Reports
// ---------------------------------------------------------------------------
function Reports() {
  const insurer = useStore((s) => s.getMyInsurer())
  const { hotels, guests, insuranceRecords, transactions, claims, showToast, setView } = useStore()

  const partnerHotels = hotels.filter(h => h.insurer === insurer?.id)
  const insurerRecords = insuranceRecords.filter(r => r.iid === insurer?.id)
  const insurerTxns = transactions.filter(t => t.insurerId === insurer?.id)
  const insurerClaims = claims.filter(c => c.insurerId === insurer?.id)

  const totalRevenue = insurerTxns.filter(t => t.status === 'settled').reduce((a, t) => a + t.ins, 0)
  const totalClaims = insurerClaims.reduce((a, c) => a + c.amt, 0)
  const activePolicies = insurerRecords.filter(r => r.status === 'active').length

  const downloadCSV = (filename: string, header: string, rows: string[]) => {
    const csv = [header, ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = filename; a.click()
    URL.revokeObjectURL(url)
    showToast(`${filename} downloaded successfully`)
  }

  const generateRevenue = () => {
    downloadCSV(
      'revenue_report.csv',
      'Reference,Date,Premium,Earned,Status',
      insurerTxns.map(t => `${t.ref},${t.date},${t.amt},${t.ins},${t.status}`)
    )
  }

  const generateClaims = () => {
    downloadCSV(
      'claims_report.csv',
      'Reference,Guest,Hotel,Type,Amount,Filed,Status,Reviewer,Notes',
      insurerClaims.map(c => `${c.ref},"${c.guestName}","${c.hotel}",${c.type},${c.amt},${c.filed},${c.status},${c.reviewer || ''},${c.notes || ''}`)
    )
  }

  const generateHotels = () => {
    downloadCSV(
      'hotel_performance.csv',
      'Hotel,Location,Stars,Guests,Premiums,Pending,Compliance,LastPayment',
      partnerHotels.map(h => `"${h.name}","${h.loc}",${h.stars},${h.guests},${h.prem},${h.pending},${h.compliance},${h.lastPmt}`)
    )
  }

  const generateCompliance = () => {
    downloadCSV(
      'compliance_report.csv',
      'PolicyNumber,Certificate,Guest,Hotel,Coverage,Premium,Issued,Expiry,Paid,Status',
      insurerRecords.map(r => {
        const g = guests.find(guest => guest.id === r.gid)
        const h = hotels.find(hotel => hotel.id === r.hid)
        return `${r.pno},${r.cert},"${g ? g.fn + ' ' + g.ln : ''}","${h?.name || ''}",${r.cover},${r.prem},${r.iss},${r.exp},${r.paid},${r.status}`
      })
    )
  }

  const reportTypes = [
    { title: 'Monthly Revenue Report', desc: 'Premium collections and net income across all partner hotels.', icon: '💰', color: 'bg-[#006d3c]/10 border-[#006d3c]/20', action: generateRevenue },
    { title: 'Claims Analysis', desc: 'Filed claims, approval rates, processing times, and loss ratios.', icon: '📊', color: 'bg-[#2471a3]/10 border-[#2471a3]/20', action: generateClaims },
    { title: 'Hotel Performance', desc: 'Guest volumes, premium collection, compliance status per hotel.', icon: '🏨', color: 'bg-[#b5860d]/10 border-[#b5860d]/20', action: generateHotels },
    { title: 'Compliance Report', desc: 'NAICOM compliance, policy audit trail, FR008 adherence.', icon: '⚖', color: 'bg-[#6c3483]/10 border-[#6c3483]/20', action: generateCompliance },
  ]

  return (
    <>
      <PageHeader
        breadcrumb={`Insurance › <span class='text-[#006d3c] font-semibold'>Reports</span>`}
        title="Reports & Analytics"
        subtitle={`${insurer?.name} · Generate and download insurance reports`}
        actions={<Button variant="outline" size="sm" onClick={() => setView('dash')}>Dashboard</Button>}
      />

      {/* Report Type Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
        {reportTypes.map((report) => (
          <div key={report.title} className={`border rounded-lg p-5 shadow-sm ${report.color}`}>
            <div className="flex items-start gap-3">
              <span className="text-2xl">{report.icon}</span>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-sm mb-1">{report.title}</h3>
                <p className="text-[12px] text-[#546459] leading-relaxed mb-3">{report.desc}</p>
                <Button size="sm" variant="outline" onClick={report.action}>
                  Download CSV
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Stats */}
      <div className="bg-white border border-[#d0dbd2] rounded-lg p-5 shadow-sm">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-4">Report Summary Statistics</div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-[#f0f4f1] rounded-lg">
            <span className="text-2xl font-extrabold text-[#006d3c]">{partnerHotels.length}</span>
            <p className="text-[11px] text-[#546459] mt-1">Partner Hotels</p>
          </div>
          <div className="text-center p-4 bg-[#f0f4f1] rounded-lg">
            <span className="text-2xl font-extrabold text-[#006d3c]">{activePolicies}</span>
            <p className="text-[11px] text-[#546459] mt-1">Active Policies</p>
          </div>
          <div className="text-center p-4 bg-[#f0f4f1] rounded-lg">
            <span className="text-lg font-extrabold text-[#006d3c]">{formatCurrency(totalRevenue)}</span>
            <p className="text-[11px] text-[#546459] mt-1">Total Revenue</p>
          </div>
          <div className="text-center p-4 bg-[#f0f4f1] rounded-lg">
            <span className="text-lg font-extrabold text-[#b82c1f]">{formatCurrency(totalClaims)}</span>
            <p className="text-[11px] text-[#546459] mt-1">Total Claims Filed</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
          <div className="text-center p-4 bg-[#f0f4f1] rounded-lg">
            <span className="text-2xl font-extrabold text-[#2471a3]">{insurerRecords.length}</span>
            <p className="text-[11px] text-[#546459] mt-1">Total Records</p>
          </div>
          <div className="text-center p-4 bg-[#f0f4f1] rounded-lg">
            <span className="text-2xl font-extrabold text-[#b5860d]">{insurerClaims.filter(c => c.status === 'pending').length}</span>
            <p className="text-[11px] text-[#546459] mt-1">Pending Claims</p>
          </div>
          <div className="text-center p-4 bg-[#f0f4f1] rounded-lg">
            <span className="text-2xl font-extrabold text-[#006d3c]">{insurerClaims.filter(c => c.status === 'approved').length}</span>
            <p className="text-[11px] text-[#546459] mt-1">Approved Claims</p>
          </div>
          <div className="text-center p-4 bg-[#f0f4f1] rounded-lg">
            <span className="text-2xl font-extrabold text-[#006d3c]">
              {totalRevenue > 0 ? ((totalClaims / totalRevenue) * 100).toFixed(1) : '0.0'}%
            </span>
            <p className="text-[11px] text-[#546459] mt-1">Loss Ratio</p>
          </div>
        </div>
      </div>
    </>
  )
}
