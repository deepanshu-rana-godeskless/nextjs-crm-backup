"use client";

import * as React from "react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from "@/components/ui/drawer";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CircleCheckBig,
  X,
  Loader,
  FolderDown,
} from "lucide-react";
import { formatToIST } from "@/lib/utils";
import { getDownloadHistory } from "@/app/(main)/core/reports/services";
import type { DownloadHistoryItem } from "@/app/(main)/core/reports/types/reports";

interface DownloadHistoryDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DownloadHistoryDrawer({
  open,
  onOpenChange,
}: DownloadHistoryDrawerProps) {
  const [data, setData] = React.useState<DownloadHistoryItem[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [totalCount, setTotalCount] = React.useState(0);

  const fetchHistory = React.useCallback(async (page: number) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token") ?? "";
      const res = await getDownloadHistory(token, page);
      if (res.results?.status && res.results.data) {
        setData(res.results.data);
        setTotalCount(res.count ?? 0);
        setTotalPages(res.total_pages ?? 1);
        setCurrentPage(page);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (open) fetchHistory(1);
  }, [open, fetchHistory]);

  const goToPage = (page: number) => {
    const target = Math.max(1, Math.min(page, totalPages));
    fetchHistory(target);
  };

  const pageSize = 20;
  const startItem = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalCount);

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction="bottom">
      <DrawerContent className="w-full max-h-[85vh] rounded-t-lg flex flex-col">
        <DrawerHeader className="border-b px-6 py-4">
          <DrawerTitle>Download History</DrawerTitle>
          <DrawerDescription>
            View your past export requests and download files.
          </DrawerDescription>
        </DrawerHeader>

        <div className="flex-1 overflow-auto px-6 py-4">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : data.length === 0 ? (
            <div className="flex items-center justify-center min-h-[200px]">
              <p className="text-sm text-muted-foreground">
                No download history found.
              </p>
            </div>
          ) : (
            <div className="border rounded-lg overflow-auto">
              <Table>
                <TableHeader className="bg-muted">
                  <TableRow>
                    <TableHead className="text-center w-[50px]">
                      Sr.No
                    </TableHead>
                    <TableHead className="text-center">Ref ID</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead className="text-center">
                      Tickets Count
                    </TableHead>
                    <TableHead>Requested For</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-center">Link</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((item, index) => (
                    <TableRow key={item.ref_id}>
                      <TableCell className="text-center text-sm tabular-nums">
                        {(currentPage - 1) * pageSize + index + 1}
                      </TableCell>
                      <TableCell className="text-center text-sm font-mono">
                        {item.ref_id}
                      </TableCell>
                      <TableCell className="text-sm">
                        {item.user_name || "-"}
                      </TableCell>
                      <TableCell className="text-center text-sm tabular-nums">
                        {item.no_of_tickets}
                      </TableCell>
                      <TableCell className="text-sm">
                        {item.combinations?.join(", ") || "-"}
                      </TableCell>
                      <TableCell className="text-center">
                        <StatusBadge status={item.status} />
                      </TableCell>
                      <TableCell className="text-center">
                        <DownloadLink
                          attachmentKey={item.attachment_key}
                          status={item.status}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {!loading && data.length > 0 && (
          <div className="border-t px-6 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              {totalCount === 0 ? (
                "No records"
              ) : (
                <>
                  Showing {startItem.toLocaleString()}–
                  {endItem.toLocaleString()} of{" "}
                  {totalCount.toLocaleString()} records
                </>
              )}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 hidden lg:flex"
                onClick={() => goToPage(1)}
                disabled={currentPage <= 1}
              >
                <ChevronsLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage <= 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium px-2">
                Page {currentPage} of {totalPages || 1}
              </span>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage >= totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 hidden lg:flex"
                onClick={() => goToPage(totalPages)}
                disabled={currentPage >= totalPages}
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
}

// ── Status Badge ────────────────────────────────────────────────────────────

function StatusBadge({
  status,
}: {
  status: "SUCCESS" | "FAILED" | "IN PROGRESS";
}) {
  if (status === "SUCCESS") {
    return (
      <Badge
        variant="outline"
        className="border-green-300 bg-green-50 text-green-700 gap-1 min-w-[110px] justify-center"
      >
        <CircleCheckBig className="h-3.5 w-3.5" />
        Successful
      </Badge>
    );
  }
  if (status === "FAILED") {
    return (
      <Badge
        variant="outline"
        className="border-red-300 bg-red-50 text-red-700 gap-1 min-w-[110px] justify-center"
      >
        <X className="h-3.5 w-3.5" />
        Failed
      </Badge>
    );
  }
  // IN PROGRESS
  return (
    <Badge
      variant="outline"
      className="border-yellow-300 bg-yellow-50 text-yellow-700 gap-1 min-w-[110px] justify-center"
    >
      <Loader className="h-3.5 w-3.5 animate-spin" />
      In Progress
    </Badge>
  );
}

// ── Download Link ───────────────────────────────────────────────────────────

function DownloadLink({
  attachmentKey,
  status,
}: {
  attachmentKey: string;
  status: string;
}) {
  if (attachmentKey) {
    return (
      <a
        href={attachmentKey}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-primary hover:underline text-sm"
      >
        <FolderDown className="h-4 w-4" />
        Zip
      </a>
    );
  }
  if (status === "IN PROGRESS") {
    return (
      <span className="text-xs text-muted-foreground">Not Available Yet</span>
    );
  }
  return <span className="text-xs text-muted-foreground">Not Available</span>;
}
