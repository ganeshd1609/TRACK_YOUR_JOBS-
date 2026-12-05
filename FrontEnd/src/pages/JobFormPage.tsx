import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowLeft, BriefcaseBusiness, Building2, CalendarDays, CircleHelp, Clock3, Link2, Plus, Sparkles, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ApiError, autofillJobListing, createCompany, createJob, getJob, listCompanies, updateJob, type ApplicationStatus, type Company, type InterviewRoundInput, type InterviewRoundStatus, type JobInput, type JobType, type WorkMode } from '../lib/api'
import { statuses, statusLabels } from '../lib/utils'
import { ErrorState, Loading } from '../components/Feedback'
import { Button } from '../components/ui/button'

type FormFields = {
  jobTitle: string; jobDescription: string; appliedStatus: ApplicationStatus; appliedDate: string; deadline: string
  jobUrl: string; applicationUrl: string; companyId: string; location: string; workMode: WorkMode; jobType: JobType
  requiredSkills: string; eligibilityCriteria: string; salaryMin: string; salaryMax: string; source: string; priority: 'LOW' | 'MEDIUM' | 'HIGH'
  interviewRounds: InterviewRoundDraft[]
}

type InterviewRoundDraft = { roundName: string; status: InterviewRoundStatus; scheduledAt: string; durationMinutes: string; meetingUrl: string }

const emptyForm: FormFields = {
  jobTitle: '', jobDescription: '', appliedStatus: 'PLANNED', appliedDate: '', deadline: '', jobUrl: '', applicationUrl: '', companyId: '', location: '', workMode: 'NOT_SPECIFIED', jobType: 'OTHER', requiredSkills: '', eligibilityCriteria: '', salaryMin: '', salaryMax: '', source: '', priority: 'MEDIUM',
  interviewRounds: [],
}

