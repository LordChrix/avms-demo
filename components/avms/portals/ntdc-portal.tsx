'use client'

import { useState } from 'react'
import { useStore, formatCurrency, formatDate } from '@/lib/store'
import { PageHeader } from '../page-header'
import { StatCard } from '../stat-card'
import { AlertBanner } from '../alert-banner'
import { StatusBadge } from '../status-badge'
import { DataTable, CellMain, CellCode, CellMuted } from '../data-table'
import { Modal } from '../modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Hotel, Alert } from '@/lib/types'

export function NtdcPortal() {
  const view = useStore((s) => s.view)

  switch (view) {
    case 'dash': return <NtdcDashboard />
    case 'hotels-comp': return <HotelCompliance />
    case 'all-records': return <AllInsuranceRecords />
    case 'all-reservations': return <AllReservations />
    case 'alerts': return <AlertsManagement />
    case 'reports': return <Reports />
    default: return <NtdcDashboard />
  }
}

/* ──────────────────────────────────────────────────────────────────────
   1. NTDC Dashboard
   ────────────────────────────────────────────────────────────────────── */

function NtdcDashboard() {
  const { hotels, transactions, guests, alerts, setView } = useStore()

  const compliant = hotels.filter(h => h.compliance === 'compliant').length
  const partial = hotels.filter(h => h.compliance === 'partial').length
  const nonCompliant = hotels.filter(h => h.compliance === 'non-compliant').length

  const settled = transactions.filter(t => t.status === 'settled')
  const ntdaRevenue = settled.reduce((a, t) => a + t.ntda, 0)
  const totalGuests = guests.length

  const criticalAlerts = alerts.filter(a => a.priority === 'high' && a.status === 'active')

  return (
    <>
      <PageHeader
        breadcrumb="NTDC Portal &rsaquo; <span class='text-[#006d3c] font-semibold'>Dashboard</span>"
        title="NTDC Oversight Dashboard"
        subtitle="Nigerian Tourism Development Corporation &middot; FR008 Compliance Monitoring"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setView('alerts')}>Alerts</Button>
            <Button size="sm" onClick={() => setView('hotels-comp')}>Compliance Status</Button>
          </>
        }
      />

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Registered Hotels" value={hotels.length} sub={`${compliant} compliant`} variant="green" />
        <StatCard label="Total Guest Records" value={totalGuests} sub="Verified registrations" variant="green" />
        <StatCard label="NTDA Revenue" value={formatCurrency(ntdaRevenue)} sub="Total collected" variant="gold" valueClassName="text-xl" />
        <StatCard label="Critical Alerts" value={criticalAlerts.length} sub="Require attention" variant="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
        {/* Compliance Overview */}
        <div className="bg-white border border-[#d0dbd2] rounded-lg p-5 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-4">Compliance Overview</div>

          <div className="flex h-4 rounded-full overflow-hidden gap-0.5 mb-4">
            {compliant > 0 && <div className="bg-[#008751]" style={{ flex: compliant }} />}
            {partial > 0 && <div className="bg-[#b5860d]" style={{ flex: partial }} />}
            {nonCompliant > 0 && <div className="bg-[#b82c1f]" style={{ flex: nonCompliant }} />}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#008751]" />
                <span className="text-sm">Compliant</span>
              </div>
              <span className="font-bold text-[#006d3c]">{compliant}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#b5860d]" />
                <span className="text-sm">Partial Compliance</span>
              </div>
              <span className="font-bold text-[#b5860d]">{partial}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#b82c1f]" />
                <span className="text-sm">Non-Compliant</span>
              </div>
              <span className="font-bold text-[#b82c1f]">{nonCompliant}</span>
            </div>
          </div>

          <Button variant="outline" size="sm" className="w-full mt-4" onClick={() => setView('hotels-comp')}>
            Full Compliance Report &rarr;
          </Button>
        </div>

        {/* Revenue Distribution */}
        <div className="bg-white border border-[#d0dbd2] rounded-lg p-5 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-4">NTDA Revenue</div>

          <div className="text-center py-4 border-b border-[#d0dbd2]/40 mb-4">
            <span className="text-3xl font-extrabold text-[#b5860d]">{formatCurrency(ntdaRevenue)}</span>
            <p className="text-[12px] text-[#546459] mt-1">Federal Government Share</p>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between py-1.5 border-b border-[#d0dbd2]/40">
              <span className="text-[13px] text-[#546459]">This Month</span>
              <span className="font-bold">{formatCurrency(settled.reduce((a, t) => a + t.ntda, 0))}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-[13px] text-[#546459]">Pending Settlement</span>
              <span className="font-bold text-[#b5860d]">{formatCurrency(transactions.filter(t => t.status === 'pending').reduce((a, t) => a + t.ntda, 0))}</span>
            </div>
          </div>

          <Button variant="outline" size="sm" className="w-full mt-4" onClick={() => setView('reports')}>
            Revenue Details &rarr;
          </Button>
        </div>

        {/* Critical Alerts */}
        <div className="bg-white border border-[#d0dbd2] rounded-lg p-5 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-4">Critical Alerts</div>

          {criticalAlerts.length > 0 ? (
            <div className="space-y-2">
              {criticalAlerts.slice(0, 4).map(a => (
                <AlertBanner key={a.id} variant="red" icon="!">
                  <span className="text-xs">{a.msg.length > 60 ? a.msg.substring(0, 60) + '...' : a.msg}</span>
                </AlertBanner>
              ))}
            </div>
          ) : (
            <AlertBanner variant="green" icon="Y">No critical alerts at this time</AlertBanner>
          )}

          <div className="mt-4 pt-3 border-t border-[#d0dbd2]/40">
            <AlertBanner variant="gold" icon="i">
              {alerts.filter(a => a.priority === 'medium' && a.status !== 'resolved').length} medium-priority items pending
            </AlertBanner>
          </div>

          <Button variant="outline" size="sm" className="w-full mt-3" onClick={() => setView('alerts')}>
            Manage Alerts &rarr;
          </Button>
        </div>
      </div>

      {/* Hotels Requiring Attention */}
      <DataTable
        title="Hotels Requiring Attention"
        titleActions={<Button variant="outline" size="sm" onClick={() => setView('hotels-comp')}>All Hotels</Button>}
        columns={[
          { key: 'name', header: 'Hotel', render: (h: Hotel) => <CellMain title={h.name} subtitle={h.loc} /> },
          { key: 'compliance', header: 'Compliance', render: (h: Hotel) => <StatusBadge status={h.compliance} /> },
          { key: 'pending', header: 'Pending Payments', render: (h: Hotel) => <span className={h.pending > 0 ? 'text-[#b82c1f] font-bold' : 'text-[#546459]'}>{h.pending}</span> },
          { key: 'guests', header: 'Total Guests', render: (h: Hotel) => <span className="font-bold">{h.guests}</span> },
          { key: 'lastPmt', header: 'Last Payment', render: (h: Hotel) => <CellMuted>{formatDate(h.lastPmt)}</CellMuted> },
        ]}
        data={hotels.filter(h => h.compliance !== 'compliant' || h.pending > 0).slice(0, 6)}
        rowKey={(h) => h.id}
      />
    </>
  )
}

