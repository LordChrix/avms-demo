'use client'

import { create } from 'zustand'
import type {
  Hotel, Insurer, Guest, InsuranceRecord, Transaction,
  POI, MissingPerson, Alert, User, RevenueConfig, Claim,
  PortalType, Credentials, PortalConfig, NavItem
} from './types'

// Credentials for demo
export const CREDS: Record<PortalType, Credentials> = {
  admin: { email: 'admin@avms.gov.ng', pass: 'Admin@2026', uid: 'U001' },
  hotel: { email: 'manager@grandhotel.com', pass: 'Hotel@2026', uid: 'U002' },
  insurer: { email: 'agent@aiico.com', pass: 'Insure@2026', uid: 'U003' },
  ntdc: { email: 'inspector@ntda.gov.ng', pass: 'NTDC@2026', uid: 'U004' },
  law: { email: 'intel@dss.gov.ng', pass: 'DSS@2026', uid: 'U005' },
}

export const PORTAL_CFG: Record<PortalType, PortalConfig> = {
  admin: { name: 'Admin Portal', icon: '👑', color: '#b5860d' },
  hotel: { name: 'Hotel Portal', icon: '🏨', color: '#008751' },
  insurer: { name: 'Insurance Portal', icon: '📋', color: '#2471a3' },
  ntdc: { name: 'NTDC Portal', icon: '⚖', color: '#6c3483' },
  law: { name: 'Law Enforcement', icon: '🛡', color: '#b82c1f' },
}

export const NAV: Record<PortalType, NavItem[]> = {
  admin: [
    { id: 'dash', ic: '📊', lb: 'Dashboard' },
    { id: 'users', ic: '👥', lb: 'User Management' },
    { id: 'hotels', ic: '🏨', lb: 'Hotels' },
    { id: 'insurers', ic: '📋', lb: 'Insurance Companies' },
    { id: 'revenue', ic: '💰', lb: 'Revenue Config' },
  ],
  hotel: [
    { id: 'dash', ic: '📊', lb: 'Dashboard' },
    { id: 'reservations', ic: '📅', lb: 'Reservations' },
    { id: 'new-res', ic: '➕', lb: 'New Reservation' },
    { id: 'ins-records', ic: '🛡', lb: 'Insurance Records' },
    { id: 'new-ins', ic: '📝', lb: 'New Insurance Record' },
    { id: 'payments', ic: '💳', lb: 'Make Payment' },
    { id: 'transactions', ic: '📜', lb: 'Transactions' },
    { id: 'profile', ic: '⚙', lb: 'Hotel Profile' },
  ],
  insurer: [
    { id: 'dash', ic: '📊', lb: 'Dashboard' },
    { id: 'records', ic: '📂', lb: 'Guest Records' },
    { id: 'hotels-view', ic: '🏨', lb: 'Signed Hotels' },
    { id: 'wallet', ic: '💰', lb: 'Revenue Wallet' },
    { id: 'reports', ic: '📈', lb: 'Reports' },
  ],
  ntdc: [
    { id: 'dash', ic: '📊', lb: 'Compliance Dashboard' },
    { id: 'hotels-comp', ic: '🏨', lb: 'Hotel Compliance' },
    { id: 'all-records', ic: '📂', lb: 'All Insurance Records' },
    { id: 'all-reservations', ic: '📅', lb: 'All Reservations' },
    { id: 'alerts', ic: '🔔', lb: 'Alerts', badge: 2 },
    { id: 'reports', ic: '📈', lb: 'Download Reports' },
  ],
  law: [
    { id: 'dash', ic: '📊', lb: 'Intelligence Dashboard' },
    { id: 'watchlist', ic: '⚠', lb: 'Persons of Interest', badge: 2 },
    { id: 'missing', ic: '🔍', lb: 'Missing Persons', badge: 2 },
    { id: 'search', ic: '🔎', lb: 'Guest Search' },
    { id: 'intel-res', ic: '📅', lb: 'Hotel Reservations' },
    { id: 'sec-alerts', ic: '🚨', lb: 'Security Alerts', badge: 4 },
    { id: 'org-mgmt', ic: '⚙', lb: 'Org Management' },
  ],
}

// Initial Data
const initialHotels: Hotel[] = [
  { id: 'H001', name: 'Grand Continental Hotel', loc: 'Maitama, Abuja', state: 'FCT', email: 'manager@grandhotel.com', phone: '+234 9 461 3000', addr: '1 Grand Continental Way, Maitama, Abuja FCT', insurer: 'INS001', regDate: '2024-03-15', compliance: 'compliant', guests: 234, prem: 2925000, pending: 0, lastPmt: '2026-03-25', stars: 5 },
  { id: 'H002', name: 'Eko Hotels & Suites', loc: 'Victoria Island, Lagos', state: 'Lagos', email: 'gm@ekohotels.com', phone: '+234 1 277 2000', addr: 'Plot 1415 Adetokunbo Ademola St, V/I Lagos', insurer: 'INS002', regDate: '2024-01-20', compliance: 'compliant', guests: 512, prem: 6400000, pending: 0, lastPmt: '2026-03-27', stars: 5 },
  { id: 'H003', name: 'Transcorp Hilton Abuja', loc: 'Maitama, Abuja', state: 'FCT', email: 'frontdesk@transcorp.com', phone: '+234 9 461 2000', addr: '1 Aguiyi Ironsi St, Maitama, Abuja', insurer: 'INS001', regDate: '2024-02-10', compliance: 'non-compliant', guests: 189, prem: 1500000, pending: 12, lastPmt: '2026-02-28', stars: 5 },
  { id: 'H004', name: 'Sheraton Lagos Hotel', loc: 'Ikeja, Lagos', state: 'Lagos', email: 'manager@sheraton.com', phone: '+234 1 294 4000', addr: '30 Mobolaji Bank Anthony Way, Ikeja', insurer: 'INS003', regDate: '2024-04-05', compliance: 'partial', guests: 167, prem: 1250000, pending: 5, lastPmt: '2026-03-10', stars: 4 },
  { id: 'H005', name: 'Le Meridien Calabar', loc: 'Calabar, Cross River', state: 'Cross River', email: 'gm@lemeridien.ng', phone: '+234 87 232 000', addr: 'Ndidem Usang Iso Rd, Calabar', insurer: 'INS002', regDate: '2024-06-12', compliance: 'compliant', guests: 98, prem: 1225000, pending: 0, lastPmt: '2026-03-26', stars: 4 },
]

