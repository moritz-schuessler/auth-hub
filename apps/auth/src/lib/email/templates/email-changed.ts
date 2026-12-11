import escapeHtml from "./escape-html"
import type { EmailContent } from "../send-email"

const emailChangedTemplate = ({
  newEmail,
}: {
  newEmail: string
}): EmailContent => {
  const safeNewEmail = escapeHtml(newEmail)

  return {
    subject: "Your email address was changed",
    text: [
      `The email address of your account was changed to ${newEmail}.`,
      "",
      "If you didn't do this, contact your administrator right away.",
    ].join("\n"),
    html: [
      `<p>The email address of your account was changed to ${safeNewEmail}.</p>`,
      "<p>If you didn't do this, contact your administrator right away.</p>",
    ].join("\n"),
  }
}

export default emailChangedTemplate
