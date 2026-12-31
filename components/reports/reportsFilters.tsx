"use client";

import { reportsHref, reportStatusLabels } from "@/lib/report";
import { searchDebounceMs } from "@/lib/search";
import { useRouter } from "next/navigation";
import { MagnifyingGlass } from "phosphor-react";
import { useEffect, useState } from "react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group";
import { NativeSelect, NativeSelectOption } from "../ui/native-select";

interface Props {
  status: string;
  searchToken: string;
  isAdmin: boolean;
}

function ReportsFilters({ status, searchToken, isAdmin }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState(searchToken);
  const [urlSearchToken, setUrlSearchToken] = useState(searchToken);
  const [requestedSearchToken, setRequestedSearchToken] = useState(searchToken);
  const nextSearchToken = search.trim();

  if (searchToken !== urlSearchToken) {
    setUrlSearchToken(searchToken);
    if (searchToken !== requestedSearchToken) {
      setRequestedSearchToken(searchToken);
      setSearch(searchToken);
    }
  }

  useEffect(() => {
    if (nextSearchToken === searchToken) {
      return;
    }
    const timeout = setTimeout(() => {
      setRequestedSearchToken(nextSearchToken);
      router.replace(reportsHref({ status, searchToken: nextSearchToken, page: 1 }));
    }, searchDebounceMs);
    return () => clearTimeout(timeout);
  }, [router, status, nextSearchToken, searchToken]);

  const handleStatusChange = (nextStatus: string) => {
    setRequestedSearchToken(nextSearchToken);
    router.replace(reportsHref({ status: nextStatus, searchToken: nextSearchToken, page: 1 }));
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <NativeSelect
        value={status}
        onChange={event => handleStatusChange(event.target.value)}
        aria-label="Status"
      >
        <NativeSelectOption value="">All statuses</NativeSelectOption>
        {Object.entries(reportStatusLabels)
          .filter(([value]) => !isAdmin || value !== "cancelled")
          .map(([value, label]) => (
            <NativeSelectOption key={value} value={value}>
              {label}
            </NativeSelectOption>
          ))}
      </NativeSelect>
      {isAdmin && (
        <InputGroup className="w-full md:w-72">
          <InputGroupAddon>
            <MagnifyingGlass size={16} color="var(--foreground)" />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Search by track title"
            aria-label="Search by track title"
            className="placeholder:text-foreground/50"
          />
        </InputGroup>
      )}
    </div>
  );
}

export default ReportsFilters;