const initialInsurers: Insurer[] = [
  { id: 'INS001', name: 'AIICO Insurance Plc', naicom: 'NAICOM/LIC/00234', email: 'agent@aiico.com', phone: '+234 1 271 5823', addr: 'AIICO Tower, Churchgate St, V/I Lagos', regDate: '2024-02-01', status: 'active', hotelsCount: 2, records: 423, premColl: 4425000, wallet: 2433750 },
  { id: 'INS002', name: 'Leadway Assurance Co. Ltd', naicom: 'NAICOM/LIC/00089', email: 'ops@leadway.com', phone: '+234 1 270 1814', addr: '121C Awolowo Rd, Ikoyi, Lagos', regDate: '2024-01-15', status: 'active', hotelsCount: 2, records: 610, premColl: 7625000, wallet: 4193750 },
  { id: 'INS003', name: 'AXA Mansard Insurance', naicom: 'NAICOM/LIC/00312', email: 'corporate@axamansard.com', phone: '+234 1 277 0397', addr: 'Plot 1412 Ahmadu Bello Way, V/I Lagos', regDate: '2024-03-10', status: 'active', hotelsCount: 1, records: 167, premColl: 1250000, wallet: 687500 },
]

const initialGuests: Guest[] = [
  { id: 'G001', fn: 'James', ln: 'Okafor', pass: 'A12345678', nin: '12345678901', nat: 'Nigerian', dob: '1985-04-12', phone: '+234 803 200 0001', email: 'james.okafor@email.com', hotel: 'H001', cin: '2026-03-20', cout: '2026-03-25', room: '304', purpose: 'Business' },
  { id: 'G002', fn: 'Sarah', ln: 'Mitchell', pass: 'UK98765432', nin: '', nat: 'British', dob: '1990-07-22', phone: '+44 7700 900001', email: 'sarah.mitchell@uk.com', hotel: 'H001', cin: '2026-03-22', cout: '2026-03-28', room: '512', purpose: 'Tourism' },
  { id: 'G003', fn: 'Ahmed', ln: 'Ibrahim', pass: 'NG23456789', nin: '23456789012', nat: 'Nigerian', dob: '1978-11-30', phone: '+234 812 300 0002', email: 'ahmed.ibrahim@email.com', hotel: 'H002', cin: '2026-03-21', cout: '2026-03-26', room: '201', purpose: 'Business' },
  { id: 'G004', fn: 'Chen', ln: 'Wei', pass: 'CN87654321', nin: '', nat: 'Chinese', dob: '1982-03-15', phone: '+86 138 0000 0001', email: 'chen.wei@cn.com', hotel: 'H002', cin: '2026-03-23', cout: '2026-03-30', room: '710', purpose: 'Business' },
  { id: 'G005', fn: 'Fatima', ln: 'Al-Rashidi', pass: 'SA11223344', nin: '', nat: 'Saudi Arabian', dob: '1995-09-08', phone: '+966 55 000 0001', email: 'fatima.rashidi@sa.com', hotel: 'H001', cin: '2026-03-24', cout: '2026-03-29', room: '101', purpose: 'Tourism' },
  { id: 'G006', fn: 'Emeka', ln: 'Nwosu', pass: 'A87654321', nin: '34567890123', nat: 'Nigerian', dob: '1988-06-20', phone: '+234 806 400 0003', email: 'emeka.nwosu@email.com', hotel: 'H003', cin: '2026-03-19', cout: '2026-03-25', room: '408', purpose: 'Conference' },
  { id: 'G007', fn: 'Maria', ln: 'Santos', pass: 'BR44556677', nin: '', nat: 'Brazilian', dob: '1992-12-05', phone: '+55 11 99000 0001', email: 'maria.santos@br.com', hotel: 'H004', cin: '2026-03-22', cout: '2026-03-27', room: '305', purpose: 'Tourism' },
  { id: 'G008', fn: 'Usman', ln: 'Bello', pass: 'A55667788', nin: '45678901234', nat: 'Nigerian', dob: '1975-02-18', phone: '+234 819 500 0004', email: 'usman.bello@email.com', hotel: 'H005', cin: '2026-03-25', cout: '2026-03-28', room: '206', purpose: 'Business' },
  { id: 'G009', fn: 'Priya', ln: 'Sharma', pass: 'IN33445566', nin: '', nat: 'Indian', dob: '1993-01-18', phone: '+91 98765 43210', email: 'priya.sharma@in.com', hotel: 'H001', cin: '2026-03-26', cout: '2026-04-02', room: '607', purpose: 'Business' },
  { id: 'G010', fn: 'Jean-Pierre', ln: 'Dubois', pass: 'FR77889900', nin: '', nat: 'French', dob: '1980-05-30', phone: '+33 6 12 34 56 78', email: 'jp.dubois@fr.com', hotel: 'H002', cin: '2026-03-25', cout: '2026-03-30', room: '415', purpose: 'Tourism' },
  { id: 'G011', fn: 'Oluwaseun', ln: 'Adeyinka', pass: 'A22334455', nin: '56789012345', nat: 'Nigerian', dob: '1991-09-14', phone: '+234 807 600 0005', email: 'seun.adeyinka@email.com', hotel: 'H001', cin: '2026-03-27', cout: '2026-03-31', room: '203', purpose: 'Conference' },
  { id: 'G012', fn: 'Yuki', ln: 'Tanaka', pass: 'JP11223344', nin: '', nat: 'Japanese', dob: '1987-03-22', phone: '+81 90 1234 5678', email: 'yuki.tanaka@jp.com', hotel: 'H003', cin: '2026-03-26', cout: '2026-04-01', room: '512', purpose: 'Business' },
  { id: 'G013', fn: 'Chidinma', ln: 'Eze', pass: 'A66778899', nin: '67890123456', nat: 'Nigerian', dob: '1996-12-08', phone: '+234 810 700 0006', email: 'chidinma.eze@email.com', hotel: 'H004', cin: '2026-03-27', cout: '2026-03-29', room: '108', purpose: 'Tourism' },
  { id: 'G014', fn: 'David', ln: 'Kim', pass: 'KR55667788', nin: '', nat: 'South Korean', dob: '1984-08-11', phone: '+82 10 9876 5432', email: 'david.kim@kr.com', hotel: 'H002', cin: '2026-03-28', cout: '2026-04-03', room: '802', purpose: 'Business' },
  { id: 'G015', fn: 'Amara', ln: 'Diallo', pass: 'GH99001122', nin: '', nat: 'Ghanaian', dob: '1989-04-25', phone: '+233 24 567 8901', email: 'amara.diallo@gh.com', hotel: 'H005', cin: '2026-03-26', cout: '2026-03-30', room: '110', purpose: 'Tourism' },
  { id: 'G016', fn: 'Mohammed', ln: 'Al-Fayed', pass: 'EG44556677', nin: '', nat: 'Egyptian', dob: '1979-07-03', phone: '+20 100 234 5678', email: 'mohammed.fayed@eg.com', hotel: 'H001', cin: '2026-03-28', cout: '2026-04-04', room: '901', purpose: 'Business' },
  { id: 'G017', fn: 'Blessing', ln: 'Okonkwo', pass: 'A11224466', nin: '78901234567', nat: 'Nigerian', dob: '1994-10-20', phone: '+234 802 800 0007', email: 'blessing.okonkwo@email.com', hotel: 'H003', cin: '2026-03-28', cout: '2026-03-31', room: '320', purpose: 'Conference' },
  { id: 'G018', fn: 'Carlos', ln: 'Rodriguez', pass: 'ES88990011', nin: '', nat: 'Spanish', dob: '1986-02-14', phone: '+34 612 345 678', email: 'carlos.rodriguez@es.com', hotel: 'H004', cin: '2026-03-26', cout: '2026-04-02', room: '502', purpose: 'Tourism' },
  { id: 'G019', fn: 'Aisha', ln: 'Musa', pass: 'A33557799', nin: '89012345678', nat: 'Nigerian', dob: '1990-06-17', phone: '+234 815 900 0008', email: 'aisha.musa@email.com', hotel: 'H002', cin: '2026-03-29', cout: '2026-04-01', room: '306', purpose: 'Business' },
  { id: 'G020', fn: 'Hans', ln: 'Mueller', pass: 'DE22446688', nin: '', nat: 'German', dob: '1976-11-28', phone: '+49 170 123 4567', email: 'hans.mueller@de.com', hotel: 'H001', cin: '2026-03-29', cout: '2026-04-05', room: '715', purpose: 'Tourism' },
  { id: 'G021', fn: 'Ngozi', ln: 'Chukwuma', pass: 'A44668800', nin: '90123456789', nat: 'Nigerian', dob: '1983-08-05', phone: '+234 809 100 0009', email: 'ngozi.chukwuma@email.com', hotel: 'H005', cin: '2026-03-29', cout: '2026-04-02', room: '205', purpose: 'Conference' },
  { id: 'G022', fn: 'Liam', ln: 'O\'Brien', pass: 'IE55779911', nin: '', nat: 'Irish', dob: '1995-03-09', phone: '+353 87 123 4567', email: 'liam.obrien@ie.com', hotel: 'H002', cin: '2026-03-27', cout: '2026-03-31', room: '220', purpose: 'Tourism' },
]

