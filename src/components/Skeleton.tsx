/** A grey bar in the place of something that is still loading. Give it the size of the real thing. */
export function SkeletonBar({ className }: { className: string }) {
  return <div className={`rounded-lg bg-line/20 ${className}`} />
}

/** In the place of a label, perhaps a hint, and an input. */
export function SkeletonField({ hasHint = false }: { hasHint?: boolean }) {
  return (
    <div className="pt-1">
      <SkeletonBar className="h-4 w-28" />
      {hasHint && <SkeletonBar className="mt-1 h-4 w-48" />}
      <SkeletonBar className="mt-2 h-11" />
    </div>
  )
}

/** In the place of the line that says how many results there are. */
export function SkeletonCount() {
  return (
    <div className="py-1">
      <SkeletonBar className="h-4 w-20" />
    </div>
  )
}
