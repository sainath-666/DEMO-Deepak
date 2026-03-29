"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { AdminTable } from "@/components/admin-table";
import { services } from "@/data/services";
import {
  createServiceRequest,
  deleteStoredRequest,
  getStoredRequests,
  replaceStoredRequests,
  updateStoredRequestStatus,
} from "@/lib/storage";
import { RequestStatus, ServiceRequest } from "@/types";

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";
const ADMIN_AUTH_STORAGE_KEY = "craftbridge-admin-auth";

type TimeFilter = "all" | "today" | "7d" | "30d";
type SortOption = "newest" | "oldest" | "name" | "service";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const percentage = (value: number, total: number) => {
  if (total === 0) {
    return 0;
  }

  return Math.round((value / total) * 100);
};

const quoteCsvValue = (value: string) => {
  return `"${value.replace(/"/g, '""')}"`;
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

const matchesTimeFilter = (isoDate: string, filter: TimeFilter) => {
  if (filter === "all") {
    return true;
  }

  const targetDate = new Date(isoDate);
  const now = new Date();

  if (filter === "today") {
    return targetDate.toDateString() === now.toDateString();
  }

  const dayLimit = filter === "7d" ? 7 : 30;
  const cutoffDate = new Date(now);
  cutoffDate.setDate(now.getDate() - dayLimit);

  return targetDate >= cutoffDate;
};

const buildTrendData = (requests: ServiceRequest[]) => {
  const days = 7;
  const now = new Date();

  return Array.from({ length: days }).map((_, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() - (days - 1 - index));
    const dateKey = date.toISOString().slice(0, 10);

    const count = requests.filter((request) =>
      request.createdAt.startsWith(dateKey),
    ).length;

    return {
      key: dateKey,
      label: date.toLocaleDateString("en-US", { weekday: "short" }),
      count,
    };
  });
};

const buildCsvContent = (requests: ServiceRequest[]) => {
  const headers = [
    "Name",
    "Email",
    "Phone",
    "Address",
    "Service",
    "Priority",
    "Status",
    "Preferred Date",
    "Created At",
    "Updated At",
    "Message",
  ];

  const rows = requests.map((request) => {
    return [
      quoteCsvValue(request.name),
      quoteCsvValue(request.email),
      quoteCsvValue(request.phone),
      quoteCsvValue(request.address || "-"),
      quoteCsvValue(request.serviceTitle),
      quoteCsvValue(request.urgency),
      quoteCsvValue(request.status),
      quoteCsvValue(request.preferredDate || "-"),
      quoteCsvValue(request.createdAt),
      quoteCsvValue(request.updatedAt),
      quoteCsvValue(request.message),
    ].join(",");
  });

  return [headers.join(","), ...rows].join("\n");
};

