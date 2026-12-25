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
  <Loading className="md:mx-auto md:grid md:max-w-[1280px] md:grid-cols-2 md:gap-10 md:px-8 md:pt-10">
    <Bone className="aspect-[4/5] w-full md:max-h-[calc(100dvh-10rem)] md:rounded-3xl" />
    <div className="relative -mt-7 space-y-4 rounded-t-[28px] bg-page px-4 pt-7 md:mt-0 md:px-0">
      <Bone className="h-7 w-20 rounded-full" />
      <Bone className="h-8 w-3/4 rounded-full" />
      <Bone className="h-8 w-28 rounded-full" />
      <Bone className="h-36 rounded-3xl" />
    </div>
  </Loading>
)

export const ListSkeleton = () => (
  <Loading className="space-y-3">
    {[0, 1, 2, 3].map((i) => <Bone key={i} className="h-28 rounded-3xl" />)}
  </Loading>
)

/** The product cards in admin. */
export const CardListSkeleton = () => (
  <Loading className="grid gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4 lg:gap-5">
    {[0, 1, 2, 3].map((i) => <Bone key={i} className="h-44 rounded-[26px] md:h-105" />)}
  </Loading>
)
