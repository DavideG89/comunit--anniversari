import { timingSafeEqual } from "node:crypto"
import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { toNextJsHandler } from "better-auth/next-js"

const handlers = toNextJsHandler(auth)

export const GET = handlers.GET

export async function POST(request: Request) {
  if (new URL(request.url).pathname.endsWith("/sign-up/email")) {
    const body = await request.clone().json().catch(() => null)
    const providedToken = typeof body?.setupToken === "string" ? body.setupToken : ""
    const expectedToken = process.env.ADMIN_SETUP_TOKEN ?? ""
    const provided = Buffer.from(providedToken)
    const expected = Buffer.from(expectedToken)

    if (!expected.length || provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
      return NextResponse.json({ error: { message: "Codice di primo accesso non valido." } }, { status: 403 })
    }

    const { setupToken: _setupToken, ...authBody } = body
    const headers = new Headers(request.headers)
    headers.set("content-type", "application/json")
    return handlers.POST(new Request(request.url, {
      method: "POST",
      headers,
      body: JSON.stringify(authBody)
    }))
  }

  return handlers.POST(request)
}
