import { Button } from "@auth-plattform/ui/components/button"
import useSendInvitation from "../-hooks/use-send-invitation"

interface UserInvitationProps {
  userId: string
  invitation: { status: "none" | "pending" | "expired"; expiresAt: Date | null }
  initialSendFailed: boolean
}

const dateFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium" })

const getDescription = ({
  status,
  expiresAt,
}: UserInvitationProps["invitation"]) => {
  if (status === "pending" && expiresAt) {
    return `An invitation is pending and expires on ${dateFormatter.format(expiresAt)}.`
  }

  if (status === "expired") {
    return "The invitation has expired."
  }

  return "This user has no invitation and can't set a password yet."
}

const UserInvitation = ({
  userId,
  invitation,
  initialSendFailed,
}: UserInvitationProps) => {
  const mutation = useSendInvitation()

  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <div className="flex flex-col gap-1 text-muted-foreground">
        <span>{getDescription(invitation)}</span>
        {initialSendFailed && mutation.isIdle && (
          <span className="text-destructive">
            The invitation email couldn't be sent. Use "Resend invitation" to
            try again.
          </span>
        )}
        {mutation.isError && (
          <span className="text-destructive">{mutation.error.message}</span>
        )}
        {mutation.isSuccess && <span>Invitation sent.</span>}
      </div>
      <Button
        variant="outline"
        disabled={mutation.isPending}
        onClick={() => mutation.mutate({ userId })}
      >
        Resend invitation
      </Button>
    </div>
  )
}

export default UserInvitation
