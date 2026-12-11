import { Link, createFileRoute, notFound } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"
import { and, asc, eq } from "drizzle-orm"
import { z } from "zod"
import { Badge } from "@auth-plattform/ui/components/badge"
import { Button } from "@auth-plattform/ui/components/button"
import { Separator } from "@auth-plattform/ui/components/separator"
import UserDangerZone from "./-components/user-danger-zone"
import UserInvitation from "./-components/user-invitation"
import UserGeneralForm from "./-components/user-general-form"
import UserOAuthClients from "./-components/user-oauth-clients"
import UserRole from "./-components/user-role"
import { auth } from "@/lib/auth/server/auth"
import { findInvitationState } from "@/lib/auth/server/invitation"
import db from "@/data/db"
import { account, oauthClient } from "@/data/schema"

const getUser = createServerFn({ method: "GET" })
  .inputValidator((userId: string) => userId)
  .handler(async ({ data: userId }) => {
    const headers = getRequestHeaders()

    try {
      const user = await auth.api.getUser({
        headers,
        query: { id: userId },
      })

      const oauthClients = await db
        .select({ clientId: oauthClient.clientId, name: oauthClient.name })
        .from(oauthClient)
        .where(eq(oauthClient.userId, user.id))
        .orderBy(asc(oauthClient.name))

      const credentialAccounts = await db
        .select({ id: account.id })
        .from(account)
        .where(
          and(eq(account.userId, user.id), eq(account.providerId, "credential"))
        )
        .limit(1)

      const invited = credentialAccounts.length === 0

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role ?? null,
        banned: user.banned ?? false,
        banReason: user.banReason ?? null,
        banExpires: user.banExpires ?? null,
        invited,
        invitation: invited ? await findInvitationState(user.id) : null,
        oauthClients,
      }
    } catch {
      return null
    }
  })

export const Route = createFileRoute(
  "/_authenticated/_admin/admin/users/$userId"
)({
  validateSearch: z.object({
    invitationFailed: z.boolean().optional().catch(undefined),
  }),
  loader: async ({ params }) => {
    const user = await getUser({ data: params.userId })

    if (!user) {
      throw notFound()
    }

    return { user }
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { user } = Route.useLoaderData()
  const { user: currentUser } = Route.useRouteContext()
  const { invitationFailed } = Route.useSearch()

  return (
    <main className="flex w-full flex-col gap-6 overflow-y-auto p-4">
      <div className="flex flex-col gap-1">
        <Button
          variant="link"
          size="sm"
          nativeButton={false}
          className="self-start text-muted-foreground"
          render={<Link to="/admin/users">← Users</Link>}
        />
        <div className="flex items-center gap-2">
          <h1 className="text-2xl">{user.name.trim() || user.email}</h1>
          {user.id === currentUser.id && <Badge variant="outline">You</Badge>}
          {user.role?.split(",").includes("admin") && <Badge>Admin</Badge>}
          {user.banned && <Badge variant="destructive">Banned</Badge>}
          {user.invited && <Badge variant="outline">Invited</Badge>}
        </div>
      </div>
      {user.invitation && (
        <>
          <section className="flex flex-col gap-3">
            <h2 className="text-lg">Invitation</h2>
            <UserInvitation
              userId={user.id}
              invitation={user.invitation}
              initialSendFailed={invitationFailed ?? false}
            />
          </section>
          <Separator />
        </>
      )}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg">General</h2>
        <UserGeneralForm key={user.id} user={user} />
      </section>
      <Separator />
      <section className="flex flex-col gap-3">
        <h2 className="text-lg">Role</h2>
        <UserRole user={user} isCurrentUser={user.id === currentUser.id} />
      </section>
      <Separator />
      <section className="flex flex-col gap-3">
        <h2 className="text-lg">OAuth clients</h2>
        <UserOAuthClients clients={user.oauthClients} />
      </section>
      <Separator />
      <section className="flex flex-col gap-3">
        <h2 className="text-lg">Danger zone</h2>
        <UserDangerZone
          user={user}
          isCurrentUser={user.id === currentUser.id}
        />
      </section>
    </main>
  )
}
