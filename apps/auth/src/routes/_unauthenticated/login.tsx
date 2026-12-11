import { useCallback } from "react"
import { createFileRoute, redirect } from "@tanstack/react-router"
import { useMutation } from "@tanstack/react-query"

import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@auth-plattform/ui/components/field"
import { Input } from "@auth-plattform/ui/components/input"
import { Button, buttonVariants } from "@auth-plattform/ui/components/button"
import { cn } from "@auth-plattform/ui/lib/utils"

import { authClient } from "@/lib/auth/client/auth-client"

export const Route = createFileRoute("/_unauthenticated/login")({
  component: RouteComponent,
})

function RouteComponent() {
  const mutation = useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      const response = await authClient.signIn.email({
        email: data.email,
        password: data.password,
      })

      if (response.error) {
        throw new Error(response.error.message || "Login failed")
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
      const email = formData.get("email")!.toString()
      const password = formData.get("password")!.toString()

      mutation.mutate({ email, password })
    },
    []
  )

  return (
    <main className="flex h-full w-full flex-col items-center justify-center">
      <div className="flex w-full max-w-[60ch] flex-col gap-6">
        <h1 className="text-2xl">Login to your Account</h1>
        <form
          className="flex h-full flex-col items-center justify-center gap-6"
          onSubmit={handleSubmit}
        >
          <div className="flex w-full flex-col gap-4">
            <Field>
              <FieldGroup className="flex flex-col gap-1">
                <FieldLabel>Email</FieldLabel>
                <Input name="email" type="email" required />
              </FieldGroup>
            </Field>
            <Field>
              <FieldGroup className="flex flex-col gap-1">
                <FieldLabel>Password</FieldLabel>
                <Input name="password" type="password" required />
              </FieldGroup>
            </Field>
            <a
              href="/forgot-password"
              className={cn(
                buttonVariants({ variant: "link", size: "sm" }),
                "self-end p-0"
              )}
            >
              Forgot password?
            </a>
          </div>
          <Button type="submit" variant="default" className="flex w-full">
            Login
          </Button>
        </form>
        <div className="flex items-center justify-center gap-2 text-center text-sm text-muted-foreground">
          Don't have an account?
          <a
            href="/signup"
            className={cn(
              buttonVariants({ variant: "link", size: "sm" }),
              "p-0"
            )}
          >
            Sign Up
          </a>
        </div>
      </div>
    </main>
  )
}
