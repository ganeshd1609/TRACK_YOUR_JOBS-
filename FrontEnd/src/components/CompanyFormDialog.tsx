import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Building2 } from 'lucide-react'
import { ApiError, type Company, type CompanyInput } from '../lib/api'
import { Button } from './ui/button'
import { Dialog } from './ui/dialog'

const blank: CompanyInput = { companyName: '', about: '', websiteUrl: '', careersUrl: '', location: '', industry: '' }

export function CompanyFormDialog({ open, onOpenChange, company, onSave, knownCompanies = [] }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  company?: Company | null
  knownCompanies?: Company[]
  onSave: (input: CompanyInput) => Promise<void>
}) {
  const [form, setForm] = useState<CompanyInput>(() => company ? { companyName: company.companyName, about: company.about || '', websiteUrl: company.websiteUrl || '', careersUrl: company.careersUrl || '', location: company.location || '', industry: company.industry || '' } : blank)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const duplicate = useMemo(() => knownCompanies.some((entry) => entry.id !== company?.id && entry.companyName.trim().toLowerCase() === form.companyName.trim().toLowerCase()), [knownCompanies, company?.id, form.companyName])
  const change = (key: keyof CompanyInput, value: string) => setForm((current) => ({ ...current, [key]: value }))
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setError(''); setBusy(true)
    try {
      await onSave({ companyName: form.companyName.trim(), about: form.about || null, websiteUrl: form.websiteUrl || null, careersUrl: form.careersUrl || null, location: form.location || null, industry: form.industry || null })
      onOpenChange(false)
    } catch (e) {
      const apiError = e instanceof ApiError ? e : null
      setError(apiError?.errors ? Object.values(apiError.errors).join(' ') : e instanceof Error ? e.message : 'Unable to save company.')
    } finally { setBusy(false) }
  }

  return <Dialog open={open} onOpenChange={onOpenChange} title={company ? 'Edit company' : 'Add company'} description={company ? 'Keep company details up to date.' : 'Save a company before attaching a job opportunity.'}>
    <form className="form-stack" onSubmit={submit}>
      <Field label="Company name" required><input autoFocus value={form.companyName} onChange={(e) => change('companyName', e.target.value)} required maxLength={255} placeholder="e.g. Acme Systems" /></Field>
      {duplicate && <div className="duplicate-hint"><Building2 size={15} /> A company with this name already exists. Check the existing record before continuing.</div>}
      <div className="form-row"><Field label="Industry"><input value={form.industry || ''} onChange={(e) => change('industry', e.target.value)} maxLength={255} placeholder="Technology" /></Field><Field label="Location"><input value={form.location || ''} onChange={(e) => change('location', e.target.value)} maxLength={255} placeholder="Bengaluru, India" /></Field></div>
      <Field label="About"><textarea value={form.about || ''} onChange={(e) => change('about', e.target.value)} rows={3} placeholder="A short description about the company" /></Field>
      <div className="form-row"><Field label="Website"><input type="url" value={form.websiteUrl || ''} onChange={(e) => change('websiteUrl', e.target.value)} placeholder="https://example.com" /></Field><Field label="Careers page"><input type="url" value={form.careersUrl || ''} onChange={(e) => change('careersUrl', e.target.value)} placeholder="https://example.com/careers" /></Field></div>
      {error && <div className="form-error">{error}</div>}
      <div className="dialog-actions"><Button variant="outline" type="button" onClick={() => onOpenChange(false)} disabled={busy}>Cancel</Button><Button type="submit" disabled={busy}>{busy ? 'Saving…' : company ? 'Save changes' : 'Add company'}</Button></div>
    </form>
  </Dialog>
}

function Field({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return <label className="form-field"><span>{label}{required && <em> *</em>}</span>{children}</label>
}