const initialInsuranceRecords: InsuranceRecord[] = [
  { id: 'IR001', gid: 'G001', hid: 'H001', iid: 'INS001', pno: 'AIICO-VG-2026-00441', iss: '2026-03-20', exp: '2026-03-25', prem: 12500, cover: 'Comprehensive', status: 'active', paid: true, cert: 'VGC-2026-00441' },
  { id: 'IR002', gid: 'G002', hid: 'H001', iid: 'INS001', pno: 'AIICO-VG-2026-00442', iss: '2026-03-22', exp: '2026-03-28', prem: 17500, cover: 'Comprehensive', status: 'active', paid: true, cert: 'VGC-2026-00442' },
  { id: 'IR003', gid: 'G003', hid: 'H002', iid: 'INS002', pno: 'LEAD-VG-2026-00221', iss: '2026-03-21', exp: '2026-03-26', prem: 12500, cover: 'Security & Medical', status: 'active', paid: true, cert: 'VGC-2026-00221' },
  { id: 'IR004', gid: 'G004', hid: 'H002', iid: 'INS002', pno: 'LEAD-VG-2026-00222', iss: '2026-03-23', exp: '2026-03-30', prem: 18750, cover: 'Comprehensive', status: 'active', paid: true, cert: 'VGC-2026-00222' },
  { id: 'IR005', gid: 'G005', hid: 'H001', iid: 'INS001', pno: 'AIICO-VG-2026-00443', iss: '2026-03-24', exp: '2026-03-29', prem: 12500, cover: 'Security & Medical', status: 'active', paid: true, cert: 'VGC-2026-00443' },
  { id: 'IR006', gid: 'G006', hid: 'H003', iid: 'INS001', pno: 'AIICO-VG-2026-00444', iss: '2026-03-19', exp: '2026-03-25', prem: 15000, cover: 'Security Cover', status: 'active', paid: false, cert: 'VGC-2026-00444' },
  { id: 'IR007', gid: 'G007', hid: 'H004', iid: 'INS003', pno: 'AXA-VG-2026-00112', iss: '2026-03-22', exp: '2026-03-27', prem: 12500, cover: 'Comprehensive', status: 'active', paid: true, cert: 'VGC-2026-00112' },
  { id: 'IR008', gid: 'G008', hid: 'H005', iid: 'INS002', pno: 'LEAD-VG-2026-00223', iss: '2026-03-25', exp: '2026-03-28', prem: 8750, cover: 'Security & Medical', status: 'active', paid: true, cert: 'VGC-2026-00223' },
  { id: 'IR009', gid: 'G009', hid: 'H001', iid: 'INS001', pno: 'AIICO-VG-2026-00445', iss: '2026-03-26', exp: '2026-04-02', prem: 18750, cover: 'Comprehensive', status: 'active', paid: true, cert: 'VGC-2026-00445' },
  { id: 'IR010', gid: 'G010', hid: 'H002', iid: 'INS002', pno: 'LEAD-VG-2026-00224', iss: '2026-03-25', exp: '2026-03-30', prem: 12500, cover: 'Security & Medical', status: 'active', paid: true, cert: 'VGC-2026-00224' },
  { id: 'IR011', gid: 'G011', hid: 'H001', iid: 'INS001', pno: 'AIICO-VG-2026-00446', iss: '2026-03-27', exp: '2026-03-31', prem: 8750, cover: 'Security & Medical', status: 'active', paid: false, cert: 'VGC-2026-00446' },
  { id: 'IR012', gid: 'G012', hid: 'H003', iid: 'INS001', pno: 'AIICO-VG-2026-00447', iss: '2026-03-26', exp: '2026-04-01', prem: 12500, cover: 'Comprehensive', status: 'active', paid: true, cert: 'VGC-2026-00447' },
  { id: 'IR013', gid: 'G013', hid: 'H004', iid: 'INS003', pno: 'AXA-VG-2026-00113', iss: '2026-03-27', exp: '2026-03-29', prem: 5000, cover: 'Security Cover', status: 'active', paid: true, cert: 'VGC-2026-00113' },
  { id: 'IR014', gid: 'G014', hid: 'H002', iid: 'INS002', pno: 'LEAD-VG-2026-00225', iss: '2026-03-28', exp: '2026-04-03', prem: 18750, cover: 'Comprehensive', status: 'active', paid: false, cert: 'VGC-2026-00225' },
  { id: 'IR015', gid: 'G015', hid: 'H005', iid: 'INS002', pno: 'LEAD-VG-2026-00226', iss: '2026-03-26', exp: '2026-03-30', prem: 12500, cover: 'Security & Medical', status: 'active', paid: true, cert: 'VGC-2026-00226' },
  { id: 'IR016', gid: 'G016', hid: 'H001', iid: 'INS001', pno: 'AIICO-VG-2026-00448', iss: '2026-03-28', exp: '2026-04-04', prem: 18750, cover: 'Comprehensive', status: 'active', paid: true, cert: 'VGC-2026-00448' },
  { id: 'IR017', gid: 'G018', hid: 'H004', iid: 'INS003', pno: 'AXA-VG-2026-00114', iss: '2026-03-26', exp: '2026-04-02', prem: 18750, cover: 'Comprehensive', status: 'active', paid: true, cert: 'VGC-2026-00114' },
  { id: 'IR018', gid: 'G019', hid: 'H002', iid: 'INS002', pno: 'LEAD-VG-2026-00227', iss: '2026-03-29', exp: '2026-04-01', prem: 8750, cover: 'Security Cover', status: 'active', paid: true, cert: 'VGC-2026-00227' },
  { id: 'IR019', gid: 'G020', hid: 'H001', iid: 'INS001', pno: 'AIICO-VG-2026-00449', iss: '2026-03-29', exp: '2026-04-05', prem: 18750, cover: 'Comprehensive', status: 'active', paid: false, cert: 'VGC-2026-00449' },
  { id: 'IR020', gid: 'G022', hid: 'H002', iid: 'INS002', pno: 'LEAD-VG-2026-00228', iss: '2026-03-27', exp: '2026-03-31', prem: 12500, cover: 'Security & Medical', status: 'active', paid: true, cert: 'VGC-2026-00228' },
]

