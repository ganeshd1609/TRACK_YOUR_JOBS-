import { AlertCircle, BriefcaseBusiness, LoaderCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from './ui/button'

export function Loading({ label = 'Loading your career workspace…' }: { label?: string }) {
  return <div className="loading-state"><LoaderCircle className="spin" size={22} /><span>{label}</span></div>
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <div className="error-state"><AlertCircle size={20} /><div><strong>We couldn’t load this page</strong><p>{message}</p>{onRetry && <Button variant="outline" size="sm" onClick={onRetry}>Try again</Button>}</div></div>
}

export function EmptyState({ title, message, action }: { title: string; message: string; action?: ReactNode }) {
  return <div className="empty-state"><div className="empty-icon"><BriefcaseBusiness size={22} /></div><h3>{title}</h3><p>{message}</p>{action}</div>
}

export function BackendUnavailable({ area }: { area: string }) {
  return <div className="notice-card"><div className="notice-icon"><AlertCircle size={18} /></div><div><strong>{area} API isn’t available yet</strong><p>This screen is ready for the workflow, but the backend does not expose these records yet. No sample data is shown.</p></div></div>
}
