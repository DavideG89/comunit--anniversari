import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { runInNewContext } from "node:vm"
import { eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { parishPeople } from "@/lib/db/schema"

type LegacyPerson = {
  name: string
  birth?: string
  nameDay?: string
  wedding?: string
  vows?: string
  death?: string
}

function parseLegacyDate(value?: string) {
  if (!value) return null
  const [day, month, year] = value.split("/")
  return `${year ?? "2000"}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`
}

export async function seedInitialPeople(userId: string) {
  const [existing] = await db.select({ id: parishPeople.id })
    .from(parishPeople)
    .where(eq(parishPeople.userId, userId))
    .limit(1)
  if (existing) return

  const source = await readFile(join(process.cwd(), "public", "legacy-index.html"), "utf8")
  const match = source.match(/const DATA = (\[[\s\S]*?\]);/)
  if (!match) throw new Error("Impossibile caricare i nominativi iniziali.")

  const records = runInNewContext(match[1]) as LegacyPerson[]
  await db.insert(parishPeople).values(records.map((record) => ({
    userId,
    name: record.name,
    birth: parseLegacyDate(record.birth),
    nameDay: parseLegacyDate(record.nameDay),
    wedding: parseLegacyDate(record.wedding),
    vows: parseLegacyDate(record.vows),
    death: parseLegacyDate(record.death)
  })))
}
