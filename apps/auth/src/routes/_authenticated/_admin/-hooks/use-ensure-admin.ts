import { useCallback } from "react"
import { isRedirect, useRouter } from "@tanstack/react-router"
import { requireAdmin } from "@/lib/auth/server/guards"

const authErrorStatuses = new Set([401, 403])

const useEnsureAdmin = () => {
  const router = useRouter()

  return useCallback(
    async (status: number) => {
      if (!authErrorStatuses.has(status)) {
        return
      }

      try {
        await requireAdmin()
      } catch (error) {
        if (!isRedirect(error)) {
          throw error
        }

        await router.navigate(router.resolveRedirect(error).options)
      }
    },
    [router]
  )
}

export default useEnsureAdmin
