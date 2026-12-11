import escapeHtml from "./escape-html"
import type { EmailContent } from "../send-email"

const resetPasswordTemplate = ({ url }: { url: string }): EmailContent => {
  const safeUrl = escapeHtml(url)

  return {
    subject: "Reset your password",
    text: [
      "Open this link to reset your password:",
      url,
      "",
      "If you didn't request this, you can ignore this email.",
    ].join("\n"),
    html: [
      "<p>Open this link to reset your password:</p>",
      `<p><a href="${safeUrl}">${safeUrl}</a></p>`,
      "<p>If you didn't request this, you can ignore this email.</p>",
    ].join("\n"),
  }
}

export default resetPasswordTemplate
