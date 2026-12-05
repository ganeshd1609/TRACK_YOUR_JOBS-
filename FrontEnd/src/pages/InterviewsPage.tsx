import { useEffect, useMemo, useState } from 'react'
import { ArrowUpRight, CalendarDays, Clock3, ExternalLink, Video } from 'lucide-react'
import { Link } from 'react-router-dom'
import { listAllInterviews, type InterviewRound } from '../lib/api'
import { ErrorState, Loading } from '../components/Feedback'
import { Button } from '../components/ui/button'

type InterviewFilter = 'upcoming' | 'past' | 'cancelled'
const timeFormat = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit' })

function InterviewsPage() {
  const [interviews, setInterviews] = useState<InterviewRound[]>([])
  const [filter, setFilter] = useState<InterviewFilter>('upcoming')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    void listAllInterviews().then((rows) => { if (active) setInterviews(rows) })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : 'Unable to load interviews.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const now = new Date()
  const upcomingCount = interviews.filter((round) => ['SCHEDULED', 'RESCHEDULED'].includes(round.status) && new Date(round.scheduledAt) >= now).length
  const completedCount = interviews.filter((round) => round.status === 'COMPLETED').length
  const cancelledCount = interviews.filter((round) => round.status === 'CANCELLED').length
  const visibleInterviews = useMemo(() => interviews.filter((round) => {
    const date = new Date(round.scheduledAt)
    if (filter === 'cancelled') return round.status === 'CANCELLED'
    if (filter === 'past') return round.status === 'COMPLETED' || (date < now && round.status !== 'CANCELLED')
    return date >= now && ['SCHEDULED', 'RESCHEDULED'].includes(round.status)
  }).sort((a, b) => filter === 'past' ? b.scheduledAt.localeCompare(a.scheduledAt) : a.scheduledAt.localeCompare(b.scheduledAt)), [interviews, filter])

  if (loading) return <Loading label="Loading interviews…" />
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />

  return <div className="content-page interviews-page">
    <section className="page-heading-row"><div><div className="eyebrow">PREPARE WITH CONFIDENCE</div><h1>Interviews</h1><p className="page-subtitle">{upcomingCount} upcoming · {completedCount} completed · {cancelledCount} cancelled</p></div><Link to="/calendar"><Button variant="outline"><CalendarDays size={16} /> Open calendar <ArrowUpRight size={14} /></Button></Link></section>
    <div className="interview-filter-tabs" role="tablist" aria-label="Filter interviews">{(['upcoming', 'past', 'cancelled'] as const).map((value) => <button key={value} className={filter === value ? 'interview-filter-active' : ''} onClick={() => setFilter(value)} role="tab" aria-selected={filter === value}>{value.charAt(0).toUpperCase() + value.slice(1)}</button>)}</div>
    <section className="panel interview-list-panel">{visibleInterviews.length ? visibleInterviews.map((round) => <InterviewRow key={round.id} round={round} />) : <div className="interview-empty"><span className="form-section-icon"><Video size={18} /></span><strong>No {filter} interviews</strong><p>Add an interview round while saving a job to see it here and on the calendar.</p><Link to="/jobs/new">Add a job <ArrowUpRight size={13} /></Link></div>}</section>
  </div>
}

function InterviewRow({ round }: { round: InterviewRound }) {
  const date = new Date(round.scheduledAt)
  return <article className="interview-list-row">
    <div className="interview-date-badge"><span>{new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(date).toUpperCase()}</span><strong>{String(date.getDate()).padStart(2, '0')}</strong></div>
    <div className="interview-row-main"><Link to={`/jobs/${round.jobId}`} className="interview-row-title">{round.roundName}</Link><span>{round.companyName} · {round.jobTitle}</span><div className="interview-row-meta"><span><Clock3 size={13} />{timeFormat.format(date)} · {round.durationMinutes} min</span><span className={`interview-status interview-status-${round.status.toLowerCase()}`}>{round.status.toLowerCase()}</span></div></div>
    {round.meetingUrl ? <a href={round.meetingUrl} target="_blank" rel="noreferrer" className="interview-join-link"><ExternalLink size={14} /> Join meeting</a> : <span className="interview-no-link">No meeting link</span>}
  </article>
}

export default InterviewsPage
