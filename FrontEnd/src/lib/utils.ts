import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { ApplicationStatus, Job } from './api'

export function cn(...values: ClassValue[]) {
  return twMerge(clsx(values))
}

export const statuses: ApplicationStatus[] = [
  'PLANNED', 'SAVED', 'APPLIED', 'ASSESSMENT', 'INTERVIEW', 'OFFER', 'ACCEPTED', 'REJECTED', 'WITHDRAWN', 'ON_HOLD',
]

export const statusLabels: Record<ApplicationStatus, string> = {
  PLANNED: 'Planned', SAVED: 'Wishlist', APPLIED: 'Applied', ASSESSMENT: 'Assessment',
  INTERVIEW: 'Interview', OFFER: 'Offer', ACCEPTED: 'Accepted', REJECTED: 'Rejected',
  WITHDRAWN: 'Withdrawn', ON_HOLD: 'On hold',
}

export const terminalStatuses: ApplicationStatus[] = ['OFFER', 'ACCEPTED', 'REJECTED', 'WITHDRAWN']

export function formatDate(date: string | null | undefined, options?: Intl.DateTimeFormatOptions) {
  if (!date) return '—'
  const parsed = new Date(`${date.slice(0, 10)}T12:00:00`)
  if (Number.isNaN(parsed.getTime())) return '—'
  return new Intl.DateTimeFormat('en-IN', options || { day: 'numeric', month: 'short' }).format(parsed)
}

export function daysUntil(date: string) {
  const now = new Date()
  const due = new Date(`${date.slice(0, 10)}T00:00:00`)
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.ceil((due.getTime() - today.getTime()) / 86_400_000)
}

export function formatINR(value: number | null | undefined) {
  if (value == null) return ''
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value)
}

export function companyInitials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'CO'
}

export function deadlineLabel(job: Job) {
  if (!job.deadline) return 'No deadline'
  const days = daysUntil(job.deadline)
  if (days < 0) return `Overdue · ${formatDate(job.deadline)}`
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  return `${formatDate(job.deadline)} · ${days} days`
}
