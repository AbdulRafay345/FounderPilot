import NextAuth from "next-auth"
import GoogleProvider from "next-auth/providers/google"

async function refreshAccessToken(token: Record<string, unknown>) {
  try {
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        grant_type: "refresh_token",
        refresh_token: token.refreshToken as string,
      }),
    })

    const refreshed = await res.json()
    if (!res.ok) throw refreshed

    return {
      ...token,
      accessToken: refreshed.access_token,
      // New expiry: current time + expires_in seconds (usually 3600)
      accessTokenExpires: Date.now() + (refreshed.expires_in ?? 3600) * 1000,
      // Keep old refresh token if a new one wasn't returned
      refreshToken: refreshed.refresh_token ?? token.refreshToken,
    }
  } catch (err) {
    console.error("Token refresh error:", err)
    return { ...token, error: "RefreshAccessTokenError" }
  }
}

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: [
            "openid",
            "email",
            "profile",
            "https://www.googleapis.com/auth/gmail.readonly",
            "https://www.googleapis.com/auth/gmail.send",
            "https://www.googleapis.com/auth/calendar.readonly",
          ].join(" "),
          access_type: "offline",
          prompt: "consent",
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      // First sign-in — store tokens and expiry
      if (account) {
        return {
          ...token,
          accessToken: account.access_token,
          refreshToken: account.refresh_token,
          // expires_at is in seconds, convert to ms
          accessTokenExpires: account.expires_at
            ? account.expires_at * 1000
            : Date.now() + 3600 * 1000,
        }
      }

      // Token still valid — return as-is
      const expiresAt = token.accessTokenExpires as number | undefined
      if (typeof expiresAt === "number" && !Number.isNaN(expiresAt) && Date.now() < expiresAt) {
        return token
      }

      // Missing / expired access token — refresh when we have a refresh token
      if (token.refreshToken) {
        return refreshAccessToken(token)
      }

      return token
    },

    async session({ session, token }) {
      session.accessToken = token.accessToken as string
      // Expose refresh error to client so UI can prompt re-auth
      if (token.error) {
        ;(session as unknown as { error?: string }).error = token.error as string
      }
      return session
    },
  },
  secret: process.env.NEXTAUTH_SECRET || "founderpilot-secret-key-hackathon",
})

export { handler as GET, handler as POST }
