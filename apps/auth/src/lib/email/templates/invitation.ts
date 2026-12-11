import escapeHtml from "./escape-html"
import type { EmailContent } from "../send-email"

const invitationTemplate = ({ url }: { url: string }): EmailContent => {
  const safeUrl = escapeHtml(url)

  return {
    subject: "You've been invited",
    text: [
      "You've been invited to create an account. Open this link to set your password:",
      url,
      "",
      "The link is valid for 7 days and can only be used once.",
      "If you weren't expecting this, you can ignore this email.",
    ].join("\n"),
    html: [
      "<p>You've been invited to create an account. Open this link to set your password:</p>",
      `<p><a href="${safeUrl}">${safeUrl}</a></p>`,
      "<p>The link is valid for 7 days and can only be used once.</p>",
      "<p>If you weren't expecting this, you can ignore this email.</p>",
    ].join("\n"),
  }
}

export default invitationTemplate
