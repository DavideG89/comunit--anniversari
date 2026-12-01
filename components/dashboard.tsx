"use client"

import { FormEvent, useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"
import { CalendarDays, CirclePlus, LogOut, Pencil, Search, Sparkles, Trash2, Users, X } from "lucide-react"

type Person = {
  id: string
  name: string
  birth: string | null
  nameDay: string | null
  wedding: string | null
  vows: string | null
  death: string | null
}

type PersonForm = Omit<Person, "id">
type EventKey = "birth" | "nameDay" | "wedding" | "vows" | "death"

const emptyPerson: PersonForm = { name: "", birth: null, nameDay: null, wedding: null, vows: null, death: null }
const events: { key: EventKey; label: string; short: string }[] = [
  { key: "birth", label: "Compleanno", short: "Compleanno" },
  { key: "nameDay", label: "Onomastico", short: "Onomastico" },
  { key: "wedding", label: "Anniversario di nozze", short: "Nozze" },
  { key: "vows", label: "Anniversario dei voti", short: "Voti" },
  { key: "death", label: "Salita al Padre", short: "Memoria" }
]

function dateLabel(value: string | null) {
  if (!value) return null
  const [year, month, day] = value.slice(0, 10).split("-")
  return `${day}/${month}${year !== "2000" ? `/${year}` : ""}`
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()
}

export function Dashboard({ adminName }: { adminName: string }) {
  const router = useRouter()
  const [people, setPeople] = useState<Person[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Person | null>(null)
  const [form, setForm] = useState<PersonForm>(emptyPerson)
  const [saving, setSaving] = useState(false)

  async function loadPeople() {
    setLoading(true)
    setError("")
    try {
      const response = await fetch("/api/admin/people", { cache: "no-store" })
      if (response.status === 401) {
        router.replace("/login")
        return
      }
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "Non è stato possibile caricare i nominativi.")
      setPeople(result)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Errore di connessione.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void loadPeople() }, [])

  const filteredPeople = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("it")
    return people
      .filter((person) => person.name.toLocaleLowerCase("it").includes(query))
      .sort((a, b) => a.name.localeCompare(b.name, "it"))
  }, [people, search])

  const eventCount = people.reduce((total, person) => total + events.filter(({ key }) => Boolean(person[key])).length, 0)

  function openCreate() {
    setEditing(null)
    setForm(emptyPerson)
    setModalOpen(true)
    setError("")
  }

  function openEdit(person: Person) {
    setEditing(person)
    setForm({ name: person.name, birth: person.birth, nameDay: person.nameDay, wedding: person.wedding, vows: person.vows, death: person.death })
    setModalOpen(true)
    setError("")
  }

  async function savePerson(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError("")
    setNotice("")
    const payload = {
      ...form,
      name: form.name.trim(),
      birth: form.birth || null,
      nameDay: form.nameDay || null,
      wedding: form.wedding || null,
      vows: form.vows || null,
      death: form.death || null
    }

    try {
      const response = await fetch(editing ? `/api/admin/people/${editing.id}` : "/api/admin/people", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.error || "Salvataggio non riuscito.")
      setModalOpen(false)
      setNotice(editing ? "Scheda aggiornata." : "Nominativo aggiunto.")
      await loadPeople()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Errore di connessione.")
    } finally {
      setSaving(false)
    }
  }

  async function deletePerson(person: Person) {
    if (!window.confirm(`Eliminare ${person.name} e tutte le sue ricorrenze?`)) return
    setError("")
    setNotice("")
    try {
      const response = await fetch(`/api/admin/people/${person.id}`, { method: "DELETE" })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.error || "Eliminazione non riuscita.")
      setNotice("Nominativo eliminato.")
      await loadPeople()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Errore di connessione.")
    }
  }

  async function logout() {
    await authClient.signOut()
    router.replace("/login")
    router.refresh()
  }

  return (
    <main className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <a className="dashboard-brand" href="/index.html" aria-label="Parrocchia Sacra Famiglia, calendario">
          <span className="brand-monogram">SF</span>
          <span><strong>Sacra Famiglia</strong><small>Prima Comunità</small></span>
        </a>
        <div className="sidebar-label">GESTIONE</div>
        <a className="sidebar-link active" href="#nominativi"><Users size={17} strokeWidth={1.8} /> Nominativi</a>
        <a className="sidebar-link" href="/index.html"><CalendarDays size={17} strokeWidth={1.8} /> Calendario pubblico</a>
        <div className="sidebar-bottom">
          <div className="admin-profile"><span className="profile-avatar">{initials(adminName || "Admin")}</span><span><strong>{adminName || "Amministratore"}</strong><small>Accesso amministratore</small></span></div>
        </div>
      </aside>

      <section className="dashboard-main" id="nominativi">
        <header className="dashboard-topbar">
          <div className="breadcrumb">Area riservata <span>/</span> Nominativi</div>
          <div className="dashboard-topbar-actions">
            <a className="public-link" href="/index.html"><CalendarDays size={16} /> Apri calendario</a>
            <button type="button" className="logout-button" onClick={logout}><LogOut size={16} /> Esci dall’area</button>
          </div>
        </header>

        <div className="dashboard-content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">ARCHIVIO DELLA COMUNITÀ</p>
              <h1>Nominativi e ricorrenze</h1>
              <p className="heading-subtitle">Tieni aggiornate le date importanti della comunità.</p>
            </div>
            <button className="primary-button add-button" onClick={openCreate}><CirclePlus size={17} /> Aggiungi nominativo</button>
          </div>

          <div className="stats-grid" aria-label="Riepilogo archivio">
            <article className="stat-card"><span className="stat-icon"><Users size={18} /></span><div><span className="stat-label">Nominativi</span><strong>{loading ? "—" : people.length}</strong><small>persone e famiglie</small></div></article>
            <article className="stat-card"><span className="stat-icon warm"><CalendarDays size={18} /></span><div><span className="stat-label">Ricorrenze</span><strong>{loading ? "—" : eventCount}</strong><small>date registrate</small></div></article>
            <article className="stat-card stat-note"><span className="note-mark" aria-hidden="true"><Sparkles size={16} /></span><div><span className="stat-label">Archivio condiviso</span><strong>Un ricordo alla volta</strong><small>Le modifiche aggiornano il calendario pubblico.</small></div></article>
          </div>

          <section className="people-panel" aria-labelledby="people-title">
            <div className="panel-heading">
              <div><h2 id="people-title">Tutte le schede</h2><p>{loading ? "Caricamento archivio…" : `${filteredPeople.length} ${filteredPeople.length === 1 ? "nominativo" : "nominativi"}`}</p></div>
              <label className="search-field"><Search size={17} aria-hidden="true" /><span className="sr-only">Cerca nominativo</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cerca per nome…" /></label>
            </div>

            {error && <p className="notice error-notice" role="alert">{error}</p>}
            {notice && <p className="notice success-notice" role="status">{notice}</p>}

            <div className="people-table" role="table" aria-label="Nominativi e ricorrenze">
              <div className="table-head" role="row"><span role="columnheader">NOMINATIVO</span><span role="columnheader">DATE REGISTRATE</span><span role="columnheader" className="actions-heading">AZIONI</span></div>
              {loading ? <div className="table-message" role="status">Caricamento dei nominativi…</div> : filteredPeople.length === 0 ? <div className="table-message">{search ? "Nessun risultato: prova un altro nome." : "L’archivio è vuoto. Aggiungi il primo nominativo."}</div> : filteredPeople.map((person) => {
                const personEvents = events.filter(({ key }) => person[key])
                return (
                  <div className="person-row" role="row" key={person.id}>
                    <div className="person-identity" role="cell"><span className="person-avatar">{initials(person.name)}</span><span><strong>{person.name}</strong><small>{personEvents.length} {personEvents.length === 1 ? "ricorrenza" : "ricorrenze"}</small></span></div>
                    <div className="date-chips" role="cell">{personEvents.slice(0, 3).map(({ key, short }) => <span className={`date-chip chip-${key}`} key={key}><span>{short}</span>{dateLabel(person[key])}</span>)}{personEvents.length > 3 && <span className="more-dates">+{personEvents.length - 3}</span>}{personEvents.length === 0 && <span className="no-dates">Nessuna data</span>}</div>
                    <div className="row-actions" role="cell"><button className="icon-button" onClick={() => openEdit(person)} aria-label={`Modifica ${person.name}`} title="Modifica"><Pencil size={16} /></button><button className="icon-button danger" onClick={() => void deletePerson(person)} aria-label={`Elimina ${person.name}`} title="Elimina"><Trash2 size={16} /></button></div>
                  </div>
                )
              })}
            </div>
            <p className="panel-footnote">Le date con anno indicano una data completa; per le ricorrenze annuali si ripetono giorno e mese.</p>
          </section>
        </div>
      </section>

      {modalOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false) }}>
        <section className="person-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div className="modal-header"><div><p className="eyebrow">SCHEDA ANAGRAFICA</p><h2 id="modal-title">{editing ? "Modifica nominativo" : "Nuovo nominativo"}</h2><p>Inserisci il nome e le date da ricordare.</p></div><button className="icon-button" onClick={() => setModalOpen(false)} aria-label="Chiudi finestra"><X size={19} /></button></div>
          <form className="person-form" onSubmit={savePerson}>
            <label className="name-field">Nome e cognome<input autoFocus maxLength={140} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Es. Mario Rossi" required /></label>
            <div className="date-fields">
              {events.map(({ key, label }) => <label key={key}>{label}<input type="date" value={form[key] ?? ""} onChange={(event) => setForm({ ...form, [key]: event.target.value || null })} /></label>)}
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModalOpen(false)}>Annulla</button><button type="submit" className="primary-button" disabled={saving}>{saving ? "Salvataggio…" : editing ? "Salva modifiche" : "Aggiungi alla lista"}</button></div>
          </form>
        </section>
      </div>}
    </main>
  )
}
