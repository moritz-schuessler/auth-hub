import { useCallback } from "react"
import { createFileRoute, redirect } from "@tanstack/react-router"
import { useMutation } from "@tanstack/react-query"
import { createServerFn } from "@tanstack/react-start"
import { z } from "zod"

import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@auth-plattform/ui/components/field"
import { Input } from "@auth-plattform/ui/components/input"
import { Button, buttonVariants } from "@auth-plattform/ui/components/button"
import { cn } from "@auth-plattform/ui/lib/utils"

import { authClient } from "@/lib/auth/client/auth-client"
import { auth } from "@/lib/auth/server/auth"
import {
  consumeInvitation,
  resolveInvitation,
  revokeInvitations,
} from "@/lib/auth/server/invitation"

const tokenSchema = z.string().min(1).max(200)

const searchSchema = z.object({
  token: tokenSchema.optional().catch(undefined),
})

const invalidInvitationMessage =
  "This invitation link is invalid or has expired. Ask your administrator for a new one."

const getInvitation = createServerFn({ method: "GET" })
  .inputValidator(z.object({ token: tokenSchema.optional() }))
  .handler(async ({ data }) => {
    const invitation = data.token ? await resolveInvitation(data.token) : null

    if (!invitation) {
      return null
    }

    const context = await auth.$context

    return {
      email: invitation.email,
      minPasswordLength: context.password.config.minPasswordLength,
    }
  })

const registerSchema = z.object({
  token: tokenSchema,
  password: z.string(),
})

const register = createServerFn({ method: "POST" })
  .inputValidator(registerSchema)
  .handler(async ({ data }) => {
    const context = await auth.$context
    const { minPasswordLength, maxPasswordLength } = context.password.config

    if (data.password.length < minPasswordLength) {
      throw new Error(
        `Use a password with at least ${minPasswordLength} characters.`
      )
    }

    if (data.password.length > maxPasswordLength) {
      throw new Error(
        `Use a password with at most ${maxPasswordLength} characters.`
      )
    }

    const invitation = await resolveInvitation(data.token)

    if (!invitation) {
      throw new Error(invalidInvitationMessage)
    }

    const password = await context.password.hash(data.password)

    if ((await consumeInvitation(data.token)) !== invitation.userId) {
      throw new Error(invalidInvitationMessage)
    }

    await context.internalAdapter.linkAccount({
      userId: invitation.userId,
      accountId: invitation.userId,
      providerId: "credential",
      password,
    })
    await context.internalAdapter.updateUser(invitation.userId, {
      emailVerified: true,
    })
    await revokeInvitations(invitation.userId)

    return { email: invitation.email }
  })

export const Route = createFileRoute("/_unauthenticated/signup")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ token: search.token }),
  loader: ({ deps }) => getInvitation({ data: { token: deps.token } }),
  component: RouteComponent,
})

function RouteComponent() {
  const invitation = Route.useLoaderData()
  const { token } = Route.useSearch()

  const mutation = useMutation({
    mutationFn: async (data: { token: string; password: string }) => {
      const { email } = await register({ data })

      const response = await authClient.signIn.email({
        email,
        password: data.password,
      })

      if (response.error) {
        throw new Error(response.error.message || "Sign Up failed")
      }

      return response
    },
    onSuccess: (response) => {
      if (response.data.url) {
        window.location.href = response.data.url
        return
      }

      throw redirect({ to: "/" })
    },
  })

  const handleSubmit = useCallback(
    (event: React.SubmitEvent<HTMLFormElement>) => {
      event.preventDefault()
      const formData = new FormData(event.currentTarget)
      const password = formData.get("password")!.toString()

      if (token) {
        mutation.mutate({ token, password })
      }
    },
    [token]
  )

  return (
    <main className="flex w-full flex-col items-center justify-center">
      <div className="flex w-full max-w-[60ch] flex-col gap-6">
        <h1 className="text-2xl">Create an Account</h1>
        {invitation ? (
          <form
            className="flex h-full flex-col items-center justify-center gap-6"
            onSubmit={handleSubmit}
          >
            <div className="flex w-full flex-col gap-4">
              <Field>
                <FieldGroup className="flex flex-col gap-1">
                  <FieldLabel>Email</FieldLabel>
                  <Input
                    name="email"
                    type="email"
                    value={invitation.email}
                    readOnly
                  />
                </FieldGroup>
              </Field>
              <Field>
                <FieldGroup className="flex flex-col gap-1">
                  <FieldLabel>Password</FieldLabel>
                  <Input
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={invitation.minPasswordLength}
                    required
                  />
                  <FieldDescription>
                    Use at least {invitation.minPasswordLength} characters.
                  </FieldDescription>
                </FieldGroup>
              </Field>
              {mutation.isError && (
                <FieldError>{mutation.error.message}</FieldError>
              )}
            </div>
            <Button
              type="submit"
              variant="default"
              className="flex w-full"
              disabled={mutation.isPending}
            >
              Sign Up
            </Button>
          </form>
        ) : (
          <p className="text-sm text-muted-foreground">
            {invalidInvitationMessage}
          </p>
        )}
        <div className="flex items-center justify-center gap-2 text-center text-sm text-muted-foreground">
          Already have an account?
          <a
            href="/login"
            className={cn(
              buttonVariants({ variant: "link", size: "sm" }),
              "p-0"
            )}
          >
            Log in
          </a>
        </div>
      </div>
    </main>
  )
}
