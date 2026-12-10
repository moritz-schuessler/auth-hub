import { useState } from "react"
import { Button } from "@auth-plattform/ui/components/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@auth-plattform/ui/components/field"
import { Input } from "@auth-plattform/ui/components/input"
import useUpdateClient from "../-hooks/use-update-client"
import { getUrlError } from "../-schemas/create-client"

interface ClientHomepageFormProps {
  client: { client_id: string; homepage_url: string | null }
}

const ClientHomepageForm = ({ client }: ClientHomepageFormProps) => {
  const [url, setUrl] = useState(client.homepage_url ?? "")
  const mutation = useUpdateClient()

  const trimmedUrl = url.trim()
  const isUnchanged = trimmedUrl === (client.homepage_url ?? "")
  const urlError = trimmedUrl ? getUrlError(trimmedUrl) : null

  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()

    mutation.mutate(
      {
        client_id: client.client_id,
        update: { post_logout_redirect_uris: [trimmedUrl] },
      },
      { onSuccess: () => setUrl(trimmedUrl) }
    )
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <Field>
        <FieldLabel htmlFor="homepage_url">Homepage URL</FieldLabel>
        <div className="flex items-center gap-2">
          <Input
            type="url"
            id="homepage_url"
            name="homepage_url"
            placeholder="https://app.example.com"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
          />
          <Button
            type="submit"
            className="w-20"
            disabled={
              !trimmedUrl ||
              isUnchanged ||
              Boolean(urlError) ||
              mutation.isPending
            }
          >
            Save
          </Button>
        </div>
        <FieldDescription>
          Users return to this URL after logging out.
        </FieldDescription>
        {urlError && <FieldError>{urlError}</FieldError>}
        {mutation.isError && <FieldError>{mutation.error.message}</FieldError>}
        {mutation.isSuccess && isUnchanged && (
          <p className="text-sm text-muted-foreground">Saved.</p>
        )}
      </Field>
    </form>
  )
}

export default ClientHomepageForm
