/** @file Reads the latest release of each product from the GitHub API. */

/** A published release. */
export interface Release {
  readonly tag: string
  readonly publishedAt: string
}

/** A release tag that is safe to draw: a version, with an optional prerelease suffix. */
const TAG = /^v?\d+(\.\d+)*(-[\w.]+)?$/

/**
 * Checks an API answer before it is drawn.
 *
 * @param repo - Repository the answer is for, named in errors.
 * @param body - The parsed answer.
 * @returns The release.
 * @throws When the tag or date is missing or malformed.
 */
export function parseRelease(repo: string, body: unknown): Release {
  const { tag_name: tag, published_at: publishedAt } = (body ?? {}) as Record<string, unknown>
  if (typeof tag !== 'string' || !TAG.test(tag)) throw new Error(`${repo}: unexpected release tag ${JSON.stringify(tag)}`)
  if (typeof publishedAt !== 'string' || Number.isNaN(Date.parse(publishedAt))) {
    throw new Error(`${repo}: unexpected release date ${JSON.stringify(publishedAt)}`)
  }
  return { tag, publishedAt }
}

/**
 * Fetches a repository's latest release. `GITHUB_TOKEN` raises the rate limit when it is set.
 *
 * @param repo - Owner and name.
 * @returns The release.
 * @throws When GitHub refuses the request or answers with something unexpected.
 */
export async function latestRelease(repo: string): Promise<Release> {
  const token = process.env.GITHUB_TOKEN
  const response = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
    headers: { accept: 'application/vnd.github+json', ...(token && { authorization: `Bearer ${token}` }) },
  })
  if (!response.ok) throw new Error(`${repo}: GitHub answered ${response.status}`)
  return parseRelease(repo, await response.json())
}
