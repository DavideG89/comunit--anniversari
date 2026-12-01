import { headers } from "next/headers"
import { auth } from "@/lib/auth"

export async function getAdminUser(requestHeaders: Headers) {
  const session = await auth.api.getSession({ headers: requestHeaders })
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()

  if (!session?.user || !adminEmail || session.user.email.trim().toLowerCase() !== adminEmail) {
    return null
  }

  return session.user
}

export async function getCurrentAdmin() {
  return getAdminUser(await headers())
}
