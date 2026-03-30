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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { InsuranceCertificate } from '../insurance-certificate'
import { TrendAreaChart } from '../charts'
import { GuestDetailModal } from '../guest-detail-modal'
import { NATIONALITIES } from '@/lib/countries'
import type { Guest, InsuranceRecord } from '@/lib/types'

export function HotelPortal() {
  const view = useStore((s) => s.view)

  switch (view) {
    case 'dash': return <HotelDashboard />
    case 'reservations': return <Reservations />
    case 'new-res': return <NewReservation />
    case 'ins-records': return <InsuranceRecords />
    case 'new-ins': return <NewInsurance />
    case 'payments': return <MakePayment />
    case 'transactions': return <TransactionHistory />
    case 'profile': return <HotelProfile />
    default: return <HotelDashboard />
  }
}

/* ─────────────────────────── 1. Dashboard ─────────────────────────── */

function HotelDashboard() {
  const hotel = useStore((s) => s.getMyHotel())
  const { guests, insuranceRecords, transactions, alerts, getInsurer, setView } = useStore()
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null)

  const hotelGuests = guests.filter((g) => g.hotel === hotel?.id)
  const hotelRecords = insuranceRecords.filter((r) => r.hid === hotel?.id)
  const hotelTxns = transactions.filter((t) => t.hotelId === hotel?.id)
  const hotelAlerts = alerts.filter((a) => a.hotel === hotel?.id)
  const insurer = hotel ? getInsurer(hotel.insurer) : null

  const today = new Date().toISOString().slice(0, 10)
  const todayCheckins = hotelGuests.filter((g) => g.cin === today)
  const pendingPremiums = hotelRecords.filter((r) => !r.paid)
  const activeCoverage = hotelRecords.filter((r) => r.status === 'active' && r.paid)

  return (
    <>
      <PageHeader
        breadcrumb={`Hotel Portal › <span class='text-[#006d3c] font-semibold'>${hotel?.name || 'Dashboard'}</span>`}
        title="Front Desk Overview"
        subtitle={`${hotel?.name || '—'} · ${hotel?.loc || '—'} · Insurance Partner: ${insurer?.name || '—'}`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setView('reservations')}>All Guests</Button>
            <Button size="sm" onClick={() => setView('new-res')}>+ New Reservation</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Today's Check-ins" value={todayCheckins.length} sub="Registered today" variant="green" />
        <StatCard label="Pending Premiums" value={pendingPremiums.length} sub="Awaiting payment" variant="red" />
        <StatCard label="Active Coverage" value={activeCoverage.length} sub="Policies in force" variant="green" />
        <StatCard label="Total Guests" value={hotelGuests.length} sub="All-time registered" variant="blue" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
        {/* Hotel Info Card */}
        <div className="bg-white border border-[#d0dbd2] rounded-lg p-5 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-3.5">Hotel Information</div>
          <div className="space-y-3">
            <div className="flex justify-between py-1.5 border-b border-[#d0dbd2]/40">
              <span className="text-[13px] text-[#546459]">Hotel ID</span>
              <span className="font-mono font-bold text-[#006d3c]">{hotel?.id}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#d0dbd2]/40">
              <span className="text-[13px] text-[#546459]">Rating</span>
              <span>{'*'.repeat(hotel?.stars || 0).split('').map((_, i) => <span key={i}>&#11088;</span>)}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#d0dbd2]/40">
              <span className="text-[13px] text-[#546459]">Compliance</span>
              <StatusBadge status={hotel?.compliance || 'compliant'} />
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#d0dbd2]/40">
              <span className="text-[13px] text-[#546459]">Total Premiums</span>
              <span className="font-bold">{formatCurrency(hotel?.prem || 0)}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-[13px] text-[#546459]">Insurance Partner</span>
              <span className="font-semibold text-[#006d3c]">{insurer?.name || '—'}</span>
            </div>
          </div>
        </div>

        {/* Alerts Card */}
        <div className="bg-white border border-[#d0dbd2] rounded-lg p-5 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-3.5">Compliance Alerts</div>
          <div className="space-y-2">
            {hotelAlerts.filter((a) => a.status === 'active').length > 0 ? (
              hotelAlerts.filter((a) => a.status === 'active').slice(0, 4).map((a) => (
                <AlertBanner key={a.id} variant={a.priority === 'high' ? 'red' : 'gold'} icon={a.priority === 'high' ? '🚨' : '⚠'}>
                  <span className="text-xs">{a.msg}</span>
                </AlertBanner>
              ))
            ) : (
              <AlertBanner variant="green" icon="✓">All compliance requirements met</AlertBanner>
            )}
          </div>
        </div>

        {/* Premium Trend Chart */}
        <div className="bg-white border border-[#d0dbd2] rounded-lg p-5 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-3.5">Premium Collection Trend</div>
          <TrendAreaChart
            data={[
              { date: 'Mon', value: 12500 },
              { date: 'Tue', value: 8750 },
              { date: 'Wed', value: 25000 },
              { date: 'Thu', value: 17500 },
              { date: 'Fri', value: 31250 },
              { date: 'Sat', value: 18750 },
              { date: 'Sun', value: 12500 },
            ]}
            valueLabel="Premium (NGN)"
            height={150}
          />
          <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-[#d0dbd2]/40">
            <div className="text-center">
              <span className="font-bold text-lg">{formatCurrency(hotelRecords.filter((r) => r.paid).reduce((a, r) => a + r.prem, 0))}</span>
              <p className="text-[10px] text-[#546459]">Total Collected</p>
            </div>
            <div className="text-center">
              <span className="font-bold text-lg text-[#b5860d]">{pendingPremiums.length}</span>
              <p className="text-[10px] text-[#546459]">Pending</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Guests */}
      <DataTable
        title="Recent Guest Registrations"
        titleActions={<Button variant="outline" size="sm" onClick={() => setView('reservations')}>View All</Button>}
        columns={[
          { key: 'name', header: 'Guest', render: (g: Guest) => <CellMain title={`${g.fn} ${g.ln}`} subtitle={g.nat} /> },
          { key: 'nin', header: 'NIN/Passport', render: (g: Guest) => <CellCode>{g.nin || g.pass}</CellCode> },
          { key: 'cin', header: 'Check-in', render: (g: Guest) => <CellMuted>{formatDate(g.cin)}</CellMuted> },
          { key: 'cout', header: 'Check-out', render: (g: Guest) => <CellMuted>{formatDate(g.cout)}</CellMuted> },
          { key: 'room', header: 'Room', render: (g: Guest) => <span className="font-bold">{g.room}</span> },
          { key: 'purpose', header: 'Purpose', render: (g: Guest) => <CellMuted>{g.purpose}</CellMuted> },
        ]}
        data={hotelGuests.slice(0, 5)}
        rowKey={(g) => g.id}
        onRowClick={(g) => setSelectedGuest(g)}
      />

      <GuestDetailModal guest={selectedGuest} onClose={() => setSelectedGuest(null)} />
    </>
  )
}

/* ─────────────────────────── 2. Reservations ─────────────────────────── */

function Reservations() {
  const hotel = useStore((s) => s.getMyHotel())
  const { guests, insuranceRecords, setView } = useStore()
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null)

  const hotelGuests = guests.filter((g) => g.hotel === hotel?.id)
  const hotelRecords = insuranceRecords.filter((r) => r.hid === hotel?.id)

  const today = new Date().toISOString().slice(0, 10)
  const todayCheckins = hotelGuests.filter((g) => g.cin === today)
  const insuredGuests = hotelGuests.filter((g) => hotelRecords.some((r) => r.gid === g.id))
  const uninsured = hotelGuests.filter((g) => !hotelRecords.some((r) => r.gid === g.id))

  return (
    <>
      <PageHeader
        breadcrumb="Hotel Portal › <span class='text-[#006d3c] font-semibold'>Reservations</span>"
        title="Reservations"
        subtitle={`${hotel?.name || '—'} · All guest reservations`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setView('dash')}>Dashboard</Button>
            <Button size="sm" onClick={() => setView('new-res')}>+ New Reservation</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Total Guests" value={hotelGuests.length} sub="All-time registered" variant="green" />
        <StatCard label="Today's Check-ins" value={todayCheckins.length} sub="Checked in today" variant="blue" />
        <StatCard label="Insured Guests" value={insuredGuests.length} sub="With active policy" variant="green" />
        <StatCard label="Uninsured Guests" value={uninsured.length} sub="No insurance record" variant="red" />
      </div>

      <DataTable
        title="All Hotel Guests"
        searchable
        searchPlaceholder="Search by name, NIN, passport..."
        onRowClick={(g) => setSelectedGuest(g)}
        columns={[
          { key: 'name', header: 'Guest', render: (g: Guest) => <CellMain title={`${g.fn} ${g.ln}`} subtitle={g.nat} /> },
          { key: 'nin', header: 'NIN/Passport', render: (g: Guest) => <CellCode>{g.nin || g.pass}</CellCode> },
          { key: 'cin', header: 'Check-in', render: (g: Guest) => <CellMuted>{formatDate(g.cin)}</CellMuted> },
          { key: 'cout', header: 'Check-out', render: (g: Guest) => <CellMuted>{formatDate(g.cout)}</CellMuted> },
          { key: 'room', header: 'Room', render: (g: Guest) => <span className="font-bold">{g.room}</span> },
          { key: 'purpose', header: 'Purpose', render: (g: Guest) => <CellMuted>{g.purpose}</CellMuted> },
        ]}
        data={hotelGuests}
        rowKey={(g) => g.id}
      />

      {/* Guest Detail Modal */}
      <GuestDetailModal guest={selectedGuest} onClose={() => setSelectedGuest(null)} />
    </>
  )
}

/* ─────────────────────────── 3. New Reservation ─────────────────────────── */

function NewReservation() {
  const hotel = useStore((s) => s.getMyHotel())
  const { addGuest, showToast, setView, getInsurer } = useStore()
  const insurer = hotel ? getInsurer(hotel.insurer) : null

  const [fn, setFn] = useState('')
  const [ln, setLn] = useState('')
  const [nat, setNat] = useState('Nigerian')
  const [nin, setNin] = useState('')
  const [pass, setPass] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [cin, setCin] = useState(new Date().toISOString().slice(0, 10))
  const [cout, setCout] = useState('')
  const [room, setRoom] = useState('')
  const [purpose, setPurpose] = useState('Business')
  const [dob, setDob] = useState('')

  const handleSubmit = () => {
    if (!fn || !ln) {
      showToast('First name and last name are required', 'error')
      return
    }
    if (!nin && !pass) {
      showToast('NIN or Passport number is required', 'error')
      return
    }
    if (!cin || !cout) {
      showToast('Check-in and check-out dates are required', 'error')
      return
    }

    addGuest({
      fn, ln, pass, nin, nat, dob, phone, email,
      hotel: hotel?.id || '',
      cin, cout, room, purpose,
    })

    showToast(`Guest "${fn} ${ln}" registered successfully at ${hotel?.name}`)
    setFn(''); setLn(''); setNin(''); setPass(''); setPhone(''); setEmail('')
    setCin(new Date().toISOString().slice(0, 10)); setCout(''); setRoom(''); setDob('')
  }

  return (
    <>
      <PageHeader
        breadcrumb="Hotel Portal › <span class='text-[#006d3c] font-semibold'>New Reservation</span>"
        title="New Guest Reservation"
        subtitle={`${hotel?.name || '—'} · Insurance: ${insurer?.name || '—'}`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setView('dash')}>Dashboard</Button>
            <Button variant="outline" size="sm" onClick={() => setView('reservations')}>All Guests</Button>
          </>
        }
      />

      <AlertBanner variant="green" icon="🛡" className="mb-5">
        VisitGuard Insurance is mandatory for all guests. After registration, proceed to <strong>New Insurance Record</strong> to issue coverage, or use <strong>Make Payment</strong> to settle premiums.
      </AlertBanner>

      <div className="bg-white border border-[#d0dbd2] rounded-lg p-6 shadow-sm max-w-4xl">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-4">Guest Details</div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">First Name *</Label>
            <Input value={fn} onChange={(e) => setFn(e.target.value)} placeholder="e.g. James" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Last Name *</Label>
            <Input value={ln} onChange={(e) => setLn(e.target.value)} placeholder="e.g. Okafor" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Nationality *</Label>
            <Select value={nat} onValueChange={setNat}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent className="max-h-[280px]">
                {NATIONALITIES.map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Date of Birth</Label>
            <Input type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">NIN (Nigerians)</Label>
            <Input value={nin} onChange={(e) => setNin(e.target.value)} placeholder="12345678901" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Passport Number</Label>
            <Input value={pass} onChange={(e) => setPass(e.target.value)} placeholder="AB1234567" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Phone</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+234 803 200 0001" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Email</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="guest@email.com" />
          </div>
        </div>

        <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-4 mt-6 pt-4 border-t border-[#d0dbd2]/40">Stay Details</div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Check-in Date *</Label>
            <Input type="date" value={cin} onChange={(e) => setCin(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Check-out Date *</Label>
            <Input type="date" value={cout} onChange={(e) => setCout(e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Room Number</Label>
            <Input value={room} onChange={(e) => setRoom(e.target.value)} placeholder="e.g. 304" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Purpose of Visit</Label>
            <Select value={purpose} onValueChange={setPurpose}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Business">Business</SelectItem>
                <SelectItem value="Tourism">Tourism</SelectItem>
                <SelectItem value="Conference">Conference</SelectItem>
                <SelectItem value="Medical">Medical</SelectItem>
                <SelectItem value="Transit">Transit</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <AlertBanner variant="gold" icon="ℹ" className="mb-4">
          NIN verification via NIMC API. Foreign guests screened against Immigration &amp; DSS watchlist.
        </AlertBanner>

        <div className="flex flex-col sm:flex-row gap-3">
          <Button onClick={handleSubmit}>Register Guest</Button>
          <Button variant="outline" onClick={() => setView('reservations')}>Cancel</Button>
        </div>
      </div>
    </>
  )
}

/* ─────────────────────────── 4. Insurance Records ─────────────────────────── */

function InsuranceRecords() {
  const hotel = useStore((s) => s.getMyHotel())
  const { insuranceRecords, getGuest, getInsurer, setView } = useStore()
  const [selectedRecord, setSelectedRecord] = useState<InsuranceRecord | null>(null)

  const hotelRecords = insuranceRecords.filter((r) => r.hid === hotel?.id)
  const activeRecords = hotelRecords.filter((r) => r.status === 'active')
  const paidRecords = hotelRecords.filter((r) => r.paid)
  const unpaidRecords = hotelRecords.filter((r) => !r.paid)
  const insurer = hotel ? getInsurer(hotel.insurer) : null

  return (
    <>
      <PageHeader
        breadcrumb="Hotel Portal › <span class='text-[#006d3c] font-semibold'>Insurance Records</span>"
        title="Insurance Records"
        subtitle={`${hotel?.name || '—'} · Insurer: ${insurer?.name || '—'}`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setView('dash')}>Dashboard</Button>
            <Button variant="outline" size="sm" onClick={() => setView('new-ins')}>+ New Insurance</Button>
            <Button size="sm" onClick={() => setView('payments')}>Make Payment</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Total Records" value={hotelRecords.length} sub="All insurance records" variant="blue" />
        <StatCard label="Active Policies" value={activeRecords.length} sub="Currently in force" variant="green" />
        <StatCard label="Paid" value={paidRecords.length} sub="Premiums settled" variant="green" />
        <StatCard label="Unpaid" value={unpaidRecords.length} sub="Awaiting payment" variant="red" />
      </div>

      <DataTable
        title="All Insurance Records"
        searchable
        searchPlaceholder="Search by policy, guest, coverage..."
        onRowClick={(r) => setSelectedRecord(r)}
        columns={[
          { key: 'pno', header: 'Policy #', render: (r: InsuranceRecord) => <CellCode>{r.pno}</CellCode> },
          { key: 'guest', header: 'Guest Name', render: (r: InsuranceRecord) => {
            const guest = getGuest(r.gid)
            return guest ? <CellMain title={`${guest.fn} ${guest.ln}`} subtitle={guest.nat} /> : <CellMuted>Unknown</CellMuted>
          }},
          { key: 'cover', header: 'Coverage', render: (r: InsuranceRecord) => <span className="text-sm font-semibold">{r.cover}</span> },
          { key: 'prem', header: 'Premium', render: (r: InsuranceRecord) => <span className="font-bold">{formatCurrency(r.prem)}</span> },
          { key: 'iss', header: 'Issued', render: (r: InsuranceRecord) => <CellMuted>{formatDate(r.iss)}</CellMuted> },
          { key: 'exp', header: 'Expiry', render: (r: InsuranceRecord) => <CellMuted>{formatDate(r.exp)}</CellMuted> },
          { key: 'paid', header: 'Paid', render: (r: InsuranceRecord) => <StatusBadge status={r.paid ? 'paid' : 'unpaid'} /> },
          { key: 'status', header: 'Status', render: (r: InsuranceRecord) => <StatusBadge status={r.status} /> },
        ]}
        data={hotelRecords}
        rowKey={(r) => r.id}
      />

      {/* Record Detail / Certificate Modal */}
      <Modal open={!!selectedRecord} onClose={() => setSelectedRecord(null)} title={`Insurance Certificate: ${selectedRecord?.pno || ''}`} wide>
        {selectedRecord && (
          <InsuranceCertificate
            record={selectedRecord}
            guest={getGuest(selectedRecord.gid)}
            hotel={hotel}
            insurer={getInsurer(selectedRecord.iid)}
            onClose={() => setSelectedRecord(null)}
          />
        )}
      </Modal>
    </>
  )
}

/* ─────────────────────────── 5. New Insurance ─────────────────────────── */

const COVERAGE_OPTIONS = [
  { label: 'Comprehensive', value: 'Comprehensive', prem: 12500, desc: 'Accident, Medical, Theft & Legal' },
  { label: 'Security & Medical', value: 'Security & Medical', prem: 8750, desc: 'Accident & Medical coverage' },
  { label: 'Security Cover', value: 'Security Cover', prem: 5000, desc: 'Basic security coverage' },
]

function NewInsurance() {
  const hotel = useStore((s) => s.getMyHotel())
  const { guests, insuranceRecords, addInsuranceRecord, getInsurer, showToast, setView } = useStore()
  const insurer = hotel ? getInsurer(hotel.insurer) : null

  const hotelGuests = guests.filter((g) => g.hotel === hotel?.id)
  const hotelRecords = insuranceRecords.filter((r) => r.hid === hotel?.id)
  const uninsuredGuests = hotelGuests.filter(
    (g) => !hotelRecords.some((r) => r.gid === g.id)
  )

  const [selectedGuestId, setSelectedGuestId] = useState('')
  const [coverType, setCoverType] = useState('')

  const selectedCoverage = COVERAGE_OPTIONS.find((c) => c.value === coverType)
  const selectedGuest = uninsuredGuests.find((g) => g.id === selectedGuestId)

  const handleIssue = () => {
    if (!selectedGuestId) {
      showToast('Please select a guest', 'error')
      return
    }
    if (!coverType || !selectedCoverage) {
      showToast('Please select a coverage type', 'error')
      return
    }
    const guest = guests.find((g) => g.id === selectedGuestId)
    if (!guest) return

    const prefix = insurer?.name?.split(' ')[0]?.toUpperCase()?.slice(0, 5) || 'VG'
    const pno = `${prefix}-VG-${new Date().getFullYear()}-${String(insuranceRecords.length + 1).padStart(5, '0')}`
    const cert = `VGC-${new Date().getFullYear()}-${String(insuranceRecords.length + 1).padStart(5, '0')}`
    const today = new Date().toISOString().slice(0, 10)

    addInsuranceRecord({
      gid: guest.id,
      hid: hotel?.id || '',
      iid: hotel?.insurer || '',
      pno,
      iss: today,
      exp: guest.cout || today,
      prem: selectedCoverage.prem,
      cover: selectedCoverage.value,
      status: 'active',
      paid: false,
      cert,
    })

    showToast(`Insurance issued for ${guest.fn} ${guest.ln} — ${selectedCoverage.label} (${formatCurrency(selectedCoverage.prem)})`)
    setSelectedGuestId('')
    setCoverType('')
  }

  return (
    <>
      <PageHeader
        breadcrumb="Hotel Portal › <span class='text-[#006d3c] font-semibold'>New Insurance Record</span>"
        title="Issue New Insurance"
        subtitle={`${hotel?.name || '—'} · Issue VisitGuard coverage to uninsured guests`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setView('dash')}>Dashboard</Button>
            <Button variant="outline" size="sm" onClick={() => setView('ins-records')}>All Records</Button>
          </>
        }
      />

      {uninsuredGuests.length === 0 ? (
        <AlertBanner variant="green" icon="✓" className="mb-5">
          All registered guests at {hotel?.name} have active insurance records. No action needed.
        </AlertBanner>
      ) : (
        <>
          <AlertBanner variant="gold" icon="ℹ" className="mb-5">
            {uninsuredGuests.length} guest(s) without insurance. Select a guest and coverage type below.
          </AlertBanner>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Guest Selection */}
            <div className="bg-white border border-[#d0dbd2] rounded-lg p-6 shadow-sm">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-4">1. Select Guest</div>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {uninsuredGuests.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSelectedGuestId(g.id)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      selectedGuestId === g.id
                        ? 'border-[#008751] bg-[#e6f2ec]'
                        : 'border-[#d0dbd2] hover:bg-[#f0f4f1]'
                    }`}
                  >
                    <div className="font-semibold text-sm">{g.fn} {g.ln}</div>
                    <div className="text-[11px] text-[#546459] mt-0.5">
                      {g.nat} · Room {g.room} · {formatDate(g.cin)} — {formatDate(g.cout)}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Coverage Selection */}
            <div className="bg-white border border-[#d0dbd2] rounded-lg p-6 shadow-sm">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-4">2. Select Coverage</div>
              <div className="space-y-3 mb-6">
                {COVERAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setCoverType(opt.value)}
                    className={`w-full text-left p-4 rounded-lg border transition-colors ${
                      coverType === opt.value
                        ? 'border-[#008751] bg-[#e6f2ec]'
                        : 'border-[#d0dbd2] hover:bg-[#f0f4f1]'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-sm">{opt.label}</span>
                      <span className="font-bold text-[#006d3c]">{formatCurrency(opt.prem)}</span>
                    </div>
                    <div className="text-[11px] text-[#546459] mt-1">{opt.desc}</div>
                  </button>
                ))}
              </div>

              {/* Summary */}
              {selectedGuest && selectedCoverage && (
                <div className="bg-[#f0f4f1] border border-[#d0dbd2] rounded-lg p-4 mb-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-2">Summary</div>
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#546459]">Guest</span>
                      <span className="font-semibold">{selectedGuest.fn} {selectedGuest.ln}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#546459]">Coverage</span>
                      <span className="font-semibold">{selectedCoverage.label}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#546459]">Premium</span>
                      <span className="font-bold text-[#006d3c]">{formatCurrency(selectedCoverage.prem)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#546459]">Insurer</span>
                      <span className="font-semibold">{insurer?.name || '—'}</span>
                    </div>
                  </div>
                </div>
              )}

              <Button
                className="w-full"
                onClick={handleIssue}
                disabled={!selectedGuestId || !coverType}
              >
                Issue Insurance
              </Button>
            </div>
          </div>
        </>
      )}
    </>
  )
}

/* ─────────────────────────── 6. Make Payment ─────────────────────────── */

function MakePayment() {
  const hotel = useStore((s) => s.getMyHotel())
  const { insuranceRecords, getGuest, getInsurer, payInsuranceRecord, setView } = useStore()
  const [confirmId, setConfirmId] = useState<string | null>(null)

  const hotelRecords = insuranceRecords.filter((r) => r.hid === hotel?.id)
  const unpaidRecords = hotelRecords.filter((r) => !r.paid)
  const paidRecords = hotelRecords.filter((r) => r.paid)
  const totalUnpaid = unpaidRecords.reduce((a, r) => a + r.prem, 0)
  const totalPaid = paidRecords.reduce((a, r) => a + r.prem, 0)
  const insurer = hotel ? getInsurer(hotel.insurer) : null

  const handlePay = (irid: string) => {
    payInsuranceRecord(irid)
    setConfirmId(null)
  }

  const confirmRecord = confirmId ? unpaidRecords.find((r) => r.id === confirmId) : null

  return (
    <>
      <PageHeader
        breadcrumb="Hotel Portal › <span class='text-[#006d3c] font-semibold'>Make Payment</span>"
        title="Make Payment"
        subtitle={`${hotel?.name || '—'} · Settle unpaid insurance premiums`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setView('dash')}>Dashboard</Button>
            <Button variant="outline" size="sm" onClick={() => setView('transactions')}>Transaction History</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Unpaid Records" value={unpaidRecords.length} sub="Awaiting payment" variant="red" />
        <StatCard label="Total Unpaid" value={formatCurrency(totalUnpaid)} sub="Outstanding amount" variant="red" valueClassName="text-lg" />
        <StatCard label="Paid Records" value={paidRecords.length} sub="Successfully settled" variant="green" />
        <StatCard label="Total Paid" value={formatCurrency(totalPaid)} sub="Collected amount" variant="green" valueClassName="text-lg" />
      </div>

      {unpaidRecords.length === 0 ? (
        <AlertBanner variant="green" icon="✓" className="mb-5">
          All insurance premiums have been paid. No outstanding payments.
        </AlertBanner>
      ) : (
        <>
          <AlertBanner variant="gold" icon="💳" className="mb-5">
            {unpaidRecords.length} unpaid insurance record(s) totaling {formatCurrency(totalUnpaid)}.
          </AlertBanner>

          <div className="space-y-3">
            {unpaidRecords.map((r) => {
              const guest = getGuest(r.gid)

              return (
                <div key={r.id} className="bg-white border border-[#d0dbd2] rounded-lg p-5 shadow-sm">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-3 mb-2">
                        <span className="font-bold text-[#006d3c] text-sm font-mono">{r.pno}</span>
                        <StatusBadge status="unpaid" />
                      </div>
                      <div className="text-sm font-semibold">{guest ? `${guest.fn} ${guest.ln}` : 'Unknown Guest'}</div>
                      <div className="text-[12px] text-[#546459] mt-0.5">
                        {r.cover} · Issued {formatDate(r.iss)} · Expires {formatDate(r.exp)}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xl font-extrabold text-[#0f1f12] mb-1">{formatCurrency(r.prem)}</div>
                      <Button size="sm" onClick={() => setConfirmId(r.id)}>Pay Now</Button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}

      {/* Payment Confirmation Modal */}
      <Modal
        open={!!confirmId}
        onClose={() => setConfirmId(null)}
        title="Confirm Payment"
        small
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmId(null)}>Cancel</Button>
            <Button onClick={() => confirmId && handlePay(confirmId)}>Confirm Payment</Button>
          </>
        }
      >
        {confirmRecord && (() => {
          const guest = getGuest(confirmRecord.gid)
          return (
            <div className="space-y-3">
              <AlertBanner variant="gold" icon="💳">
                You are about to pay {formatCurrency(confirmRecord.prem)} for insurance policy {confirmRecord.pno}.
              </AlertBanner>
              <div className="bg-[#f0f4f1] rounded-lg p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#546459]">Guest</span>
                  <span className="font-semibold">{guest ? `${guest.fn} ${guest.ln}` : '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#546459]">Coverage</span>
                  <span className="font-semibold">{confirmRecord.cover}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#546459]">Amount</span>
                  <span className="font-bold text-[#006d3c]">{formatCurrency(confirmRecord.prem)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#546459]">Insurer</span>
                  <span>{insurer?.name || '—'}</span>
                </div>
              </div>
            </div>
          )
        })()}
      </Modal>
    </>
  )
}

/* ─────────────────────────── 7. Transaction History ─────────────────────────── */

function TransactionHistory() {
  const hotel = useStore((s) => s.getMyHotel())
  const { transactions, setView } = useStore()

  const hotelTxns = transactions.filter((t) => t.hotelId === hotel?.id)
  const settled = hotelTxns.filter((t) => t.status === 'settled')
  const pending = hotelTxns.filter((t) => t.status === 'pending')
  const totalSettled = settled.reduce((a, t) => a + t.amt, 0)
  const totalPending = pending.reduce((a, t) => a + t.amt, 0)

  return (
    <>
      <PageHeader
        breadcrumb="Hotel Portal › <span class='text-[#006d3c] font-semibold'>Transactions</span>"
        title="Transaction History"
        subtitle={`${hotel?.name || '—'} · Premium collection and settlement history`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setView('dash')}>Dashboard</Button>
            <Button variant="outline" size="sm" onClick={() => setView('payments')}>Make Payment</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Total Transactions" value={hotelTxns.length} sub="All-time" variant="blue" />
        <StatCard label="Settled Amount" value={formatCurrency(totalSettled)} sub={`${settled.length} transactions`} variant="green" valueClassName="text-lg" />
        <StatCard label="Pending Amount" value={formatCurrency(totalPending)} sub={`${pending.length} transactions`} variant="gold" valueClassName="text-lg" />
        <StatCard label="Last Settlement" value={settled.length > 0 ? formatDate(settled[0].date) : '—'} sub="Most recent" variant="green" />
      </div>

      <DataTable
        title="All Transactions"
        searchable
        searchPlaceholder="Search by reference, amount..."
        columns={[
          { key: 'ref', header: 'Reference', render: (t) => <CellCode>{t.ref}</CellCode> },
          { key: 'amt', header: 'Amount', render: (t) => <span className="font-bold">{formatCurrency(t.amt)}</span> },
          { key: 'date', header: 'Date', render: (t) => <CellMuted>{formatDate(t.date)}</CellMuted> },
          { key: 'status', header: 'Status', render: (t) => <StatusBadge status={t.status} /> },
        ]}
        data={hotelTxns}
        rowKey={(t) => t.id}
      />
    </>
  )
}

/* ─────────────────────────── 8. Hotel Profile ─────────────────────────── */

function HotelProfile() {
  const hotel = useStore((s) => s.getMyHotel())
  const { getInsurer, updateHotel, showToast, setView } = useStore()
  const insurer = hotel ? getInsurer(hotel.insurer) : null

  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState(hotel?.name || '')
  const [editEmail, setEditEmail] = useState(hotel?.email || '')
  const [editPhone, setEditPhone] = useState(hotel?.phone || '')
  const [editAddr, setEditAddr] = useState(hotel?.addr || '')

  const handleSave = () => {
    if (!hotel) return
    updateHotel(hotel.id, {
      name: editName,
      email: editEmail,
      phone: editPhone,
      addr: editAddr,
    })
    setEditing(false)
    showToast('Hotel profile updated successfully')
  }

  const handleStartEdit = () => {
    setEditName(hotel?.name || '')
    setEditEmail(hotel?.email || '')
    setEditPhone(hotel?.phone || '')
    setEditAddr(hotel?.addr || '')
    setEditing(true)
  }

  if (!hotel) {
    return <AlertBanner variant="red" icon="⚠">Hotel not found. Please contact support.</AlertBanner>
  }

  return (
    <>
      <PageHeader
        breadcrumb="Hotel Portal › <span class='text-[#006d3c] font-semibold'>Hotel Profile</span>"
        title="Hotel Profile"
        subtitle={`${hotel.name} · View and manage hotel details`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setView('dash')}>Dashboard</Button>
            {!editing && <Button size="sm" onClick={handleStartEdit}>Edit Profile</Button>}
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hotel Details Card */}
        <div className="bg-white border border-[#d0dbd2] rounded-lg p-6 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-4">Hotel Details</div>
          {editing ? (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Hotel Name</Label>
                <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Email</Label>
                <Input type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Phone</Label>
                <Input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">Address</Label>
                <Input value={editAddr} onChange={(e) => setEditAddr(e.target.value)} />
              </div>
              <div className="flex gap-3 pt-2">
                <Button onClick={handleSave}>Save Changes</Button>
                <Button variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-[#d0dbd2]/40">
                <span className="text-[13px] text-[#546459]">Hotel Name</span>
                <span className="font-semibold">{hotel.name}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#d0dbd2]/40">
                <span className="text-[13px] text-[#546459]">Hotel ID</span>
                <span className="font-mono font-bold text-[#006d3c]">{hotel.id}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#d0dbd2]/40">
                <span className="text-[13px] text-[#546459]">Star Rating</span>
                <span>{'*'.repeat(hotel.stars).split('').map((_, i) => <span key={i}>&#11088;</span>)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#d0dbd2]/40">
                <span className="text-[13px] text-[#546459]">Address</span>
                <span className="text-right text-sm max-w-[250px]">{hotel.addr}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#d0dbd2]/40">
                <span className="text-[13px] text-[#546459]">State</span>
                <span className="font-semibold">{hotel.state}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#d0dbd2]/40">
                <span className="text-[13px] text-[#546459]">Email</span>
                <span className="text-sm">{hotel.email}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[13px] text-[#546459]">Phone</span>
                <span className="text-sm">{hotel.phone}</span>
              </div>
            </div>
          )}
        </div>

        {/* Compliance & Insurance Card */}
        <div className="space-y-6">
          <div className="bg-white border border-[#d0dbd2] rounded-lg p-6 shadow-sm">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-4">Compliance &amp; Insurance</div>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-[#d0dbd2]/40">
                <span className="text-[13px] text-[#546459]">Compliance Status</span>
                <StatusBadge status={hotel.compliance} />
              </div>
              <div className="flex justify-between py-2 border-b border-[#d0dbd2]/40">
                <span className="text-[13px] text-[#546459]">Insurance Partner</span>
                <span className="font-semibold text-[#006d3c]">{insurer?.name || '—'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#d0dbd2]/40">
                <span className="text-[13px] text-[#546459]">NAICOM License</span>
                <span className="font-mono text-xs">{insurer?.naicom || '—'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#d0dbd2]/40">
                <span className="text-[13px] text-[#546459]">Registration Date</span>
                <span>{formatDate(hotel.regDate)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#d0dbd2]/40">
                <span className="text-[13px] text-[#546459]">Total Guests</span>
                <span className="font-bold">{hotel.guests}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#d0dbd2]/40">
                <span className="text-[13px] text-[#546459]">Total Premiums</span>
                <span className="font-bold text-[#006d3c]">{formatCurrency(hotel.prem)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#d0dbd2]/40">
                <span className="text-[13px] text-[#546459]">Pending Payments</span>
                <span className={`font-bold ${hotel.pending > 0 ? 'text-[#b82c1f]' : 'text-[#006d3c]'}`}>{hotel.pending}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[13px] text-[#546459]">Last Payment</span>
                <span>{formatDate(hotel.lastPmt)}</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#d0dbd2] rounded-lg p-6 shadow-sm">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-4">Location</div>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-[#d0dbd2]/40">
                <span className="text-[13px] text-[#546459]">Location</span>
                <span className="font-semibold">{hotel.loc}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[13px] text-[#546459]">State</span>
                <span className="font-semibold">{hotel.state}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
