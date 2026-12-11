import { useMutation } from "@tanstack/react-query"
import { useRouter } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { z } from "zod"
import { auth } from "@/lib/auth/server/auth"
import { requireAdmin } from "@/lib/auth/server/guards"
import {
  hasCredentialAccount,
  sendInvitationEmail,
} from "@/lib/auth/server/invitation"
import { EmailDeliveryError } from "@/lib/email/send-email"

const sendInvitationSchema = z.object({ userId: z.string().min(1).max(200) })

const sendInvitation = createServerFn({ method: "POST" })
  .inputValidator(sendInvitationSchema)
  .handler(async ({ data }) => {
    await requireAdmin()

    const context = await auth.$context
    const user = await context.internalAdapter.findUserById(data.userId)

    if (!user) {
      throw new Error("The user doesn't exist.")
    }

    if (await hasCredentialAccount(user.id)) {
      throw new Error("This user already has a password.")
    }

    try {
      await sendInvitationEmail(user)
    } catch (error) {
      if (error instanceof EmailDeliveryError) {
        throw new Error("The invitation email couldn't be sent.")
      }

      throw error
    }
  })

const useSendInvitation = () => {
  const router = useRouter()

  return useMutation({
    mutationFn: (data: z.infer<typeof sendInvitationSchema>) =>
      sendInvitation({ data }),
    onSuccess: async () => {
      await router.invalidate()
    },
  })
}

export { sendInvitation }
export default useSendInvitation
