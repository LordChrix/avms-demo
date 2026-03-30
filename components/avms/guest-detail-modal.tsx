'use client'

import { useStore, formatDate } from '@/lib/store'
import { Modal } from './modal'
import { StatusBadge } from './status-badge'
import { Label } from '@/components/ui/label'
import type { Guest } from '@/lib/types'

interface GuestDetailModalProps {
  guest: Guest | null
  onClose: () => void
  showTimeline?: boolean
}

export function GuestDetailModal({ guest, onClose, showTimeline = false }: GuestDetailModalProps) {
  const { guests, hotels, insuranceRecords, getHotel, getInsurer } = useStore()

  if (!guest) return null

  const hotel = getHotel(guest.hotel)
  const guestRecords = insuranceRecords.filter(r => r.gid === guest.id)

  // Build travel trail: find ALL check-ins across ALL hotels for this person (by passport/NIN match)
  const travelTrail = showTimeline
    ? guests
        .filter(g => (guest.pass && g.pass === guest.pass) || (guest.nin && g.nin === guest.nin))
        .map(g => ({
          guest: g,
          hotel: getHotel(g.hotel),
          records: insuranceRecords.filter(r => r.gid === g.id),
        }))
        .sort((a, b) => b.guest.cin.localeCompare(a.guest.cin))
    : []

  return (
    <Modal open={!!guest} onClose={onClose} title={`${guest.fn} ${guest.ln}`} wide>
      {/* Guest Info */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
        <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Guest ID</Label><p className="font-mono font-bold text-[#006d3c]">{guest.id}</p></div>
        <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Nationality</Label><p className="font-semibold">{guest.nat}</p></div>
        <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Date of Birth</Label><p>{formatDate(guest.dob)}</p></div>
        <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">NIN</Label><p className="font-mono text-sm">{guest.nin || '—'}</p></div>
        <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Passport</Label><p className="font-mono text-sm">{guest.pass || '—'}</p></div>
        <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Phone</Label><p className="text-sm">{guest.phone || '—'}</p></div>
        <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Email</Label><p className="text-sm">{guest.email || '—'}</p></div>
        <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Current Hotel</Label><p className="font-semibold">{hotel?.name || '—'}</p></div>
        <div><Label className="text-[10px] font-bold uppercase text-[#8fa694]">Purpose</Label><p>{guest.purpose || '—'}</p></div>
      </div>

      {/* Current Stay */}
      <div className="bg-[#f0f4f1] border border-[#d0dbd2] rounded-lg p-4 mb-6">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-3">Current Stay</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <span className="text-[10px] text-[#8fa694] uppercase font-bold block">Check-in</span>
            <span className="font-semibold text-sm">{formatDate(guest.cin)}</span>
          </div>
          <div>
            <span className="text-[10px] text-[#8fa694] uppercase font-bold block">Check-out</span>
            <span className="font-semibold text-sm">{formatDate(guest.cout)}</span>
          </div>
          <div>
            <span className="text-[10px] text-[#8fa694] uppercase font-bold block">Room</span>
            <span className="font-bold text-sm">{guest.room}</span>
          </div>
          <div>
            <span className="text-[10px] text-[#8fa694] uppercase font-bold block">Insurance</span>
            {guestRecords.length > 0 ? (
              <StatusBadge status={guestRecords[0].status} />
            ) : (
              <StatusBadge status="pending" />
            )}
          </div>
        </div>
      </div>

      {/* Insurance Records */}
      {guestRecords.length > 0 && (
        <div className="mb-6">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-3">Insurance Records</div>
          <div className="space-y-2">
            {guestRecords.map(r => (
              <div key={r.id} className="flex items-center justify-between bg-white border border-[#d0dbd2] rounded-lg px-4 py-3">
                <div className="flex items-center gap-4">
                  <span className="font-mono text-xs font-bold text-[#006d3c]">{r.pno}</span>
                  <span className="text-xs text-[#546459]">{r.cover}</span>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={r.paid ? 'paid' : 'unpaid'} />
                  <StatusBadge status={r.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Travel Trail / Timeline (for Law Enforcement) */}
      {showTimeline && travelTrail.length > 0 && (
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#546459] mb-3">
            Travel Trail ({travelTrail.length} record{travelTrail.length > 1 ? 's' : ''})
          </div>
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-[9px] top-3 bottom-3 w-[2px] bg-[#d0dbd2]" />

            <div className="space-y-0">
              {travelTrail.map((entry, i) => {
                const isCurrent = entry.guest.id === guest.id
                return (
                  <div key={entry.guest.id + '-' + i} className="flex gap-4 relative">
                    {/* Dot */}
                    <div className={`w-5 h-5 rounded-full border-[3px] shrink-0 mt-3 z-10 ${
                      isCurrent
                        ? 'bg-[#008751] border-[#008751]'
                        : 'bg-white border-[#d0dbd2]'
                    }`} />

                    {/* Card */}
                    <div className={`flex-1 border rounded-lg p-3 mb-2 ${
                      isCurrent
                        ? 'bg-[#e6f2ec] border-[#b3d9c4]'
                        : 'bg-white border-[#d0dbd2]'
                    }`}>
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm">{entry.hotel?.name || 'Unknown Hotel'}</span>
                          {isCurrent && (
                            <span className="text-[9px] font-bold uppercase bg-[#006d3c] text-white px-1.5 py-0.5 rounded">Current</span>
                          )}
                        </div>
                        <span className="text-[11px] text-[#546459]">
                          {entry.hotel?.loc || ''}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#546459]">
                        <span>Check-in: <strong className="text-[#0f1f12]">{formatDate(entry.guest.cin)}</strong></span>
                        <span>Check-out: <strong className="text-[#0f1f12]">{formatDate(entry.guest.cout)}</strong></span>
                        <span>Room: <strong className="text-[#0f1f12]">{entry.guest.room}</strong></span>
                        <span>Purpose: <strong className="text-[#0f1f12]">{entry.guest.purpose}</strong></span>
                      </div>
                      {entry.records.length > 0 && (
                        <div className="flex gap-2 mt-2">
                          {entry.records.map(r => (
                            <span key={r.id} className="text-[10px] font-mono text-[#006d3c] bg-[#006d3c]/10 px-2 py-0.5 rounded">
                              {r.pno}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </Modal>
  )
}
