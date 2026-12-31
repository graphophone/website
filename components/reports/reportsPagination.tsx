import { getPageNumbers } from "@/lib/pagination";
import { Fragment } from "react";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../ui/pagination";

interface Props {
  page: number;
  pagesCount: number;
  getHref: (page: number) => string;
}

function ReportsPagination({ page, pagesCount, getHref }: Props) {
  const pageNumbers = getPageNumbers(page, pagesCount);

  return (
    <Pagination>
      <PaginationContent>
        {page > 1 && (
          <PaginationItem>
            <PaginationPrevious href={getHref(page - 1)} />
          </PaginationItem>
        )}
        {pageNumbers.map((pageNumber, idx) => (
          <Fragment key={pageNumber}>
            {idx > 0 && pageNumber - pageNumbers[idx - 1] > 1 && (
              <PaginationItem>
                <PaginationEllipsis />
              </PaginationItem>
            )}
            <PaginationItem>
              <PaginationLink href={getHref(pageNumber)} isActive={pageNumber === page}>
                {pageNumber}
              </PaginationLink>
            </PaginationItem>
          </Fragment>
        ))}
        {page < pagesCount && (
          <PaginationItem>
            <PaginationNext href={getHref(page + 1)} />
          </PaginationItem>
        )}
      </PaginationContent>
    </Pagination>
  );
}

export default ReportsPagination;
