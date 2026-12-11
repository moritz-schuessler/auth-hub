import {
  APIError,
  createAuthMiddleware,
  getSessionFromCtx,
} from "better-auth/api"
import { eq } from "drizzle-orm"
import { z } from "zod"
import db from "../../../data/db"
import { user } from "../../../data/schema"

const changeEmailBodySchema = z.object({ newEmail: z.email() })

const verifyEmailQuerySchema = z.object({ token: z.string() })

const emailChangeTokenSchema = z.object({
  email: z.email(),
  updateTo: z.email(),
})

// The signature is not checked here. better-auth verifies the token right
// after this hook, so a forged payload can only make the request fail.
const readEmailChangeToken = (token: string) => {
  const [, payload] = token.split(".")

  if (!payload) {
    return null
  }

  try {
    const decoded: unknown = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    )

    return emailChangeTokenSchema.safeParse(decoded).data ?? null
  } catch {
    return null
  }
}

const findPendingEmail = async (email: string) => {
  const rows = await db
    .select({ pendingEmail: user.pendingEmail })
    .from(user)
    .where(eq(user.email, email))

  return rows.at(0)?.pendingEmail ?? null
}

const rejectStaleEmailChange = createAuthMiddleware(async (ctx) => {
  if (ctx.path !== "/verify-email") {
    return
  }

  const query = verifyEmailQuerySchema.safeParse(ctx.query)
  const token = query.success ? readEmailChangeToken(query.data.token) : null

  if (!token) {
    return
  }

  if ((await findPendingEmail(token.email)) === token.updateTo) {
    return
  }

  throw ctx.redirect("/account?error=INVALID_TOKEN")
})

const storePendingEmail = createAuthMiddleware(async (ctx) => {
  if (ctx.path !== "/change-email") {
    return
  }

  const returned = ctx.context.returned

  if (!returned || returned instanceof APIError) {
    return
  }

  const body = changeEmailBodySchema.safeParse(ctx.body)
  const session = await getSessionFromCtx(ctx)

  if (!body.success || !session) {
    return
  }

  await ctx.context.internalAdapter.updateUser(session.user.id, {
    pendingEmail: body.data.newEmail.toLowerCase(),
  })
})

const clearPendingEmailOnEmailChange = (data: Record<string, unknown>) => {
  if (!data.email) {
    return Promise.resolve()
  }

  return Promise.resolve({ data: { ...data, pendingEmail: null } })
}

export {
  rejectStaleEmailChange,
  storePendingEmail,
  clearPendingEmailOnEmailChange,
}
