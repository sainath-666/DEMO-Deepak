"use client";

import { RequestStatus, ServiceRequest } from "@/types";

type AdminTableProps = {
  requests: ServiceRequest[];
  updatingId: string | null;
  onStatusChange: (requestId: string, status: RequestStatus) => void;
};

const statusClassName: Record<RequestStatus, string> = {
  pending: "status-pill status-pill-pending",
  contacted: "status-pill status-pill-contacted",
  closed: "status-pill status-pill-closed",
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
  onStatusChange,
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
            <th className="table-head pb-3">Name</th>
            <th className="table-head pb-3">Service</th>
            <th className="table-head pb-3">Status</th>
            <th className="table-head pb-3">Date</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((request) => (
            <tr key={request.id} className="table-row">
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
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
