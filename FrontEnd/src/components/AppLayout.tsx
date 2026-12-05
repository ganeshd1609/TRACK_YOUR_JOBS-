
import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { ArrowUpRight, BriefcaseBusiness, Moon, Search, Sun } from 'lucide-react'
import { Button } from './ui/button'
import { listJobs, type Job } from '../lib/api'

const mainNav = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/jobs', label: 'All Jobs' },
  { to: '/companies', label: 'Companies' },
  { to: '/interviews', label: 'Interviews' },
  { to: '/calendar', label: 'Calendar' },
  { to: '/notes', label: 'Notes' },
  { to: '/cover-letters', label: 'Cover Letters' },
  { to: '/reports', label: 'Reports' },
  { to: '/profile', label: 'Profile' },
  { to: '/settings', label: 'Settings' },
]

export function AppLayout() {
  const [darkMode, setDarkMode] = useState(false)
  const [search, setSearch] = useState('')
  const [suggestions, setSuggestions] = useState<Job[]>([])
  const [searchOpen, setSearchOpen] = useState(false)
  const [activeSuggestion, setActiveSuggestion] = useState(-1)
  const [suggestionsLoading, setSuggestionsLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const query = search.trim()
    if (query.length < 2) {
      setSuggestions([])
      setSuggestionsLoading(false)
      return
    }

    let current = true
    const timeout = window.setTimeout(async () => {
      setSuggestionsLoading(true)
      try {
        const result = await listJobs({ search: query, page: 0, size: 6 })
        if (current) setSuggestions(result.content)
      } catch {
        if (current) setSuggestions([])
      } finally {
        if (current) setSuggestionsLoading(false)
      }
    }, 200)

    return () => {
      current = false
      window.clearTimeout(timeout)
    }
  }, [search])

  const submitSearch = (event: FormEvent) => {
    event.preventDefault()
    if (activeSuggestion >= 0 && suggestions[activeSuggestion]) {
      navigate(`/jobs/${suggestions[activeSuggestion].id}`)
      setSearchOpen(false)
      return
    }
    setSearchOpen(false)
    navigate(`/jobs${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''}`)
  }

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setSearchOpen(false)
      setActiveSuggestion(-1)
      return
    }
    if (event.key === 'ArrowDown' && suggestions.length) {
      event.preventDefault()
      setSearchOpen(true)
      setActiveSuggestion((current) => (current + 1) % suggestions.length)
    }
    if (event.key === 'ArrowUp' && suggestions.length) {
      event.preventDefault()
      setSearchOpen(true)
      setActiveSuggestion((current) => current <= 0 ? suggestions.length - 1 : current - 1)
    }
  }

  const openJob = (job: Job) => {
    navigate(`/jobs/${job.id}`)
    setSearchOpen(false)
    setActiveSuggestion(-1)
  }

  return (
    <div className={`app-shell ${darkMode ? 'theme-dark' : ''}`}>
      <div className="workspace">
        <header className="topbar">
          <Link to="/" className="topbar-brand"><span className="brand-mark">T</span><span>Track My Career</span></Link>
          <nav className="top-nav-links" aria-label="Primary navigation">
            {mainNav.map(({ to, label, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `top-nav-link ${isActive ? 'top-nav-link-active' : ''}`}>{label}</NavLink>)}
          </nav>
          <div className="global-search-wrap">
            <form className="global-search" onSubmit={submitSearch} role="search"><Search size={17} /><input value={search} onChange={(event) => { setSearch(event.target.value); setActiveSuggestion(-1); setSearchOpen(true) }} onFocus={() => setSearchOpen(true)} onBlur={() => window.setTimeout(() => setSearchOpen(false), 120)} onKeyDown={handleSearchKeyDown} placeholder="Search jobs, companies…" aria-label="Search jobs and companies" aria-autocomplete="list" aria-expanded={searchOpen && search.trim().length >= 2} aria-controls="global-search-suggestions" role="combobox" /><kbd>⌘ K</kbd></form>
            {searchOpen && search.trim().length >= 2 && <div className="search-suggestions" id="global-search-suggestions" role="listbox" aria-label="Job suggestions">
              {suggestionsLoading ? <div className="search-suggestions-empty">Searching jobs…</div> : suggestions.length ? <>
                {suggestions.map((job, index) => <button type="button" role="option" aria-selected={activeSuggestion === index} className={`search-suggestion ${activeSuggestion === index ? 'search-suggestion-active' : ''}`} key={job.id} onMouseDown={(event) => event.preventDefault()} onMouseEnter={() => setActiveSuggestion(index)} onClick={() => openJob(job)}>
                  <span className="search-suggestion-icon"><BriefcaseBusiness size={15} /></span><span className="search-suggestion-copy"><strong>{job.jobTitle}</strong><small>{job.companyName}{job.location ? ` · ${job.location}` : ''}</small></span><ArrowUpRight size={14} className="search-suggestion-arrow" />
                </button>)}
                <button type="button" className="search-suggestions-all" onMouseDown={(event) => event.preventDefault()} onClick={() => { setSearchOpen(false); navigate(`/jobs?search=${encodeURIComponent(search.trim())}`) }}>See all matching jobs <ArrowUpRight size={13} /></button>
              </> : <div className="search-suggestions-empty">No matching jobs found.</div>}
            </div>}
          </div>
          <Button variant="ghost" size="sm" className="theme-toggle" aria-label="Toggle color theme" onClick={() => setDarkMode((value) => !value)}>{darkMode ? <Sun size={16} /> : <Moon size={16} />}<span className="theme-toggle-label">{darkMode ? 'Light' : 'Dark'}</span></Button>
          <Button size="sm" className="topbar-add" onClick={() => navigate('/jobs/new')}><span>+</span> New application</Button>
        </header>
        <main className="page-content"><Outlet context={{ darkMode, setDarkMode }} /></main>
      </div>
    </div>
  )
}