const initialTransactions: Transaction[] = [
  { id: 'TXN001', irid: 'IR001', hotelId: 'H001', insurerId: 'INS001', date: '2026-03-20', amt: 12500, ins: 6875, ntda: 2500, state: 1875, tech: 1250, status: 'settled', ref: 'TXN-2026-001' },
  { id: 'TXN002', irid: 'IR002', hotelId: 'H001', insurerId: 'INS001', date: '2026-03-22', amt: 17500, ins: 9625, ntda: 3500, state: 2625, tech: 1750, status: 'settled', ref: 'TXN-2026-002' },
  { id: 'TXN003', irid: 'IR003', hotelId: 'H002', insurerId: 'INS002', date: '2026-03-21', amt: 12500, ins: 6875, ntda: 2500, state: 1875, tech: 1250, status: 'settled', ref: 'TXN-2026-003' },
  { id: 'TXN004', irid: 'IR004', hotelId: 'H002', insurerId: 'INS002', date: '2026-03-23', amt: 18750, ins: 10313, ntda: 3750, state: 2813, tech: 1874, status: 'settled', ref: 'TXN-2026-004' },
  { id: 'TXN005', irid: 'IR005', hotelId: 'H001', insurerId: 'INS001', date: '2026-03-24', amt: 12500, ins: 6875, ntda: 2500, state: 1875, tech: 1250, status: 'settled', ref: 'TXN-2026-005' },
  { id: 'TXN006', irid: 'IR006', hotelId: 'H003', insurerId: 'INS001', date: '2026-03-19', amt: 15000, ins: 0, ntda: 0, state: 0, tech: 0, status: 'pending', ref: 'TXN-2026-006' },
  { id: 'TXN007', irid: 'IR007', hotelId: 'H004', insurerId: 'INS003', date: '2026-03-22', amt: 12500, ins: 6875, ntda: 2500, state: 1875, tech: 1250, status: 'settled', ref: 'TXN-2026-007' },
  { id: 'TXN008', irid: 'IR008', hotelId: 'H005', insurerId: 'INS002', date: '2026-03-25', amt: 8750, ins: 4813, ntda: 1750, state: 1313, tech: 874, status: 'settled', ref: 'TXN-2026-008' },
  { id: 'TXN009', irid: 'IR009', hotelId: 'H001', insurerId: 'INS001', date: '2026-03-26', amt: 18750, ins: 10313, ntda: 3750, state: 2813, tech: 1874, status: 'settled', ref: 'TXN-2026-009' },
  { id: 'TXN010', irid: 'IR010', hotelId: 'H002', insurerId: 'INS002', date: '2026-03-25', amt: 12500, ins: 6875, ntda: 2500, state: 1875, tech: 1250, status: 'settled', ref: 'TXN-2026-010' },
  { id: 'TXN011', irid: 'IR012', hotelId: 'H003', insurerId: 'INS001', date: '2026-03-26', amt: 12500, ins: 6875, ntda: 2500, state: 1875, tech: 1250, status: 'settled', ref: 'TXN-2026-011' },
  { id: 'TXN012', irid: 'IR013', hotelId: 'H004', insurerId: 'INS003', date: '2026-03-27', amt: 5000, ins: 2750, ntda: 1000, state: 750, tech: 500, status: 'settled', ref: 'TXN-2026-012' },
  { id: 'TXN013', irid: 'IR015', hotelId: 'H005', insurerId: 'INS002', date: '2026-03-26', amt: 12500, ins: 6875, ntda: 2500, state: 1875, tech: 1250, status: 'settled', ref: 'TXN-2026-013' },
  { id: 'TXN014', irid: 'IR016', hotelId: 'H001', insurerId: 'INS001', date: '2026-03-28', amt: 18750, ins: 10313, ntda: 3750, state: 2813, tech: 1874, status: 'settled', ref: 'TXN-2026-014' },
  { id: 'TXN015', irid: 'IR017', hotelId: 'H004', insurerId: 'INS003', date: '2026-03-26', amt: 18750, ins: 10313, ntda: 3750, state: 2813, tech: 1874, status: 'settled', ref: 'TXN-2026-015' },
  { id: 'TXN016', irid: 'IR018', hotelId: 'H002', insurerId: 'INS002', date: '2026-03-29', amt: 8750, ins: 4813, ntda: 1750, state: 1313, tech: 874, status: 'settled', ref: 'TXN-2026-016' },
  { id: 'TXN017', irid: 'IR020', hotelId: 'H002', insurerId: 'INS002', date: '2026-03-27', amt: 12500, ins: 6875, ntda: 2500, state: 1875, tech: 1250, status: 'settled', ref: 'TXN-2026-017' },
]

