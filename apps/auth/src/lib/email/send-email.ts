import { Resend } from "resend"
import { z } from "zod"

const emailEnvSchema = z.object({
  RESEND_API_KEY: z.string().min(1),
  EMAIL_FROM: z.string().min(1),
})

export class EmailDeliveryError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "EmailDeliveryError"
  }
}

export interface EmailContent {
  subject: string
  text: string
  html: string
}

const sendEmail = async ({ to, ...content }: EmailContent & { to: string }) => {
  const { RESEND_API_KEY, EMAIL_FROM } = emailEnvSchema.parse(process.env)
  const resend = new Resend(RESEND_API_KEY)

  const { error } = await resend.emails.send({
    from: EMAIL_FROM,
    to,
    ...content,
  })

  if (error) {
    throw new EmailDeliveryError(`Sending email failed: ${error.message}`)
  }
}

export default sendEmail
