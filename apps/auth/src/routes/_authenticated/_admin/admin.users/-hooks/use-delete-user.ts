import { useMutation } from "@tanstack/react-query"
import useEnsureAdmin from "../../-hooks/use-ensure-admin"
import { authClient } from "@/lib/auth/client/auth-client"

const useDeleteUser = () => {
  const ensureAdmin = useEnsureAdmin()

  return useMutation({
    mutationFn: async (data: { userId: string }) => {
      const response = await authClient.admin.removeUser(data)

      if (response.error) {
        await ensureAdmin(response.error.status)
        throw new Error(response.error.message || "Delete user failed")
      }

      return response.data
    },
  })
}

export default useDeleteUser