const initialClaims: Claim[] = [
  { id: 'CL001', ref: 'CLM-2026-001', guestId: 'G001', guestName: 'James Okafor', hotel: 'Grand Continental Hotel', hotelId: 'H001', insurerId: 'INS001', type: 'medical', amt: 85000, desc: 'Guest slipped on wet floor in lobby, minor ankle sprain requiring medical attention.', filed: '2026-03-22', status: 'pending' },
  { id: 'CL002', ref: 'CLM-2026-002', guestId: 'G004', guestName: 'Chen Wei', hotel: 'Eko Hotels & Suites', hotelId: 'H002', insurerId: 'INS002', type: 'theft', amt: 150000, desc: 'Laptop and personal effects stolen from guest room during cleaning hours.', filed: '2026-03-25', status: 'pending' },
  { id: 'CL003', ref: 'CLM-2026-003', guestId: 'G007', guestName: 'Maria Santos', hotel: 'Sheraton Lagos Hotel', hotelId: 'H004', insurerId: 'INS003', type: 'accident', amt: 45000, desc: 'Minor burn from faulty iron in room. First aid administered on-site.', filed: '2026-03-24', status: 'approved', reviewer: 'Mrs. Ngozi Eze', reviewDate: '2026-03-25', notes: 'Claim verified with hotel incident report.' },
  { id: 'CL004', ref: 'CLM-2026-004', guestId: 'G003', guestName: 'Ahmed Ibrahim', hotel: 'Eko Hotels & Suites', hotelId: 'H002', insurerId: 'INS002', type: 'legal', amt: 200000, desc: 'Guest detained at airport due to documentation mix-up. Legal assistance required.', filed: '2026-03-23', status: 'rejected', reviewer: 'Mr. Taiwo Adesanya', reviewDate: '2026-03-24', notes: 'Not covered under VisitGuard policy terms. Documentation issues pre-date stay.' },
]

