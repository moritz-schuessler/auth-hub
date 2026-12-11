import { betterAuth } from "better-auth"
import { admin } from "better-auth/plugins/admin"
import { jwt } from "better-auth/plugins/jwt"
import { oauthProvider } from "@better-auth/oauth-provider"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { tanstackStartCookies } from "better-auth/tanstack-start"

import db from "../../../data/db"
import sendEmail from "../../email/send-email"
import resetPasswordTemplate from "../../email/templates/reset-password"
import verifyEmailTemplate from "../../email/templates/verify-email"
import {
  clearPendingEmailOnEmailChange,
  notifyPreviousEmail,
  rejectStaleEmailChange,
  storePendingEmail,
} from "./pending-email"

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({ to: user.email, ...resetPasswordTemplate({ url }) })
    },
  },
  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      await sendEmail({ to: user.email, ...verifyEmailTemplate({ url }) })
    },
  },
  user: {
    additionalFields: {
      pendingEmail: {
        type: "string",
        required: false,
        input: false,
      },
    },
    changeEmail: {
      enabled: true,
    },
    deleteUser: {
      enabled: true,
    },
  },
  databaseHooks: {
    user: {
      update: {
        before: clearPendingEmailOnEmailChange,
        after: notifyPreviousEmail,
      },
    },
  },
  hooks: {
    before: rejectStaleEmailChange,
    after: storePendingEmail,
  },
  disabledPaths: ["/token"],
  plugins: [
    admin(),
    jwt(),
    oauthProvider({
      loginPage: "/login",
      consentPage: "/consent",
      clientPrivileges: ({ user }) =>
        typeof user?.role === "string" &&
        user.role.split(",").includes("admin"),
    }),
    tanstackStartCookies(),
  ],
})
