interface GitHubStarsProps {
  repo: string;
}

async function fetchStars(repo: string): Promise<number | null> {
  try {
    const response = await fetch(`https://api.github.com/repos/${repo}`, {
      next: { revalidate: 3600 }, // Cache for 1 hour
    });
    if (response.ok) {
      const data = await response.json();
      return data.stargazers_count;
    }
  } catch (error) {
    console.error('Failed to fetch GitHub stars:', error);
  }
  return null;
}

function formatStars(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k`;
  }
  return count.toString();
}

export async function GitHubStars({ repo }: GitHubStarsProps) {
  const stars = await fetchStars(repo);

  return (
    <a
      href={`https://github.com/${repo}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
    >
      <span>⭐</span>
      <span>{stars !== null ? formatStars(stars) : 'N/A'}</span>
    </a>
  );
}