const initialPOI: POI[] = [
  { id: 'P001', fn: 'Yusuf', ln: 'Garba', alias: 'Abu Sadiq / Garba Musa', nat: 'Nigerian', dob: '1980-05-14', pass: 'A99887766', nin: '99887766554', h: '178cm', w: '72kg', lastSeen: 'Transcorp Hilton, Abuja — 2026-03-19', status: 'wanted', priority: 'high', reason: 'Security threat financing — under DSS active investigation', added: '2026-02-10', addedBy: 'DSS/INTEL/007' },
  { id: 'P002', fn: 'Marcus', ln: 'Decker', alias: 'Mark Davis', nat: 'German', dob: '1975-09-22', pass: 'DE55443322', h: '182cm', w: '85kg', lastSeen: 'Eko Hotels, Lagos — 2026-03-21', status: 'wanted', priority: 'medium', reason: 'Interpol Red Notice — fraud and money laundering', added: '2026-01-28', addedBy: 'INTERPOL-NG' },
]

const initialMissing: MissingPerson[] = [
  { id: 'M001', fn: 'Kunle', ln: 'Adeola', nat: 'Nigerian', nin: '55443322110', dob: '2000-08-15', lastSeen: 'Sheraton Lagos — 2026-03-05', reportedBy: 'Family', status: 'open', date: '2026-03-06' },
  { id: 'M002', fn: 'Grace', ln: 'Okonkwo', nat: 'Nigerian', dob: '1965-12-01', lastSeen: 'Grand Continental Hotel — 2026-03-15', reportedBy: 'Colleague', status: 'open', date: '2026-03-16' },
]

const initialAlerts: Alert[] = [
  { id: 'AL001', type: 'watchlist_match', priority: 'high', msg: 'POI Yusuf Garba matched to Transcorp Hilton reservation Room 408', date: '2026-03-19', hotel: 'H003', status: 'active', by: 'Auto-System' },
  { id: 'AL002', type: 'non_compliance', priority: 'medium', msg: 'Transcorp Hilton — 12 unpaid insurance premiums (Feb–Mar 2026)', date: '2026-03-20', hotel: 'H003', status: 'active', by: 'NTDC Auto' },
  { id: 'AL003', type: 'missing_match', priority: 'medium', msg: 'Possible match for missing person Kunle Adeola at Sheraton Lagos', date: '2026-03-22', hotel: 'H004', status: 'investigating', by: 'Auto-System' },
  { id: 'AL004', type: 'interpol', priority: 'high', msg: 'Interpol Red Notice subject Marcus Decker checked into Eko Hotels V/I', date: '2026-03-21', hotel: 'H002', status: 'resolved', by: 'Auto-System' },
]

const initialUsers: User[] = [
  { id: 'U001', name: 'Dr. Amaka Okonkwo', email: 'admin@avms.gov.ng', role: 'System Administrator', portal: 'admin', phone: '+234 9 290 0001', status: 'active', login: '2026-03-28 09:14', created: '2024-01-01' },
  { id: 'U002', name: 'Mr. Chukwuemeka Adeyemi', email: 'manager@grandhotel.com', role: 'Hotel Manager', portal: 'hotel', phone: '+234 9 461 3000', status: 'active', login: '2026-03-28 08:45', created: '2024-03-15', hotelId: 'H001' },
  { id: 'U003', name: 'Mrs. Ngozi Eze', email: 'agent@aiico.com', role: 'Insurance Agent', portal: 'insurer', phone: '+234 1 271 5823', status: 'active', login: '2026-03-27 16:22', created: '2024-02-01', insId: 'INS001' },
  { id: 'U004', name: 'Alhaji Musa Danjuma', email: 'inspector@ntda.gov.ng', role: 'NTDC Inspector', portal: 'ntdc', phone: '+234 9 290 0002', status: 'active', login: '2026-03-28 07:30', created: '2024-01-10' },
  { id: 'U005', name: 'Comr. Babatunde Fashola', email: 'intel@dss.gov.ng', role: 'Intelligence Analyst', portal: 'law', phone: '+234 9 000 0005', status: 'active', login: '2026-03-28 06:55', created: '2024-01-05' },
  { id: 'U006', name: 'Ms. Ifeoma Obi', email: 'gm@ekohotels.com', role: 'Hotel Manager', portal: 'hotel', phone: '+234 1 277 2000', status: 'active', login: '2026-03-26 14:10', created: '2024-01-20', hotelId: 'H002' },
  { id: 'U007', name: 'Mr. Taiwo Adesanya', email: 'ops@leadway.com', role: 'Insurance Agent', portal: 'insurer', phone: '+234 1 270 1814', status: 'active', login: '2026-03-25 11:40', created: '2024-01-15', insId: 'INS002' },
]

