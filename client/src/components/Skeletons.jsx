import Sidebar from "./Sidebar";

export const SkeletonBlock = ({ className = "" }) => (
  <span
    aria-hidden="true"
    className={`skeleton block rounded-md ${className}`}
  />
);

const StatCardSkeleton = () => (
  <div className="min-h-[164px] rounded-2xl border border-[#ebebeb] bg-white px-6 py-5 shadow-[0_1px_3px_rgba(0,0,0,0.08)] sm:px-7 sm:py-6">
    <SkeletonBlock className="h-3 w-16" />
    <SkeletonBlock className="mt-4 h-8 w-14" />
    <SkeletonBlock className="mt-7 h-6 w-24 rounded-full" />
  </div>
);

const TaskRowSkeleton = () => (
  <div className="flex items-center gap-3 rounded-[14px] border border-[#ebebeb] bg-white px-4 py-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)] sm:px-5 sm:py-[18px]">
    <SkeletonBlock className="h-2.5 w-2.5 shrink-0 rounded-full" />
    <div className="min-w-0 flex-1 space-y-2">
      <SkeletonBlock className="h-4 w-2/5 max-w-xs" />
      <SkeletonBlock className="h-3 w-24" />
    </div>
    <SkeletonBlock className="h-7 w-20 shrink-0 rounded-lg" />
    <SkeletonBlock className="h-6 w-6 shrink-0 rounded-md" />
  </div>
);

export const DashboardSkeleton = () => (
  <div
    className="flex min-h-screen flex-col bg-[#fafafa] md:flex-row"
    role="status"
    aria-label="Loading dashboard"
  >
    <Sidebar />
    <main className="min-w-0 flex-1 p-6 sm:p-8">
      <div className="mx-auto max-w-[1180px]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2.5">
            <SkeletonBlock className="mt-2 h-9 w-72 max-w-full" />
            <SkeletonBlock className="h-4 w-64 max-w-full" />
          </div>
          <SkeletonBlock className="h-10 w-32 rounded-md" />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <StatCardSkeleton key={index} />
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-2xl border border-[#ebebeb] bg-[#fafafa] p-5">
            <SkeletonBlock className="mb-4 h-4 w-28" />
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 rounded-xl border border-[#ebebeb] bg-white px-3 py-4"
                >
                  <SkeletonBlock className="h-8 w-8 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <SkeletonBlock className="h-4 w-3/5" />
                    <SkeletonBlock className="h-3 w-28" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#ebebeb] bg-[#fafafa] p-5">
            <SkeletonBlock className="mb-4 h-4 w-28" />
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 rounded-xl border border-[#ebebeb] bg-white px-3 py-4"
                >
                  <div className="flex -space-x-2">
                    <SkeletonBlock className="h-8 w-8 rounded-full border-2 border-white" />
                    <SkeletonBlock className="h-8 w-8 rounded-full border-2 border-white" />
                  </div>
                  <SkeletonBlock className="h-4 flex-1" />
                  <SkeletonBlock className="h-5 w-16 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
);

export const TasksTabSkeleton = () => (
  <div role="status" aria-label="Loading tasks">
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <StatCardSkeleton key={index} />
      ))}
    </div>
    <SkeletonBlock className="mb-4 h-8 w-24 rounded-md" />
    <div className="space-y-2">
      {Array.from({ length: 3 }).map((_, index) => (
        <TaskRowSkeleton key={index} />
      ))}
    </div>
  </div>
);

export const ProjectDetailsSkeleton = () => (
  <section
    className="min-h-screen bg-[#fafafa] px-3 py-5 sm:px-6 sm:py-7"
    role="status"
    aria-label="Loading project"
  >
    <div className="mx-auto max-w-[1180px] rounded-2xl border border-[#ebebeb] bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:p-6">
      <div className="mb-6 flex items-start gap-3">
        <SkeletonBlock className="h-8 w-8 shrink-0 rounded-full" />
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <SkeletonBlock className="h-6 w-48" />
            <SkeletonBlock className="h-5 w-14 rounded-sm" />
          </div>
          <SkeletonBlock className="h-3 w-64 max-w-full" />
        </div>
      </div>

      <SkeletonBlock className="mb-6 h-11 w-96 max-w-full rounded-lg" />
      <TasksTabSkeleton />
    </div>
  </section>
);

