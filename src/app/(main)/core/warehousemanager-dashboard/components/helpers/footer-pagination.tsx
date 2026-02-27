"use client";

import * as React from "react";
import { ChevronsLeft, ChevronsRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface FooterPaginationProps {
  currentPage: number;
  totalPages: number;
  totalCount?: number;
  pageSize?: number;
  loading?: boolean;
  onPageChange: (page: number) => void;
  itemLabel?: string;
}

export function FooterPagination({
  currentPage,
  totalPages,
  totalCount,
  pageSize,
  loading,
  onPageChange,
  itemLabel = "items",
}: FooterPaginationProps) {
  const goToPage = (page: number) => {
    if (loading) return;
    onPageChange(Math.max(1, Math.min(page, totalPages)));
  };

  const isFirstPage = currentPage <= 1;
  const isLastPage = currentPage >= totalPages || totalPages <= 1;

  const { startItem, endItem } = React.useMemo(() => {
    if (!totalCount || !pageSize) return { startItem: null, endItem: null };
    if (totalCount === 0) return { startItem: 0, endItem: 0 };
    return {
      startItem: (currentPage - 1) * pageSize + 1,
      endItem: Math.min(currentPage * pageSize, totalCount),
    };
  }, [currentPage, pageSize, totalCount]);

  return (
    <div className="flex items-center justify-between w-full px-2">
      {/* Left: item range */}
      <p className="flex-1 text-sm text-muted-foreground">
        {startItem !== null && endItem !== null && totalCount ? (
          totalCount === 0 ? (
            `No ${itemLabel} found`
          ) : (
            <>Showing {startItem}–{endItem} of {totalCount} {itemLabel}</>
          )
        ) : (
          `Page ${currentPage} of ${totalPages}`
        )}
      </p>

      {/* Right: page label + nav buttons */}
      <div className="flex items-center space-x-6 lg:space-x-8">
        <span className="flex w-[110px] items-center justify-center text-sm font-medium">
          Page {currentPage} of {totalPages}
        </span>

        <div className="flex items-center space-x-2">
          <Button
            variant="outline" size="icon"
            disabled={isFirstPage || loading}
            onClick={() => goToPage(1)}
            className="hidden h-8 w-8 lg:flex"
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline" size="icon"
            disabled={isFirstPage || loading}
            onClick={() => goToPage(currentPage - 1)}
            className="h-8 w-8"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline" size="icon"
            disabled={isLastPage || loading}
            onClick={() => goToPage(currentPage + 1)}
            className="h-8 w-8"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline" size="icon"
            disabled={isLastPage || loading}
            onClick={() => goToPage(totalPages)}
            className="hidden h-8 w-8 lg:flex"
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}