export default function AdminPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isAuthHydrated, setIsAuthHydrated] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isLoadingRequests, setIsLoadingRequests] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | RequestStatus>(
    "all",
  );
  const [serviceFilter, setServiceFilter] = useState<string>("all");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("all");
  const [sortOption, setSortOption] = useState<SortOption>("newest");
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const timerId = window.setTimeout(() => {
      const authValue = window.sessionStorage.getItem(ADMIN_AUTH_STORAGE_KEY);
      setIsAuthenticated(authValue === "1");
      setIsAuthHydrated(true);
    }, 0);

    return () => window.clearTimeout(timerId);
  }, []);

  useEffect(() => {
    if (!isAuthHydrated || typeof window === "undefined") {
      return;
    }

    if (isAuthenticated) {
      window.sessionStorage.setItem(ADMIN_AUTH_STORAGE_KEY, "1");
    } else {
      window.sessionStorage.removeItem(ADMIN_AUTH_STORAGE_KEY);
    }
  }, [isAuthenticated, isAuthHydrated]);

  useEffect(() => {
    if (!isAuthenticated || !isAuthHydrated) {
      return;
    }

    const loadingTimerId = window.setTimeout(() => {
      setIsLoadingRequests(true);
    }, 0);

    const timerId = window.setTimeout(() => {
      setRequests(getStoredRequests());
      setIsLoadingRequests(false);
    }, 550);

    return () => {
      window.clearTimeout(loadingTimerId);
      window.clearTimeout(timerId);
    };
  }, [isAuthenticated, isAuthHydrated]);

  useEffect(() => {
    if (!isAuthenticated || typeof window === "undefined") {
      return;
    }

    const onStorageUpdate = (event: StorageEvent) => {
      if (event.key !== "craftbridge-service-requests") {
        return;
      }

      setRequests(getStoredRequests());
    };

    window.addEventListener("storage", onStorageUpdate);

    return () => {
      window.removeEventListener("storage", onStorageUpdate);
    };
  }, [isAuthenticated]);

  const serviceOptions = useMemo(() => {
    if (requests.length > 0) {
      return Array.from(
        new Set(requests.map((request) => request.serviceTitle)),
      ).sort();
    }

    return services.map((service) => service.title);
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const normalizedSearchQuery = searchQuery.trim().toLowerCase();

    const result = requests.filter((request) => {
      const matchesSearch =
        normalizedSearchQuery.length === 0 ||
        [
          request.name,
          request.email,
          request.phone,
          request.serviceTitle,
          request.message,
          request.address,
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearchQuery);

      const matchesStatus =
        statusFilter === "all" || request.status === statusFilter;

      const matchesService =
        serviceFilter === "all" || request.serviceTitle === serviceFilter;

      const matchesTime = matchesTimeFilter(request.createdAt, timeFilter);

      return matchesSearch && matchesStatus && matchesService && matchesTime;
    });

    return result.sort((first, second) => {
      if (sortOption === "newest") {
        return (
          new Date(second.createdAt).getTime() -
          new Date(first.createdAt).getTime()
        );
      }

      if (sortOption === "oldest") {
        return (
          new Date(first.createdAt).getTime() -
          new Date(second.createdAt).getTime()
        );
      }

      if (sortOption === "name") {
        return first.name.localeCompare(second.name);
      }

      return first.serviceTitle.localeCompare(second.serviceTitle);
    });
  }, [
    requests,
    searchQuery,
    statusFilter,
    serviceFilter,
    timeFilter,
    sortOption,
  ]);

  const summary = useMemo(() => {
    return {
      total: requests.length,
      pending: requests.filter((request) => request.status === "pending")
        .length,
      contacted: requests.filter((request) => request.status === "contacted")
        .length,
      closed: requests.filter((request) => request.status === "closed").length,
      urgent: requests.filter((request) => request.urgency !== "standard")
        .length,
      today: requests.filter((request) =>
        matchesTimeFilter(request.createdAt, "today"),
      ).length,
    };
  }, [requests]);

  const trendData = useMemo(() => {
    return buildTrendData(requests);
  }, [requests]);

  const topServices = useMemo(() => {
    const grouped = requests.reduce<Record<string, number>>(
      (accumulator, request) => {
        accumulator[request.serviceTitle] =
          (accumulator[request.serviceTitle] ?? 0) + 1;
        return accumulator;
      },
      {},
    );

    return Object.entries(grouped)
      .map(([title, count]) => ({ title, count }))
      .sort((first, second) => second.count - first.count)
      .slice(0, 5);
  }, [requests]);

  const selectedRequest = useMemo(() => {
    if (!selectedRequestId) {
      return null;
    }

    return requests.find((request) => request.id === selectedRequestId) ?? null;
  }, [requests, selectedRequestId]);

  const closureRate = percentage(summary.closed, summary.total);
  const contactedRate = percentage(summary.contacted, summary.total);

  const statusMetrics = [
    {
      label: "Pending",
      count: summary.pending,
      value: percentage(summary.pending, summary.total),
      trackClass: "from-amber-400 to-amber-500",
    },
    {
      label: "Contacted",
      count: summary.contacted,
      value: percentage(summary.contacted, summary.total),
      trackClass: "from-blue-400 to-blue-500",
    },
    {
      label: "Closed",
      count: summary.closed,
      value: percentage(summary.closed, summary.total),
      trackClass: "from-emerald-400 to-emerald-500",
    },
  ];

  const maxTrendValue = Math.max(1, ...trendData.map((item) => item.count));

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoggingIn(true);

    await wait(700);

    const validCredentials =
      username === ADMIN_USERNAME && password === ADMIN_PASSWORD;

    if (!validCredentials) {
      toast.error("Invalid credentials. Try admin/admin123.");
      setIsLoggingIn(false);
      return;
    }

    setIsAuthenticated(true);
    setPassword("");
    setIsLoggingIn(false);
    toast.success("Admin login successful.");
  };

  const handleStatusChange = async (
    requestId: string,
    status: RequestStatus,
  ) => {
    setUpdatingId(requestId);
    await wait(350);

    const updatedRequest = updateStoredRequestStatus(requestId, status);
    setRequests(getStoredRequests());
    setUpdatingId(null);

    if (!updatedRequest) {
      toast.error("Failed to update request status.");
      return;
    }

    toast.success(`Status changed to ${status}.`);
  };

  const handleDeleteRequest = (requestId: string) => {
    const confirmed = window.confirm(
      "Delete this request permanently from local storage?",
    );

    if (!confirmed) {
      return;
    }

    const deleted = deleteStoredRequest(requestId);
    if (!deleted) {
      toast.error("Request could not be deleted.");
      return;
    }

    setRequests(getStoredRequests());
    if (selectedRequestId === requestId) {
      setSelectedRequestId(null);
    }
    toast.success("Request deleted.");
  };

  const handleBulkPendingToContacted = () => {
    const pendingCount = requests.filter(
      (request) => request.status === "pending",
    ).length;

    if (pendingCount === 0) {
      toast("No pending requests found.");
      return;
    }

    const now = new Date().toISOString();
    const updatedRequests = requests.map((request) => {
      if (request.status !== "pending") {
        return request;
      }

      return {
        ...request,
        status: "contacted" as RequestStatus,
        updatedAt: now,
      };
    });

    replaceStoredRequests(updatedRequests);
    setRequests(updatedRequests);
    toast.success(`Updated ${pendingCount} requests to contacted.`);
  };

  const handleClearClosed = () => {
    const closedCount = requests.filter(
      (request) => request.status === "closed",
    ).length;

    if (closedCount === 0) {
      toast("No closed requests to clear.");
      return;
    }

    const confirmed = window.confirm(
      `Remove ${closedCount} closed requests from storage?`,
    );

    if (!confirmed) {
      return;
    }

    const nextRequests = requests.filter(
      (request) => request.status !== "closed",
    );
    replaceStoredRequests(nextRequests);
    setRequests(nextRequests);
    toast.success("Closed requests removed.");
  };

  const handleExportCsv = () => {
    if (filteredRequests.length === 0) {
      toast("No requests available for export.");
      return;
    }

    const csvContent = buildCsvContent(filteredRequests);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `craftbridge-requests-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported successfully.");
  };

  const handleSeedDemoRequests = async () => {
    const shouldReplace =
      requests.length > 0 &&
      window.confirm(
        "Demo seeding works best on an empty list. Continue anyway?",
      ) === false;

    if (shouldReplace) {
      return;
    }

    const sampleLeads = [
      {
        name: "Alicia Morris",
        email: "alicia@example.com",
        phone: "+1 555 772 1091",
        address: "Sunset Avenue 18",
        message: "Kitchen sink leakage after midnight, need urgent inspection.",
        urgency: "urgent",
      },
      {
        name: "Daniel Wright",
        email: "daniel@example.com",
        phone: "+1 555 784 6683",
        address: "Maple Street 204",
        message: "Looking for deep cleaning this weekend before family visits.",
        urgency: "standard",
      },
      {
        name: "Nora Lee",
        email: "nora@example.com",
        phone: "+1 555 228 1190",
        address: "River Park Tower, Apt 908",
        message:
          "Bedroom AC is cooling poorly. Need maintenance and airflow check.",
        urgency: "urgent",
      },
      {
        name: "Ethan Clark",
        email: "ethan@example.com",
        phone: "+1 555 813 9912",
        address: "Willow Residency 14B",
        message: "Need repainting quote for 2 bedrooms and hallway this month.",
        urgency: "standard",
      },
    ] as const;

    await wait(300);

    sampleLeads.forEach((lead, index) => {
      const service = services[index % services.length];
      createServiceRequest({
        serviceId: service.id,
        serviceTitle: service.title,
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        address: lead.address,
        preferredDate: "",
        urgency: lead.urgency,
        message: lead.message,
      });
    });

    const seededRequests = getStoredRequests();
    const now = new Date().toISOString();
    const nextRequests = seededRequests.map((request, index) => {
      if (index % 5 === 0) {
        return {
          ...request,
          status: "closed" as RequestStatus,
          updatedAt: now,
        };
      }

      if (index % 3 === 0) {
        return {
          ...request,
          status: "contacted" as RequestStatus,
          updatedAt: now,
        };
      }

      return request;
    });

    replaceStoredRequests(nextRequests);
    setRequests(nextRequests);
    toast.success("Demo requests generated.");
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setServiceFilter("all");
    setTimeFilter("all");
    setSortOption("newest");
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUsername("");
    setPassword("");
    setSelectedRequestId(null);
    toast("Logged out.");
  };

  if (!isAuthHydrated) {
    return (
      <section className="surface p-6 sm:p-7">
        <div className="space-y-3">
          <div className="skeleton h-6 w-48" />
          <div className="skeleton h-12 w-full" />
          <div className="skeleton h-12 w-full" />
        </div>
      </section>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="login-wrapper pt-8">
        <section className="panel p-8 sm:p-10">
          <p className="inline-flex rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-teal-700">
            Admin Panel
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">
            Sign in to manage requests
          </h1>
          <p className="subtitle mt-3">
            Access the analytics dashboard to track pipeline health, update
            statuses, and manage incoming service leads.
          </p>

          <div className="mt-4 grid gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
            <p>Included features:</p>
            <p>Search and filters across all requests</p>
            <p>Status distribution and trend dashboards</p>
            <p>CSV exports and bulk status actions</p>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="username" className="field-label">
                Username
              </label>
              <input
                id="username"
                type="text"
                required
                disabled={isLoggingIn}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="field-input"
                placeholder="admin"
              />
            </div>

            <div>
              <label htmlFor="password" className="field-label">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                disabled={isLoggingIn}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="field-input"
                placeholder="admin123"
              />
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="btn-primary w-full"
            >
              {isLoggingIn ? "Signing in..." : "Login"}
            </button>
          </form>

          <p className="mt-5 text-sm text-subtle">
            Demo credentials: <span className="muted-code">admin</span> /
            <span className="muted-code">admin123</span>
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <section className="panel p-7 sm:p-9">
        <div className="panel-heading">
          <div>
            <p className="inline-flex rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-teal-700">
              Dashboard
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">
              Service Requests Overview
            </h1>
            <p className="subtitle mt-2">
              Review incoming requests, monitor demand trends, and keep status
              workflows up to date.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="btn-secondary"
            >
              Export CSV
            </button>
            <button
              type="button"
              onClick={handleBulkPendingToContacted}
              className="btn-secondary"
            >
              Contact all pending
            </button>
            <button
              type="button"
              onClick={handleClearClosed}
              className="btn-secondary"
            >
              Clear closed
            </button>
            <button
              type="button"
              onClick={handleSeedDemoRequests}
              className="btn-secondary"
            >
              Seed demo data
            </button>
            <button
              onClick={handleLogout}
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100"
              type="button"
            >
              Logout
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
          <div className="dash-card">
            <p className="dash-card-title">Total Requests</p>
            <p className="dash-card-value">{summary.total}</p>
          </div>
          <div className="dash-card">
            <p className="dash-card-title">New Today</p>
            <p className="dash-card-value">{summary.today}</p>
          </div>
          <div className="dash-card">
            <p className="dash-card-title">Pending</p>
            <p className="dash-card-value">{summary.pending}</p>
          </div>
          <div className="dash-card">
            <p className="dash-card-title">Contacted</p>
            <p className="dash-card-value">{summary.contacted}</p>
          </div>
          <div className="dash-card">
            <p className="dash-card-title">Closed</p>
            <p className="dash-card-value">{summary.closed}</p>
          </div>
          <div className="dash-card">
            <p className="dash-card-title">Urgent Leads</p>
            <p className="dash-card-value">{summary.urgent}</p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
              Closure Rate
            </p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {closureRate}%
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
              Contacted Rate
            </p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {contactedRate}%
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
              Filtered Results
            </p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {filteredRequests.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
              Top Service
            </p>
            <p className="mt-1 text-base font-semibold text-slate-900">
              {topServices[0]?.title ?? "N/A"}
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_1fr_1fr]">
        <div className="surface p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Status Distribution
          </h2>
          <div className="mt-4 space-y-4">
            {statusMetrics.map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">
                    {item.label}
                  </span>
                  <span className="text-slate-500">
                    {item.count} ({item.value}%)
                  </span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-slate-100">
                  <div
                    className={`h-2 rounded-full bg-gradient-to-r ${item.trackClass}`}
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="surface p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-slate-900">7-Day Trend</h2>
          <div className="mt-5 flex h-40 items-end gap-2">
            {trendData.map((item) => (
              <div
                key={item.key}
                className="flex flex-1 flex-col items-center gap-2"
              >
                <div className="text-xs font-semibold text-slate-600">
                  {item.count}
                </div>
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-teal-500 to-sky-500"
                  style={{
                    height: `${Math.max(8, (item.count / maxTrendValue) * 100)}%`,
                  }}
                />
                <div className="text-[11px] font-medium text-slate-500">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="surface p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-slate-900">Top Services</h2>
          <div className="mt-4 space-y-3">
            {topServices.length === 0 ? (
              <p className="text-sm text-subtle">No data yet.</p>
            ) : (
              topServices.map((item) => (
                <div key={item.title}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">
                      {item.title}
                    </span>
                    <span className="text-slate-500">{item.count}</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-slate-100">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-sky-500 to-indigo-500"
                      style={{
                        width: `${percentage(item.count, summary.total)}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="surface p-5 sm:p-6">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <div className="xl:col-span-2">
            <label htmlFor="search" className="field-label">
              Search
            </label>
            <input
              id="search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="field-input"
              placeholder="Search name, email, phone, message..."
            />
          </div>

          <div>
            <label htmlFor="status" className="field-label">
              Status
            </label>
            <select
              id="status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as "all" | RequestStatus)
              }
              className="field-input"
            >
              <option value="all">all</option>
              <option value="pending">pending</option>
              <option value="contacted">contacted</option>
              <option value="closed">closed</option>
            </select>
          </div>

          <div>
            <label htmlFor="service" className="field-label">
              Service
            </label>
            <select
              id="service"
              value={serviceFilter}
              onChange={(event) => setServiceFilter(event.target.value)}
              className="field-input"
            >
              <option value="all">all</option>
              {serviceOptions.map((serviceTitle) => (
                <option key={serviceTitle} value={serviceTitle}>
                  {serviceTitle}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="time" className="field-label">
              Time Window
            </label>
            <select
              id="time"
              value={timeFilter}
              onChange={(event) =>
                setTimeFilter(event.target.value as TimeFilter)
              }
              className="field-input"
            >
              <option value="all">all time</option>
              <option value="today">today</option>
              <option value="7d">last 7 days</option>
              <option value="30d">last 30 days</option>
            </select>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="sort" className="field-label">
              Sort
            </label>
            <select
              id="sort"
              value={sortOption}
              onChange={(event) =>
                setSortOption(event.target.value as SortOption)
              }
              className="field-input"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Name A-Z</option>
              <option value="service">Service A-Z</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={handleResetFilters}
              className="btn-secondary"
            >
              Reset filters
            </button>
            <p className="ml-3 text-sm text-subtle">
              Showing {filteredRequests.length} of {requests.length} requests
            </p>
          </div>
        </div>
      </section>

      {isLoadingRequests ? (
        <section className="surface p-6 sm:p-7">
          <div className="space-y-3">
            <div className="skeleton h-5 w-40" />
            <div className="skeleton h-16 w-full" />
            <div className="skeleton h-16 w-full" />
            <div className="skeleton h-16 w-full" />
          </div>
        </section>
      ) : (
        <AdminTable
          requests={filteredRequests}
          updatingId={updatingId}
          selectedRequestId={selectedRequestId}
          onStatusChange={handleStatusChange}
          onSelectRequest={setSelectedRequestId}
          onDeleteRequest={handleDeleteRequest}
        />
      )}

      {selectedRequest ? (
        <section className="surface p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Selected Request Details
              </h2>
              <p className="mt-1 text-sm text-subtle">
                {selectedRequest.name} · {selectedRequest.serviceTitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedRequestId(null)}
              className="btn-secondary"
            >
              Close
            </button>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                Contact
              </p>
              <p className="mt-2 text-sm text-slate-700">
                {selectedRequest.email}
              </p>
              <p className="text-sm text-slate-700">{selectedRequest.phone}</p>
              <p className="mt-2 text-sm text-slate-700">
                {selectedRequest.address || "Address not provided"}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                Request meta
              </p>
              <p className="mt-2 text-sm text-slate-700">
                Priority:{" "}
                <span className="font-semibold">{selectedRequest.urgency}</span>
              </p>
              <p className="text-sm text-slate-700">
                Preferred date:{" "}
                {selectedRequest.preferredDate || "Not specified"}
              </p>
              <p className="text-sm text-slate-700">
                Created: {formatDate(selectedRequest.createdAt)}
              </p>
              <p className="text-sm text-slate-700">
                Updated: {formatDate(selectedRequest.updatedAt)}
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
              Message
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              {selectedRequest.message}
            </p>
          </div>
        </section>
      ) : null}
    </div>
  );
}
