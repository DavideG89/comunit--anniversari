import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { z } from "zod"
import { getAdminUser } from "@/lib/admin"
import { db } from "@/lib/db"
import { parishPeople } from "@/lib/db/schema"
import { seedInitialPeople } from "@/lib/seed"

export const dynamic = "force-dynamic"

const personInput = z.object({
  name: z.string().trim().min(1).max(140),
  birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  nameDay: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  wedding: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  vows: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  death: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable()
})

export async function GET(request: Request) {
  const admin = await getAdminUser(request.headers)
  if (!admin) return NextResponse.json({ error: "Accesso non autorizzato." }, { status: 401 })

  let people = await db.select().from(parishPeople).where(eq(parishPeople.userId, admin.id))
  if (people.length === 0) {
    await seedInitialPeople(admin.id)
    people = await db.select().from(parishPeople).where(eq(parishPeople.userId, admin.id))
  }

  return NextResponse.json(people)
}

export async function POST(request: Request) {
  const admin = await getAdminUser(request.headers)
  if (!admin) return NextResponse.json({ error: "Accesso non autorizzato." }, { status: 401 })

  const parsed = personInput.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: "Controlla i campi inseriti." }, { status: 400 })

  const [person] = await db.insert(parishPeople).values({ ...parsed.data, userId: admin.id }).returning()
  return NextResponse.json(person, { status: 201 })
}
