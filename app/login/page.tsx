import { redirect } from "next/navigation"
import { getCurrentAdmin } from "@/lib/admin"
import { LoginForm } from "@/components/login-form"

export default async function LoginPage() {
  const admin = await getCurrentAdmin()
  if (admin) redirect("/dashboard")

  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="login-title">
        <a className="auth-back" href="/index.html">← Torna al calendario</a>
        <div className="auth-mark" aria-hidden="true">SF</div>
        <p className="eyebrow">Parrocchia Sacra Famiglia</p>
        <h1 id="login-title">Area riservata</h1>
        <p className="auth-intro">Accedi per aggiornare nominativi e ricorrenze della comunità.</p>
        <LoginForm />
        <p className="auth-footnote">L’accesso è riservato all’indirizzo email amministratore configurato.</p>
      </section>
    </main>
  )
}
