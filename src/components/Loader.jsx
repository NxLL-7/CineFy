const Loader = () => {
  return (
    <div className="min-h-[100dvh] pt-28 pb-16 px-4 md:px-10 max-w-7xl mx-auto">
      {/* Glass Hero Skeleton */}
      <div className="glass rounded-3xl p-6 sm:p-10 md:p-14 min-h-[480px] flex flex-col-reverse md:flex-row items-center justify-between gap-10 mb-14">
        <div className="w-full md:w-3/5 flex flex-col gap-5">
          <div className="h-6 w-36 rounded-full skeleton-shimmer" />
          <div className="h-14 w-4/5 rounded-2xl skeleton-shimmer" />
          <div className="h-5 w-48 rounded-full skeleton-shimmer" />
          <div className="h-20 w-full max-w-xl rounded-2xl skeleton-shimmer" />
          <div className="flex gap-4 pt-2">
            <div className="h-12 w-40 rounded-xl skeleton-shimmer" />
            <div className="h-12 w-36 rounded-xl skeleton-shimmer" />
          </div>
        </div>
        <div className="w-[180px] sm:w-[220px] md:w-[260px] aspect-[2/3] rounded-2xl skeleton-shimmer shrink-0" />
      </div>

      {/* Movie Row Skeletons */}
      {[1, 2].map((section) => (
        <div key={section} className="mb-12">
          <div className="w-52 h-7 rounded-full skeleton-shimmer mb-6" />
          <div className="flex gap-6 overflow-hidden">
            {[1, 2, 3, 4, 5].map((card) => (
              <div
                key={card}
                className="min-w-[175px] md:min-w-[215px] aspect-[2/3] rounded-2xl skeleton-shimmer shrink-0"
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Loader;
