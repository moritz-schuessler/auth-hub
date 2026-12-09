import { createFileRoute, isRedirect } from "@tanstack/react-router"
import CreateClientForm from "./-components/create-client-form"
import useCreateClient from "./-hooks/use-create-client"

export const Route = createFileRoute(
  "/_authenticated/_admin/admin/oauth-clients/new"
)({
  component: RouteComponent,
})

function RouteComponent() {
  const mutation = useCreateClient()
  const isRedirecting = isRedirect(mutation.error)

  return (
    <main className="flex w-full flex-col gap-4 p-4">
      <h1 className="text-2xl">Register OAuth‑Application</h1>
      <CreateClientForm
        onSubmit={mutation.mutate}
        isPending={mutation.isPending || mutation.isSuccess || isRedirecting}
        error={
          mutation.isError && !isRedirecting
            ? `The client could not be created: ${mutation.error.message}`
            : null
        }
      />
    </main>
  )
}
