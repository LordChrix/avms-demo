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
import { RevenuePieChart, MonthlyBarChart, CompliancePieChart } from '../charts'
import type { User, Hotel, Insurer } from '@/lib/types'

export function AdminPortal() {
  const view = useStore((s) => s.view)
  
  switch (view) {
    case 'dash': return <AdminDashboard />
    case 'users': return <UserManagement />
    case 'hotels': return <HotelManagement />
    case 'insurers': return <InsurerManagement />
    case 'revenue': return <RevenueConfig />
    default: return <AdminDashboard />
  }
}

function AdminDashboard() {
  const { hotels, insurers, transactions, alerts, users, revCfg, setView } = useStore()
  const [showHealth, setShowHealth] = useState(false)
  
  const settled = transactions.filter(t => t.status === 'settled')
  const totalRevenue = settled.reduce((a, t) => a + t.amt, 0)
  const pendingTxns = transactions.filter(t => t.status === 'pending').length
  const compliantHotels = hotels.filter(h => h.compliance === 'compliant').length
  const nonCompliant = hotels.filter(h => h.compliance === 'non-compliant').length
  
  return (
    <>
      <PageHeader
        breadcrumb="Admin Portal › <span class='text-[#006d3c] font-semibold'>Dashboard</span>"
        title="System Overview"
        subtitle="AVMS VisitGuard Insurance · Federal Republic of Nigeria · FR008"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setShowHealth(true)}>System Health</Button>
            <Button size="sm" onClick={() => setView('users')}>+ New User</Button>
          </>
        }
      />
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Registered Hotels" value={hotels.length} sub={`${compliantHotels} compliant · ${nonCompliant} non-compliant`} variant="green" />
        <StatCard label="Insurance Partners" value={insurers.length} sub="All NAICOM-verified" variant="blue" />
        <StatCard label="Total Revenue Settled" value={formatCurrency(totalRevenue)} sub={`${pendingTxns} pending txn(s)`} variant="gold" valueClassName="text-xl tracking-tight" />
        <StatCard label="System Users" value={users.length} sub="Across all portal roles" variant="red" />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
        {/* Revenue Split Chart */}
        <div className="bg-avms-surface border border-avms-border rounded-lg p-5 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-avms-muted mb-3.5">Revenue Distribution</div>
          <RevenuePieChart
            data={[
              { name: `Insurers (${revCfg.ins}%)`, value: settled.reduce((a, t) => a + t.ins, 0), color: '#008751' },
              { name: `NTDA (${revCfg.ntda}%)`, value: settled.reduce((a, t) => a + t.ntda, 0), color: '#b5860d' },
              { name: `States (${revCfg.state}%)`, value: settled.reduce((a, t) => a + t.state, 0), color: '#2471a3' },
              { name: `Tech (${revCfg.tech}%)`, value: settled.reduce((a, t) => a + t.tech, 0), color: '#6c3483' },
            ]}
            height={260}
          />
          <Button variant="outline" size="sm" className="mt-2 w-full" onClick={() => setView('revenue')}>Configure Revenue Split →</Button>
        </div>
        
        {/* Active Alerts */}
        <div className="bg-avms-surface border border-avms-border rounded-lg p-5 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-avms-muted mb-3.5">Active Security Alerts</div>
          <div className="space-y-2">
            {alerts.filter(a => a.status === 'active').slice(0, 3).map(a => (
              <AlertBanner key={a.id} variant={a.priority === 'high' ? 'red' : 'gold'} icon={a.priority === 'high' ? '🚨' : '⚠'}>
                <span className="text-xs">{a.msg.substring(0, 80)}...</span>
              </AlertBanner>
            ))}
          </div>
          <Button variant="destructive" size="sm" className="mt-3" onClick={() => setView('sec-alerts')}>View All Alerts →</Button>
        </div>
      </div>
      
      {/* Recent Transactions */}
      <DataTable
        title="Recent Transactions"
        titleActions={<Button variant="outline" size="sm" onClick={() => setView('revenue')}>Full Report</Button>}
        columns={[
          { key: 'ref', header: 'Reference', render: (t) => <CellCode>{t.ref}</CellCode> },
          { key: 'guest', header: 'Guest', render: () => <span className="text-sm">Guest</span> },
          { key: 'amt', header: 'Amount', render: (t) => <span className="font-bold">{formatCurrency(t.amt)}</span> },
          { key: 'ins', header: 'Insurer (55%)', render: (t) => <span className="font-semibold text-[#006d3c]">{formatCurrency(t.ins)}</span> },
          { key: 'ntda', header: 'NTDA (20%)', render: (t) => <span className="font-semibold text-avms-gold">{formatCurrency(t.ntda)}</span> },
          { key: 'date', header: 'Date', render: (t) => <CellMuted>{formatDate(t.date)}</CellMuted> },
          { key: 'status', header: 'Status', render: (t) => <StatusBadge status={t.status} /> },
        ]}
        data={transactions.slice(0, 8)}
        rowKey={(t) => t.id}
      />
      
      {/* System Health Modal */}
      <Modal open={showHealth} onClose={() => setShowHealth(false)} title="System Health Status">
        <div className="space-y-2">
          <AlertBanner variant="green">All systems operational · Uptime 99.97%</AlertBanner>
          <AlertBanner variant="green">CBN Payment Rails connected · Avg latency 42ms</AlertBanner>
          <AlertBanner variant="green">NIMC/NIN API — last sync 2 min ago</AlertBanner>
          <AlertBanner variant="green">DSS Watchlist feed — live</AlertBanner>
          <AlertBanner variant="gold">Transcorp Hilton — 12 pending payments (action required)</AlertBanner>
          <AlertBanner variant="green">NAICOM API — active</AlertBanner>
        </div>
      </Modal>
    </>
  )
}

