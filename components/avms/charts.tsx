'use client'

import {
  PieChart, Pie, Cell, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'

const COLORS = {
  green: '#008751',
  greenDark: '#006d3c',
  gold: '#b5860d',
  blue: '#2471a3',
  purple: '#6c3483',
  red: '#b82c1f',
  gray: '#8fa694',
}

/* ───── Revenue Split Donut ───── */

interface RevenuePieProps {
  data: { name: string; value: number; color: string }[]
  height?: number
}

export function RevenuePieChart({ data, height = 240 }: RevenuePieProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={85}
          paddingAngle={3}
          dataKey="value"
          strokeWidth={0}
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #d0dbd2' }}
          formatter={(value: number, name: string) => [`NGN ${value.toLocaleString()}`, name]}
        />
        <Legend
          verticalAlign="bottom"
          height={36}
          iconType="circle"
          iconSize={8}
          formatter={(value) => <span style={{ fontSize: 11, color: '#546459' }}>{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}

/* ───── Compliance Donut ───── */

interface CompliancePieProps {
  compliant: number
  partial: number
  nonCompliant: number
  height?: number
}

export function CompliancePieChart({ compliant, partial, nonCompliant, height = 200 }: CompliancePieProps) {
  const data = [
    { name: 'Compliant', value: compliant, color: COLORS.green },
    { name: 'Partial', value: partial, color: COLORS.gold },
    { name: 'Non-Compliant', value: nonCompliant, color: COLORS.red },
  ]

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={3} dataKey="value" strokeWidth={0}>
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #d0dbd2' }} />
        <Legend verticalAlign="bottom" height={30} iconType="circle" iconSize={8}
          formatter={(value) => <span style={{ fontSize: 11, color: '#546459' }}>{value}</span>} />
      </PieChart>
    </ResponsiveContainer>
  )
}

/* ───── Monthly Revenue Bar Chart ───── */

interface MonthlyBarProps {
  data: { month: string; revenue: number; premiums?: number }[]
  height?: number
}

export function MonthlyBarChart({ data, height = 240 }: MonthlyBarProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} barCategoryGap="20%">
        <CartesianGrid strokeDasharray="3 3" stroke="#e4ebe5" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#546459' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 10, fill: '#8fa694' }} axisLine={false} tickLine={false}
          tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #d0dbd2' }}
          formatter={(value: number) => [`NGN ${value.toLocaleString()}`, 'Revenue']} />
        <Bar dataKey="revenue" fill={COLORS.green} radius={[4, 4, 0, 0]} />
        {data[0]?.premiums !== undefined && (
          <Bar dataKey="premiums" fill={COLORS.gold} radius={[4, 4, 0, 0]} />
        )}
      </BarChart>
    </ResponsiveContainer>
  )
}

/* ───── Trend Area Chart ───── */

interface TrendAreaProps {
  data: { date: string; value: number; label?: string }[]
  color?: string
  height?: number
  valueLabel?: string
}

export function TrendAreaChart({ data, color = COLORS.green, height = 180, valueLabel = 'Value' }: TrendAreaProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id={`grad-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.3} />
            <stop offset="100%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e4ebe5" vertical={false} />
        <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#8fa694' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 10, fill: '#8fa694' }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #d0dbd2' }}
          formatter={(value: number) => [value.toLocaleString(), valueLabel]} />
        <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2}
          fill={`url(#grad-${color.replace('#', '')})`} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

/* ───── Coverage Distribution Horizontal Bar ───── */

interface CoverageBarProps {
  data: { type: string; count: number; color: string }[]
  height?: number
}

export function CoverageBarChart({ data, height = 160 }: CoverageBarProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" barSize={16}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e4ebe5" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 10, fill: '#8fa694' }} axisLine={false} tickLine={false} />
        <YAxis dataKey="type" type="category" tick={{ fontSize: 11, fill: '#546459' }} axisLine={false} tickLine={false} width={120} />
        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #d0dbd2' }} />
        <Bar dataKey="count" radius={[0, 4, 4, 0]}>
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
