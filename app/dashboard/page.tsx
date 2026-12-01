import { redirect } from "next/navigation"
import { Dashboard } from "@/components/dashboard"
import { getCurrentAdmin } from "@/lib/admin"

export const dynamic = "force-dynamic"

export default async function DashboardPage() {
  const admin = await getCurrentAdmin()
  if (!admin) redirect("/login")

  return <Dashboard adminName={admin.name} />
}
