"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownUp,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Inbox,
  LogOut,
  Plus,
  Search,
  Shield,
  Trash2,
  Users,
  X,
} from "lucide-react";
import type { SessionUser, UserRole } from "@/server/auth/types";
import {
  CATEGORY_STYLES,
  PORTFOLIO_CATEGORIES,
  PortfolioCategory,
  formatPortfolioDate,
} from "@/lib/mock-portfolios";

type SortOrder = "desc" | "asc";
type PageSize = 10 | 25 | 50;
type DashboardTab = "portfolios" | "users" | "inquiries";

interface PortfolioRow {
  id: string;
  businessName: string;
  projectTitle: string;
  tagline: string;
  summary: string;
  category: string;
  location: string;
  contactEmail: string;
  contactPhone: string;
  services: string[];
  status: "PUBLISHED" | "DRAFT";
  createdAt: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  portfolioCount: number;
}

interface InquiryRow {
  id: string;
  fullName: string;
  email: string;
  company: string | null;
  category: string;
  message: string;
  createdAt: string;
}

interface PortfolioFormState {
  businessName: string;
  projectTitle: string;
  tagline: string;
  summary: string;
  category: PortfolioCategory;
  location: string;
  contactEmail: string;
  contactPhone: string;
  services: string;
  status: "PUBLISHED" | "DRAFT";
}

const EMPTY_FORM: PortfolioFormState = {
  businessName: "",
  projectTitle: "",
  tagline: "",
  summary: "",
  category: PORTFOLIO_CATEGORIES[0],
  location: "",
  contactEmail: "",
  contactPhone: "",
  services: "",
  status: "PUBLISHED",
};

const PAGE_SIZES: PageSize[] = [10, 25, 50];

