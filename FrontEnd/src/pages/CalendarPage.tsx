import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'
import { listAllInterviews, type InterviewRound } from '../lib/api'
import { ErrorState, Loading } from '../components/Feedback'

type CalendarView = 'week' | 'month'

const dayFormatter = new Intl.DateTimeFormat('en-IN', { weekday: 'short' })
const dateFormatter = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' })
const timeFormatter = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit' })
const fullDateFormatter = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

function startOfWeek(date: Date) {
  const day = new Date(date)
  day.setHours(0, 0, 0, 0)
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7))
  return day
}

function shiftDate(date: Date, days: number) {
  const shifted = new Date(date)
  shifted.setDate(shifted.getDate() + days)
  return shifted
}

function sameDay(left: Date, right: Date) {
  return left.getFullYear() === right.getFullYear() && left.getMonth() === right.getMonth() && left.getDate() === right.getDate()
}

function CalendarPage() {
  const [interviews, setInterviews] = useState<InterviewRound[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [view, setView] = useState<CalendarView>('week')
  const [focusDate, setFocusDate] = useState(() => new Date())

  useEffect(() => {
    let active = true
    void listAllInterviews().then((rows) => { if (active) setInterviews(rows) })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : 'Unable to load interview calendar.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const weekStart = useMemo(() => startOfWeek(focusDate), [focusDate])
  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, index) => shiftDate(weekStart, index)), [weekStart])
  const monthDays = useMemo(() => {
    const first = new Date(focusDate.getFullYear(), focusDate.getMonth(), 1)
    const gridStart = startOfWeek(first)
    return Array.from({ length: 42 }, (_, index) => shiftDate(gridStart, index))
  }, [focusDate])
  const visibleDays = view === 'week' ? weekDays : monthDays
  const now = new Date()
  const upcoming = useMemo(() => interviews
    .filter((round) => ['SCHEDULED', 'RESCHEDULED'].includes(round.status) && new Date(round.scheduledAt) >= now)
    .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)), [interviews])
  const thisWeek = useMemo(() => interviews.filter((round) => {
    const date = new Date(round.scheduledAt)
    return date >= weekStart && date < shiftDate(weekStart, 7)
  }).sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)), [interviews, weekStart])
  const nextInterview = upcoming[0]
  const monthLabel = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(focusDate)
  const changePeriod = (amount: number) => setFocusDate((current) => view === 'week'
    ? shiftDate(current, amount * 7)
    : new Date(current.getFullYear(), current.getMonth() + amount, 1))

  if (loading) return <Loading label="Loading interview calendar…" />
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />

  return <div className="content-page calendar-page">
    <section className="calendar-heading">
      <div><div className="eyebrow">PLAN WHAT’S NEXT</div><h1>Interview calendar</h1><p className="page-subtitle">Your interview schedule, meeting links, and time at a glance.</p></div>
      <Link className="calendar-interviews-link" to="/interviews"><CalendarDays size={16} /> Interview list <ArrowRight size={14} /></Link>
    </section>
    <section className="calendar-toolbar panel">
      <div className="calendar-period-controls"><button className="icon-button" aria-label="Previous period" onClick={() => changePeriod(-1)}><ArrowLeft size={16} /></button><button className="icon-button" aria-label="Next period" onClick={() => changePeriod(1)}><ArrowRight size={16} /></button><h2>{monthLabel}</h2><button className="calendar-today" onClick={() => setFocusDate(new Date())}>Today</button></div>
      <div className="calendar-view-toggle" role="group" aria-label="Calendar view"><button className={view === 'week' ? 'calendar-view-active' : ''} onClick={() => setView('week')}>Week</button><button className={view === 'month' ? 'calendar-view-active' : ''} onClick={() => setView('month')}>Month</button></div>
    </section>

    <div className="calendar-layout">
      <section className={`calendar-board panel calendar-board-${view}`} aria-label={`${view} interview calendar`}>
        <div className="calendar-weekday-row">{visibleDays.map((date) => <div key={date.toISOString()} className="calendar-weekday"><span>{dayFormatter.format(date).toUpperCase()}</span><strong className={sameDay(date, now) ? 'calendar-today-number' : ''}>{date.getDate()}</strong></div>)}</div>
        <div className="calendar-days-grid">{visibleDays.map((date) => {
          const rounds = interviews.filter((round) => sameDay(new Date(round.scheduledAt), date)).sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))
          return <div key={date.toISOString()} className={`calendar-day ${date.getMonth() !== focusDate.getMonth() && view === 'month' ? 'calendar-day-muted' : ''} ${sameDay(date, now) ? 'calendar-day-today' : ''}`}>
            {view === 'month' && <div className="calendar-day-number">{date.getDate()}</div>}
            <div className="calendar-events">{rounds.map((round, index) => <InterviewEvent key={round.id} round={round} compact={view === 'month'} index={index} />)}</div>
            {rounds.length === 0 && view === 'week' && <span className="calendar-empty-day">No interviews</span>}
          </div>
        })}</div>
        {interviews.length === 0 && <div className="calendar-empty-state"><CalendarDays size={20} /><strong>No interview rounds yet</strong><span>Add a round while creating a job and it will appear here.</span><Link to="/jobs/new">Add a job <ArrowRight size={13} /></Link></div>}
      </section>

      <aside className="calendar-side-panel">
        <section className="calendar-next-card">{nextInterview ? <><span>Next interview in</span><strong>{countdownLabel(nextInterview.scheduledAt)}</strong><p>{nextInterview.roundName} · {nextInterview.companyName}</p><Link to={`/jobs/${nextInterview.jobId}`}>View application <ArrowRight size={13} /></Link></> : <><span>UP NEXT</span><strong>No upcoming interviews</strong><p>Scheduled rounds will show up here.</p></>}</section>
        <section className="calendar-week-card panel"><div className="calendar-week-card-heading"><h2>This week</h2><span>{thisWeek.length}</span></div>{thisWeek.length ? thisWeek.map((round) => <div className="calendar-week-item" key={round.id}><Link to={`/jobs/${round.jobId}`} className="calendar-week-item-copy"><strong>{round.roundName}</strong><small>{dateFormatter.format(new Date(round.scheduledAt))} · {timeFormatter.format(new Date(round.scheduledAt))}</small><small>{round.companyName}</small></Link><span className={`interview-status interview-status-${round.status.toLowerCase()}`}>{round.status.toLowerCase()}</span>{round.meetingUrl && <a className="calendar-week-join" href={round.meetingUrl} target="_blank" rel="noreferrer" aria-label={`Join ${round.roundName}`}><ExternalLink size={14} /></a>}</div>) : <p className="muted-paragraph">No interviews in this week.</p>}</section>
        <section className="calendar-timezone"><Clock3 size={14} /> Times are shown in your local timezone.</section>
      </aside>
    </div>
  </div>
}

