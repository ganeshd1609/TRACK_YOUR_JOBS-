import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowRight, Building2, Globe2, Plus, Search, Users } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { createCompany, listAllJobs, listCompanies, updateCompany, type Company, type CompanyInput, type Job } from '../lib/api'
import { companyInitials } from '../lib/utils'
import { EmptyState, ErrorState, Loading } from '../components/Feedback'
import { CompanyFormDialog } from '../components/CompanyFormDialog'
import { Button } from '../components/ui/button'

function CompaniesPage() {
  const navigate = useNavigate()
  const [companies, setCompanies] = useState<Company[]>([])
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [industry, setIndustry] = useState('All')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Company | null>(null)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try { const [companyRows, jobRows] = await Promise.all([listCompanies(), listAllJobs()]); setCompanies(companyRows); setJobs(jobRows) }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to load companies.') }
    finally { setLoading(false) }
  }, [])
  useEffect(() => {
    let active = true
    const run = async () => {
      try { const [companyRows, jobRows] = await Promise.all([listCompanies(), listAllJobs()]); if (active) { setCompanies(companyRows); setJobs(jobRows) } }
      catch (e) { if (active) setError(e instanceof Error ? e.message : 'Unable to load companies.') }
      finally { if (active) setLoading(false) }
    }
    void run()
    return () => { active = false }
  }, [])

  const industries = useMemo(() => ['All', ...Array.from(new Set(companies.map((company) => company.industry).filter((value): value is string => !!value))).sort()], [companies])
  const filtered = useMemo(() => companies.filter((company) => {
    const query = search.trim().toLowerCase()
    return (!query || `${company.companyName} ${company.about || ''} ${company.location || ''} ${company.industry || ''}`.toLowerCase().includes(query))
      && (industry === 'All' || company.industry === industry)
  }), [companies, search, industry])

  const saveCompany = async (input: CompanyInput) => {
    if (editing) await updateCompany(editing.id, input)
    else await createCompany(input)
    setFormOpen(false); setEditing(null); await load()
  }

  if (loading) return <Loading label="Loading companies…" />
  if (error) return <ErrorState message={error} onRetry={() => void load()} />

  return <div className="content-page">
    <section className="page-heading-row"><div><div className="eyebrow">YOUR NETWORK</div><h1>Companies</h1><p className="page-subtitle">{companies.length} {companies.length === 1 ? 'company' : 'companies'} · {jobs.length} linked {jobs.length === 1 ? 'opportunity' : 'opportunities'}</p></div><Button onClick={() => { setEditing(null); setFormOpen(true) }}><Plus size={17} /> Add company</Button></section>
    <section className="panel companies-panel">
      <div className="company-toolbar"><form className="table-search company-search" onSubmit={(event) => event.preventDefault()}><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Filter companies…" aria-label="Filter companies" /></form><div className="category-tabs" role="tablist" aria-label="Filter by industry">{industries.map((item) => <button className={`filter-tab ${industry === item ? 'filter-tab-active' : ''}`} key={item} onClick={() => setIndustry(item)} role="tab" aria-selected={industry === item}>{item}</button>)}</div></div>
      {filtered.length ? <div className="company-grid">{filtered.map((company, index) => {
        const linkedJobs = jobs.filter((job) => job.companyId === company.id)
        const activeJobs = linkedJobs.filter((job) => !['OFFER', 'ACCEPTED', 'REJECTED', 'WITHDRAWN'].includes(job.appliedStatus)).length
        return <article className="company-card" key={company.id}>
          <div className="company-card-top"><div className={`company-avatar company-avatar-large company-color-${index % 5}`}>{companyInitials(company.companyName)}</div><span className="company-active-count"><span className="green-indicator" />{activeJobs ? 'Active' : 'Saved'}</span></div>
          <h2>{company.companyName}</h2><p className="company-meta">{[company.industry, company.location].filter(Boolean).join(' · ') || 'Company details'}</p>
          <p className="company-about">{company.about || 'Add a short company overview to keep your research in one place.'}</p>
          <div className="company-card-footer"><span><BriefcaseIcon />{linkedJobs.length} {linkedJobs.length === 1 ? 'job' : 'jobs'}</span>{company.websiteUrl && <a href={company.websiteUrl} target="_blank" rel="noreferrer" aria-label={`Visit ${company.companyName} website`}><Globe2 size={15} /></a>}<button className="company-open" onClick={() => navigate(`/companies/${company.id}`)}>Open <ArrowRight size={14} /></button></div>
        </article>
      })}</div> : <EmptyState title={companies.length ? 'No companies found' : 'Build your company list'} message={companies.length ? 'Try a different name or industry.' : 'Keep company details together and connect them to your job applications.'} action={companies.length ? <Button variant="outline" size="sm" onClick={() => { setSearch(''); setIndustry('All') }}>Clear filters</Button> : <Button onClick={() => setFormOpen(true)}><Plus size={16} /> Add company</Button>} />}
    </section>
    <CompanyFormDialog key={formOpen ? String(editing?.id ?? 'new') : 'closed'} open={formOpen} onOpenChange={setFormOpen} company={editing} knownCompanies={companies} onSave={saveCompany} />
    <div className="company-edit-access" aria-hidden="true">{companies.length > 0 && <span><Users size={14} /> Open a company to edit details or manage its jobs.</span>}</div>
  </div>
}

function BriefcaseIcon() { return <Building2 size={14} /> }
export default CompaniesPage