interface AppState {
  // Auth
  portal: PortalType | null
  user: User | null
  view: string
  loginTarget: PortalType | null
  
  // Data
  hotels: Hotel[]
  insurers: Insurer[]
  guests: Guest[]
  insuranceRecords: InsuranceRecord[]
  transactions: Transaction[]
  claims: Claim[]
  poi: POI[]
  missing: MissingPerson[]
  alerts: Alert[]
  users: User[]
  revCfg: RevenueConfig
  
  // Toast
  toast: { msg: string; type: 'success' | 'error' | 'info' | 'warn' } | null
  
  // Actions
  setPortal: (portal: PortalType | null) => void
  setUser: (user: User | null) => void
  setView: (view: string) => void
  setLoginTarget: (target: PortalType | null) => void
  showToast: (msg: string, type?: 'success' | 'error' | 'info' | 'warn') => void
  hideToast: () => void
  login: (email: string, password: string) => boolean
  logout: () => void
  
  // Data mutations
  addHotel: (hotel: Omit<Hotel, 'id'>) => void
  updateHotel: (id: string, updates: Partial<Hotel>) => void
  addInsurer: (insurer: Omit<Insurer, 'id'>) => void
  addGuest: (guest: Omit<Guest, 'id'>) => void
  addInsuranceRecord: (record: Omit<InsuranceRecord, 'id'>) => void
  updateInsuranceRecord: (id: string, updates: Partial<InsuranceRecord>) => void
  addTransaction: (txn: Omit<Transaction, 'id'>) => void
  addUser: (user: Omit<User, 'id'>) => void
  updateUser: (id: string, updates: Partial<User>) => void
  addPOI: (poi: Omit<POI, 'id'>) => void
  removePOI: (id: string) => void
  addMissing: (mp: Omit<MissingPerson, 'id'>) => void
  addClaim: (claim: Omit<Claim, 'id'>) => void
  updateClaim: (id: string, updates: Partial<Claim>) => void
  addAlert: (alert: Omit<Alert, 'id'>) => void
  updateAlert: (id: string, updates: Partial<Alert>) => void
  updateRevCfg: (cfg: RevenueConfig) => void
  updateGuest: (id: string, updates: Partial<Guest>) => void
  
  // Helpers
  getHotel: (id: string) => Hotel | undefined
  getInsurer: (id: string) => Insurer | undefined
  getGuest: (id: string) => Guest | undefined
  getInsuranceRecord: (id: string) => InsuranceRecord | undefined
  getMyHotel: () => Hotel | undefined
  getMyInsurer: () => Insurer | undefined
  
  // Payment
  payInsuranceRecord: (irid: string) => void
}