/* ──────────────────────────────────────────────────────────────────────
   2. Hotel Compliance
   ────────────────────────────────────────────────────────────────────── */

function HotelCompliance() {
  const { hotels, updateHotel, showToast, setView } = useStore()
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null)
  const [showAction, setShowAction] = useState(false)
  const [action, setAction] = useState<'compliant' | 'partial' | 'non-compliant'>('compliant')
  const [notes, setNotes] = useState('')

  const compliantCount = hotels.filter(h => h.compliance === 'compliant').length
  const partialCount = hotels.filter(h => h.compliance === 'partial').length
  const nonCompliantCount = hotels.filter(h => h.compliance === 'non-compliant').length

  const handleAction = () => {
    if (!selectedHotel) return
    updateHotel(selectedHotel.id, { compliance: action })
    setShowAction(false)
    setSelectedHotel(null)
    setNotes('')
    showToast(`${selectedHotel.name} compliance updated to "${action}"`)
  }

  const openUpdateModal = (hotel: Hotel) => {
    setSelectedHotel(hotel)
    setAction(hotel.compliance)
    setNotes('')
    setShowAction(true)
  }

  return (
    <>
      <PageHeader
        breadcrumb="NTDC &rsaquo; <span class='text-[#006d3c] font-semibold'>Hotel Compliance</span>"
        title="Hotel Compliance"
        subtitle="FR008 compliance status for all registered hotels"
        actions={<Button variant="outline" size="sm" onClick={() => setView('dash')}>Dashboard</Button>}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Total Hotels" value={hotels.length} variant="green" />
        <StatCard label="Compliant" value={compliantCount} variant="green" />
        <StatCard label="Partial" value={partialCount} variant="gold" />
        <StatCard label="Non-Compliant" value={nonCompliantCount} variant="red" />
      </div>

      <DataTable
        title={`All Hotels (${hotels.length})`}
        searchable
        searchPlaceholder="Search hotels..."
        onRowClick={(h) => openUpdateModal(h)}
        columns={[
          { key: 'name', header: 'Hotel', render: (h: Hotel) => <CellMain title={h.name} subtitle={h.email} /> },
          { key: 'loc', header: 'Location', render: (h: Hotel) => <span className="text-sm">{h.loc}</span> },
          { key: 'stars', header: 'Rating', render: (h: Hotel) => <span>{'⭐'.repeat(h.stars)}</span> },
          { key: 'guests', header: 'Guests', render: (h: Hotel) => <span className="font-bold">{h.guests}</span> },
          { key: 'pending', header: 'Pending', render: (h: Hotel) => <span className={h.pending > 0 ? 'text-[#b82c1f] font-bold' : ''}>{h.pending}</span> },
          { key: 'compliance', header: 'Status', render: (h: Hotel) => <StatusBadge status={h.compliance} /> },
          { key: 'actions', header: '', render: (h: Hotel) => (
            <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); openUpdateModal(h) }}>
              Update
            </Button>
          )},
        ]}
        data={hotels}
        rowKey={(h) => h.id}
      />

      {/* Update Compliance Modal */}
      <Modal
        open={showAction}
        onClose={() => { setShowAction(false); setSelectedHotel(null) }}
        title={`Update: ${selectedHotel?.name || ''}`}
        footer={
          <>
            <Button variant="outline" onClick={() => { setShowAction(false); setSelectedHotel(null) }}>Cancel</Button>
            <Button onClick={handleAction}>Update Status</Button>
          </>
        }
      >
        {selectedHotel && (
          <>
            <div className="bg-[#e4ebe5] rounded-lg p-3 mb-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Hotel ID</Label><p className="font-mono font-bold">{selectedHotel.id}</p></div>
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Current Status</Label><StatusBadge status={selectedHotel.compliance} /></div>
                <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Pending</Label><p className={selectedHotel.pending > 0 ? 'text-[#b82c1f] font-bold' : ''}>{selectedHotel.pending}</p></div>
              </div>
            </div>

            <div className="space-y-1.5 mb-3">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">New Compliance Status *</Label>
              <Select value={action} onValueChange={(v) => setAction(v as typeof action)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="compliant">Compliant</SelectItem>
                  <SelectItem value="partial">Partial Compliance</SelectItem>
                  <SelectItem value="non-compliant">Non-Compliant</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Inspector Notes</Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add inspection notes..."
                rows={3}
              />
            </div>
          </>
        )}
      </Modal>
    </>
  )
}

