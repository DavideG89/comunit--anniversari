import { NextResponse } from "next/server"
import { and, eq } from "drizzle-orm"
import { z } from "zod"
import { getAdminUser } from "@/lib/admin"
import { db } from "@/lib/db"
import { parishPeople } from "@/lib/db/schema"

const personInput = z.object({
  name: z.string().trim().min(1).max(140),
  birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  nameDay: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  wedding: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  vows: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  death: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable()
})

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const admin = await getAdminUser(request.headers)
  if (!admin) return NextResponse.json({ error: "Accesso non autorizzato." }, { status: 401 })

  const { id } = await context.params
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Nominativo non trovato." }, { status: 404 })

  const parsed = personInput.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: "Controlla i campi inseriti." }, { status: 400 })

  const [person] = await db.update(parishPeople)
    .set(parsed.data)
    .where(and(eq(parishPeople.id, id), eq(parishPeople.userId, admin.id)))
    .returning()

  if (!person) return NextResponse.json({ error: "Nominativo non trovato." }, { status: 404 })
  return NextResponse.json(person)
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const admin = await getAdminUser(request.headers)
  if (!admin) return NextResponse.json({ error: "Accesso non autorizzato." }, { status: 401 })

  const { id } = await context.params
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Nominativo non trovato." }, { status: 404 })

  const [person] = await db.delete(parishPeople)
    .where(and(eq(parishPeople.id, id), eq(parishPeople.userId, admin.id)))
    .returning({ id: parishPeople.id })

  if (!person) return NextResponse.json({ error: "Nominativo non trovato." }, { status: 404 })
  return new Response(null, { status: 204 })
}
