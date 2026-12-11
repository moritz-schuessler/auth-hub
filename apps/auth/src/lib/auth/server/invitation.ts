import { createHash, randomBytes } from "node:crypto"
import { and, desc, eq, gt, inArray, like } from "drizzle-orm"
import db from "../../../data/db"
import { verification } from "../../../data/schema"
import sendEmail from "../../email/send-email"
import invitationTemplate from "../../email/templates/invitation"
import { auth } from "./auth"

const invitationPrefix = "invitation:"
const invitationTtlMs = 7 * 24 * 60 * 60 * 1000

const invitationIdentifier = (token: string) =>
  `${invitationPrefix}${createHash("sha256").update(token).digest("base64url")}`

const invitationOwnedBy = (userId: string) =>
  and(
    like(verification.identifier, `${invitationPrefix}%`),
    eq(verification.value, userId)
  )

const hasCredentialAccount = async (userId: string) => {
  const context = await auth.$context
  const accounts = await context.internalAdapter.findAccounts(userId)

  return accounts.some((account) => account.providerId === "credential")
}

const revokeInvitations = async (userId: string) => {
  await db.delete(verification).where(invitationOwnedBy(userId))
}

const issueInvitation = async (userId: string) => {
  const context = await auth.$context
  const token = randomBytes(32).toString("base64url")

  await revokeInvitations(userId)
  await context.internalAdapter.createVerificationValue({
    identifier: invitationIdentifier(token),
    value: userId,
    expiresAt: new Date(Date.now() + invitationTtlMs),
  })

  return token
}

const resolveInvitation = async (token: string) => {
  const context = await auth.$context
  const found = await context.internalAdapter.findVerificationValue(
    invitationIdentifier(token)
  )

  if (!found || found.expiresAt < new Date()) {
    return null
  }

  const user = await context.internalAdapter.findUserById(found.value)

  if (!user || (await hasCredentialAccount(user.id))) {
    return null
  }

  return { userId: user.id, email: user.email }
}

const consumeInvitation = async (token: string) => {
  const context = await auth.$context
  const consumed = await context.internalAdapter.consumeVerificationValue(
    invitationIdentifier(token)
  )

  return consumed?.value ?? null
}

const sendInvitationEmail = async (user: { id: string; email: string }) => {
  const context = await auth.$context
  const token = await issueInvitation(user.id)
  const url = new URL("/signup", new URL(context.baseURL).origin)

  url.searchParams.set("token", token)

  await sendEmail({ to: user.email, ...invitationTemplate({ url: url.href }) })
}

const findPendingInvitationUserIds = async (userIds: Array<string>) => {
  if (userIds.length === 0) {
    return new Set<string>()
  }

  const rows = await db
    .select({ userId: verification.value })
    .from(verification)
    .where(
      and(
        like(verification.identifier, `${invitationPrefix}%`),
        inArray(verification.value, userIds),
        gt(verification.expiresAt, new Date())
      )
    )

  return new Set(rows.map(({ userId }) => userId))
}

const findInvitationState = async (userId: string) => {
  const rows = await db
    .select({ expiresAt: verification.expiresAt })
    .from(verification)
    .where(invitationOwnedBy(userId))
    .orderBy(desc(verification.expiresAt))
    .limit(1)

  const expiresAt = rows.at(0)?.expiresAt

  if (!expiresAt) {
    return { status: "none" as const, expiresAt: null }
  }

  return {
    status:
      expiresAt > new Date() ? ("pending" as const) : ("expired" as const),
    expiresAt,
  }
}

export {
  consumeInvitation,
  findInvitationState,
  findPendingInvitationUserIds,
  hasCredentialAccount,
  resolveInvitation,
  revokeInvitations,
  sendInvitationEmail,
}
