"use client";

import { RequestStatus, RequestUrgency, ServiceRequest } from "@/types";

type AdminTableProps = {
  requests: ServiceRequest[];
  updatingId: string | null;
  selectedRequestId: string | null;
  onStatusChange: (requestId: string, status: RequestStatus) => void;
  onSelectRequest: (requestId: string) => void;
  onDeleteRequest: (requestId: string) => void;
};

const statusClassName: Record<RequestStatus, string> = {
  pending: "status-pill status-pill-pending",
  contacted: "status-pill status-pill-contacted",
  closed: "status-pill status-pill-closed",
};

const urgencyClassName: Record<RequestUrgency, string> = {
  standard:
    "inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700",
  urgent:
    "inline-flex rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700",
  emergency:
    "inline-flex rounded-full bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-700",
};

const formatDate = (isoDate: string) => {
  const date = new Date(isoDate);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

export function AdminTable({
  requests,
  updatingId,
  selectedRequestId,
  onStatusChange,
  onSelectRequest,
  onDeleteRequest,
}: AdminTableProps) {
  if (requests.length === 0) {
    return (
      <div className="surface p-8 text-center">
        <h2 className="text-xl font-semibold text-slate-900">
          No Requests Yet
        </h2>
        <p className="mt-2 text-subtle">
          Submitted service requests will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="surface table-wrap p-5 sm:p-6">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="table-head pb-3">Request</th>
            <th className="table-head pb-3">Service</th>
            <th className="table-head pb-3">Priority</th>
            <th className="table-head pb-3">Status</th>
            <th className="table-head pb-3">Created</th>
            <th className="table-head pb-3">Updated</th>
            <th className="table-head pb-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((request) => (
            <tr
              key={request.id}
              className={`table-row ${
                selectedRequestId === request.id ? "bg-teal-50/60" : ""
              }`}
            >
              <td className="table-data table-cell-wrap">
                <p className="font-medium text-slate-900">{request.name}</p>
                <p className="mt-1 text-sm text-subtle">{request.email}</p>
                <p className="text-sm text-subtle">{request.phone}</p>
              </td>

              <td className="table-data table-cell-wrap">
                <p className="font-medium text-slate-900">
                  {request.serviceTitle}
                </p>
                <p className="mt-1 text-sm text-subtle">{request.message}</p>
              </td>

              <td className="table-data table-cell">
                <span className={urgencyClassName[request.urgency]}>
                  {request.urgency}
                </span>
              </td>

              <td className="table-data table-cell">
                <div className="flex flex-col gap-2">
                  <span className={statusClassName[request.status]}>
                    {request.status}
                  </span>
                  <select
                    value={request.status}
                    disabled={updatingId === request.id}
                    onChange={(event) =>
                      onStatusChange(
                        request.id,
                        event.target.value as RequestStatus,
                      )
                    }
                    className="status-select"
                  >
                    <option value="pending">pending</option>
                    <option value="contacted">contacted</option>
                    <option value="closed">closed</option>
                  </select>
                </div>
              </td>

              <td className="table-data table-cell text-sm text-subtle">
                {formatDate(request.createdAt)}
              </td>

              <td className="table-data table-cell text-sm text-subtle">
                {formatDate(request.updatedAt)}
              </td>

              <td className="table-data table-cell">
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectRequest(request.id)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-slate-300"
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRequest(request.id)}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-sm font-medium text-rose-700 hover:bg-rose-100"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
