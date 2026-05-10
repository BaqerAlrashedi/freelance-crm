export function SkeletonCard() {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-full bg-gray-700" />
        <div className="w-4 h-4 rounded bg-gray-700" />
      </div>
      <div className="h-4 bg-gray-700 rounded w-3/4 mb-3" />
      <div className="h-3 bg-gray-800 rounded w-1/2 mb-2" />
      <div className="h-3 bg-gray-800 rounded w-2/3" />
    </div>
  );
}

export function SkeletonTable() {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden animate-pulse">
      <div className="border-b border-gray-800 px-6 py-4 flex gap-8">
        {[1,2,3,4].map(i => (
          <div key={i} className="h-3 bg-gray-700 rounded w-20" />
        ))}
      </div>
      {[1,2,3,4,5].map(i => (
        <div key={i} className="border-b border-gray-800/50 px-6 py-4 flex gap-8">
          {[1,2,3,4].map(j => (
            <div key={j} className="h-3 bg-gray-800 rounded w-20" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function SkeletonStat() {
  return (
    <div className="rounded-xl border border-gray-800 p-6 animate-pulse">
      <div className="h-3 bg-gray-700 rounded w-24 mb-3" />
      <div className="h-8 bg-gray-700 rounded w-16" />
    </div>
  );
}