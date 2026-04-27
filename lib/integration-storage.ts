/** Integration prefs scoped per Firebase user so accounts never leak across logins. */

export function githubUsernameStorageKey(uid: string) {
  return `fp_github_username:${uid}`
}

export function integrationsLastFetchedKey(uid: string) {
  return `fp_last_fetched:${uid}`
}

/** NextAuth Google session belongs to this Firebase account (same email). */
export function googleSessionMatchesFirebase(
  session: { user?: { email?: string | null } | null } | null | undefined,
  firebaseEmail?: string | null,
) {
  const g = session?.user?.email?.trim().toLowerCase()
  const f = firebaseEmail?.trim().toLowerCase()
  return Boolean(g && f && g === f)
}
