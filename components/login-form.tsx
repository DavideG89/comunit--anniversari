"use client"

import { FormEvent, useState } from "react"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"

export function LoginForm() {
  const router = useRouter()
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in")
  const [email, setEmail] = useState("")
  const [name, setName] = useState("")
  const [password, setPassword] = useState("")
  const [setupToken, setSetupToken] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setBusy(true)

    try {
      if (mode === "sign-in") {
        const result = await authClient.signIn.email({ email, password })
        if (result.error) {
          setError("Email o password non corretti.")
          return
        }
      } else {
        const response = await fetch("/api/auth/sign-up/email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, name: name.trim(), setupToken })
        })
        const result = await response.json().catch(() => ({}))
        if (!response.ok) {
          setError(result.error?.message || "Impossibile creare l’accesso. Verifica il codice, l’email autorizzata e la password (almeno 12 caratteri).")
          return
        }
      }

      router.replace("/dashboard")
      router.refresh()
    } catch {
      setError("Non è stato possibile completare l’accesso. Riprova tra poco.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="auth-switch" role="tablist" aria-label="Tipo di accesso">
        <button type="button" role="tab" aria-selected={mode === "sign-in"} className={mode === "sign-in" ? "selected" : ""} onClick={() => { setMode("sign-in"); setError("") }}>Accedi</button>
        <button type="button" role="tab" aria-selected={mode === "sign-up"} className={mode === "sign-up" ? "selected" : ""} onClick={() => { setMode("sign-up"); setError("") }}>Primo accesso</button>
      </div>
      <form className="auth-form" onSubmit={submit}>
        {mode === "sign-up" && <>
          <label>Codice di primo accesso<input type="password" autoComplete="off" value={setupToken} onChange={(event) => setSetupToken(event.target.value)} required /></label>
          <label>Nome amministratore<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required /></label>
        </>}
        <label>Email<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
        <label>Password<input type="password" autoComplete={mode === "sign-in" ? "current-password" : "new-password"} minLength={mode === "sign-up" ? 12 : 1} value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary-button auth-submit" type="submit" disabled={busy}>
          {busy ? "Un momento…" : mode === "sign-in" ? "Entra nell’area riservata" : "Crea accesso amministratore"}
        </button>
      </form>
    </>
  )
}
