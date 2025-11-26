interface BundleSizeProps {
  package: string;
}

async function fetchSize(packageName: string): Promise<string | null> {
  try {
    const response = await fetch(
      `https://bundlephobia.com/api/size?package=${encodeURIComponent(packageName)}`,
      {
        next: { revalidate: 3600 }, // Cache for 1 hour
      }
    );
    if (response.ok) {
      const data = await response.json();
      // gzip size is more commonly used
      return formatBytes(data.gzip);
    }
  } catch (error) {
    console.error('Failed to fetch bundle size:', error);
  }
  return null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  return `${(bytes / 1024).toFixed(1)} kB`;
}

export async function BundleSize({ package: packageName }: BundleSizeProps) {
  const size = await fetchSize(packageName);
  const bundlephobiaUrl = `https://bundlephobia.com/package/${encodeURIComponent(packageName)}`;

  return (
    <a
      href={bundlephobiaUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
    >
      <span>💾</span>
      <span>{size ?? 'N/A'}</span>
    </a>
  );
}
