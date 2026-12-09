import { useMutation } from "@tanstack/react-query"
import useEnsureAdmin from "../../-hooks/use-ensure-admin"
import type { CreateUserInput } from "../-schemas/create-user"
import { authClient } from "@/lib/auth/client/auth-client"

const useCreateUser = () => {
  const ensureAdmin = useEnsureAdmin()

  return useMutation({
    mutationFn: async (data: CreateUserInput) => {
      const response = await authClient.admin.createUser(data)

      if (response.error) {
        await ensureAdmin(response.error.status)
        throw new Error(response.error.message || "Create user failed")
      }

      return response.data
    },
  })
}

export default useCreateUser
