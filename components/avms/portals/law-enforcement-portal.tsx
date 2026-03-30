'use client'

import { useState } from 'react'
import { useStore, formatCurrency, formatDate } from '@/lib/store'
import { PageHeader } from '../page-header'
import { StatCard, IntelCard } from '../stat-card'
import { AlertBanner } from '../alert-banner'
import { StatusBadge } from '../status-badge'
import { DataTable, CellMain, CellCode, CellMuted } from '../data-table'
import { Modal } from '../modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { GuestDetailModal } from '../guest-detail-modal'
import type { Guest } from '@/lib/types'

export function LawEnforcementPortal() {
  const view = useStore((s) => s.view)

  switch (view) {
    case 'dash': return <IntelDashboard />
    case 'watchlist': return <Watchlist />
    case 'missing': return <MissingPersons />
    case 'search': return <GuestSearch />
    case 'intel-res': return <HotelReservations />
    case 'sec-alerts': return <SecurityAlerts />
    case 'org-mgmt': return <OrgManagement />
    default: return <IntelDashboard />
  }
}

/* ─────────────────────────── 1. Intelligence Dashboard ─────────────────────────── */

function IntelDashboard() {
  const { poi, missing, alerts, hotels, setView } = useStore()

  const activePOI = poi.filter(p => p.status === 'wanted')
  const activeMissing = missing.filter(m => m.status === 'open')
  const activeAlerts = alerts.filter(a => a.status === 'active')
  const highPriorityAlerts = alerts.filter(a => a.priority === 'high')
  const highPriorityPOI = poi.filter(p => p.priority === 'high')

  return (
    <>
      <PageHeader
        breadcrumb="Law Enforcement &rsaquo; <span class='text-avms-red font-semibold'>Dashboard</span>"
        title="Intelligence Dashboard"
        subtitle="DSS National Security Monitoring &middot; Real-time threat analysis"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setView('missing')}>Report Missing</Button>
            <Button size="sm" onClick={() => setView('watchlist')}>+ Add to Watchlist</Button>
          </>
        }
      />

      {highPriorityAlerts.length > 0 && (
        <div className="mb-5">
          <AlertBanner variant="red" icon="🚨">
            <strong>{highPriorityAlerts.length} high-priority security alert(s)</strong> require immediate attention.
            {' '}<button className="underline font-semibold" onClick={() => setView('sec-alerts')}>View Alerts</button>
          </AlertBanner>
        </div>
      )}

      {/* Intel Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
        <IntelCard value={poi.length} label="Persons of Interest" variant="red" />
        <IntelCard value={missing.length} label="Missing Persons" variant="gold" />
        <IntelCard value={activeAlerts.length} label="Active Alerts" variant="red" />
        <IntelCard value={hotels.length} label="Hotels Monitored" variant="green" />
      </div>

      {/* Two-column: High Priority Watchlist + Recent Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* High Priority Watchlist */}
        <div className="bg-white border border-[#d0dbd2] rounded-lg shadow-sm">
          <div className="px-5 py-3.5 bg-[#f0f4f1] border-b border-[#d0dbd2] flex items-center justify-between">
            <h3 className="text-sm font-bold">High Priority Watchlist</h3>
            <button className="text-xs text-[#006d3c] font-semibold hover:underline" onClick={() => setView('watchlist')}>View All</button>
          </div>
          <div className="divide-y divide-[#e4ebe5]">
            {highPriorityPOI.length === 0 && (
              <div className="px-5 py-8 text-center text-[13px] text-[#8fa694]">No high-priority entries</div>
            )}
            {highPriorityPOI.slice(0, 5).map(p => (
              <div key={p.id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <div className="text-[13px] font-semibold">{p.fn} {p.ln}</div>
                  <div className="text-[11px] text-[#546459]">{p.alias || 'No alias'} &middot; {p.nat}</div>
                </div>
                <StatusBadge status={p.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Recent Security Alerts */}
        <div className="bg-white border border-[#d0dbd2] rounded-lg shadow-sm">
          <div className="px-5 py-3.5 bg-[#f0f4f1] border-b border-[#d0dbd2] flex items-center justify-between">
            <h3 className="text-sm font-bold">Recent Security Alerts</h3>
            <button className="text-xs text-[#006d3c] font-semibold hover:underline" onClick={() => setView('sec-alerts')}>View All</button>
          </div>
          <div className="divide-y divide-[#e4ebe5]">
            {alerts.length === 0 && (
              <div className="px-5 py-8 text-center text-[13px] text-[#8fa694]">No alerts</div>
            )}
            {alerts.slice(0, 5).map(a => (
              <div key={a.id} className="px-5 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-semibold">{a.type.replace(/_/g, ' ')}</div>
                  <div className="text-[11px] text-[#546459] truncate">{a.msg}</div>
                </div>
                <div className="shrink-0 flex items-center gap-2">
                  <StatusBadge status={a.priority} />
                  <StatusBadge status={a.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

/* ─────────────────────────── 2. Watchlist (Persons of Interest) ─────────────────────────── */

function Watchlist() {
  const { poi, addPOI, removePOI, showToast, setView } = useStore()
  const [showAddModal, setShowAddModal] = useState(false)
  const [viewDetail, setViewDetail] = useState<typeof poi[number] | null>(null)

  const [form, setForm] = useState({
    fn: '', ln: '', alias: '', nat: '', dob: '', pass: '', nin: '',
    priority: 'medium' as 'high' | 'medium' | 'low',
    reason: '',
  })

  const highCount = poi.filter(p => p.priority === 'high').length
  const medCount = poi.filter(p => p.priority === 'medium').length
  const wantedCount = poi.filter(p => p.status === 'wanted').length

  const handleAdd = () => {
    if (!form.fn || !form.ln || !form.reason) {
      showToast('Please fill all required fields', 'error')
      return
    }
    addPOI({
      fn: form.fn, ln: form.ln, alias: form.alias, nat: form.nat, dob: form.dob,
      pass: form.pass, nin: form.nin, h: '', w: '',
      lastSeen: '', status: 'wanted', priority: form.priority,
      reason: form.reason,
      added: new Date().toISOString().split('T')[0],
      addedBy: 'DSS/INTEL/CURRENT',
    })
    showToast('Person added to watchlist', 'success')
    setShowAddModal(false)
    setForm({ fn: '', ln: '', alias: '', nat: '', dob: '', pass: '', nin: '', priority: 'medium', reason: '' })
  }

  const handleRemove = (id: string) => {
    removePOI(id)
    showToast('Entry removed from watchlist', 'info')
  }

  return (
    <>
      <PageHeader
        breadcrumb="Law Enforcement &rsaquo; <span class='text-avms-red font-semibold'>Watchlist</span>"
        title="Persons of Interest"
        subtitle="Intelligence watchlist management and tracking"
        actions={<Button size="sm" onClick={() => setShowAddModal(true)}>+ Add Entry</Button>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Total Entries" value={poi.length} sub="All watchlist records" variant="blue" />
        <StatCard label="High Priority" value={highCount} sub="Immediate threat level" variant="red" />
        <StatCard label="Medium Priority" value={medCount} sub="Active monitoring" variant="gold" />
        <StatCard label="Wanted" value={wantedCount} sub="Currently wanted" variant="red" />
      </div>

      <DataTable
        title="Watchlist Registry"
        searchable
        searchPlaceholder="Search by name, passport, alias..."
        rowKey={(item) => item.id}
        data={poi}
        highlightCondition={(item) => item.priority === 'high'}
        columns={[
          { key: 'name', header: 'Name', render: (p) => <CellMain title={`${p.fn} ${p.ln}`} subtitle={p.alias || undefined} /> },
          { key: 'nat', header: 'Nationality' },
          { key: 'pass', header: 'Passport', render: (p) => <CellCode>{p.pass || '—'}</CellCode> },
          { key: 'nin', header: 'NIN', render: (p) => <CellCode>{p.nin || '—'}</CellCode> },
          { key: 'priority', header: 'Priority', render: (p) => <StatusBadge status={p.priority} /> },
          { key: 'status', header: 'Status', render: (p) => <StatusBadge status={p.status} /> },
          { key: 'added', header: 'Added', render: (p) => <CellMuted>{formatDate(p.added)}</CellMuted> },
          {
            key: 'actions', header: 'Actions', render: (p) => (
              <div className="flex gap-1.5">
                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setViewDetail(p)}>View</Button>
                <Button variant="outline" size="sm" className="h-7 text-xs text-[#b82c1f]" onClick={() => handleRemove(p.id)}>Remove</Button>
              </div>
            ),
          },
        ]}
      />

      {/* Add POI Modal */}
      <Modal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Person to Watchlist"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button onClick={handleAdd}>Add to Watchlist</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>First Name *</Label>
              <Input value={form.fn} onChange={(e) => setForm({ ...form, fn: e.target.value })} placeholder="First name" />
            </div>
            <div className="space-y-1.5">
              <Label>Last Name *</Label>
              <Input value={form.ln} onChange={(e) => setForm({ ...form, ln: e.target.value })} placeholder="Last name" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Known Aliases</Label>
            <Input value={form.alias} onChange={(e) => setForm({ ...form, alias: e.target.value })} placeholder="e.g., John Doe / J. Smith" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Nationality</Label>
              <Input value={form.nat} onChange={(e) => setForm({ ...form, nat: e.target.value })} placeholder="Nationality" />
            </div>
            <div className="space-y-1.5">
              <Label>Date of Birth</Label>
              <Input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Passport Number</Label>
              <Input value={form.pass} onChange={(e) => setForm({ ...form, pass: e.target.value })} placeholder="Passport number" />
            </div>
            <div className="space-y-1.5">
              <Label>NIN</Label>
              <Input value={form.nin} onChange={(e) => setForm({ ...form, nin: e.target.value })} placeholder="National ID" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Priority Level *</Label>
            <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v as 'high' | 'medium' | 'low' })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="high">High - Immediate Threat</SelectItem>
                <SelectItem value="medium">Medium - Monitor Closely</SelectItem>
                <SelectItem value="low">Low - General Watch</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Reason for Watchlist *</Label>
            <Textarea
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="Describe the reason for adding this person..."
              rows={3}
            />
          </div>
        </div>
      </Modal>

      {/* View Detail Modal */}
      <Modal
        open={!!viewDetail}
        onClose={() => setViewDetail(null)}
        title="Person of Interest — Detail"
        footer={<Button variant="outline" onClick={() => setViewDetail(null)}>Close</Button>}
      >
        {viewDetail && (
          <div className="space-y-3 text-[13px]">
            <div className="grid grid-cols-2 gap-3">
              <div><span className="text-[#546459]">Name:</span> <strong>{viewDetail.fn} {viewDetail.ln}</strong></div>
              <div><span className="text-[#546459]">Alias:</span> {viewDetail.alias || '—'}</div>
              <div><span className="text-[#546459]">Nationality:</span> {viewDetail.nat || '—'}</div>
              <div><span className="text-[#546459]">DOB:</span> {viewDetail.dob ? formatDate(viewDetail.dob) : '—'}</div>
              <div><span className="text-[#546459]">Passport:</span> {viewDetail.pass || '—'}</div>
              <div><span className="text-[#546459]">NIN:</span> {viewDetail.nin || '—'}</div>
              <div><span className="text-[#546459]">Height:</span> {viewDetail.h || '—'}</div>
              <div><span className="text-[#546459]">Weight:</span> {viewDetail.w || '—'}</div>
            </div>
            <div className="pt-2 border-t border-[#e4ebe5]">
              <div className="text-[#546459] mb-1">Last Seen</div>
              <div>{viewDetail.lastSeen || '—'}</div>
            </div>
            <div className="pt-2 border-t border-[#e4ebe5]">
              <div className="text-[#546459] mb-1">Reason</div>
              <div>{viewDetail.reason}</div>
            </div>
            <div className="flex gap-3 pt-2">
              <div>Priority: <StatusBadge status={viewDetail.priority} /></div>
              <div>Status: <StatusBadge status={viewDetail.status} /></div>
            </div>
            <div className="text-[11px] text-[#8fa694] pt-2">Added {formatDate(viewDetail.added)} by {viewDetail.addedBy}</div>
          </div>
        )}
      </Modal>
    </>
  )
}

/* ─────────────────────────── 3. Missing Persons ─────────────────────────── */

function MissingPersons() {
  const { missing, addMissing, showToast } = useStore()
  const [showAddModal, setShowAddModal] = useState(false)
  const [form, setForm] = useState({ fn: '', ln: '', nat: '', nin: '', dob: '', lastSeen: '', reportedBy: '' })

  const openCount = missing.filter(m => m.status === 'open').length
  const foundCount = missing.filter(m => m.status === 'found').length
  const closedCount = missing.filter(m => m.status === 'closed').length

  const handleAdd = () => {
    if (!form.fn || !form.ln || !form.lastSeen) {
      showToast('Please fill all required fields', 'error')
      return
    }
    addMissing({
      fn: form.fn, ln: form.ln, nat: form.nat, nin: form.nin, dob: form.dob,
      lastSeen: form.lastSeen, reportedBy: form.reportedBy,
      status: 'open',
      date: new Date().toISOString().split('T')[0],
    })
    showToast('Missing person report filed', 'success')
    setShowAddModal(false)
    setForm({ fn: '', ln: '', nat: '', nin: '', dob: '', lastSeen: '', reportedBy: '' })
  }

  return (
    <>
      <PageHeader
        breadcrumb="Law Enforcement &rsaquo; <span class='text-avms-red font-semibold'>Missing Persons</span>"
        title="Missing Persons Registry"
        subtitle="Track, locate and reunite missing individuals"
        actions={<Button size="sm" onClick={() => setShowAddModal(true)}>+ Report Missing</Button>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Total Cases" value={missing.length} sub="All records" variant="blue" />
        <StatCard label="Open" value={openCount} sub="Actively searching" variant="gold" />
        <StatCard label="Found" value={foundCount} sub="Located safely" variant="green" />
        <StatCard label="Closed" value={closedCount} sub="Case closed" variant="red" />
      </div>

      <DataTable
        title="Missing Persons Records"
        searchable
        searchPlaceholder="Search by name, location..."
        rowKey={(item) => item.id}
        data={missing}
        columns={[
          { key: 'name', header: 'Name', render: (m) => <CellMain title={`${m.fn} ${m.ln}`} /> },
          { key: 'nat', header: 'Nationality' },
          { key: 'dob', header: 'DOB', render: (m) => <CellMuted>{m.dob ? formatDate(m.dob) : '—'}</CellMuted> },
          { key: 'lastSeen', header: 'Last Seen', render: (m) => <span className="text-[13px]">{m.lastSeen}</span> },
          { key: 'reportedBy', header: 'Reported By' },
          { key: 'status', header: 'Status', render: (m) => <StatusBadge status={m.status} /> },
          { key: 'date', header: 'Date', render: (m) => <CellMuted>{formatDate(m.date)}</CellMuted> },
        ]}
      />

      {/* Report Missing Modal */}
      <Modal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Report Missing Person"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button onClick={handleAdd}>File Report</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>First Name *</Label>
              <Input value={form.fn} onChange={(e) => setForm({ ...form, fn: e.target.value })} placeholder="First name" />
            </div>
            <div className="space-y-1.5">
              <Label>Last Name *</Label>
              <Input value={form.ln} onChange={(e) => setForm({ ...form, ln: e.target.value })} placeholder="Last name" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Nationality</Label>
              <Input value={form.nat} onChange={(e) => setForm({ ...form, nat: e.target.value })} placeholder="Nationality" />
            </div>
            <div className="space-y-1.5">
              <Label>NIN</Label>
              <Input value={form.nin} onChange={(e) => setForm({ ...form, nin: e.target.value })} placeholder="National ID number" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Date of Birth</Label>
            <Input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label>Last Seen Location *</Label>
            <Input value={form.lastSeen} onChange={(e) => setForm({ ...form, lastSeen: e.target.value })} placeholder="e.g., Grand Hotel, Lagos — Room 305" />
          </div>
          <div className="space-y-1.5">
            <Label>Reported By</Label>
            <Input value={form.reportedBy} onChange={(e) => setForm({ ...form, reportedBy: e.target.value })} placeholder="e.g., Family, Colleague" />
          </div>
        </div>
      </Modal>
    </>
  )
}

/* ─────────────────────────── 4. Guest Search / Triangulation ─────────────────────────── */

function GuestSearch() {
  const { guests, getHotel, showToast } = useStore()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Guest[]>([])
  const [searched, setSearched] = useState(false)
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null)

  const handleSearch = () => {
    if (!query.trim()) {
      showToast('Please enter a search query', 'error')
      return
    }
    const q = query.toLowerCase()
    const found = guests.filter(g =>
      g.fn.toLowerCase().includes(q) ||
      g.ln.toLowerCase().includes(q) ||
      `${g.fn} ${g.ln}`.toLowerCase().includes(q) ||
      g.pass.toLowerCase().includes(q) ||
      g.nin.toLowerCase().includes(q)
    )
    setResults(found)
    setSearched(true)
    if (found.length === 0) {
      showToast('No matching records found', 'info')
    } else {
      showToast(`Found ${found.length} matching record(s)`, 'success')
    }
  }

  return (
    <>
      <PageHeader
        breadcrumb="Law Enforcement &rsaquo; <span class='text-avms-red font-semibold'>Guest Search</span>"
        title="Guest Search / Triangulation"
        subtitle="Cross-reference guest records across all registered hotels — click any row to view travel trail"
      />

      {/* Search Box */}
      <div className="bg-white border border-[#d0dbd2] rounded-lg p-5 shadow-sm mb-5">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-3">Triangulation Search</div>
        <p className="text-[13px] text-[#546459] mb-4">
          Search across all hotel check-in records by name, passport number, or NIN. Click a result to view their full travel history.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              placeholder="Enter name, passport number, or NIN..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="h-10"
            />
          </div>
          <Button onClick={handleSearch} className="h-10 px-6">Search Records</Button>
        </div>
      </div>

      {/* Results */}
      {results.length > 0 && (
        <DataTable
          title={`Search Results (${results.length})`}
          rowKey={(item) => item.id}
          data={results}
          onRowClick={(g) => setSelectedGuest(g)}
          columns={[
            { key: 'name', header: 'Guest', render: (g) => <CellMain title={`${g.fn} ${g.ln}`} subtitle={g.nat} /> },
            { key: 'pass', header: 'Passport', render: (g) => <CellCode>{g.pass}</CellCode> },
            { key: 'nin', header: 'NIN', render: (g) => <CellCode>{g.nin || '—'}</CellCode> },
            { key: 'hotel', header: 'Hotel', render: (g) => <span className="text-[13px]">{getHotel(g.hotel)?.name || g.hotel}</span> },
            { key: 'cin', header: 'Check-in', render: (g) => <CellMuted>{formatDate(g.cin)}</CellMuted> },
            { key: 'cout', header: 'Check-out', render: (g) => <CellMuted>{formatDate(g.cout)}</CellMuted> },
            { key: 'room', header: 'Room' },
            { key: 'view', header: '', render: (g) => (
              <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); setSelectedGuest(g) }}>
                Trail
              </Button>
            )},
          ]}
        />
      )}

      {searched && results.length === 0 && (
        <div className="bg-white border border-[#d0dbd2] rounded-lg p-12 text-center shadow-sm">
          <div className="text-3xl mb-3 opacity-30">🔍</div>
          <div className="text-[15px] font-semibold text-[#546459]">No results found for &ldquo;{query}&rdquo;</div>
          <div className="text-[13px] text-[#8fa694] mt-1">Try searching with a different name, passport, or NIN</div>
        </div>
      )}

      {!searched && (
        <div className="bg-white border border-[#d0dbd2] rounded-lg p-12 text-center shadow-sm">
          <div className="text-3xl mb-3 opacity-30">🔎</div>
          <div className="text-[15px] font-semibold text-[#546459]">Enter a search query above</div>
          <div className="text-[13px] text-[#8fa694] mt-1">Search across all hotel guest records by name, passport or NIN</div>
        </div>
      )}

      {/* Guest Detail with Travel Timeline */}
      <GuestDetailModal guest={selectedGuest} onClose={() => setSelectedGuest(null)} showTimeline />
    </>
  )
}

/* ─────────────────────────── 5. Hotel Reservations ─────────────────────────── */

function HotelReservations() {
  const { guests, getHotel } = useStore()
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null)

  // Nationality breakdown
  const natMap: Record<string, number> = {}
  guests.forEach(g => { natMap[g.nat] = (natMap[g.nat] || 0) + 1 })
  const natBreakdown = Object.entries(natMap).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}: ${v}`).join(' · ')

  return (
    <>
      <PageHeader
        breadcrumb="Law Enforcement &rsaquo; <span class='text-avms-red font-semibold'>Hotel Reservations</span>"
        title="Hotel Reservations"
        subtitle="View all guest check-in records across monitored hotels"
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Total Guests" value={guests.length} sub="Across all hotels" variant="green" />
        <StatCard label="Nationalities" value={Object.keys(natMap).length} sub={natBreakdown} variant="blue" />
      </div>

      <DataTable
        title="All Guest Records"
        searchable
        searchPlaceholder="Search by name, passport, hotel..."
        rowKey={(item) => item.id}
        data={guests}
        onRowClick={(g) => setSelectedGuest(g)}
        columns={[
          { key: 'name', header: 'Guest', render: (g) => <CellMain title={`${g.fn} ${g.ln}`} subtitle={g.nat} /> },
          { key: 'pass', header: 'Passport', render: (g) => <CellCode>{g.pass}</CellCode> },
          { key: 'hotel', header: 'Hotel', render: (g) => <span className="text-[13px]">{getHotel(g.hotel)?.name || g.hotel}</span> },
          { key: 'cin', header: 'Check-in', render: (g) => <CellMuted>{formatDate(g.cin)}</CellMuted> },
          { key: 'cout', header: 'Check-out', render: (g) => <CellMuted>{formatDate(g.cout)}</CellMuted> },
          { key: 'room', header: 'Room' },
          { key: 'purpose', header: 'Purpose' },
          { key: 'view', header: '', render: (g) => (
            <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); setSelectedGuest(g) }}>
              Trail
            </Button>
          )},
        ]}
      />

      <GuestDetailModal guest={selectedGuest} onClose={() => setSelectedGuest(null)} showTimeline />
    </>
  )
}

/* ─────────────────────────── 6. Security Alerts ─────────────────────────── */

function SecurityAlerts() {
  const { alerts, hotels, addAlert, updateAlert, getHotel, showToast } = useStore()
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [form, setForm] = useState({
    type: 'suspicious' as 'watchlist_match' | 'non_compliance' | 'missing_match' | 'interpol' | 'suspicious',
    priority: 'medium' as 'high' | 'medium' | 'low',
    msg: '',
    hotel: '',
  })

  const activeCount = alerts.filter(a => a.status === 'active').length
  const highCount = alerts.filter(a => a.priority === 'high').length
  const resolvedCount = alerts.filter(a => a.status === 'resolved').length

  const handleCreate = () => {
    if (!form.msg) {
      showToast('Please enter an alert message', 'error')
      return
    }
    addAlert({
      type: form.type,
      priority: form.priority,
      msg: form.msg,
      date: new Date().toISOString().split('T')[0],
      hotel: form.hotel || undefined,
      status: 'active',
      by: 'DSS/INTEL/CURRENT',
    })
    showToast('Security alert created', 'success')
    setShowCreateModal(false)
    setForm({ type: 'suspicious', priority: 'medium', msg: '', hotel: '' })
  }

  const handleResolve = (id: string) => {
    updateAlert(id, { status: 'resolved' })
    showToast('Alert marked as resolved', 'success')
  }

  return (
    <>
      <PageHeader
        breadcrumb="Law Enforcement &rsaquo; <span class='text-avms-red font-semibold'>Security Alerts</span>"
        title="Security Alerts"
        subtitle="Monitor and respond to security incidents in real time"
        actions={<Button size="sm" onClick={() => setShowCreateModal(true)}>+ Create Alert</Button>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Total Alerts" value={alerts.length} sub="All time" variant="blue" />
        <StatCard label="Active" value={activeCount} sub="Require attention" variant="red" />
        <StatCard label="High Priority" value={highCount} sub="Critical incidents" variant="red" />
        <StatCard label="Resolved" value={resolvedCount} sub="Closed cases" variant="green" />
      </div>

      <DataTable
        title="Alert Feed"
        searchable
        searchPlaceholder="Search alerts..."
        rowKey={(item) => item.id}
        data={alerts}
        highlightCondition={(item) => item.priority === 'high' && item.status === 'active'}
        columns={[
          { key: 'type', header: 'Type', render: (a) => <span className="text-[13px] font-semibold capitalize">{a.type.replace(/_/g, ' ')}</span> },
          { key: 'msg', header: 'Message', render: (a) => <span className="text-[13px] truncate block max-w-[280px]" title={a.msg}>{a.msg}</span> },
          { key: 'priority', header: 'Priority', render: (a) => <StatusBadge status={a.priority} /> },
          { key: 'hotel', header: 'Hotel', render: (a) => <span className="text-[13px]">{a.hotel ? (getHotel(a.hotel)?.name || a.hotel) : '—'}</span> },
          { key: 'date', header: 'Date', render: (a) => <CellMuted>{formatDate(a.date)}</CellMuted> },
          { key: 'status', header: 'Status', render: (a) => <StatusBadge status={a.status} /> },
          {
            key: 'actions', header: 'Actions', render: (a) => (
              a.status !== 'resolved' ? (
                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => handleResolve(a.id)}>Resolve</Button>
              ) : (
                <CellMuted>Closed</CellMuted>
              )
            ),
          },
        ]}
      />

      {/* Create Alert Modal */}
      <Modal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Security Alert"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowCreateModal(false)}>Cancel</Button>
            <Button onClick={handleCreate}>Create Alert</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Alert Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v as typeof form.type })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="watchlist_match">Watchlist Match</SelectItem>
                  <SelectItem value="missing_match">Missing Person Match</SelectItem>
                  <SelectItem value="interpol">Interpol Notice</SelectItem>
                  <SelectItem value="non_compliance">Non-Compliance</SelectItem>
                  <SelectItem value="suspicious">Suspicious Activity</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v as 'high' | 'medium' | 'low' })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Hotel (Optional)</Label>
            <Select value={form.hotel} onValueChange={(v) => setForm({ ...form, hotel: v })}>
              <SelectTrigger><SelectValue placeholder="Select hotel..." /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">None</SelectItem>
                {hotels.map(h => <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Alert Message *</Label>
            <Textarea
              value={form.msg}
              onChange={(e) => setForm({ ...form, msg: e.target.value })}
              placeholder="Describe the security incident or alert details..."
              rows={4}
            />
          </div>
        </div>
      </Modal>
    </>
  )
}

/* ─────────────────────────── 7. Organization Management ─────────────────────────── */

function OrgManagement() {
  const { user } = useStore()

  return (
    <>
      <PageHeader
        breadcrumb="Law Enforcement &rsaquo; <span class='text-avms-red font-semibold'>Organization</span>"
        title="Organization Management"
        subtitle="DSS / Intelligence unit configuration and access control"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
        {/* Unit Information */}
        <div className="bg-white border border-[#d0dbd2] rounded-lg shadow-sm">
          <div className="px-5 py-3.5 bg-[#f0f4f1] border-b border-[#d0dbd2]">
            <h3 className="text-sm font-bold">Unit Information</h3>
          </div>
          <div className="p-5 space-y-3 text-[13px]">
            <div className="flex justify-between">
              <span className="text-[#546459]">Organization</span>
              <span className="font-semibold">Department of State Services (DSS)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#546459]">Unit</span>
              <span className="font-semibold">Intelligence &amp; Counter-Terrorism</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#546459]">Authorization Level</span>
              <span className="font-semibold">Federal — Level 5 (Top Secret)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#546459]">Jurisdiction</span>
              <span className="font-semibold">National — All 36 States + FCT</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#546459]">AVMS Portal Access</span>
              <StatusBadge status="active" />
            </div>
          </div>
        </div>

        {/* Current User */}
        <div className="bg-white border border-[#d0dbd2] rounded-lg shadow-sm">
          <div className="px-5 py-3.5 bg-[#f0f4f1] border-b border-[#d0dbd2]">
            <h3 className="text-sm font-bold">Current Session</h3>
          </div>
          <div className="p-5 space-y-3 text-[13px]">
            <div className="flex justify-between">
              <span className="text-[#546459]">Officer</span>
              <span className="font-semibold">{user?.name || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#546459]">Email</span>
              <span className="font-semibold">{user?.email || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#546459]">Role</span>
              <span className="font-semibold">{user?.role || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#546459]">Last Login</span>
              <span className="font-semibold">{user?.login || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#546459]">Status</span>
              <StatusBadge status={user?.status || 'active'} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Team Members */}
        <div className="bg-white border border-[#d0dbd2] rounded-lg shadow-sm">
          <div className="px-5 py-3.5 bg-[#f0f4f1] border-b border-[#d0dbd2]">
            <h3 className="text-sm font-bold">Team Members</h3>
          </div>
          <div className="divide-y divide-[#e4ebe5]">
            {[
              { name: 'Comr. Babatunde Fashola', role: 'Intelligence Analyst', status: 'active' },
              { name: 'Cpt. Adamu Garba', role: 'Field Operations Lead', status: 'active' },
              { name: 'Dr. Chidinma Nwachukwu', role: 'Forensic Specialist', status: 'active' },
              { name: 'Lt. Ibrahim Musa', role: 'Surveillance Coordinator', status: 'active' },
            ].map((member) => (
              <div key={member.name} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <div className="text-[13px] font-semibold">{member.name}</div>
                  <div className="text-[11px] text-[#546459]">{member.role}</div>
                </div>
                <StatusBadge status={member.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Access Settings */}
        <div className="bg-white border border-[#d0dbd2] rounded-lg shadow-sm">
          <div className="px-5 py-3.5 bg-[#f0f4f1] border-b border-[#d0dbd2]">
            <h3 className="text-sm font-bold">Access &amp; Permissions</h3>
          </div>
          <div className="p-5 space-y-3">
            {[
              { feature: 'Guest Record Search', level: 'Full Access', enabled: true },
              { feature: 'Watchlist Management', level: 'Full Access', enabled: true },
              { feature: 'Missing Persons Registry', level: 'Full Access', enabled: true },
              { feature: 'Hotel Reservation Data', level: 'Read Only', enabled: true },
              { feature: 'Security Alert Management', level: 'Full Access', enabled: true },
              { feature: 'Insurance Records', level: 'Read Only', enabled: true },
              { feature: 'Revenue / Financial Data', level: 'No Access', enabled: false },
            ].map((perm) => (
              <div key={perm.feature} className="flex items-center justify-between text-[13px]">
                <span className={perm.enabled ? '' : 'text-[#8fa694]'}>{perm.feature}</span>
                <span className={`text-[11px] font-semibold ${perm.enabled ? 'text-[#006d3c]' : 'text-[#b82c1f]'}`}>{perm.level}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