/* ──────────────────────────────────────────────────────────────────────
   3. All Insurance Records
   ────────────────────────────────────────────────────────────────────── */

function AllInsuranceRecords() {
  const { insuranceRecords, getHotel, getInsurer, getGuest, setView } = useStore()
  const [selectedRecord, setSelectedRecord] = useState<typeof insuranceRecords[number] | null>(null)

  const activeCount = insuranceRecords.filter(r => r.status === 'active').length
  const paidCount = insuranceRecords.filter(r => r.paid).length
  const unpaidCount = insuranceRecords.filter(r => !r.paid).length

  return (
    <>
      <PageHeader
        breadcrumb="NTDC &rsaquo; <span class='text-[#006d3c] font-semibold'>All Insurance Records</span>"
        title="All Insurance Records"
        subtitle="Complete insurance record registry across all hotels and insurers"
        actions={<Button variant="outline" size="sm" onClick={() => setView('dash')}>Dashboard</Button>}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Total Records" value={insuranceRecords.length} variant="green" />
        <StatCard label="Active" value={activeCount} variant="green" />
        <StatCard label="Paid" value={paidCount} variant="blue" />
        <StatCard label="Unpaid" value={unpaidCount} variant="red" />
      </div>

      <DataTable
        title={`Insurance Records (${insuranceRecords.length})`}
        searchable
        searchPlaceholder="Search records, policies, guests..."
        columns={[
          { key: 'id', header: 'Record ID', render: (r) => <CellCode>{r.id}</CellCode> },
          { key: 'pno', header: 'Policy #', render: (r) => <CellCode>{r.pno}</CellCode> },
          { key: 'guest', header: 'Guest', render: (r) => {
            const g = getGuest(r.gid)
            return <CellMain title={g ? `${g.fn} ${g.ln}` : r.gid} subtitle={g?.nat} />
          }},
          { key: 'hotel', header: 'Hotel', render: (r) => {
            const h = getHotel(r.hid)
            return <span className="text-sm">{h?.name || r.hid}</span>
          }},
          { key: 'insurer', header: 'Insurer', render: (r) => {
            const ins = getInsurer(r.iid)
            return <span className="text-xs">{ins?.name || r.iid}</span>
          }},
          { key: 'cover', header: 'Coverage', render: (r) => <span className="text-xs">{r.cover}</span> },
          { key: 'prem', header: 'Premium', render: (r) => <span className="font-bold">{formatCurrency(r.prem)}</span> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'paid', header: 'Paid', render: (r) => <StatusBadge status={r.paid ? 'settled' : 'pending'} /> },
          { key: 'actions', header: '', render: (r) => (
            <Button variant="outline" size="sm" onClick={() => setSelectedRecord(r)}>View</Button>
          )},
        ]}
        data={insuranceRecords}
        rowKey={(r) => r.id}
      />

      {/* Record Detail Modal */}
      <Modal
        open={!!selectedRecord}
        onClose={() => setSelectedRecord(null)}
        title={`Record: ${selectedRecord?.id || ''}`}
      >
        {selectedRecord && (() => {
          const guest = getGuest(selectedRecord.gid)
          const hotel = getHotel(selectedRecord.hid)
          const insurer = getInsurer(selectedRecord.iid)
          return (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Record ID</Label><p className="font-mono font-bold text-[#006d3c]">{selectedRecord.id}</p></div>
              <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Policy Number</Label><p className="font-mono text-sm">{selectedRecord.pno}</p></div>
              <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Guest</Label><p className="font-semibold">{guest ? `${guest.fn} ${guest.ln}` : selectedRecord.gid}</p></div>
              <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Hotel</Label><p>{hotel?.name || selectedRecord.hid}</p></div>
              <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Insurer</Label><p>{insurer?.name || selectedRecord.iid}</p></div>
              <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Coverage</Label><p>{selectedRecord.cover}</p></div>
              <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Premium</Label><p className="font-bold">{formatCurrency(selectedRecord.prem)}</p></div>
              <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Status</Label><StatusBadge status={selectedRecord.status} /></div>
              <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Issued</Label><p>{formatDate(selectedRecord.iss)}</p></div>
              <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Expires</Label><p>{formatDate(selectedRecord.exp)}</p></div>
              <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Payment</Label><StatusBadge status={selectedRecord.paid ? 'settled' : 'pending'} /></div>
              <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Certificate</Label><p className="font-mono text-xs">{selectedRecord.cert}</p></div>
            </div>
          )
        })()}
      </Modal>
    </>
  )
}