function JobFormPage() {
  const { id: rawId } = useParams()
  const editId = rawId ? Number(rawId) : null
  const [query] = useSearchParams()
  const navigate = useNavigate()
  const [companies, setCompanies] = useState<Company[]>([])
  const [form, setForm] = useState<FormFields>({ ...emptyForm, companyId: query.get('companyId') || '' })
  const [loading, setLoading] = useState(Boolean(editId))
  const [loadingError, setLoadingError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [autofilling, setAutofilling] = useState(false)
  const [autofillMessage, setAutofillMessage] = useState('')

  useEffect(() => {
    let alive = true
    const load = async () => {
      try {
        const companyRows = await listCompanies()
        if (!alive) return
        setCompanies(companyRows)
        if (editId) {
          const job = await getJob(editId)
          if (!alive) return
          setForm({
            jobTitle: job.jobTitle, jobDescription: job.jobDescription || '', appliedStatus: job.appliedStatus,
            appliedDate: job.appliedDate || '', deadline: job.deadline || '', jobUrl: job.jobUrl || '', applicationUrl: job.applicationUrl || '',
            companyId: String(job.companyId), location: job.location || '', workMode: job.workMode, jobType: job.jobType,
            requiredSkills: job.requiredSkills || '', eligibilityCriteria: job.eligibilityCriteria || '', salaryMin: job.salaryMin == null ? '' : String(job.salaryMin),
            salaryMax: job.salaryMax == null ? '' : String(job.salaryMax), source: job.source || '', priority: job.priority,
            interviewRounds: job.interviewRounds.map((round) => ({ roundName: round.roundName, status: round.status, scheduledAt: new Date(round.scheduledAt).toISOString().slice(0, 16), durationMinutes: String(round.durationMinutes), meetingUrl: round.meetingUrl || '' })),
          })
        }
      } catch (e) { if (alive) setLoadingError(e instanceof Error ? e.message : 'Unable to load job form.') }
      finally { if (alive) setLoading(false) }
    }
    void load()
    return () => { alive = false }
  }, [editId])

  const set = (key: Exclude<keyof FormFields, 'interviewRounds'>, value: string) => setForm((current) => ({ ...current, [key]: value }))
  const setInterviewRound = (index: number, key: keyof InterviewRoundDraft, value: string) => setForm((current) => ({
    ...current,
    interviewRounds: current.interviewRounds.map((round, roundIndex) => roundIndex === index ? { ...round, [key]: value } : round),
  }))
  const autofillFromListing = async () => {
    const url = form.jobUrl.trim()
    if (!url) return
    setAutofilling(true)
    setAutofillMessage('')
    try {
      const details = await autofillJobListing(url)
      if (!details.found) {
        setAutofillMessage(details.message || 'Could not find job details at that URL. Try a public job listing link.')
        return
      }

      let matchedCompany = details.companyName
        ? companies.find((company) => company.companyName.trim().toLowerCase() === details.companyName?.trim().toLowerCase())
        : undefined
      let companyWarning = ''
      if (details.companyName && !matchedCompany) {
        try {
          matchedCompany = await createCompany({
            companyName: details.companyName,
            about: null,
            websiteUrl: null,
            careersUrl: null,
            location: details.location,
            industry: null,
          })
          setCompanies((current) => [...current, matchedCompany!].sort((left, right) => left.companyName.localeCompare(right.companyName)))
        } catch {
          const refreshed = await listCompanies().catch(() => companies)
          setCompanies(refreshed)
          matchedCompany = refreshed.find((company) => company.companyName.trim().toLowerCase() === details.companyName?.trim().toLowerCase())
          if (!matchedCompany) companyWarning = `Details were filled, but ${details.companyName} could not be added as a company. Add it before saving.`
        }
      }

      setForm((current) => ({
        ...current,
        jobTitle: details.jobTitle?.trim() || current.jobTitle,
        companyId: matchedCompany ? String(matchedCompany.id) : current.companyId,
        location: details.location?.trim() || current.location,
        jobDescription: details.jobDescription?.trim() || current.jobDescription,
        requiredSkills: details.requiredSkills?.trim() || current.requiredSkills,
        eligibilityCriteria: details.eligibilityCriteria?.trim() || current.eligibilityCriteria,
        salaryMin: details.salaryMin == null ? current.salaryMin : String(details.salaryMin),
        salaryMax: details.salaryMax == null ? current.salaryMax : String(details.salaryMax),
        workMode: details.workMode || current.workMode,
        jobType: details.jobType || current.jobType,
        applicationUrl: details.applicationUrl?.trim() || current.applicationUrl,
      }))
      setAutofillMessage(companyWarning || 'Job details filled. Review the extracted information before saving.')
    } catch (error) {
      setAutofillMessage(error instanceof Error ? error.message : 'Could not read this job listing. Try again.')
    } finally {
      setAutofilling(false)
    }
  }
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setSubmitError(''); setFieldErrors({}); setBusy(true)
    const numberOrNull = (value: string) => value.trim() === '' ? null : Number(value)
    const input: JobInput = {
      jobTitle: form.jobTitle.trim(), jobDescription: form.jobDescription || null, appliedStatus: form.appliedStatus,
      appliedDate: form.appliedDate || null, deadline: form.deadline || null, jobUrl: form.jobUrl || null,
      applicationUrl: form.applicationUrl || null, companyId: Number(form.companyId), location: form.location || null,
      workMode: form.workMode, jobType: form.jobType, requiredSkills: form.requiredSkills || null,
      eligibilityCriteria: form.eligibilityCriteria || null, salaryMin: numberOrNull(form.salaryMin), salaryMax: numberOrNull(form.salaryMax),
      source: form.source || null, priority: form.priority,
      interviewRounds: form.interviewRounds.map((round): InterviewRoundInput => ({
        roundName: round.roundName.trim(), status: round.status,
        scheduledAt: new Date(round.scheduledAt).toISOString(), durationMinutes: Number(round.durationMinutes),
        meetingUrl: round.meetingUrl.trim() || null,
      })),
    }
    try {
      const saved = editId
        ? await updateJob(editId, { jobTitle: input.jobTitle, jobDescription: input.jobDescription, appliedDate: input.appliedDate, deadline: input.deadline, jobUrl: input.jobUrl, applicationUrl: input.applicationUrl, companyId: input.companyId, location: input.location, workMode: input.workMode, jobType: input.jobType, requiredSkills: input.requiredSkills, eligibilityCriteria: input.eligibilityCriteria, salaryMin: input.salaryMin, salaryMax: input.salaryMax, source: input.source, priority: input.priority })
        : await createJob(input)
      navigate(`/jobs/${saved.id}`, { replace: true })
    } catch (e) {
      if (e instanceof ApiError) { setSubmitError(e.message); setFieldErrors(e.errors || {}) }
      else setSubmitError(e instanceof Error ? e.message : 'Unable to save job.')
    } finally { setBusy(false) }
  }

  if (loading) return <Loading label="Loading job details…" />
  if (loadingError) return <ErrorState message={loadingError} onRetry={() => window.location.reload()} />

  return <div className="content-page job-form-page">
    <Link to={editId ? `/jobs/${editId}` : '/jobs'} className="back-link"><ArrowLeft size={15} /> {editId ? 'Job details' : 'All Jobs'} <span>/</span>{editId ? 'Edit job' : 'New job'}</Link>
    <div className="form-page-heading"><div><div className="eyebrow">{editId ? 'KEEP DETAILS CURRENT' : 'SAVE AN OPPORTUNITY'}</div><h1>{editId ? 'Edit job' : 'Add a job'}</h1><p className="page-subtitle">Save an opportunity and keep its details, links and deadline in one place.</p></div><div className="form-page-icon"><BriefcaseBusiness size={22} /></div></div>
    {companies.length === 0 && <div className="empty-company-banner"><Building2 size={18} /><span>Add a company before creating a job.</span><Link to="/companies"><Button variant="outline" size="sm">Add company</Button></Link></div>}
    <form className="job-form" onSubmit={submit}>
      <section className="form-section"><div className="form-section-title"><div className="form-section-icon"><BriefcaseBusiness size={17} /></div><div><h2>Basics</h2><p>Tell us about the role and company.</p></div></div><div className="form-section-fields">
        <Field label="Job title" required error={fieldErrors.jobTitle}><input value={form.jobTitle} onChange={(e) => set('jobTitle', e.target.value)} required maxLength={255} placeholder="e.g. Backend Engineer" /></Field>
        <div className="form-row"><Field label="Company" required error={fieldErrors.companyId}><select value={form.companyId} onChange={(e) => set('companyId', e.target.value)} required><option value="">Choose a company</option>{companies.map((company) => <option key={company.id} value={company.id}>{company.companyName}</option>)}</select></Field><Field label="Location"><input value={form.location} onChange={(e) => set('location', e.target.value)} maxLength={255} placeholder="Bengaluru, Karnataka" /></Field></div>
        <div className="form-row"><Field label="Work mode"><select value={form.workMode} onChange={(e) => set('workMode', e.target.value)}><option value="NOT_SPECIFIED">Not specified</option><option value="ONSITE">Onsite</option><option value="HYBRID">Hybrid</option><option value="REMOTE">Remote</option></select></Field><Field label="Job type"><select value={form.jobType} onChange={(e) => set('jobType', e.target.value)}><option value="OTHER">Other</option><option value="FULL_TIME">Full time</option><option value="INTERNSHIP">Internship</option><option value="CONTRACT">Contract</option><option value="PART_TIME">Part time</option></select></Field></div>
      </div></section>

      <section className="form-section"><div className="form-section-title"><div className="form-section-icon"><CalendarDays size={17} /></div><div><h2>Dates and links</h2><p>Keep important dates and source links together.</p></div></div><div className="form-section-fields">
        <div className="form-row"><Field label="Application deadline"><input type="date" value={form.deadline} onChange={(e) => set('deadline', e.target.value)} /></Field><Field label="Applied date"><input type="date" value={form.appliedDate} onChange={(e) => set('appliedDate', e.target.value)} max={new Date().toISOString().slice(0, 10)} /></Field></div>
        <Field label="Job listing URL" error={fieldErrors.jobUrl}><div className="job-listing-autofill-row"><div className="input-with-icon"><Link2 size={16} /><input type="url" value={form.jobUrl} onChange={(e) => { set('jobUrl', e.target.value); setAutofillMessage('') }} placeholder="https://www.linkedin.com/jobs/view/..." /></div><Button type="button" variant="outline" disabled={autofilling || !form.jobUrl.trim()} onClick={autofillFromListing}><Sparkles size={14} />{autofilling ? 'Reading…' : 'Auto-fill'}</Button></div></Field>
        <Field label="Application URL" error={fieldErrors.applicationUrl}><div className="input-with-icon"><Link2 size={16} /><input type="url" value={form.applicationUrl} onChange={(e) => set('applicationUrl', e.target.value)} placeholder="https://company.com/careers/apply" /></div></Field>
        <Field label="Source"><input value={form.source} onChange={(e) => set('source', e.target.value)} maxLength={100} placeholder="LinkedIn, referral, company website…" /></Field>
        <div className="ai-hint"><Sparkles size={16} /><span>Auto-fill reads public job listings. Salary is stored in INR per year when it can be identified. Review every field before saving.</span><CircleHelp size={15} /></div>
        {autofillMessage && <p className={`autofill-message ${autofillMessage.startsWith('Job details filled') ? 'autofill-message-success' : ''}`} role="status">{autofillMessage}</p>}
      </div></section>

      {!editId && <section className="form-section"><div className="form-section-title"><div className="form-section-icon"><Clock3 size={17} /></div><div><h2>Interview rounds</h2><p>Optionally add scheduled rounds with their status, meeting time, duration, and join link.</p></div><Button type="button" variant="outline" size="sm" onClick={() => setForm((current) => ({ ...current, interviewRounds: [...current.interviewRounds, { roundName: '', status: 'SCHEDULED', scheduledAt: '', durationMinutes: '60', meetingUrl: '' }] }))}><Plus size={15} /> Add round</Button></div>
        {form.interviewRounds.length > 0 && <div className="form-section-fields interview-round-fields">{form.interviewRounds.map((round, index) => <div className="form-row interview-round-row" key={index}>
          <Field label="Round name" required><input value={round.roundName} onChange={(event) => setInterviewRound(index, 'roundName', event.target.value)} required maxLength={255} placeholder="e.g. Technical interview" /></Field>
          <Field label="Status" required><select value={round.status} onChange={(event) => setInterviewRound(index, 'status', event.target.value)}><option value="SCHEDULED">Scheduled</option><option value="COMPLETED">Completed</option><option value="CANCELLED">Cancelled</option><option value="RESCHEDULED">Rescheduled</option></select></Field>
          <Field label="Date and time" required><input type="datetime-local" value={round.scheduledAt} onChange={(event) => setInterviewRound(index, 'scheduledAt', event.target.value)} required /></Field>
          <Field label="Duration (minutes)" required><input type="number" min="1" max="1440" step="1" value={round.durationMinutes} onChange={(event) => setInterviewRound(index, 'durationMinutes', event.target.value)} required /></Field>
          <Field label="Meeting URL (optional)"><input type="url" value={round.meetingUrl} onChange={(event) => setInterviewRound(index, 'meetingUrl', event.target.value)} placeholder="https://meet.example.com/..." /></Field>
          <Button type="button" variant="ghost" size="icon" aria-label={`Remove interview round ${index + 1}`} onClick={() => setForm((current) => ({ ...current, interviewRounds: current.interviewRounds.filter((_, roundIndex) => roundIndex !== index) }))}><Trash2 size={16} /></Button>
        </div>)}</div>}
      </section>}

      <section className="form-section"><div className="form-section-title"><div className="form-section-icon"><FileIcon /></div><div><h2>Description and skills</h2><p>Save the original listing details for future reference.</p></div></div><div className="form-section-fields">
        <Field label="Job description"><textarea rows={6} value={form.jobDescription} onChange={(e) => set('jobDescription', e.target.value)} placeholder="Paste the job description here…" /></Field>
        <Field label="Required skills"><textarea rows={3} value={form.requiredSkills} onChange={(e) => set('requiredSkills', e.target.value)} placeholder="Java, Spring Boot, MySQL…" /><small className="field-help">Separate skills with commas.</small></Field>
        <Field label="Eligibility criteria"><textarea rows={2} value={form.eligibilityCriteria} onChange={(e) => set('eligibilityCriteria', e.target.value)} placeholder="Experience, education or work authorization requirements…" /></Field>
      </div></section>

      <section className="form-section"><div className="form-section-title"><div className="form-section-icon"><Sparkles size={17} /></div><div><h2>Status and compensation</h2><p>Track where this application stands.</p></div></div><div className="form-section-fields">
        {!editId && <Field label="Application status"><select value={form.appliedStatus} onChange={(e) => set('appliedStatus', e.target.value)}>{statuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}</select></Field>}
        <Field label="Priority"><div className="priority-options">{(['LOW', 'MEDIUM', 'HIGH'] as const).map((priority) => <button type="button" key={priority} className={`priority-option ${form.priority === priority ? 'priority-option-active' : ''}`} onClick={() => set('priority', priority)}><span className={`priority-dot priority-${priority.toLowerCase()}`} />{priority.charAt(0) + priority.slice(1).toLowerCase()}</button>)}</div></Field>
        <div className="form-row salary-row"><Field label="Minimum salary (INR / year)" error={fieldErrors.salaryMin}><input type="number" min="0" step="1000" value={form.salaryMin} onChange={(e) => set('salaryMin', e.target.value)} placeholder="e.g. 1,200,000" /></Field><Field label="Maximum salary (INR / year)" error={fieldErrors.salaryMax}><input type="number" min="0" step="1000" value={form.salaryMax} onChange={(e) => set('salaryMax', e.target.value)} placeholder="e.g. 1,800,000" /></Field></div>
        <div className="salary-note"><CircleHelp size={14} /> Annual compensation in Indian rupees.</div>
      </div></section>

      {submitError && <div className="form-error form-error-large">{submitError}{Object.entries(fieldErrors).length > 0 && <ul>{Object.entries(fieldErrors).map(([key, value]) => <li key={key}><strong>{key}:</strong> {value}</li>)}</ul>}</div>}
      <div className="form-footer"><Link to={editId ? `/jobs/${editId}` : '/jobs'}><Button variant="ghost" type="button">Cancel</Button></Link><div><span className="save-hint">You can update these details later.</span><Button type="submit" disabled={busy || companies.length === 0}>{busy ? 'Saving…' : editId ? 'Save changes' : 'Save job'}</Button></div></div>
    </form>
  </div>
}

function Field({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: ReactNode }) {
  return <label className={`form-field ${error ? 'field-invalid' : ''}`}><span>{label}{required && <em> *</em>}</span>{children}{error && <small className="field-error">{error}</small>}</label>
}
function FileIcon() { return <BriefcaseBusiness size={17} /> }
export default JobFormPage
