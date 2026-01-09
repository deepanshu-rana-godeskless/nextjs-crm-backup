// visit-status-config.ts
import { VisitStatus } from "./visit-helpers";
// visit-status-config.ts

export const VISIT_STATUS_CONFIG: Record<
  VisitStatus,
  {
    label: string;
    className: string;
  }
> = {
  [VisitStatus.OPEN]: {
    label: "Open",
    className: "bg-blue-500 text-white",
  },
  [VisitStatus.INPROGRESS]: {
    label: "In Progress",
    className: "bg-indigo-500 text-white",
  },
  [VisitStatus.PENDING]: {
    label: "Pending",
    className: "bg-yellow-500 text-black",
  },
  [VisitStatus.RESOLVED]: {
    label: "Resolved",
    className: "bg-green-500 text-white",
  },
  [VisitStatus.CLOSED]: {
    label: "Closed",
    className: "bg-slate-500 text-white",
  },
  [VisitStatus.CLOSURE]: {
    label: "Closure",
    className: "bg-slate-600 text-white",
  },
  [VisitStatus.CANCELLED]: {
    label: "Cancelled",
    className: "bg-red-500 text-white",
  },
  [VisitStatus.CRITICAL]: {
    label: "Critical",
    className: "bg-red-600 text-white animate-pulse",
  },
  [VisitStatus.REOPEN]: {
    label: "Reopen",
    className: "bg-purple-500 text-white",
  },
  [VisitStatus.WAITING_ON_CUSTOMER]: {
    label: "Waiting on Customer",
    className: "bg-orange-500 text-white",
  },
  [VisitStatus.WAITING_ON_THIRD_PARTY]: {
    label: "Waiting on Third Party",
    className: "bg-orange-400 text-white",
  },
  [VisitStatus.ACCEPTED_BY_TECHNICIAN]: {
    label: "Accepted by Technician",
    className: "bg-emerald-500 text-white",
  },
  [VisitStatus.REJECTED_BY_TECHNICIAN]: {
    label: "Rejected by Technician",
    className: "bg-rose-500 text-white",
  },
  [VisitStatus.REASSIGNMENT]: {
    label: "Reassign",
    className: "bg-cyan-500 text-white",
  },
  [VisitStatus.RESCHEDULE]: {
    label: "Reschedule",
    className: "bg-teal-500 text-white",
  },
};