/* ──────────────────────────────────────────────────────────────────────
   4. All Reservations
   ────────────────────────────────────────────────────────────────────── */

function AllReservations() {
  const { guests, getHotel, setView } = useStore()

  const nationalities = guests.reduce<Record<string, number>>((acc, g) => {
    acc[g.nat] = (acc[g.nat] || 0) + 1
    return acc
  }, {})
  const topNationalities = Object.entries(nationalities)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([nat, count]) => `${nat}: ${count}`)
    .join(' | ')

  return (
    <>
      <PageHeader
        breadcrumb="NTDC &rsaquo; <span class='text-[#006d3c] font-semibold'>All Reservations</span>"
        title="All Reservations"
        subtitle="Complete guest reservation registry across all registered hotels"
        actions={<Button variant="outline" size="sm" onClick={() => setView('dash')}>Dashboard</Button>}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Total Guests" value={guests.length} sub="All registered guests" variant="green" />
        <StatCard label="Nationalities" value={Object.keys(nationalities).length} sub="Unique nationalities" variant="blue" />
        <StatCard label="Nigerian" value={nationalities['Nigerian'] || 0} sub="Domestic visitors" variant="green" />
        <StatCard label="International" value={guests.filter(g => g.nat !== 'Nigerian').length} sub="Foreign visitors" variant="gold" />
      </div>

      {topNationalities && (
        <div className="mb-4">
          <AlertBanner variant="green" icon="i">
            Top nationalities: {topNationalities}
          </AlertBanner>
        </div>
      )}

      <DataTable
        title={`All Reservations (${guests.length})`}
        searchable
        searchPlaceholder="Search guest name, nationality, passport..."
        columns={[
          { key: 'name', header: 'Guest Name', render: (g) => <CellMain title={`${g.fn} ${g.ln}`} subtitle={g.email} /> },
          { key: 'nat', header: 'Nationality', render: (g) => <span className="text-sm">{g.nat}</span> },
          { key: 'id_doc', header: 'NIN / Passport', render: (g) => <CellCode>{g.nin || g.pass}</CellCode> },
          { key: 'hotel', header: 'Hotel', render: (g) => {
            const h = getHotel(g.hotel)
            return <span className="text-sm">{h?.name || g.hotel}</span>
          }},
          { key: 'cin', header: 'Check-in', render: (g) => <CellMuted>{formatDate(g.cin)}</CellMuted> },
          { key: 'cout', header: 'Check-out', render: (g) => <CellMuted>{formatDate(g.cout)}</CellMuted> },
          { key: 'room', header: 'Room', render: (g) => <span className="font-mono text-sm">{g.room}</span> },
          { key: 'purpose', header: 'Purpose', render: (g) => <StatusBadge status={g.purpose.toLowerCase()} /> },
        ]}
        data={guests}
        rowKey={(g) => g.id}
      />
    </>
  )
}