export function DashboardClient({ user }: { user: SessionUser }) {
  const router = useRouter();
  const isAdmin = user.role === "ADMIN";

  const [activeTab, setActiveTab] = useState<DashboardTab>("portfolios");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOrder>("desc");
  const [limit, setLimit] = useState<PageSize>(10);
  const [page, setPage] = useState(1);

  const [portfolios, setPortfolios] = useState<PortfolioRow[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loadedKey, setLoadedKey] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Create / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PortfolioFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const queryParams = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    sort,
    search,
  });
  if (activeTab === "portfolios") {
    queryParams.set("scope", isAdmin ? "all" : "mine");
  }
  const requestEndpoint =
    activeTab === "portfolios"
      ? `/api/portfolios?${queryParams.toString()}`
      : activeTab === "users" && isAdmin
        ? `/api/admin/users?${queryParams.toString()}`
        : `/api/inquiries?${queryParams.toString()}`;
  const requestKey = `${activeTab}:${refreshTick}:${requestEndpoint}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    let cancelled = false;

    fetch(requestEndpoint)
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (!ok) {
          setFeedback(data.error ?? "Unable to load records from the database.");
          setLoadedKey(requestKey);
          return;
        }

        setFeedback(null);
        if (activeTab === "portfolios") {
          setPortfolios(data.items ?? []);
        } else if (activeTab === "users" && isAdmin) {
          setUsers(data.items ?? []);
        } else {
          setInquiries(data.items ?? []);
        }
        setTotalItems(data.totalItems ?? 0);
        setTotalPages(data.totalPages ?? 1);
        setLoadedKey(requestKey);
      })
      .catch(() => {
        if (cancelled) return;
        setFeedback("Unable to load records from the database.");
        setLoadedKey(requestKey);
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, isAdmin, requestEndpoint, requestKey]);

  const reloadData = () => setRefreshTick((tick) => tick + 1);

  const switchTab = (tab: DashboardTab) => {
    setActiveTab(tab);
    setPage(1);
    setSearch("");
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      contactEmail: user.email,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (item: PortfolioRow) => {
    setEditingId(item.id);
    setForm({
      businessName: item.businessName,
      projectTitle: item.projectTitle,
      tagline: item.tagline,
      summary: item.summary,
      category: PORTFOLIO_CATEGORIES.includes(item.category as PortfolioCategory)
        ? (item.category as PortfolioCategory)
        : PORTFOLIO_CATEGORIES[0],
      location: item.location,
      contactEmail: item.contactEmail,
      contactPhone: item.contactPhone,
      services: item.services.join(", "),
      status: item.status,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSavePortfolio = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);

    try {
      const url = editingId
        ? `/api/portfolios/${editingId}`
        : "/api/portfolios";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error ?? "Failed to save portfolio.");
        setSaving(false);
        return;
      }

      setModalOpen(false);
      setSaving(false);
      reloadData();
    } catch {
      setFormError("Network error while saving portfolio.");
      setSaving(false);
    }
  };

  const handleDeletePortfolio = async (id: string) => {
    const res = await fetch(`/api/portfolios/${id}`, { method: "DELETE" });
    if (res.ok) {
      reloadData();
    } else {
      const data = await res.json();
      setFeedback(data.error ?? "Failed to delete portfolio.");
    }
  };

  const handleTogglePortfolioStatus = async (item: PortfolioRow) => {
    const nextStatus = item.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    const res = await fetch(`/api/portfolios/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      reloadData();
    }
  };

  const handleRoleChange = async (targetUser: UserRow, nextRole: UserRole) => {
    const res = await fetch(`/api/admin/users/${targetUser.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: nextRole }),
    });
    if (res.ok) {
      reloadData();
    } else {
      const data = await res.json();
      setFeedback(data.error ?? "Could not change user role.");
    }
  };

  const handleDeleteUser = async (targetId: string) => {
    const res = await fetch(`/api/admin/users/${targetId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      reloadData();
    } else {
      const data = await res.json();
      setFeedback(data.error ?? "Could not delete user.");
    }
  };

  const startItem = totalItems === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, totalItems);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                isAdmin
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : "border-indigo-200 bg-indigo-50 text-indigo-800"
              }`}
            >
              {isAdmin ? (
                <Shield className="h-3.5 w-3.5" />
              ) : (
                <Building2 className="h-3.5 w-3.5" />
              )}
              {isAdmin ? "Admin Control Panel" : "Business Person Dashboard"}
            </span>
            <span className="text-xs text-slate-500">{user.email}</span>
          </div>

          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900">
            Welcome, {user.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {isAdmin
              ? "Manage all business portfolios, user roles, and customer inquiries from Aiven PostgreSQL."
              : "Create, update, and publish your own business portfolios and review customer inquiries."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add Portfolio
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => switchTab("portfolios")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === "portfolios"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Building2 className="h-4 w-4" />
            {isAdmin ? "All Portfolios" : "My Portfolios"}
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => switchTab("users")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                activeTab === "users"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Users className="h-4 w-4" />
              Users &amp; Roles
            </button>
          )}

          <button
            type="button"
            onClick={() => switchTab("inquiries")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === "inquiries"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Inbox className="h-4 w-4" />
            Customer Inquiries
          </button>
        </div>

        <p className="text-xs font-medium text-slate-600">
          Showing{" "}
          <span className="font-semibold text-slate-900">
            {startItem}&ndash;{endItem}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-slate-900">{totalItems}</span>{" "}
          records
        </p>
      </div>

      {/* Filter / Date Sort / 10-25-50 Bar */}
      <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={
              activeTab === "users"
                ? "Search users by name or email..."
                : activeTab === "inquiries"
                  ? "Search inquiries by customer, email, or category..."
                  : "Search portfolios by business, project, location, or owner..."
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="dash-sort"
              className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              <ArrowDownUp className="h-3.5 w-3.5" />
              Sort
            </label>
            <select
              id="dash-sort"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as SortOrder);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              <option value="desc">Date: Newest First</option>
              <option value="asc">Date: Oldest First</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Show
            </span>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5">
              {PAGE_SIZES.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => {
                    setLimit(size);
                    setPage(1);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    limit === size
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {feedback}
        </div>
      )}

      {/* Data Table */}
      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading from Aiven PostgreSQL...
          </div>
        ) : activeTab === "portfolios" ? (
          portfolios.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-semibold text-slate-900">
                No portfolios found
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Click &ldquo;Add Portfolio&rdquo; to publish your first business
                project.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Business &amp; Project</th>
                    <th className="px-4 py-3">Category</th>
                    {isAdmin && <th className="px-4 py-3">Owner</th>}
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {portfolios.map((item) => {
                    const catClass =
                      CATEGORY_STYLES[item.category as PortfolioCategory] ??
                      "bg-slate-100 text-slate-700 border-slate-200";
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-slate-900">
                            {item.projectTitle}
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.businessName} &bull; {item.location}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${catClass}`}
                          >
                            {item.category}
                          </span>
                        </td>
                        {isAdmin && (
                          <td className="px-4 py-3.5 text-xs text-slate-600">
                            <p className="font-medium text-slate-900">
                              {item.ownerName}
                            </p>
                            <p>{item.ownerEmail}</p>
                          </td>
                        )}
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() => handleTogglePortfolioStatus(item)}
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors ${
                              item.status === "PUBLISHED"
                                ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                          >
                            {item.status}
                          </button>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-slate-400" />
                            {formatPortfolioDate(item.createdAt)}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              aria-label={`Edit ${item.projectTitle}`}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePortfolio(item.id)}
                              aria-label={`Delete ${item.projectTitle}`}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : activeTab === "users" && isAdmin ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Portfolios</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={u.role}
                        disabled={u.id === user.userId}
                        onChange={(e) =>
                          handleRoleChange(u, e.target.value as UserRole)
                        }
                        aria-label={`Role for ${u.name}`}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 disabled:opacity-60"
                      >
                        <option value="BUSINESS_PERSON">BUSINESS_PERSON</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-700">
                      {u.portfolioCount}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {formatPortfolioDate(u.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        disabled={u.id === user.userId}
                        onClick={() => handleDeleteUser(u.id)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label={`Delete ${u.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : inquiries.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No customer inquiries recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Message</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inquiries.map((inq) => (
                  <tr key={inq.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {inq.fullName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {inq.email}
                        {inq.company ? ` • ${inq.company}` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-indigo-700">
                      {inq.category}
                    </td>
                    <td className="max-w-md px-4 py-3.5 text-xs text-slate-600">
                      {inq.message}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {formatPortfolioDate(inq.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination Bar */}
      {totalItems > 0 && (
        <div className="mt-4 flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 sm:flex-row">
          <p className="text-xs font-medium text-slate-600">
            Page <span className="font-semibold text-slate-900">{page}</span>{" "}
            of{" "}
            <span className="font-semibold text-slate-900">{totalPages}</span>{" "}
            ({limit} per page)
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
              (pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setPage(pageNum)}
                  className={`h-8 min-w-8 rounded-lg px-2.5 text-xs font-semibold ${
                    pageNum === page
                      ? "bg-indigo-600 text-white"
                      : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {pageNum}
                </button>
              )
            )}
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Create / Edit Portfolio Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? "Edit Business Portfolio" : "Add Business Portfolio"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleSavePortfolio} className="mt-4 space-y-3.5">
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600">
                    Business Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.businessName}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, businessName: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.projectTitle}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, projectTitle: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Tagline *
                </label>
                <input
                  type="text"
                  required
                  value={form.tagline}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, tagline: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-3.5 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600">
                    Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        category: e.target.value as PortfolioCategory,
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                  >
                    {PORTFOLIO_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600">
                    Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.location}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, location: e.target.value }))
                    }
                    placeholder="Bengaluru, IN"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        status: e.target.value as "PUBLISHED" | "DRAFT",
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                  >
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="DRAFT">DRAFT</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600">
                    Contact Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.contactEmail}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, contactEmail: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">
                    Contact Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.contactPhone}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, contactPhone: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Services (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.services}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, services: e.target.value }))
                  }
                  placeholder="Next.js, UI Design, PostgreSQL"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Project Summary *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.summary}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, summary: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Publish"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