function UserManagement() {
  const { users, addUser, updateUser, showToast, setView } = useStore()
  const [showCreate, setShowCreate] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [portal, setPortal] = useState('')
  
  const handleCreate = () => {
    if (!name || !email || !portal) {
      showToast('Please fill all required fields', 'error')
      return
    }
    const roleMap: Record<string, string> = {
      hotel: 'Hotel Manager', insurer: 'Insurance Agent', ntdc: 'NTDC Inspector', law: 'Intelligence Analyst', admin: 'Admin User'
    }
    addUser({
      name, email, phone, portal: portal as User['portal'],
      role: roleMap[portal], status: 'active', login: 'Never',
      created: new Date().toISOString().split('T')[0]
    })
    setShowCreate(false)
    setName(''); setEmail(''); setPhone(''); setPortal('')
    showToast(`User "${name}" created successfully`)
  }
  
  const toggleUser = (user: User) => {
    updateUser(user.id, { status: user.status === 'active' ? 'suspended' : 'active' })
    showToast(`User ${user.status === 'active' ? 'suspended' : 'activated'}`)
  }
  
  return (
    <>
      <PageHeader
        breadcrumb="Admin › <span class='text-[#006d3c] font-semibold'>User Management</span>"
        title="User Management"
        subtitle="Create and manage system users · FR008 Role Assignment"
        actions={<Button onClick={() => setShowCreate(true)}>+ Create User</Button>}
      />
      
      <DataTable
        title={`All Users (${users.length})`}
        searchable
        searchPlaceholder="Search users..."
        columns={[
          { key: 'name', header: 'Name', render: (u) => <CellMain title={u.name} /> },
          { key: 'email', header: 'Email', render: (u) => <CellMuted>{u.email}</CellMuted> },
          { key: 'role', header: 'Role' },
          { key: 'portal', header: 'Portal', render: (u) => <StatusBadge status={u.portal} /> },
          { key: 'status', header: 'Status', render: (u) => <StatusBadge status={u.status} /> },
          { key: 'login', header: 'Last Login', render: (u) => <CellMuted>{u.login}</CellMuted> },
          { key: 'actions', header: 'Actions', render: (u) => (
            <div className="flex gap-1">
              <Button variant="outline" size="sm" onClick={() => setSelectedUser(u)}>View</Button>
              <Button variant="outline" size="sm" onClick={() => toggleUser(u)}>
                {u.status === 'active' ? 'Suspend' : 'Activate'}
              </Button>
            </div>
          )},
        ]}
        data={users}
        rowKey={(u) => u.id}
      />
      
      {/* Create User Modal */}
      <Modal 
        open={showCreate} 
        onClose={() => setShowCreate(false)} 
        title="Create New User Account"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleCreate}>Create User</Button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-3.5 mb-3">
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-avms-muted">Full Name *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Dr. Emeka Okonkwo" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-avms-muted">Email *</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3.5 mb-3">
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-avms-muted">Phone</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+234 xxx xxx xxxx" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-avms-muted">Portal / Role *</Label>
            <Select value={portal} onValueChange={setPortal}>
              <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
              <SelectContent>
                <SelectItem value="hotel">Hotel User</SelectItem>
                <SelectItem value="insurer">Insurance User</SelectItem>
                <SelectItem value="ntdc">NTDC User</SelectItem>
                <SelectItem value="law">Law Enforcement</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Modal>
      
      {/* View User Modal */}
      <Modal open={!!selectedUser} onClose={() => setSelectedUser(null)} title={`User: ${selectedUser?.name}`} small>
        {selectedUser && (
          <div className="grid grid-cols-2 gap-4">
            <div><Label className="text-[10px] font-bold uppercase text-avms-light">Full Name</Label><p className="font-semibold">{selectedUser.name}</p></div>
            <div><Label className="text-[10px] font-bold uppercase text-avms-light">Email</Label><p>{selectedUser.email}</p></div>
            <div><Label className="text-[10px] font-bold uppercase text-avms-light">Role</Label><p>{selectedUser.role}</p></div>
            <div><Label className="text-[10px] font-bold uppercase text-avms-light">Portal</Label><p>{selectedUser.portal}</p></div>
            <div><Label className="text-[10px] font-bold uppercase text-avms-light">Phone</Label><p>{selectedUser.phone || '—'}</p></div>
            <div><Label className="text-[10px] font-bold uppercase text-avms-light">Status</Label><StatusBadge status={selectedUser.status} /></div>
            <div><Label className="text-[10px] font-bold uppercase text-avms-light">Last Login</Label><p className="text-[13px]">{selectedUser.login}</p></div>
            <div><Label className="text-[10px] font-bold uppercase text-avms-light">Created</Label><p>{formatDate(selectedUser.created)}</p></div>
          </div>
        )}
      </Modal>
    </>
  )
}

