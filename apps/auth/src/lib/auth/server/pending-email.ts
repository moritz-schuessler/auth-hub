import {
  APIError,
  createAuthMiddleware,
  getSessionFromCtx,
} from "better-auth/api"
import { eq } from "drizzle-orm"
import { z } from "zod"
import sendEmail from "../../email/send-email"
import emailChangedTemplate from "../../email/templates/email-changed"
import db from "../../../data/db"
import { user } from "../../../data/schema"
import type { GenericEndpointContext } from "better-auth"

const changeEmailBodySchema = z.object({ newEmail: z.email() })

const verifyEmailQuerySchema = z.object({ token: z.string() })

const emailChangeTokenSchema = z.object({
  email: z.email(),
  updateTo: z.email(),
})

// The signature is not checked here. Callers either only reject requests with
// it or run after better-auth has verified the token and updated the user.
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

  const token = readVerifyEmailToken(ctx.query)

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

const readVerifyEmailToken = (query: unknown) => {
  const parsed = verifyEmailQuerySchema.safeParse(query)

  return parsed.success ? readEmailChangeToken(parsed.data.token) : null
}

const notifyPreviousEmail = async (
  updatedUser: { email: string },
  ctx: GenericEndpointContext | null
) => {
  if (ctx?.path !== "/verify-email") {
    return
  }

  const token = readVerifyEmailToken(ctx.query)

  if (!token || token.updateTo !== updatedUser.email) {
    return
  }

  try {
    await sendEmail({
      to: token.email,
      ...emailChangedTemplate({ newEmail: updatedUser.email }),
    })
  } catch (error) {
    ctx.context.logger.error(
      "Sending the email change notice failed",
      error instanceof Error ? error.name : "UnknownError"
    )
  }
}

export {
  notifyPreviousEmail,
  rejectStaleEmailChange,
  storePendingEmail,
  clearPendingEmailOnEmailChange,
}