export const useStore = create<AppState>((set, get) => ({
  // Initial state
  portal: null,
  user: null,
  view: 'dash',
  loginTarget: null,
  
  hotels: initialHotels,
  insurers: initialInsurers,
  guests: initialGuests,
  insuranceRecords: initialInsuranceRecords,
  transactions: initialTransactions,
  claims: initialClaims,
  poi: initialPOI,
  missing: initialMissing,
  alerts: initialAlerts,
  users: initialUsers,
  revCfg: { ins: 55, ntda: 20, state: 15, tech: 10 },
  
  toast: null,
  
  // Actions
  setPortal: (portal) => set({ portal }),
  setUser: (user) => set({ user }),
  setView: (view) => set({ view }),
  setLoginTarget: (target) => set({ loginTarget: target }),
  
  showToast: (msg, type = 'success') => {
    set({ toast: { msg, type } })
    setTimeout(() => set({ toast: null }), 3500)
  },
  hideToast: () => set({ toast: null }),
  
  login: (email, password) => {
    const { loginTarget, users } = get()
    if (!loginTarget) return false
    
    const creds = CREDS[loginTarget]
    if (email !== creds.email || password !== creds.pass) return false
    
    const user = users.find(u => u.id === creds.uid)
    if (!user) return false
    
    set({ portal: loginTarget, user, view: 'dash', loginTarget: null })
    return true
  },
  
  logout: () => {
    set({ portal: null, user: null, view: 'dash' })
    get().showToast('You have been logged out', 'info')
  },
  
  // Data mutations
  addHotel: (hotel) => {
    const { hotels } = get()
    const id = 'H' + String(hotels.length + 1).padStart(3, '0')
    set({ hotels: [...hotels, { ...hotel, id }] })
  },
  
  updateHotel: (id, updates) => {
    set({ hotels: get().hotels.map(h => h.id === id ? { ...h, ...updates } : h) })
  },
  
  addInsurer: (insurer) => {
    const { insurers } = get()
    const id = 'INS' + String(insurers.length + 1).padStart(3, '0')
    set({ insurers: [...insurers, { ...insurer, id }] })
  },
  
  addGuest: (guest) => {
    const { guests } = get()
    const id = 'G' + String(guests.length + 1).padStart(3, '0')
    set({ guests: [...guests, { ...guest, id }] })
    return id
  },
  
  addInsuranceRecord: (record) => {
    const { insuranceRecords } = get()
    const id = 'IR' + String(insuranceRecords.length + 1).padStart(3, '0')
    set({ insuranceRecords: [...insuranceRecords, { ...record, id }] })
    return id
  },
  
  updateInsuranceRecord: (id, updates) => {
    set({ 
      insuranceRecords: get().insuranceRecords.map(r => 
        r.id === id ? { ...r, ...updates } : r
      ) 
    })
  },
  
  addTransaction: (txn) => {
    const { transactions } = get()
    const id = 'TXN' + String(transactions.length + 1).padStart(3, '0')
    set({ transactions: [...transactions, { ...txn, id }] })
  },
  
  addUser: (user) => {
    const { users } = get()
    const id = 'U' + String(users.length + 1).padStart(3, '0')
    set({ users: [...users, { ...user, id }] })
  },
  
  updateUser: (id, updates) => {
    set({ users: get().users.map(u => u.id === id ? { ...u, ...updates } : u) })
  },
  
  addPOI: (poi) => {
    const { poi: pois } = get()
    const id = 'P' + String(pois.length + 1).padStart(3, '0')
    set({ poi: [...pois, { ...poi, id }] })
  },
  
  removePOI: (id) => {
    set({ poi: get().poi.filter(p => p.id !== id) })
  },
  
  addMissing: (mp) => {
    const { missing } = get()
    const id = 'M' + String(missing.length + 1).padStart(3, '0')
    set({ missing: [...missing, { ...mp, id }] })
  },
  
  addClaim: (claim) => {
    const { claims } = get()
    const id = 'CL' + String(claims.length + 1).padStart(3, '0')
    set({ claims: [...claims, { ...claim, id }] })
  },

  updateClaim: (id, updates) => {
    set({ claims: get().claims.map(c => c.id === id ? { ...c, ...updates } : c) })
  },

  updateGuest: (id, updates) => {
    set({ guests: get().guests.map(g => g.id === id ? { ...g, ...updates } : g) })
  },

  addAlert: (alert) => {
    const { alerts } = get()
    const id = 'AL' + String(alerts.length + 1).padStart(3, '0')
    set({ alerts: [{ ...alert, id }, ...alerts] })
  },
  
  updateAlert: (id, updates) => {
    set({ alerts: get().alerts.map(a => a.id === id ? { ...a, ...updates } : a) })
  },
  
  updateRevCfg: (cfg) => set({ revCfg: cfg }),
  
  // Helpers
  getHotel: (id) => get().hotels.find(h => h.id === id),
  getInsurer: (id) => get().insurers.find(i => i.id === id),
  getGuest: (id) => get().guests.find(g => g.id === id),
  getInsuranceRecord: (id) => get().insuranceRecords.find(r => r.id === id),
  
  getMyHotel: () => {
    const { user, hotels } = get()
    if (!user?.hotelId) return hotels[0]
    return hotels.find(h => h.id === user.hotelId) || hotels[0]
  },
  
  getMyInsurer: () => {
    const { user, insurers } = get()
    if (!user?.insId) return insurers[0]
    return insurers.find(i => i.id === user.insId) || insurers[0]
  },
  
  payInsuranceRecord: (irid) => {
    const { insuranceRecords, hotels, insurers, revCfg } = get()
    const record = insuranceRecords.find(r => r.id === irid)
    if (!record || record.paid) return
    
    // Update record
    set({ 
      insuranceRecords: insuranceRecords.map(r => 
        r.id === irid ? { ...r, paid: true } : r
      ) 
    })
    
    // Create transaction
    const txn: Omit<Transaction, 'id'> = {
      irid,
      date: new Date().toISOString().split('T')[0],
      amt: record.prem,
      ins: Math.round(record.prem * revCfg.ins / 100),
      ntda: Math.round(record.prem * revCfg.ntda / 100),
      state: Math.round(record.prem * revCfg.state / 100),
      tech: Math.round(record.prem * revCfg.tech / 100),
      status: 'settled',
      ref: 'TXN-' + Date.now().toString().slice(-8),
    }
    get().addTransaction(txn)
    
    // Update hotel pending count
    const hotel = hotels.find(h => h.id === record.hid)
    if (hotel) {
      set({
        hotels: hotels.map(h => 
          h.id === record.hid 
            ? { ...h, pending: Math.max(0, h.pending - 1) }
            : h
        )
      })
    }
    
    // Update insurer wallet
    const insurer = insurers.find(i => i.id === record.iid)
    if (insurer) {
      set({
        insurers: insurers.map(i =>
          i.id === record.iid
            ? { 
                ...i, 
                wallet: i.wallet + txn.ins, 
                premColl: i.premColl + record.prem,
                records: i.records + 1 
              }
            : i
        )
      })
    }
    
    get().showToast(`Payment of NGN ${record.prem.toLocaleString()} processed`, 'success')
  },
}))

// Utility functions
export const formatCurrency = (n: number): string => 
  'NGN ' + Number(n).toLocaleString('en-NG')

export const formatDate = (d: string): string => 
  d ? new Date(d).toLocaleDateString('en-NG', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'
