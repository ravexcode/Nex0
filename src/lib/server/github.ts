export type GithubIssue = {
  number: number;
  title: string;
  state: string;
  url: string;
};

const MOCK_ISSUES: GithubIssue[] = [
  { number: 12, title: "Fix the local login redirect", state: "open", url: "https://github.com/ravexzero/demo/issues/12" },
  { number: 18, title: "Export the project flowchart", state: "open", url: "https://github.com/ravexzero/demo/issues/18" },
  { number: 9, title: "Document the workspace setup", state: "closed", url: "https://github.com/ravexzero/demo/issues/9" },
];

export function githubMode() {
  return process.env.GITHUB_TOKEN ? "live" as const : "mock" as const;
}

export async function listGithubIssues(owner: string, repo: string): Promise<{ mode: "live" | "mock"; issues: GithubIssue[] }> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    return {
      mode: "mock",
      issues: MOCK_ISSUES.map((issue) => ({
        ...issue,
        url: `https://github.com/${owner}/${repo}/issues/${issue.number}`,
      })),
    };
  }

  const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/issues?state=all&per_page=20`, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "User-Agent": "ravexzero",
    },
  });

  if (!response.ok) {
    throw new Error(`GitHub returned ${response.status}`);
  }

  const payload = await response.json() as Array<{ number: number; title: string; state: string; html_url: string; pull_request?: unknown }>;
  return {
    mode: "live",
    issues: payload
      .filter((issue) => !issue.pull_request)
      .map((issue) => ({
        number: issue.number,
        title: issue.title,
        state: issue.state,
        url: issue.html_url,
      })),
  };
}
