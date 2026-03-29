"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { AdminTable } from "@/components/admin-table";
import { getStoredRequests, updateStoredRequestStatus } from "@/lib/storage";
import { RequestStatus, ServiceRequest } from "@/types";

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function AdminPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isLoadingRequests, setIsLoadingRequests] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);

  useEffect(() => {
    if (!isAuthenticated) {
      setRequests([]);
      return;
    }

    setIsLoadingRequests(true);

    const timerId = window.setTimeout(() => {
      setRequests(getStoredRequests());
      setIsLoadingRequests(false);
    }, 550);

    return () => window.clearTimeout(timerId);
  }, [isAuthenticated]);

  const summary = useMemo(() => {
    return {
      total: requests.length,
      pending: requests.filter((request) => request.status === "pending")
        .length,
      contacted: requests.filter((request) => request.status === "contacted")
        .length,
      closed: requests.filter((request) => request.status === "closed").length,
    };
  }, [requests]);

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

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUsername("");
    setPassword("");
    toast("Logged out.");
  };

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
            This MVP uses a frontend-only demo login with hardcoded credentials.
          </p>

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
              Review incoming requests and keep their status updated.
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="btn-secondary"
            type="button"
          >
            Logout
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="dash-card">
            <p className="dash-card-title">Total Requests</p>
            <p className="dash-card-value">{summary.total}</p>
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
          requests={requests}
          updatingId={updatingId}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
}
