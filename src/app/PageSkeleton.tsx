import { SkeletonBar } from '@/components/Skeleton'

/** Shown when the app is opened at a page whose code is still loading. */
export function PageSkeleton() {
  return (
    <div>
      <p role="status" className="sr-only">
        Loading page…
      </p>
      <div aria-hidden="true" className="shimmer min-h-dvh space-y-4">
        <SkeletonBar className="h-9 w-48" />
        <SkeletonBar className="h-40" />
        <SkeletonBar className="h-24" />
        <SkeletonBar className="h-24" />
      </div>
    </div>
  )
}
