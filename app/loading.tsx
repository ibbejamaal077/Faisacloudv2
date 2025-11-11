export default function Loading() {
  return (
    <div className="h-screen w-screen grid place-items-center">
      <div className="flex flex-col items-center gap-3" aria-busy="true" aria-live="polite">
        <div className="h-10 w-10 rounded-full border-4 border-blue-500 border-t-transparent animate-spin" />
        <p className="text-sm text-muted-foreground">Loading…</p>
      </div>
    </div>
  )
}
