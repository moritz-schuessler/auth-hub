import { useCallback } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { useMutation } from "@tanstack/react-query"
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

const MIN_PASSWORD_LENGTH = 8

const searchSchema = z.object({
  token: z.string().min(1).optional().catch(undefined),
  error: z.string().optional().catch(undefined),
})

export const Route = createFileRoute("/_unauthenticated/reset-password")({
  validateSearch: searchSchema,
  component: RouteComponent,
})

const linkClassName = cn(buttonVariants({ variant: "link", size: "sm" }), "p-0")

function RouteComponent() {
  const { token, error } = Route.useSearch()
  const mutation = useMutation({
    mutationFn: async (data: { newPassword: string; token: string }) => {
      const response = await authClient.resetPassword(data)

      if (response.error) {
        throw new Error(
          response.error.message || "Could not reset your password"
        )
      }

      return response
    },
  })

  const handleSubmit = useCallback(
    (event: React.SubmitEvent<HTMLFormElement>) => {
      event.preventDefault()
      if (!token) {
        return
      }

      const formData = new FormData(event.currentTarget)
      const newPassword = formData.get("new-password")!.toString()

      mutation.mutate({ newPassword, token })
    },
    [token]
  )

  if (!token || error) {
    return (
      <main className="flex h-full w-full flex-col items-center justify-center">
        <div className="flex w-full max-w-[60ch] flex-col gap-6">
          <h1 className="text-2xl">Reset your password</h1>
          <p className="text-sm text-muted-foreground">
            This reset link is invalid or has expired.
          </p>
          <a
            href="/forgot-password"
            className={cn(linkClassName, "self-start")}
          >
            Request a new link
          </a>
        </div>
      </main>
    )
  }

  if (mutation.isSuccess) {
    return (
      <main className="flex h-full w-full flex-col items-center justify-center">
        <div className="flex w-full max-w-[60ch] flex-col gap-6">
          <h1 className="text-2xl">Password updated</h1>
          <p className="text-sm text-muted-foreground">
            Your password was changed. You can now log in with it.
          </p>
          <a href="/login" className={cn(linkClassName, "self-start")}>
            Log in
          </a>
        </div>
      </main>
    )
  }

  return (
    <main className="flex h-full w-full flex-col items-center justify-center">
      <div className="flex w-full max-w-[60ch] flex-col gap-6">
        <h1 className="text-2xl">Choose a new password</h1>
        <form
          className="flex h-full flex-col items-center justify-center gap-6"
          onSubmit={handleSubmit}
        >
          <Field>
            <FieldGroup className="flex flex-col gap-1">
              <FieldLabel htmlFor="new-password">New password</FieldLabel>
              <Input
                type="password"
                id="new-password"
                name="new-password"
                autoComplete="new-password"
                required
                minLength={MIN_PASSWORD_LENGTH}
              />
              <FieldDescription>
                At least {MIN_PASSWORD_LENGTH} characters. Resetting your
                password signs you out on all devices.
              </FieldDescription>
              {mutation.isError && (
                <FieldError>{mutation.error.message}</FieldError>
              )}
            </FieldGroup>
          </Field>
          <Button
            type="submit"
            variant="default"
            className="flex w-full"
            disabled={mutation.isPending}
          >
            Reset password
          </Button>
        </form>
      </div>
    </main>
  )
}