function InterviewEvent({ round, compact, index }: { round: InterviewRound; compact: boolean; index: number }) {
  const date = new Date(round.scheduledAt)
  const eventTop = Math.max(10, (date.getHours() - 9) * 30 + Math.floor(date.getMinutes() / 2)) + index * 72
  return <article style={compact ? undefined : { top: `${eventTop}px` }} className={`calendar-event calendar-event-${round.status.toLowerCase()} ${compact ? 'calendar-event-compact' : ''} ${index % 2 ? 'calendar-event-soft' : ''}`} tabIndex={0} aria-label={`${round.roundName}, ${fullDateFormatter.format(date)} at ${timeFormatter.format(date)}`}>
    <span className="calendar-event-time">{timeFormatter.format(date)} · {round.durationMinutes} min</span><strong>{round.roundName}</strong><small>{round.companyName}</small>
    <div className="calendar-event-tooltip"><strong>{round.roundName}</strong><span>{fullDateFormatter.format(date)}</span><span>{timeFormatter.format(date)} · {round.durationMinutes} minutes</span><span>{round.companyName} · {round.jobTitle}</span>{round.meetingUrl ? <a href={round.meetingUrl} target="_blank" rel="noreferrer"><ExternalLink size={13} /> Open meeting link</a> : <small>No meeting link added</small>}</div>
  </article>
}

function countdownLabel(scheduledAt: string) {
  const days = Math.ceil((new Date(scheduledAt).getTime() - Date.now()) / 86400000)
  if (days <= 0) return 'Today'
  return `${days} ${days === 1 ? 'day' : 'days'}`
}

export default CalendarPage
