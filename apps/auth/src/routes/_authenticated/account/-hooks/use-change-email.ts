import { useMutation } from "@tanstack/react-query"
import { authClient } from "@/lib/auth/client/auth-client"

const useChangeEmail = () => {
  return useMutation({
    mutationFn: async (data: { newEmail: string }) => {
      const response = await authClient.changeEmail({
        ...data,
        callbackURL: "/account",
      })

      if (response.error) {
        throw new Error(response.error.message || "Change email failed")
      }

      return response.data
    },
  })
}

export default useChangeEmail
