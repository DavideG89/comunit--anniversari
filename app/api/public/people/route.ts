import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { parishPeople, user } from "@/lib/db/schema"

export const dynamic = "force-dynamic"

function toLegacyDate(value: string | null, includeYear: boolean) {
  if (!value) return undefined
  const [year, month, day] = value.slice(0, 10).split("-")
  return includeYear ? `${day}/${month}/${year}` : `${day}/${month}`
}

export async function GET() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  if (!adminEmail) return NextResponse.json([])

  const [admin] = await db.select({ id: user.id }).from(user).where(eq(user.email, adminEmail)).limit(1)
  if (!admin) return NextResponse.json([])

  const people = await db.select().from(parishPeople).where(eq(parishPeople.userId, admin.id))
  return NextResponse.json(people.map((person) => ({
    name: person.name,
    birth: toLegacyDate(person.birth, true),
    nameDay: toLegacyDate(person.nameDay, false),
    wedding: toLegacyDate(person.wedding, true),
    vows: toLegacyDate(person.vows, true),
    death: toLegacyDate(person.death, true)
  })))
}
