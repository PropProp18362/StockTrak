import type { ReactNode } from "react";

import { PageBackground } from "../../components/page-background";
import { SidebarNavigation } from "../../components/sidebar-navigation";
import { TopNavigationBar } from "../../components/top-navigation-bar";

export default function ApplicationLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen w-full overflow-hidden bg-background">
      <PageBackground />
      <SidebarNavigation />
      <div className="relative z-10 flex min-h-screen w-full flex-1 flex-col pl-0 lg:pl-72">
        <TopNavigationBar />
        <main className="flex-1 px-4 pb-8 pt-20 sm:px-6 lg:px-10">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
