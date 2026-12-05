import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Building2, ExternalLink, MapPin, Pencil, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deleteCompany, getCompany, listAllJobs, updateCompany, type Company, type CompanyInput, type Job } from '../lib/api'
import { companyInitials, deadlineLabel, statusLabels } from '../lib/utils'
import { EmptyState, ErrorState, Loading } from '../components/Feedback'
import { CompanyFormDialog } from '../components/CompanyFormDialog'
import { Button } from '../components/ui/button'
import { Dialog } from '../components/ui/dialog'

function CompanyDetailsPage() {
  const { id: rawId } = useParams()
  const id = Number(rawId)
  const navigate = useNavigate()
  const [company, setCompany] = useState<Company | null>(null)
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    if (!Number.isInteger(id) || id <= 0) { setError('This company ID is invalid.'); setLoading(false); return }
    setLoading(true); setError('')
    try { const [record, jobRows] = await Promise.all([getCompany(id), listAllJobs()]); setCompany(record); setJobs(jobRows.filter((job) => job.companyId === id)) }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to load company.') }
    finally { setLoading(false) }
  }, [id])
  useEffect(() => {
    let active = true
    const run = async () => {
      if (!Number.isInteger(id) || id <= 0) { setError('This company ID is invalid.'); setLoading(false); return }
      try { const [record, jobRows] = await Promise.all([getCompany(id), listAllJobs()]); if (active) { setCompany(record); setJobs(jobRows.filter((job) => job.companyId === id)) } }
      catch (e) { if (active) setError(e instanceof Error ? e.message : 'Unable to load company.') }
      finally { if (active) setLoading(false) }
    }
    void run()
    return () => { active = false }
  }, [id])

  const activeJobs = useMemo(() => jobs.filter((job) => !['OFFER', 'ACCEPTED', 'REJECTED', 'WITHDRAWN'].includes(job.appliedStatus)), [jobs])
  const save = async (input: CompanyInput) => { await updateCompany(id, input); await load() }
  const remove = async () => {
    setBusy(true); setDeleteError('')
    try { await deleteCompany(id); navigate('/companies', { replace: true }) }
    catch (e) { setDeleteError(e instanceof Error ? e.message : 'Unable to delete company.') }
    finally { setBusy(false) }
  }

  if (loading) return <Loading label="Loading company details…" />
  if (error || !company) return <ErrorState message={error || 'Company not found.'} onRetry={() => void load()} />

  return <div className="content-page detail-page">
    <Link to="/companies" className="back-link"><ArrowLeft size={15} /> Companies</Link>
    <section className="company-detail-hero panel"><div className="company-detail-brand"><div className="company-avatar company-avatar-xl company-color-1">{companyInitials(company.companyName)}</div><div><div className="eyebrow">COMPANY PROFILE</div><h1>{company.companyName}</h1><p className="page-subtitle">{[company.industry, company.location].filter(Boolean).join(' · ') || 'Company details'}</p></div></div><div className="detail-actions"><Button variant="outline" onClick={() => setFormOpen(true)}><Pencil size={15} /> Edit company</Button><Link to={`/jobs/new?companyId=${company.id}`}><Button><span>+</span> Add job</Button></Link></div></section>

    <div className="detail-stat-grid"><div className="detail-stat panel"><span>Jobs tracked</span><strong>{jobs.length}</strong><small>Linked opportunities</small></div><div className="detail-stat panel"><span>Active applications</span><strong>{activeJobs.length}</strong><small>Still in progress</small></div><div className="detail-stat panel"><span>Website</span><strong className="detail-stat-link">{company.websiteUrl ? <a href={company.websiteUrl} target="_blank" rel="noreferrer">Visit site <ExternalLink size={14} /></a> : '—'}</strong><small>{company.websiteUrl || 'No website added'}</small></div></div>

    <div className="company-detail-grid"><section className="panel detail-jobs-panel"><div className="panel-heading"><div><h2>Jobs at {company.companyName}</h2><p>{jobs.length} linked opportunities</p></div><Link to={`/jobs?companyId=${id}`} className="panel-link">View all <ArrowRight size={14} /></Link></div>{jobs.length ? <div className="company-job-list">{jobs.map((job) => <Link to={`/jobs/${job.id}`} className="company-job-row" key={job.id}><div className="company-job-icon"><BriefcaseBusiness size={17} /></div><div className="company-job-copy"><strong>{job.jobTitle}</strong><span>{job.location || 'Location not specified'} · {job.workMode.replace('_', ' ').toLowerCase()}</span></div><span className={`status-dot status-dot-${job.appliedStatus.toLowerCase()}`}>{statusLabels[job.appliedStatus]}</span><small>{job.deadline ? deadlineLabel(job) : 'No deadline'}</small><ArrowRight size={15} /></Link>)}</div> : <EmptyState title="No jobs linked yet" message="Add an opportunity and connect it to this company." action={<Link to={`/jobs/new?companyId=${id}`}><Button size="sm"><span>+</span> Add a job</Button></Link>} />}</section>
      <section className="panel company-about-panel"><div className="panel-heading"><div><h2>About</h2><p>Company information</p></div><Building2 className="panel-heading-icon" size={18} /></div><p className="about-text">{company.about || 'No company overview has been added yet.'}</p><div className="company-info-list"><div><span>Industry</span><strong>{company.industry || '—'}</strong></div><div><span>Location</span><strong><MapPin size={14} />{company.location || '—'}</strong></div><div><span>Website</span><strong>{company.websiteUrl ? <a href={company.websiteUrl} target="_blank" rel="noreferrer">{new URL(company.websiteUrl).hostname}<ExternalLink size={13} /></a> : '—'}</strong></div><div><span>Careers page</span><strong>{company.careersUrl ? <a href={company.careersUrl} target="_blank" rel="noreferrer">Open careers page<ExternalLink size={13} /></a> : '—'}</strong></div></div><div className="delete-company-callout"><div><strong>Delete company</strong><span>Blocked while jobs are linked. Remove or move {jobs.length} linked {jobs.length === 1 ? 'job' : 'jobs'} first.</span></div><Button variant="outline" size="sm" onClick={() => { setDeleteError(''); setDeleteOpen(true) }}><Trash2 size={14} /> Delete</Button></div></section></div>
    <CompanyFormDialog key={`${formOpen}-${company.id}`} open={formOpen} onOpenChange={setFormOpen} company={company} knownCompanies={[company]} onSave={save} />
    <Dialog open={deleteOpen} onOpenChange={setDeleteOpen} title="Delete this company?" description="Company records with linked jobs cannot be deleted.">{deleteError && <div className="form-error">{deleteError}</div>}<div className="dialog-actions"><Button variant="outline" onClick={() => setDeleteOpen(false)} disabled={busy}>Cancel</Button><Button variant="danger" onClick={() => void remove()} disabled={busy}><Trash2 size={15} />{busy ? 'Deleting…' : 'Delete company'}</Button></div></Dialog>
  </div>
}

export default CompanyDetailsPage