/* ──────────────────────────────────────────────────────────────────────
   5. Alerts Management
   ────────────────────────────────────────────────────────────────────── */

function AlertsManagement() {
  const { alerts, hotels, addAlert, updateAlert, getHotel, showToast, setView } = useStore()
  const [showCreate, setShowCreate] = useState(false)

  const [newType, setNewType] = useState<Alert['type']>('non_compliance')
  const [newPriority, setNewPriority] = useState<Alert['priority']>('medium')
  const [newMsg, setNewMsg] = useState('')
  const [newHotel, setNewHotel] = useState('')

  const activeCount = alerts.filter(a => a.status === 'active').length
  const highPriority = alerts.filter(a => a.priority === 'high' && a.status !== 'resolved').length
  const resolvedCount = alerts.filter(a => a.status === 'resolved').length

  const handleCreate = () => {
    if (!newMsg) {
      showToast('Please enter an alert message', 'error')
      return
    }
    addAlert({
      type: newType,
      priority: newPriority,
      msg: newMsg,
      date: new Date().toISOString().split('T')[0],
      hotel: newHotel || undefined,
      status: 'active',
      by: 'NTDC Inspector',
    })
    setShowCreate(false)
    setNewType('non_compliance')
    setNewPriority('medium')
    setNewMsg('')
    setNewHotel('')
    showToast('Alert created successfully')
  }

  const handleResolve = (alert: Alert) => {
    updateAlert(alert.id, { status: 'resolved' })
    showToast(`Alert ${alert.id} resolved`)
  }

  const typeLabels: Record<Alert['type'], string> = {
    watchlist_match: 'Watchlist Match',
    non_compliance: 'Non-Compliance',
    missing_match: 'Missing Person Match',
    interpol: 'Interpol Notice',
    suspicious: 'Suspicious Activity',
  }

  return (
    <>
      <PageHeader
        breadcrumb="NTDC &rsaquo; <span class='text-[#006d3c] font-semibold'>Alerts</span>"
        title="Alerts Management"
        subtitle="Monitor, create, and resolve system alerts"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setView('dash')}>Dashboard</Button>
            <Button size="sm" onClick={() => setShowCreate(true)}>+ Create Alert</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Total Alerts" value={alerts.length} variant="blue" />
        <StatCard label="Active" value={activeCount} sub="Require attention" variant="gold" />
        <StatCard label="High Priority" value={highPriority} sub="Urgent items" variant="red" />
        <StatCard label="Resolved" value={resolvedCount} variant="green" />
      </div>

      <DataTable
        title={`All Alerts (${alerts.length})`}
        searchable
        searchPlaceholder="Search alerts..."
        columns={[
          { key: 'type', header: 'Type', render: (a: Alert) => <span className="text-xs font-semibold">{typeLabels[a.type]}</span> },
          { key: 'msg', header: 'Message', render: (a: Alert) => <span className="text-xs">{a.msg.length > 70 ? a.msg.substring(0, 70) + '...' : a.msg}</span> },
          { key: 'priority', header: 'Priority', render: (a: Alert) => <StatusBadge status={a.priority} /> },
          { key: 'hotel', header: 'Hotel', render: (a: Alert) => {
            const h = a.hotel ? getHotel(a.hotel) : null
            return <span className="text-xs">{h?.name || a.hotel || '---'}</span>
          }},
          { key: 'date', header: 'Date', render: (a: Alert) => <CellMuted>{formatDate(a.date)}</CellMuted> },
          { key: 'status', header: 'Status', render: (a: Alert) => <StatusBadge status={a.status} /> },
          { key: 'actions', header: 'Actions', render: (a: Alert) => (
            a.status !== 'resolved' ? (
              <Button variant="outline" size="sm" onClick={() => handleResolve(a)}>Resolve</Button>
            ) : (
              <CellMuted>Resolved</CellMuted>
            )
          )},
        ]}
        data={alerts}
        rowKey={(a) => a.id}
      />

      {/* Create Alert Modal */}
      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Create New Alert"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleCreate}>Create Alert</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-3">
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Alert Type *</Label>
            <Select value={newType} onValueChange={(v) => setNewType(v as Alert['type'])}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="watchlist_match">Watchlist Match</SelectItem>
                <SelectItem value="non_compliance">Non-Compliance</SelectItem>
                <SelectItem value="missing_match">Missing Person Match</SelectItem>
                <SelectItem value="interpol">Interpol Notice</SelectItem>
                <SelectItem value="suspicious">Suspicious Activity</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Priority *</Label>
            <Select value={newPriority} onValueChange={(v) => setNewPriority(v as Alert['priority'])}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5 mb-3">
          <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Message *</Label>
          <Textarea
            value={newMsg}
            onChange={(e) => setNewMsg(e.target.value)}
            placeholder="Describe the alert..."
            rows={3}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Related Hotel (Optional)</Label>
          <Select value={newHotel} onValueChange={setNewHotel}>
            <SelectTrigger><SelectValue placeholder="Select hotel..." /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">-- None --</SelectItem>
              {hotels.map(h => <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </Modal>
    </>
  )
}

/* ──────────────────────────────────────────────────────────────────────
   6. Reports
   ────────────────────────────────────────────────────────────────────── */

function Reports() {
  const { hotels, guests, insuranceRecords, transactions, alerts, showToast, setView } = useStore()

  const compliantCount = hotels.filter(h => h.compliance === 'compliant').length
  const settled = transactions.filter(t => t.status === 'settled')
  const totalRevenue = settled.reduce((a, t) => a + t.amt, 0)
  const ntdaRevenue = settled.reduce((a, t) => a + t.ntda, 0)
  const activeRecords = insuranceRecords.filter(r => r.status === 'active').length
  const paidRecords = insuranceRecords.filter(r => r.paid).length

  const downloadCSV = (filename: string, header: string, rows: string[]) => {
    const csv = [header, ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = filename; a.click()
    URL.revokeObjectURL(url)
    showToast(`${filename} downloaded`, 'success')
  }

  const handleDownload = (reportName: string) => {
    if (reportName === 'Compliance Report') {
      downloadCSV('ntdc_compliance.csv', 'Hotel,Location,Stars,Guests,Pending,Compliance,LastPayment',
        hotels.map(h => `"${h.name}","${h.loc}",${h.stars},${h.guests},${h.pending},${h.compliance},${h.lastPmt}`))
    } else if (reportName === 'Revenue Report') {
      downloadCSV('ntdc_revenue.csv', 'Reference,Date,Amount,NTDA,Status',
        transactions.map(t => `${t.ref},${t.date},${t.amt},${t.ntda},${t.status}`))
    } else if (reportName === 'Guest Statistics') {
      downloadCSV('ntdc_guests.csv', 'Name,Nationality,NIN,Passport,Hotel,CheckIn,CheckOut,Room,Purpose',
        guests.map(g => `"${g.fn} ${g.ln}",${g.nat},${g.nin},${g.pass},${g.hotel},${g.cin},${g.cout},${g.room},${g.purpose}`))
    } else if (reportName === 'Insurance Coverage Report') {
      downloadCSV('ntdc_insurance.csv', 'PolicyNumber,Certificate,GuestID,HotelID,InsurerID,Coverage,Premium,Issued,Expiry,Paid,Status',
        insuranceRecords.map(r => `${r.pno},${r.cert},${r.gid},${r.hid},${r.iid},${r.cover},${r.prem},${r.iss},${r.exp},${r.paid},${r.status}`))
    }
  }

  const reportCards = [
    {
      title: 'Compliance Report',
      description: 'Comprehensive overview of hotel compliance status across all registered properties. Includes compliance breakdown, non-compliant hotel details, and recommended actions.',
      color: '#008751',
      stats: `${compliantCount}/${hotels.length} hotels compliant`,
    },
    {
      title: 'Revenue Report',
      description: 'Detailed revenue report showing premium collections, pending settlements, and transaction history.',
      color: '#b5860d',
      stats: `${formatCurrency(ntdaRevenue)} total revenue`,
    },
    {
      title: 'Guest Statistics',
      description: 'Guest registration statistics including nationality breakdown, purpose of visit distribution, occupancy trends, and verification status across hotels.',
      color: '#2471a3',
      stats: `${guests.length} total guest records`,
    },
    {
      title: 'Insurance Coverage Report',
      description: 'Insurance policy coverage analysis showing active policies, coverage types, insurer distribution, premium payment status, and expiry tracking.',
      color: '#6c3483',
      stats: `${activeRecords} active, ${paidRecords} paid`,
    },
  ]

  return (
    <>
      <PageHeader
        breadcrumb="NTDC &rsaquo; <span class='text-[#006d3c] font-semibold'>Reports</span>"
        title="Download Reports"
        subtitle="Generate and download reports for NTDC oversight and compliance review"
        actions={<Button variant="outline" size="sm" onClick={() => setView('dash')}>Dashboard</Button>}
      />

      {/* Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {reportCards.map((report) => (
          <div key={report.title} className="bg-white border border-[#d0dbd2] rounded-lg p-5 shadow-sm border-t-[3px]" style={{ borderTopColor: report.color }}>
            <h3 className="font-bold text-[15px] mb-2">{report.title}</h3>
            <p className="text-[13px] text-[#546459] mb-3 leading-relaxed">{report.description}</p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold" style={{ color: report.color }}>{report.stats}</span>
              <Button size="sm" onClick={() => handleDownload(report.title)}>Download</Button>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Statistics */}
      <div className="bg-white border border-[#d0dbd2] rounded-lg p-5 shadow-sm mb-5">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-4">Summary Statistics</div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center py-3 border border-[#d0dbd2]/40 rounded-lg">
            <div className="text-2xl font-extrabold text-[#006d3c]">{hotels.length}</div>
            <div className="text-[11px] text-[#546459] mt-0.5">Registered Hotels</div>
          </div>
          <div className="text-center py-3 border border-[#d0dbd2]/40 rounded-lg">
            <div className="text-2xl font-extrabold text-[#006d3c]">{guests.length}</div>
            <div className="text-[11px] text-[#546459] mt-0.5">Guest Records</div>
          </div>
          <div className="text-center py-3 border border-[#d0dbd2]/40 rounded-lg">
            <div className="text-2xl font-extrabold text-[#b5860d]">{formatCurrency(totalRevenue)}</div>
            <div className="text-[11px] text-[#546459] mt-0.5">Total Revenue</div>
          </div>
          <div className="text-center py-3 border border-[#d0dbd2]/40 rounded-lg">
            <div className="text-2xl font-extrabold text-[#b82c1f]">{alerts.filter(a => a.status === 'active').length}</div>
            <div className="text-[11px] text-[#546459] mt-0.5">Active Alerts</div>
          </div>
        </div>
      </div>

      {/* NTDA Revenue Summary */}
      <div className="bg-white border border-[#d0dbd2] rounded-lg p-5 shadow-sm">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-4">NTDA Revenue Summary</div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="text-center p-3 bg-[#fdf6e3] border border-[#e8c97a] rounded-lg">
            <span className="font-bold text-xl text-[#b5860d]">{formatCurrency(ntdaRevenue)}</span>
            <p className="text-[11px] text-[#546459]">NTDA Revenue (Settled)</p>
          </div>
          <div className="text-center p-3 bg-[#f0f4f1] border border-[#d0dbd2] rounded-lg">
            <span className="font-bold text-xl text-[#006d3c]">{formatCurrency(settled.reduce((a, t) => a + t.amt, 0))}</span>
            <p className="text-[11px] text-[#546459]">Total Platform Revenue</p>
          </div>
          <div className="text-center p-3 bg-[#f0f4f1] border border-[#d0dbd2] rounded-lg">
            <span className="font-bold text-xl">{settled.length}</span>
            <p className="text-[11px] text-[#546459]">Transactions Settled</p>
          </div>
        </div>
      </div>
    </>
  )
}
