/**
 * Reads the public GitHub releases of the Ravexzero repository for the
 * changelog. Cached for an hour; returns null when GitHub cannot be reached
 * so the page can link to the releases page instead.
 */

export const RELEASES_REPO = "ravexcode/nexzero";
export const RELEASES_URL = `https://github.com/${RELEASES_REPO}/releases`;

export interface Release {
  id: number;
  name: string;
  tag: string;
  url: string;
  body: string;
  publishedAt: string;
  prerelease: boolean;
}

type GitHubRelease = {
  id: number;
  name: string | null;
  tag_name: string;
  html_url: string;
  body: string | null;
  published_at: string | null;
  draft: boolean;
  prerelease: boolean;
};

export async function getReleases(limit = 20): Promise<Release[] | null> {
  try {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

    const res = await fetch(`https://api.github.com/repos/${RELEASES_REPO}/releases?per_page=${limit}`, {
      headers,
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;

    const data = (await res.json()) as GitHubRelease[];
    return data
      .filter((release) => !release.draft && release.published_at)
      .map((release) => ({
        id: release.id,
        name: release.name || release.tag_name,
        tag: release.tag_name,
        url: release.html_url,
        body: (release.body ?? "").replaceAll("\r\n", "\n"),
        publishedAt: release.published_at!,
        prerelease: release.prerelease,
      }));
  } catch {
    return null;
  }
}
