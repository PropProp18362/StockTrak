import { DashboardSkeleton } from "../components/dashboard-skeleton";

export default function RootLoading() {
  return (
    <div className="px-4 pb-8 pt-20 sm:px-6 lg:px-10">
      <DashboardSkeleton />
    </div>
  );
}
