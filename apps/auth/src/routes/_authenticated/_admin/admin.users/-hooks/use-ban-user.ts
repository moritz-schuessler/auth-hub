import { useMutation } from "@tanstack/react-query"
import useEnsureAdmin from "../../-hooks/use-ensure-admin"
import { authClient } from "@/lib/auth/client/auth-client"

const useBanUser = () => {
  const ensureAdmin = useEnsureAdmin()

  return useMutation({
    mutationFn: async (data: {
      userId: string
      banReason?: string
      banExpiresIn?: number
    }) => {
      const response = await authClient.admin.banUser(data)

      if (response.error) {
        await ensureAdmin(response.error.status)
        throw new Error(response.error.message || "Ban user failed")
      }

      return response.data
    },
  })
}

export default useBanUser
