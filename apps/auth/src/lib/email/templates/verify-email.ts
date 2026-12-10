import type { EmailContent } from "../send-email"

const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")

const verifyEmailTemplate = ({ url }: { url: string }): EmailContent => {
  const safeUrl = escapeHtml(url)

  return {
    subject: "Confirm your email address",
    text: [
      "Open this link to confirm your email address:",
      url,
      "",
      "If you didn't request this, you can ignore this email.",
    ].join("\n"),
    html: [
      "<p>Open this link to confirm your email address:</p>",
      `<p><a href="${safeUrl}">${safeUrl}</a></p>`,
      "<p>If you didn't request this, you can ignore this email.</p>",
    ].join("\n"),
  }
}

export default verifyEmailTemplate
