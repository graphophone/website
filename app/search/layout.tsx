import SearchHeader from "@/components/search/searchHeader";
import { Card } from "@/components/ui/card";
import React, { Suspense } from "react";

function SearchLayout({ children }: { children: React.ReactNode }) {
  return (
    <Card className="w-full py-0 gap-0 flex flex-col">
      <Suspense>
        <SearchHeader />
      </Suspense>

      <div className="flex w-full grow flex-col px-4 py-4 md:px-16">
        {children}
      </div>
    </Card>
  );
}

export default SearchLayout;
