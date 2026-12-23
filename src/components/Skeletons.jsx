const Bone = ({ className }) => <div className={`animate-pulse bg-line/80 ${className}`} />

const Loading = ({ children, className }) => (
  <div role="status" aria-label="Loading" className={className}>
    {children}
  </div>
)

export const HomeSkeleton = () => (
  <Loading className="space-y-4">
    <Bone className="h-7 w-36 rounded-full" />
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-5">
      {[0, 1, 2, 3].map((i) => <Bone key={i} className="h-95 rounded-[26px] lg:h-140 lg:rounded-[30px]" />)}
    </div>
  </Loading>
)

export const DetailSkeleton = () => (
  <Loading className="space-y-3 px-3 pt-3 md:mx-auto md:grid md:max-w-[1280px] md:grid-cols-2 md:gap-6 md:space-y-0 md:px-8 md:pt-15 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
    <Bone className="aspect-[4/5] w-full rounded-[26px] md:max-h-[calc(100dvh-10rem)] lg:rounded-[30px]" />
    <Bone className="h-120 rounded-[26px] lg:rounded-[30px]" />
  </Loading>
)

export const ListSkeleton = () => (
  <Loading className="space-y-3">
    {[0, 1, 2, 3].map((i) => <Bone key={i} className="h-28 rounded-3xl" />)}
  </Loading>
)
