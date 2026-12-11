import { useCallback } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { useMutation } from "@tanstack/react-query"
import { z } from "zod"

import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@auth-plattform/ui/components/field"
import { Input } from "@auth-plattform/ui/components/input"
import { Button, buttonVariants } from "@auth-plattform/ui/components/button"
import { cn } from "@auth-plattform/ui/lib/utils"

import { authClient } from "@/lib/auth/client/auth-client"

const emailSchema = z.email()

export const Route = createFileRoute("/_unauthenticated/forgot-password")({
  component: RouteComponent,
})

function RouteComponent() {
  const mutation = useMutation({
    mutationFn: async (email: string) => {
      // Errors are ignored on purpose: a failure only occurs for existing accounts and would reveal them.
      await authClient.requestPasswordReset({
        email,
        redirectTo: "/reset-password",
      })
    },
  })

  const handleSubmit = useCallback(
    (event: React.SubmitEvent<HTMLFormElement>) => {
      event.preventDefault()
      const formData = new FormData(event.currentTarget)
      const email = emailSchema.safeParse(
        formData.get("email")?.toString().trim()
      )

      if (!email.success) {
        return
      }

      mutation.mutate(email.data)
    },
    []
  )

  return (
    <main className="flex h-full w-full flex-col items-center justify-center">
      <div className="flex w-full max-w-[60ch] flex-col gap-6">
        <h1 className="text-2xl">Reset your password</h1>
        {mutation.isSuccess ? (
          <p className="text-sm text-muted-foreground">
            If an account exists for this address, we sent a link to reset your
            password.
          </p>
        ) : (
          <form
            className="flex h-full flex-col items-center justify-center gap-6"
            onSubmit={handleSubmit}
          >
            <Field>
              <FieldGroup className="flex flex-col gap-1">
                <FieldLabel>Email</FieldLabel>
                <Input name="email" type="email" required />
              </FieldGroup>
            </Field>
            <Button
              type="submit"
              variant="default"
              className="flex w-full"
              disabled={mutation.isPending}
            >
              Send reset link
            </Button>
          </form>
        )}
        <div className="flex items-center justify-center gap-2 text-center text-sm text-muted-foreground">
          Remembered your password?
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
