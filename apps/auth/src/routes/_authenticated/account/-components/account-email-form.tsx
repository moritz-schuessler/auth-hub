import { useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import { Button } from "@auth-plattform/ui/components/button"
import {
  Field,
  FieldError,
  FieldLabel,
} from "@auth-plattform/ui/components/field"
import { Input } from "@auth-plattform/ui/components/input"
import useCancelEmailChange from "../-hooks/use-cancel-email-change"
import useChangeEmail from "../-hooks/use-change-email"

interface AccountEmailFormProps {
  user: { email: string; pendingEmail?: string | null }
  linkError?: string
}

const getLinkErrorMessage = (code: string) => {
  if (code === "TOKEN_EXPIRED") {
    return "This confirmation link has expired. Request the change again."
  }

  return "This confirmation link is no longer valid. Your email has not changed."
}

const AccountEmailForm = ({ user, linkError }: AccountEmailFormProps) => {
  const [email, setEmail] = useState(user.email)
  const navigate = useNavigate()
  const mutation = useChangeEmail()
  const cancelMutation = useCancelEmailChange()

  const clearLinkError = async () => {
    if (!linkError) {
      return
    }

    await navigate({ to: "/account", search: {}, replace: true })
  }

  const trimmedEmail = email.trim()
  const isUnchanged = trimmedEmail.toLowerCase() === user.email

  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()

    mutation.mutate(
      { newEmail: trimmedEmail },
      {
        onSuccess: async () => {
          setEmail(user.email)
          await clearLinkError()
        },
      }
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <Field>
        <FieldLabel htmlFor="email">Email</FieldLabel>
        <div className="flex gap-2">
          <Input
            type="email"
            id="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <Button
            type="submit"
            className="w-20"
            disabled={!trimmedEmail || isUnchanged || mutation.isPending}
          >
            Save
          </Button>
        </div>
        {mutation.isError && <FieldError>{mutation.error.message}</FieldError>}
        {linkError && <FieldError>{getLinkErrorMessage(linkError)}</FieldError>}
        {user.pendingEmail && (
          <div className="flex items-center gap-3">
            <p className="text-sm text-muted-foreground">
              Pending: {user.pendingEmail}. Open the link we sent there to
              confirm.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={cancelMutation.isPending}
              onClick={() =>
                cancelMutation.mutate(undefined, { onSuccess: clearLinkError })
              }
            >
              Cancel
            </Button>
          </div>
        )}
        {cancelMutation.isError && (
          <FieldError>{cancelMutation.error.message}</FieldError>
        )}
      </Field>
    </form>
  )
}

export default AccountEmailForm