export const MembersTabSkeleton = () => (
  <div className="space-y-3" role="status" aria-label="Loading members">
    <SkeletonBlock className="mb-4 h-8 w-28 rounded-md" />
    {Array.from({ length: 3 }).map((_, index) => (
      <div
        key={index}
        className="flex items-center gap-3 rounded-2xl border border-[#ebebeb] bg-white px-4 py-3"
      >
        <SkeletonBlock className="h-8 w-8 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <SkeletonBlock className="h-4 w-36" />
          <SkeletonBlock className="h-3 w-48 max-w-full" />
        </div>
        <SkeletonBlock className="h-8 w-24 shrink-0 rounded-lg" />
      </div>
    ))}
  </div>
);

export const NotesTabSkeleton = () => (
  <div className="space-y-3" role="status" aria-label="Loading notes">
    <SkeletonBlock className="mb-4 h-8 w-24 rounded-md" />
    {Array.from({ length: 3 }).map((_, index) => (
      <div
        key={index}
        className="space-y-2.5 rounded-md border border-[#ebebeb] bg-white p-4"
      >
        <SkeletonBlock className="h-3.5 w-full" />
        <SkeletonBlock className="h-3.5 w-5/6" />
        <SkeletonBlock className="h-3.5 w-2/5" />
        <div className="flex items-center justify-between pt-2">
          <SkeletonBlock className="h-3 w-28" />
          <div className="flex gap-2">
            <SkeletonBlock className="h-9 w-9 rounded-xl" />
            <SkeletonBlock className="h-9 w-9 rounded-xl" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

export const AllTasksRowsSkeleton = () => (
  <div
    className="divide-y divide-[#f2f2f2]"
    role="status"
    aria-label="Loading tasks"
  >
    {Array.from({ length: 5 }).map((_, index) => (
      <div
        key={index}
        className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5"
      >
        <div className="flex shrink-0 items-center gap-2 sm:w-36">
          <SkeletonBlock className="h-8 w-8 rounded-full" />
          <SkeletonBlock className="h-3.5 w-20" />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <SkeletonBlock className="h-4 w-3/5 max-w-sm" />
          <SkeletonBlock className="h-3 w-40" />
        </div>
        <SkeletonBlock className="h-2.5 w-2.5 shrink-0 rounded-full" />
      </div>
    ))}
  </div>
);

export const TeamMembersSkeleton = () => (
  <div className="space-y-3" role="status" aria-label="Loading team">
    {Array.from({ length: 4 }).map((_, index) => (
      <div
        key={index}
        className="flex flex-col gap-4 rounded-[12px] border border-[#ebebeb] bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
      >
        <div className="flex min-w-0 items-center gap-3">
          <SkeletonBlock className="h-10 w-10 shrink-0 rounded-full" />
          <div className="min-w-0 space-y-1.5">
            <SkeletonBlock className="h-4 w-36" />
            <SkeletonBlock className="h-3 w-48 max-w-full" />
          </div>
        </div>
        <SkeletonBlock className="h-6 w-20 rounded-full" />
      </div>
    ))}
  </div>
);

export const SubtasksSkeleton = () => (
  <div className="space-y-2.5" role="status" aria-label="Loading subtasks">
    {Array.from({ length: 2 }).map((_, index) => (
      <div
        key={index}
        className="flex min-h-12 items-center gap-3 rounded-lg border border-[#ebebeb] bg-white px-4 py-3"
      >
        <SkeletonBlock className="h-5 w-5 shrink-0 rounded-[5px]" />
        <SkeletonBlock className="h-4 w-2/3" />
      </div>
    ))}
  </div>
);

export const AppPageSkeleton = () => (
  <div
    className="min-h-screen bg-[#fafafa] p-6 sm:p-8"
    role="status"
    aria-label="Loading"
  >
    <div className="mx-auto max-w-[1180px] space-y-6">
      <div className="space-y-2.5">
        <SkeletonBlock className="h-8 w-56 max-w-full" />
        <SkeletonBlock className="h-4 w-72 max-w-full" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <StatCardSkeleton key={index} />
        ))}
      </div>
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <TaskRowSkeleton key={index} />
        ))}
      </div>
    </div>
  </div>
);
