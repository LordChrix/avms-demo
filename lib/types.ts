// AVMS VisitGuard Insurance Types

export type PortalType = 'admin' | 'hotel' | 'insurer' | 'ntdc' | 'law'

export type ComplianceStatus = 'compliant' | 'partial' | 'non-compliant'

export type AlertPriority = 'high' | 'medium' | 'low'

export type AlertStatus = 'active' | 'resolved' | 'investigating'

export type AlertType = 'watchlist_match' | 'non_compliance' | 'missing_match' | 'interpol' | 'suspicious'

export type POIStatus = 'wanted' | 'resolved'

export type MissingStatus = 'open' | 'found' | 'closed'

export type TransactionStatus = 'settled' | 'pending'

export interface Hotel {
  id: string
  name: string
  loc: string
  state: string
  email: string
  phone: string
  addr: string
  insurer: string
  regDate: string
  compliance: ComplianceStatus
  guests: number
  prem: number
  pending: number
  lastPmt: string
  stars: number
}

export interface Insurer {
  id: string
  name: string
  naicom: string
  email: string
  phone: string
  addr: string
  regDate: string
  status: 'active' | 'suspended'
  hotelsCount: number
  records: number
  premColl: number
  wallet: number
}

export interface Guest {
  id: string
  fn: string
  ln: string
  pass: string
  nin: string
  nat: string
  dob: string
  phone: string
  email: string
  hotel: string
  cin: string
  cout: string
  room: string
  purpose: string
}

export interface InsuranceRecord {
  id: string
  gid: string
  hid: string
  iid: string
  pno: string
  iss: string
  exp: string
  prem: number
  cover: string
  status: 'active' | 'expired' | 'cancelled'
  paid: boolean
  cert: string
}

export interface Transaction {
  id: string
  irid: string
  hotelId?: string
  insurerId?: string
  date: string
  amt: number
  ins: number
  ntda: number
  state: number
  tech: number
  status: TransactionStatus
  ref: string
}

export interface Claim {
  id: string
  ref: string
  guestId: string
  guestName: string
  hotel: string
  hotelId: string
  insurerId: string
  type: 'medical' | 'accident' | 'theft' | 'legal'
  amt: number
  desc: string
  filed: string
  status: 'pending' | 'approved' | 'rejected' | 'paid'
  reviewer?: string
  reviewDate?: string
  notes?: string
}

export interface POI {
  id: string
  fn: string
  ln: string
  alias: string
  nat: string
  dob: string
  pass: string
  nin?: string
  h: string
  w: string
  lastSeen: string
  status: POIStatus
  priority: AlertPriority
  reason: string
  added: string
  addedBy: string
}

export interface MissingPerson {
  id: string
  fn: string
  ln: string
  nat: string
  nin?: string
  dob: string
  lastSeen: string
  reportedBy: string
  status: MissingStatus
  date: string
}

export interface Alert {
  id: string
  type: AlertType
  priority: AlertPriority
  msg: string
  date: string
  hotel?: string
  status: AlertStatus
  by: string
}

export interface User {
  id: string
  name: string
  email: string
  role: string
  portal: PortalType
  phone: string
  status: 'active' | 'suspended'
  login: string
  created: string
  hotelId?: string
  insId?: string
}

export interface RevenueConfig {
  ins: number
  ntda: number
  state: number
  tech: number
}

export interface Credentials {
  email: string
  pass: string
  uid: string
}

export interface PortalConfig {
  name: string
  icon: string
  color: string
}

export interface NavItem {
  id: string
  ic: string
  lb: string
  badge?: number
}
