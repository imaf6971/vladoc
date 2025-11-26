interface ErrorType {
  title?: string;
  message: string;
  column?: number;
  line?: number;
  path?: string;
}

export function ErrorMessage({ error, ...props }: { error: ErrorType }) {
  const { message, title } = error;

  return (
    <div className="bg-white dark:bg-fd-card border-2 border-red-400 dark:border-red-500 rounded-lg p-6" {...props}>
      <h2 className="text-red-500 dark:text-red-400 text-xl mb-4">{title || 'Error'}</h2>
      <pre className="text-fd-muted-foreground whitespace-pre-wrap break-words leading-tight">
        {message}
      </pre>
    </div>
  );
}



