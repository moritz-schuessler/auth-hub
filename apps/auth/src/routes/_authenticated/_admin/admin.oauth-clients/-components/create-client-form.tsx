import { Button } from "@auth-plattform/ui/components/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@auth-plattform/ui/components/field"
import { Input } from "@auth-plattform/ui/components/input"
import { useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import { z } from "zod"
import { createClientSchema } from "../-schemas/create-client"
import type { CreateClientInput } from "../-schemas/create-client"

interface CreateClientFormProps {
  onSubmit: (
    data: CreateClientInput,
    options: { onSuccess: () => void }
  ) => void
  isPending: boolean
  error?: string | null
}

type FieldErrors = Partial<Record<keyof CreateClientInput, string>>

const CreateClientForm = ({
  onSubmit,
  isPending,
  error,
}: CreateClientFormProps) => {
  const navigate = useNavigate()
  const [errors, setErrors] = useState<FieldErrors>({})
  const hasFieldErrors = Object.values(errors).some(Boolean)

  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isPending) {
      return
    }

    const formData = new FormData(event.currentTarget)
    const result = createClientSchema.safeParse({
      client_name: formData.get("client_name")?.toString() ?? "",
      redirect_uri: formData.get("redirect_uri")?.toString() ?? "",
      homepage_url: formData.get("homepage_url")?.toString() ?? "",
    })

    if (!result.success) {
      const { fieldErrors } = z.flattenError(result.error)

      setErrors({
        client_name: fieldErrors.client_name?.[0],
        redirect_uri: fieldErrors.redirect_uri?.[0],
        homepage_url: fieldErrors.homepage_url?.[0],
      })
      return
    }

    setErrors({})
    onSubmit(result.data, {
      onSuccess: () => {
        navigate({ to: ".." })
      },
    })
  }

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      <Field>
        <FieldLabel htmlFor="client_name">Application Name</FieldLabel>
        <Input
          type="text"
          id="client_name"
          name="client_name"
          placeholder="Enter client name"
          aria-invalid={errors.client_name ? true : undefined}
          aria-describedby={
            errors.client_name ? "client_name-error" : undefined
          }
        />
        {errors.client_name && (
          <FieldError id="client_name-error">{errors.client_name}</FieldError>
        )}
      </Field>
      <Field>
        <FieldLabel htmlFor="redirect_uri">Redirect URL</FieldLabel>
        <Input
          type="text"
          id="redirect_uri"
          name="redirect_uri"
          placeholder="Enter redirect URL"
          aria-invalid={errors.redirect_uri ? true : undefined}
          aria-describedby={
            errors.redirect_uri ? "redirect_uri-error" : undefined
          }
        />
        {errors.redirect_uri && (
          <FieldError id="redirect_uri-error">{errors.redirect_uri}</FieldError>
        )}
      </Field>
      <Field>
        <FieldLabel htmlFor="homepage_url">Homepage URL</FieldLabel>
        <Input
          type="text"
          id="homepage_url"
          name="homepage_url"
          placeholder="Enter the start page of the application"
          aria-invalid={errors.homepage_url ? true : undefined}
          aria-describedby={
            errors.homepage_url
              ? "homepage_url-error"
              : "homepage_url-description"
          }
        />
        <FieldDescription id="homepage_url-description">
          Users return to this URL after logging out.
        </FieldDescription>
        {errors.homepage_url && (
          <FieldError id="homepage_url-error">{errors.homepage_url}</FieldError>
        )}
      </Field>
      {error && !hasFieldErrors && <FieldError>{error}</FieldError>}
      <Button type="submit" className="self-start" disabled={isPending}>
        Create OAuth‑Application
      </Button>
    </form>
  )
}

export default CreateClientForm