function HotelManagement() {
  const { hotels, insurers, addHotel, showToast, getInsurer } = useStore()
  const [showCreate, setShowCreate] = useState(false)
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null)
  
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [addr, setAddr] = useState('')
  const [state, setState] = useState('FCT')
  const [stars, setStars] = useState('5')
  const [insurerId, setInsurerId] = useState(insurers[0]?.id || '')
  
  const handleCreate = () => {
    if (!name || !email) {
      showToast('Fill required fields', 'error')
      return
    }
    addHotel({
      name, email, phone, addr, state, loc: state, stars: parseInt(stars),
      insurer: insurerId, regDate: new Date().toISOString().split('T')[0],
      compliance: 'compliant', guests: 0, prem: 0, pending: 0, lastPmt: '—'
    })
    setShowCreate(false)
    setName(''); setEmail(''); setPhone(''); setAddr('')
    showToast(`Hotel "${name}" registered`)
  }
  
  const compliantCount = hotels.filter(h => h.compliance === 'compliant').length
  const partialCount = hotels.filter(h => h.compliance === 'partial').length
  const nonCompliantCount = hotels.filter(h => h.compliance === 'non-compliant').length
  
  return (
    <>
      <PageHeader
        breadcrumb="Admin › <span class='text-[#006d3c] font-semibold'>Hotels</span>"
        title="Hotel Management"
        subtitle="All registered hotels on the AVMS VisitGuard Insurance platform"
        actions={<Button onClick={() => setShowCreate(true)}>+ Register Hotel</Button>}
      />
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Total" value={hotels.length} variant="green" />
        <StatCard label="Compliant" value={compliantCount} variant="green" />
        <StatCard label="Partial" value={partialCount} variant="gold" />
        <StatCard label="Non-Compliant" value={nonCompliantCount} variant="red" />
      </div>
      
      <DataTable
        title="Registered Hotels"
        searchable
        searchPlaceholder="Search hotels..."
        columns={[
          { key: 'name', header: 'Hotel', render: (h) => <CellMain title={h.name} subtitle={h.email} /> },
          { key: 'loc', header: 'Location', render: (h) => <span className="text-[13px]">{h.loc}</span> },
          { key: 'insurer', header: 'Insurer', render: (h) => <span className="text-xs">{getInsurer(h.insurer)?.name || ''}</span> },
          { key: 'guests', header: 'Guests', render: (h) => <span className="font-bold">{h.guests}</span> },
          { key: 'pending', header: 'Pending', render: (h) => <span className={h.pending > 0 ? 'text-avms-red font-bold' : 'text-avms-muted'}>{h.pending}</span> },
          { key: 'lastPmt', header: 'Last Payment', render: (h) => <CellMuted>{formatDate(h.lastPmt)}</CellMuted> },
          { key: 'compliance', header: 'Compliance', render: (h) => <StatusBadge status={h.compliance} /> },
          { key: 'actions', header: 'Actions', render: (h) => <Button variant="outline" size="sm" onClick={() => setSelectedHotel(h)}>Detail</Button> },
        ]}
        data={hotels}
        rowKey={(h) => h.id}
      />
      
      {/* Create Hotel Modal */}
      <Modal 
        open={showCreate} 
        onClose={() => setShowCreate(false)} 
        title="Register New Hotel"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleCreate}>Register</Button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-3.5 mb-3">
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-avms-muted">Hotel Name *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-avms-muted">Star Rating</Label>
            <Select value={stars} onValueChange={setStars}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 Stars</SelectItem>
                <SelectItem value="4">4 Stars</SelectItem>
                <SelectItem value="3">3 Stars</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-1.5 mb-3">
          <Label className="text-[11px] font-bold uppercase tracking-wider text-avms-muted">Full Address *</Label>
          <Input value={addr} onChange={(e) => setAddr(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3.5 mb-3">
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-avms-muted">State</Label>
            <Select value={state} onValueChange={setState}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="FCT">FCT</SelectItem>
                <SelectItem value="Lagos">Lagos</SelectItem>
                <SelectItem value="Rivers">Rivers</SelectItem>
                <SelectItem value="Kano">Kano</SelectItem>
                <SelectItem value="Cross River">Cross River</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-avms-muted">Phone</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+234..." />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-avms-muted">Hotel Email *</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-avms-muted">Insurance Partner *</Label>
            <Select value={insurerId} onValueChange={setInsurerId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {insurers.map(i => <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Modal>
      
      {/* Hotel Detail Modal */}
      <Modal open={!!selectedHotel} onClose={() => setSelectedHotel(null)} title={selectedHotel?.name || ''}>
        {selectedHotel && (
          <div className="grid grid-cols-3 gap-4">
            <div><Label className="text-[10px] font-bold uppercase text-avms-light">Hotel ID</Label><p className="font-bold text-[#006d3c]">{selectedHotel.id}</p></div>
            <div><Label className="text-[10px] font-bold uppercase text-avms-light">Stars</Label><p>{'⭐'.repeat(selectedHotel.stars)}</p></div>
            <div><Label className="text-[10px] font-bold uppercase text-avms-light">Compliance</Label><StatusBadge status={selectedHotel.compliance} /></div>
            <div><Label className="text-[10px] font-bold uppercase text-avms-light">Email</Label><p className="text-xs">{selectedHotel.email}</p></div>
            <div><Label className="text-[10px] font-bold uppercase text-avms-light">Phone</Label><p className="text-xs">{selectedHotel.phone}</p></div>
            <div><Label className="text-[10px] font-bold uppercase text-avms-light">State</Label><p>{selectedHotel.state}</p></div>
            <div><Label className="text-[10px] font-bold uppercase text-avms-light">Total Guests</Label><p className="font-bold">{selectedHotel.guests}</p></div>
            <div><Label className="text-[10px] font-bold uppercase text-avms-light">Insurer</Label><p className="text-xs">{getInsurer(selectedHotel.insurer)?.name || '—'}</p></div>
            <div><Label className="text-[10px] font-bold uppercase text-avms-light">Last Payment</Label><p>{formatDate(selectedHotel.lastPmt)}</p></div>
            <div className="col-span-3"><Label className="text-[10px] font-bold uppercase text-avms-light">Address</Label><p className="text-[13px]">{selectedHotel.addr}</p></div>
          </div>
        )}
      </Modal>
    </>
  )
}

function InsurerManagement() {
  const { insurers, addInsurer, showToast } = useStore()
  const [showCreate, setShowCreate] = useState(false)
  
  const [name, setName] = useState('')
  const [naicom, setNaicom] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  
  const handleCreate = () => {
    if (!name) {
      showToast('Fill required fields', 'error')
      return
    }
    addInsurer({
      name, naicom, email, phone, addr: '',
      regDate: new Date().toISOString().split('T')[0],
      status: 'active', hotelsCount: 0, records: 0, premColl: 0, wallet: 0
    })
    setShowCreate(false)
    setName(''); setNaicom(''); setEmail(''); setPhone('')
    showToast(`Insurer "${name}" added`)
  }
  
  return (
    <>
      <PageHeader
        breadcrumb="Admin › <span class='text-[#006d3c] font-semibold'>Insurance Companies</span>"
        title="Insurance Companies"
        subtitle="NAICOM-registered partners on the VisitGuard Insurance platform"
        actions={<Button onClick={() => setShowCreate(true)}>+ Add Insurer</Button>}
      />
      
      <DataTable
        title={`Registered Insurers (${insurers.length})`}
        columns={[
          { key: 'name', header: 'Company', render: (i) => <CellMain title={i.name} subtitle={i.email} /> },
          { key: 'naicom', header: 'NAICOM License', render: (i) => <CellCode>{i.naicom}</CellCode> },
          { key: 'hotelsCount', header: 'Hotels', render: (i) => <span className="font-bold">{i.hotelsCount}</span> },
          { key: 'records', header: 'Total Records', render: (i) => <span className="font-bold">{i.records}</span> },
          { key: 'premColl', header: 'Premium Collected', render: (i) => <span className="font-bold">{formatCurrency(i.premColl)}</span> },
          { key: 'wallet', header: 'Wallet Balance', render: (i) => <span className="font-bold text-[#006d3c]">{formatCurrency(i.wallet)}</span> },
          { key: 'status', header: 'Status', render: (i) => <StatusBadge status={i.status} /> },
        ]}
        data={insurers}
        rowKey={(i) => i.id}
      />
      
      {/* Create Insurer Modal */}
      <Modal 
        open={showCreate} 
        onClose={() => setShowCreate(false)} 
        title="Add Insurance Company"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleCreate}>Add Company</Button>
          </>
        }
      >
        <div className="space-y-1.5 mb-3">
          <Label className="text-[11px] font-bold uppercase tracking-wider text-avms-muted">Company Name *</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3.5 mb-3">
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-avms-muted">NAICOM License *</Label>
            <Input value={naicom} onChange={(e) => setNaicom(e.target.value)} placeholder="NAICOM/LIC/..." />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-avms-muted">Phone</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-[11px] font-bold uppercase tracking-wider text-avms-muted">Email *</Label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
      </Modal>
    </>
  )
}

function RevenueConfig() {
  const { revCfg, updateRevCfg, transactions, showToast } = useStore()
  const [ins, setIns] = useState(revCfg.ins)
  const [ntda, setNtda] = useState(revCfg.ntda)
  const [state, setState] = useState(revCfg.state)
  const [tech, setTech] = useState(revCfg.tech)
  
  const settled = transactions.filter(t => t.status === 'settled')
  const total = settled.reduce((a, t) => a + t.amt, 0)
  const insTotal = settled.reduce((a, t) => a + t.ins, 0)
  const ntdaTotal = settled.reduce((a, t) => a + t.ntda, 0)
  const stateTotal = settled.reduce((a, t) => a + t.state, 0)
  
  const handleSave = () => {
    if (ins + ntda + state + tech !== 100) {
      showToast('Split must total exactly 100%', 'error')
      return
    }
    updateRevCfg({ ins, ntda, state, tech })
    showToast('Configuration submitted for multi-authority approval', 'info')
  }
  
  return (
    <>
      <PageHeader
        breadcrumb="Admin › <span class='text-[#006d3c] font-semibold'>Revenue Config</span>"
        title="Revenue Split Configuration"
        subtitle="Automated revenue distribution ratios · Multi-authority approval required"
      />
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
        {/* Current Split */}
        <div className="bg-avms-surface border border-avms-border rounded-lg p-5 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-avms-muted mb-4">Current Split (PPP Agreement)</div>
          <div className="flex h-3.5 rounded-full overflow-hidden gap-0.5 mb-5">
            <div className="bg-avms-green-medium" style={{ flex: revCfg.ins }} />
            <div className="bg-avms-gold" style={{ flex: revCfg.ntda }} />
            <div className="bg-[#2471a3]" style={{ flex: revCfg.state }} />
            <div className="bg-[#6c3483]" style={{ flex: revCfg.tech }} />
          </div>
          {[
            { label: 'Insurance Partners', pct: revCfg.ins, color: 'var(--avms-green-medium)', total: insTotal },
            { label: 'NTDA / Federal Govt', pct: revCfg.ntda, color: 'var(--avms-gold)', total: ntdaTotal },
            { label: 'State Government', pct: revCfg.state, color: '#2471a3', total: stateTotal },
            { label: 'PPP Tech Partner', pct: revCfg.tech, color: '#6c3483', total: settled.reduce((a, t) => a + t.tech, 0) },
          ].map(({ label, pct, color, total }) => (
            <div key={label} className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold">{label}</span>
                <span className="font-extrabold text-[15px]" style={{ color }}>{pct}%</span>
              </div>
              <div className="h-[7px] bg-avms-bg2 rounded mb-1">
                <div className="h-full rounded" style={{ background: color, width: `${pct}%` }} />
              </div>
              <div className="text-[11px] text-avms-muted">Total disbursed: {formatCurrency(total)}</div>
            </div>
          ))}
          <AlertBanner variant="gold" className="mt-4">
            Changes require approval from NTDA Director, DSS Representative and CBN Officer
          </AlertBanner>
        </div>
        
        {/* Propose New Split */}
        <div className="bg-avms-surface border border-avms-border rounded-lg p-5 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-avms-muted mb-4">Propose New Split (Requires Approval)</div>
          <div className="space-y-3 mb-4">
            <div className="space-y-1.5">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-avms-muted">Insurance Partners %</Label>
              <Input type="number" value={ins} onChange={(e) => setIns(Number(e.target.value))} min={0} max={100} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-avms-muted">NTDA / Federal %</Label>
              <Input type="number" value={ntda} onChange={(e) => setNtda(Number(e.target.value))} min={0} max={100} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-avms-muted">State Government %</Label>
              <Input type="number" value={state} onChange={(e) => setState(Number(e.target.value))} min={0} max={100} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-avms-muted">PPP Tech Partner %</Label>
              <Input type="number" value={tech} onChange={(e) => setTech(Number(e.target.value))} min={0} max={100} />
            </div>
          </div>
          <Button className="w-full bg-avms-gold hover:bg-avms-gold/90 text-white" onClick={handleSave}>
            Submit for Approval
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <StatCard label="Total Settled" value={formatCurrency(total)} variant="green" valueClassName="text-lg" />
        <StatCard label="Insurers Total" value={formatCurrency(insTotal)} variant="green" valueClassName="text-lg" />
        <StatCard label="NTDA Total" value={formatCurrency(ntdaTotal)} variant="gold" valueClassName="text-lg" />
        <StatCard label="States Total" value={formatCurrency(stateTotal)} variant="blue" valueClassName="text-lg" />
      </div>
    </>
  )
}
