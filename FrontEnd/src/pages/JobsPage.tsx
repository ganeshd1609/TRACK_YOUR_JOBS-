import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowUpDown, CalendarDays, ChevronLeft, ChevronRight, Eye, Filter, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { changeJobStatus, deleteJob, listJobs, type ApplicationStatus, type Job } from '../lib/api'
import { daysUntil, deadlineLabel, formatDate, statuses, statusLabels } from '../lib/utils'
import { EmptyState, Loading } from '../components/Feedback'
import { Button } from '../components/ui/button'
import { Dialog } from '../components/ui/dialog'

const pageSize = 10
const tabs: { label: string; value: ApplicationStatus | '' }[] = [
  { label: 'All jobs', value: '' }, { label: 'Planned', value: 'PLANNED' }, { label: 'Wishlist', value: 'SAVED' },
  { label: 'Applied', value: 'APPLIED' }, { label: 'Interview', value: 'INTERVIEW' }, { label: 'Offer', value: 'OFFER' }, { label: 'Rejected', value: 'REJECTED' },
]

function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const [jobs, setJobs] = useState<Job[]>([])
  const [total, setTotal] = useState(0)
  const totalPages = Math.ceil(total / pageSize)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '')
  const companyId = Number(searchParams.get('companyId')) || undefined
  const [status, setStatus] = useState<ApplicationStatus | ''>('')
  const [deadlineFilter, setDeadlineFilter] = useState('')
  const [sortBy, setSortBy] = useState('createdAt')
  const [page, setPage] = useState(0)
  const [deleting, setDeleting] = useState<Job | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const [busy, setBusy] = useState(false)
  const [updatingStatusIds, setUpdatingStatusIds] = useState<Set<number>>(() => new Set())

  const range = useMemo(() => {
    const today = new Date(); const date = (offset: number) => { const next = new Date(today); next.setDate(today.getDate() + offset); return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}` }
    if (deadlineFilter === 'week') return { deadlineFrom: date(0), deadlineTo: date(7) }
    if (deadlineFilter === 'overdue') return { deadlineTo: date(-1) }
    return {}
  }, [deadlineFilter])

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const result = await listJobs({ page, size: pageSize, search: searchTerm, status, companyId, sortBy, sortDirection: 'desc', ...range })
      setJobs(result.content); setTotal(result.totalElements)
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to load jobs.') } finally { setLoading(false) }
  }, [page, searchTerm, companyId, status, sortBy, range])
  useEffect(() => {
    let active = true
    const run = async () => {
      try {
        const result = await listJobs({ page, size: pageSize, search: searchTerm, status, companyId, sortBy, sortDirection: 'desc', ...range })
        if (active) { setJobs(result.content); setTotal(result.totalElements) }
      } catch (e) { if (active) setError(e instanceof Error ? e.message : 'Unable to load jobs.') }
      finally { if (active) setLoading(false) }
    }
    void run()
    return () => { active = false }
  }, [page, searchTerm, companyId, status, sortBy, range])

  const onSearch = (event: FormEvent) => { event.preventDefault(); setPage(0); setSearchTerm(search.trim()); setSearchParams({ ...(companyId ? { companyId: String(companyId) } : {}), ...(search.trim() ? { search: search.trim() } : {}) }) }
  const selectStatus = (value: ApplicationStatus | '') => { setStatus(value); setPage(0) }

  const updateStatus = async (job: Job, next: ApplicationStatus) => {
    if (next === job.appliedStatus || updatingStatusIds.has(job.id)) return
    setError('')
    setUpdatingStatusIds((current) => new Set(current).add(job.id))
    try {
      const updated = await changeJobStatus(job.id, next)
      if (status && updated.appliedStatus !== status) {
        setJobs((current) => current.filter((item) => item.id !== updated.id))
        setTotal((current) => Math.max(0, current - 1))
        if (jobs.length === 1 && page > 0) setPage((current) => current - 1)
      } else {
        setJobs((current) => current.map((item) => item.id === updated.id ? updated : item))
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to update status.')
    } finally {
      setUpdatingStatusIds((current) => {
        const nextIds = new Set(current)
        nextIds.delete(job.id)
        return nextIds
      })
    }
  }

  const confirmDelete = async () => {
    if (!deleting) return
    setBusy(true); setDeleteError('')
    try { await deleteJob(deleting.id); setDeleting(null); await load() }
    catch (e) { setDeleteError(e instanceof Error ? e.message : 'Unable to delete job.') }
    finally { setBusy(false) }
  }

  const start = total === 0 ? 0 : page * pageSize + 1
  const end = Math.min((page + 1) * pageSize, total)

  return <div className="content-page">
    <section className="page-heading-row"><div><div className="eyebrow">OPPORTUNITIES</div><h1>All Jobs</h1><p className="page-subtitle">{total} {total === 1 ? 'opportunity' : 'opportunities'} · planned, active and completed</p></div><Link to="/jobs/new"><Button><Plus size={17} /> Add job</Button></Link></section>
    <section className="panel jobs-panel">
      <div className="jobs-toolbar">
        <div className="tabs-row" role="tablist" aria-label="Filter jobs by status">{tabs.map((tab) => <button key={tab.label} className={`filter-tab ${status === tab.value ? 'filter-tab-active' : ''}`} onClick={() => selectStatus(tab.value)} role="tab" aria-selected={status === tab.value}>{tab.label}</button>)}</div>
        <div className="jobs-tools"><form className="table-search" onSubmit={onSearch}><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search jobs or companies" aria-label="Search jobs" />{search && <button type="button" aria-label="Clear search" onClick={() => { setSearch(''); setSearchTerm(''); setSearchParams(companyId ? { companyId: String(companyId) } : {}); setPage(0) }}>×</button>}</form>
          <label className="select-wrap"><Filter size={15} /><select aria-label="Filter by status" value={status} onChange={(event) => selectStatus(event.target.value as ApplicationStatus | '')}><option value="">All statuses</option>{statuses.map((value) => <option value={value} key={value}>{statusLabels[value]}</option>)}</select></label>
          <label className="select-wrap"><CalendarDays size={15} /><select aria-label="Filter by deadline" value={deadlineFilter} onChange={(event) => { setDeadlineFilter(event.target.value); setPage(0) }}><option value="">Any deadline</option><option value="week">Next 7 days</option><option value="overdue">Overdue</option></select></label>
          <label className="select-wrap sort-select"><ArrowUpDown size={15} /><select aria-label="Sort jobs" value={sortBy} onChange={(event) => { setSortBy(event.target.value); setPage(0) }}><option value="createdAt">Created date</option><option value="appliedDate">Applied date</option><option value="deadline">Deadline</option><option value="jobTitle">Job title</option><option value="appliedStatus">Status</option></select></label>
        </div>
      </div>
      {error && <div className="inline-error"><span>{error}</span><button onClick={() => void load()}>Retry</button></div>}
      {loading ? <Loading label="Loading applications…" /> : jobs.length === 0 ? <EmptyState title="No jobs match these filters" message="Try a different search, status or deadline filter." action={<Button variant="outline" size="sm" onClick={() => { setSearch(''); setSearchTerm(''); setStatus(''); setDeadlineFilter(''); setSearchParams({}); setPage(0) }}>Clear filters</Button>} /> : <>
        <div className="table-scroll"><table className="jobs-table"><thead><tr><th>Job title</th><th>Company</th><th>Status</th><th>Applied</th><th>Deadline</th><th>Location</th><th aria-label="Actions" /></tr></thead><tbody>{jobs.map((job) => <tr key={job.id} onClick={() => navigate(`/jobs/${job.id}`)} className="job-table-row"><td><span className="job-title-cell">{job.jobTitle}</span><span className="job-meta-mobile">{job.jobType.replace('_', ' ').toLowerCase()}</span></td><td><span className="table-company"><span className="company-avatar company-avatar-small">{job.companyName.slice(0, 1).toUpperCase()}</span>{job.companyName}</span></td><td onClick={(event) => event.stopPropagation()}><select className={`status-select status-${job.appliedStatus.toLowerCase()}`} aria-label={`Change ${job.jobTitle} status`} value={job.appliedStatus} disabled={updatingStatusIds.has(job.id)} onChange={(event) => void updateStatus(job, event.target.value as ApplicationStatus)}>{statuses.map((value) => <option value={value} key={value}>{statusLabels[value]}</option>)}</select></td><td>{formatDate(job.appliedDate)}</td><td><span className={`deadline-cell ${job.deadline && daysUntil(job.deadline) < 0 && !['OFFER', 'ACCEPTED', 'REJECTED', 'WITHDRAWN'].includes(job.appliedStatus) ? 'deadline-overdue' : ''}`}>{deadlineLabel(job)}</span></td><td>{job.location || '—'}</td><td onClick={(event) => event.stopPropagation()}><div className="row-actions"><Link to={`/jobs/${job.id}`} className="icon-button" aria-label={`View ${job.jobTitle}`}><Eye size={16} /></Link><Link to={`/jobs/${job.id}/edit`} className="icon-button" aria-label={`Edit ${job.jobTitle}`}><Pencil size={15} /></Link><button className="icon-button icon-danger" aria-label={`Delete ${job.jobTitle}`} onClick={() => { setDeleteError(''); setDeleting(job) }}><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div>
        <div className="pagination"><span>Showing <strong>{start}–{end}</strong> of <strong>{total}</strong></span><div><Button variant="outline" size="icon" aria-label="Previous page" disabled={page <= 0} onClick={() => setPage((value) => Math.max(0, value - 1))}><ChevronLeft size={17} /></Button><span className="page-number">Page {page + 1} of {Math.max(1, totalPages)}</span><Button variant="outline" size="icon" aria-label="Next page" disabled={page + 1 >= totalPages} onClick={() => setPage((value) => Math.min(totalPages - 1, value + 1))}><ChevronRight size={17} /></Button></div></div>
      </>}
    </section>

    <Dialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)} title="Delete this job?" description="The job and its related records will be permanently removed.">
      {deleteError && <div className="form-error">{deleteError}</div>}
      <div className="dialog-actions"><Button variant="outline" onClick={() => setDeleting(null)} disabled={busy}>Cancel</Button><Button variant="danger" onClick={() => void confirmDelete()} disabled={busy}><Trash2 size={16} />{busy ? 'Deleting…' : 'Delete job'}</Button></div>
    </Dialog>
  </div>
}

export default JobsPage
