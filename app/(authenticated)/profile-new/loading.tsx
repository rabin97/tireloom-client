export default function Loading() {
  return (
    <div className="app-shell flex min-h-screen items-center justify-center">
      <div className="app-shell-overlay" />
      <div className="size-8 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
    </div>
  );
}
