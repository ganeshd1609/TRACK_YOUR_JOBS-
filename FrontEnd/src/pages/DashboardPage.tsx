import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, BriefcaseBusiness, CalendarClock, Clock3, FilePlus2, Plus, Sparkles, TrendingUp, Trophy, UsersRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { listAllJobs, type Job } from '../lib/api'
import { daysUntil, deadlineLabel, formatDate, statusLabels, terminalStatuses } from '../lib/utils'
import { BackendUnavailable, EmptyState, ErrorState, Loading } from '../components/Feedback'
import { Button } from '../components/ui/button'

function MetricCard({ label, value, change, tone, icon: Icon }: { label: string; value: number; change: string; tone: string; icon: typeof BriefcaseBusiness }) {
  return <article className="metric-card"><div className="metric-top"><span>{label}</span><span className={`metric-icon ${tone}`}><Icon size={18} /></span></div><div className="metric-value">{String(value).padStart(2, '0')}</div><div className="metric-change"><span className="trend-up"><ArrowUpRight size={14} />{change}</span><span>this month</span></div></article>
}

function DashboardPage() {
  const navigate = useNavigate()
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    setLoading(true); setError('')
    try { setJobs(await listAllJobs()) } catch (e) { setError(e instanceof Error ? e.message : 'Unable to load jobs.') } finally { setLoading(false) }
  }, [])
  useEffect(() => {
    let active = true
    const run = async () => {
      try { const result = await listAllJobs(); if (active) setJobs(result) }
      catch (e) { if (active) setError(e instanceof Error ? e.message : 'Unable to load jobs.') }
      finally { if (active) setLoading(false) }
    }
    void run()
    return () => { active = false }
  }, [])

  const metrics = useMemo(() => ({
    wishlist: jobs.filter((job) => job.appliedStatus === 'PLANNED' || job.appliedStatus === 'SAVED').length,
    applied: jobs.filter((job) => ['APPLIED', 'ASSESSMENT'].includes(job.appliedStatus)).length,
    interviews: jobs.filter((job) => job.appliedStatus === 'INTERVIEW').length,
    offers: jobs.filter((job) => ['OFFER', 'ACCEPTED'].includes(job.appliedStatus)).length,
    rejected: jobs.filter((job) => job.appliedStatus === 'REJECTED').length,
  }), [jobs])

  const deadlines = useMemo(() => jobs.filter((job) => job.deadline && !terminalStatuses.includes(job.appliedStatus))
    .filter((job) => daysUntil(job.deadline!) >= 0 && daysUntil(job.deadline!) <= 7)
    .sort((a, b) => (a.deadline || '').localeCompare(b.deadline || '')).slice(0, 4), [jobs])
  const recentJobs = useMemo(() => [...jobs].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 4), [jobs])
  const total = jobs.length
  const activeTotal = jobs.filter((job) => !terminalStatuses.includes(job.appliedStatus)).length
  const pipeline = [
    { label: 'Wishlist', value: metrics.wishlist, detail: 'Saved for later', tone: 'pipeline-violet' },
    { label: 'Applied', value: metrics.applied, detail: 'Submitted', tone: 'pipeline-blue' },
    { label: 'Interview', value: metrics.interviews, detail: 'In progress', tone: 'pipeline-amber' },
    { label: 'Offer', value: metrics.offers, detail: 'Received', tone: 'pipeline-green' },
    { label: 'Rejected', value: metrics.rejected, detail: 'Closed', tone: 'pipeline-red' },
  ]
  const today = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

  if (loading) return <Loading label="Preparing your dashboard…" />
  if (error) return <ErrorState message={error} onRetry={() => void load()} />

  return <div className="dashboard-page">
    <section className="welcome-row"><div><div className="eyebrow">YOUR CAREER, IN ONE PLACE</div><h1>Good morning <span className="wave">✦</span></h1><p className="welcome-subtitle">{today}<span className="dot-separator">·</span>{activeTotal} active {activeTotal === 1 ? 'application' : 'applications'}<span className="dot-separator">·</span>{deadlines.length} upcoming {deadlines.length === 1 ? 'deadline' : 'deadlines'}</p></div><div className="welcome-actions"><Button variant="secondary" size="sm"><CalendarClock size={16} /> {new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(new Date())}</Button><Button onClick={() => navigate('/jobs/new')}><Plus size={17} /> New application</Button></div></section>

    <section className="metric-grid" aria-label="Application metrics">
      <MetricCard label="Wishlist" value={metrics.wishlist} change="Your saved jobs" tone="metric-purple" icon={Sparkles} />
      <MetricCard label="Applied" value={metrics.applied} change="Submitted applications" tone="metric-blue" icon={FilePlus2} />
      <MetricCard label="Interview" value={metrics.interviews} change="Active interview stage" tone="metric-amber" icon={UsersRound} />
      <MetricCard label="Offer" value={metrics.offers} change="Offers received" tone="metric-green" icon={Trophy} />
      <MetricCard label="Rejected" value={metrics.rejected} change="Closed applications" tone="metric-red" icon={ArrowDownRight} />
    </section>

    <section className="dashboard-grid dashboard-grid-primary">
      <article className="panel pipeline-panel">
        <div className="panel-heading"><div><h2>Application pipeline</h2><p>{total} {total === 1 ? 'opportunity' : 'opportunities'} tracked</p></div><TrendingUp size={18} className="panel-heading-icon" /></div>
        {total === 0 ? <EmptyState title="Your pipeline starts here" message="Add a job to track it from discovery through offer." action={<Link className="text-link" to="/jobs/new">Add your first job <ArrowRight size={14} /></Link>} /> : <>
          <div className="pipeline-bar" aria-label="Application stages">{pipeline.filter((part) => part.value > 0).map((part) => <span key={part.label} className={part.tone} style={{ width: `${Math.max(3, part.value / total * 100)}%` }} title={`${part.label}: ${part.value}`} />)}</div>
          <div className="pipeline-legend">{pipeline.map((part) => <div className="pipeline-item" key={part.label}><span className={`pipeline-dot ${part.tone}`} /><div><strong>{part.label}</strong><span>{part.value} · {part.detail}</span></div><b>{total ? Math.round(part.value / total * 100) : 0}%</b></div>)}</div>
        </>}
      </article>

      <article className="panel deadlines-panel">
        <div className="panel-heading"><div><h2>Upcoming deadlines</h2><p>Active applications closing soon</p></div><Link to="/jobs" className="panel-link">View all <ArrowRight size={14} /></Link></div>
        {deadlines.length ? <div className="deadline-list">{deadlines.map((job) => <Link className="deadline-row" to={`/jobs/${job.id}`} key={job.id}><span className="deadline-date"><strong>{formatDate(job.deadline, { day: '2-digit' })}</strong><small>{formatDate(job.deadline, { month: 'short' })}</small></span><span className="company-avatar company-avatar-small">{job.companyName.slice(0, 1).toUpperCase()}</span><span className="deadline-main"><strong>{job.jobTitle}</strong><small>{job.companyName} · {statusLabels[job.appliedStatus]}</small></span><span className="deadline-remaining"><Clock3 size={13} />{deadlineLabel(job)}</span></Link>)}</div> : <EmptyState title="No deadlines in the next 7 days" message="Deadlines for active applications will appear here." />}
      </article>
    </section>

    <section className="dashboard-grid dashboard-grid-secondary">
      <article className="panel interview-panel">
        <div className="panel-heading"><div><h2>Upcoming interviews</h2><p>Prepare for the next conversation</p></div><Link to="/interviews" className="panel-link">View all <ArrowRight size={14} /></Link></div>
        <BackendUnavailable area="Interview scheduling" />
      </article>
      <article className="panel recent-panel">
        <div className="panel-heading"><div><h2>Recently updated</h2><p>Your latest application activity</p></div><Link to="/jobs" className="panel-link">View all <ArrowRight size={14} /></Link></div>
        {recentJobs.length ? <div className="recent-list">{recentJobs.map((job) => <Link to={`/jobs/${job.id}`} className="recent-row" key={job.id}><span className="company-avatar">{job.companyName.slice(0, 1).toUpperCase()}</span><span className="recent-main"><strong>{job.companyName}</strong><small>{job.jobTitle}</small></span><span className={`status-dot status-dot-${job.appliedStatus.toLowerCase()}`}>{statusLabels[job.appliedStatus]}</span><time>{formatDate(job.updatedAt, { day: 'numeric', month: 'short' })}</time></Link>)}</div> : <EmptyState title="No jobs yet" message="New and updated jobs will appear here." />}
      </article>
    </section>

    {jobs.length === 0 && <div className="welcome-empty-cta"><div><strong>Make your next move easier.</strong><span>Save your first opportunity and start building momentum.</span></div><Link to="/jobs/new"><Button><Plus size={17} /> Add a job</Button></Link></div>}
  </div>
}

export default DashboardPage
