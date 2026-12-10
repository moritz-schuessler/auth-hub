import { useMutation } from "@tanstack/react-query"
import useEnsureAdmin from "../../-hooks/use-ensure-admin"
import { authClient } from "@/lib/auth/client/auth-client"

const useUnbanUser = () => {
  const ensureAdmin = useEnsureAdmin()

  return useMutation({
    mutationFn: async (data: { userId: string }) => {
      const response = await authClient.admin.unbanUser(data)

      if (response.error) {
        await ensureAdmin(response.error.status)
        throw new Error(response.error.message || "Unban user failed")
      }

      return response.data
    },
  })
}

export default useUnbanUser
