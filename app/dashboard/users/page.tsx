"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { API_URL } from "@/lib/config";

type User = {
  id: number;
  name?: string | null;
  email: string;
  phone?: string | null;
  image?: string | null;
  status: boolean;
  createdAt: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type UsersResponse = {
  success?: boolean;
  message?: string;
  data?: unknown;
  pagination?: Partial<Pagination>;
  meta?: Partial<Pagination>;
};

const LIMIT = 10;

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: LIMIT,
    total: 0,
    totalPages: 1,
  });

  

const [savingUser, setSavingUser] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);

  const [editingUser, setEditingUser] = useState<User | null>(null);

    const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    phone: "",
    image: "",
    status: true,
    });
    
  const openEditModal = (user: User) => {
  setEditingUser(user);

  setEditForm({
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
    image: user.image || "",
    status: user.status ?? true,
  });
};

const handleUpdateUser = async () => {
  if (!editingUser) return;

  try {
    setSavingUser(true);

    const token = localStorage.getItem("token");

    const response = await fetch(
      `${API_URL}/api/admin/users/${editingUser.id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editForm),
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to update user");
    }

    setEditingUser(null);

    await fetchUsers();
  } catch (error) {
    console.error(error);

    alert(
      error instanceof Error
        ? error.message
        : "Failed to update user"
    );
  } finally {
    setSavingUser(false);
  }
};

  const getToken = () => {
    if (typeof window === "undefined") {
      return null;
    }

    return localStorage.getItem("token");
  };

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        throw new Error("Authentication token not found.");
      }

      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(LIMIT),
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }

      const response = await fetch(
        `${API_URL}/api/admin/users?${params.toString()}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        }
      );

      const contentType = response.headers.get("content-type") || "";

      if (!contentType.includes("application/json")) {
        const text = await response.text();

        throw new Error(
          `Server returned a non-JSON response (${response.status}). ${
            text ? text.substring(0, 150) : ""
          }`
        );
      }

      const result: UsersResponse = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || `Failed to fetch users (${response.status})`
        );
      }

      /*
       * Backend response ko flexible rakha gaya hai.
       *
       * Supported:
       * data: [...]
       *
       * data: {
       *   users: [...]
       * }
       *
       * data: {
       *   data: [...]
       * }
       */

      let fetchedUsers: User[] = [];

      if (Array.isArray(result.data)) {
        fetchedUsers = result.data as User[];
      } else if (
        result.data &&
        typeof result.data === "object"
      ) {
        const dataObject = result.data as {
          users?: unknown;
          data?: unknown;
          pagination?: Partial<Pagination>;
          meta?: Partial<Pagination>;
          total?: number;
          totalPages?: number;
          page?: number;
          limit?: number;
        };

        if (Array.isArray(dataObject.users)) {
          fetchedUsers = dataObject.users as User[];
        } else if (Array.isArray(dataObject.data)) {
          fetchedUsers = dataObject.data as User[];
        }

        const nestedPagination =
          dataObject.pagination || dataObject.meta;

        if (nestedPagination) {
          setPagination((prev) => ({
            ...prev,
            ...nestedPagination,
          }));
        } else if (
          typeof dataObject.total === "number" ||
          typeof dataObject.totalPages === "number"
        ) {
          setPagination((prev) => ({
            ...prev,
            page:
              typeof dataObject.page === "number"
                ? dataObject.page
                : currentPage,
            limit:
              typeof dataObject.limit === "number"
                ? dataObject.limit
                : LIMIT,
            total:
              typeof dataObject.total === "number"
                ? dataObject.total
                : prev.total,
            totalPages:
              typeof dataObject.totalPages === "number"
                ? dataObject.totalPages
                : prev.totalPages,
          }));
        }
      }

      setUsers(fetchedUsers);

      /*
       * Pagination top-level response
       */
      if (result.pagination) {
        setPagination((prev) => ({
          ...prev,
          ...result.pagination,
          page:
            typeof result.pagination?.page === "number"
              ? result.pagination.page
              : currentPage,
          limit:
            typeof result.pagination?.limit === "number"
              ? result.pagination.limit
              : LIMIT,
        }));
      } else if (result.meta) {
        setPagination((prev) => ({
          ...prev,
          ...result.meta,
          page:
            typeof result.meta?.page === "number"
              ? result.meta.page
              : currentPage,
          limit:
            typeof result.meta?.limit === "number"
              ? result.meta.limit
              : LIMIT,
        }));
      } else {
        /*
         * Fallback if backend only returns an array.
         */
        setPagination((prev) => ({
          ...prev,
          page: currentPage,
          limit: LIMIT,
          total:
            currentPage === 1 && fetchedUsers.length < LIMIT
              ? fetchedUsers.length
              : prev.total,
          totalPages:
            fetchedUsers.length < LIMIT
              ? currentPage
              : Math.max(prev.totalPages, currentPage + 1),
        }));
      }
    } catch (err) {
      console.error("Fetch users error:", err);

      setUsers([]);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to fetch users."
      );
    } finally {
      setLoading(false);
    }
  }, [currentPage, search]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSearch = () => {
    const value = searchInput.trim();

    setCurrentPage(1);
    setSearch(value);
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setSearch("");
    setCurrentPage(1);
  };

  const handleSearchKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Enter") {
      handleSearch();
    }
  };

  const handlePageChange = (page: number) => {
    if (page < 1 || page > pagination.totalPages) {
      return;
    }

    setCurrentPage(page);
  };

  const handleStatusChange = async (user: User) => {
    try {
      setUpdatingUserId(user.id);

      const token = getToken();

      if (!token) {
        throw new Error("Authentication token not found.");
      }

      const response = await fetch(
        `${API_URL}/api/admin/users/${user.id}/status`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: !user.status,
          }),
        }
      );

      const contentType =
        response.headers.get("content-type") || "";

      if (!contentType.includes("application/json")) {
        throw new Error(
          `Server returned a non-JSON response (${response.status}).`
        );
      }

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message ||
            `Failed to update user status (${response.status})`
        );
      }

      setUsers((prevUsers) =>
        prevUsers.map((item) =>
          item.id === user.id
            ? {
                ...item,
                status: !item.status,
              }
            : item
        )
      );
    } catch (err) {
      console.error("Update user status error:", err);

      alert(
        err instanceof Error
          ? err.message
          : "Unable to update user status."
      );
    } finally {
      setUpdatingUserId(null);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) {
      return "-";
    }

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
      return "-";
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getInitial = (name?: string | null) => {
    if (!name?.trim()) {
      return "U";
    }

    return name.trim().charAt(0).toUpperCase();
  };

  const pageNumbers = useMemo(() => {
    const totalPages = Math.max(1, pagination.totalPages);
    const current = currentPage;

    const pages: number[] = [];

    let start = Math.max(1, current - 2);
    let end = Math.min(totalPages, current + 2);

    if (current <= 3) {
      start = 1;
      end = Math.min(totalPages, 5);
    }

    if (current >= totalPages - 2) {
      start = Math.max(1, totalPages - 4);
      end = totalPages;
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  }, [currentPage, pagination.totalPages]);

  const totalUsers = pagination.total;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Users
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage registered users of the mobile app.
          </p>
        </div>

        <div className="flex h-10 items-center rounded-full border border-gray-200 bg-white px-5 text-sm font-medium text-gray-700 shadow-sm">
          {totalUsers} Users
        </div>
      </div>

      {/* MAIN CARD */}
      <div className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {/* CARD HEADER */}
        <div className="flex flex-col gap-4 border-b border-gray-200 p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              All Users
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              View and search all registered users.
            </p>
          </div>

          {/* SEARCH */}
          <div className="flex w-full flex-col gap-2 sm:flex-row md:w-auto">
            <input
              type="text"
              value={searchInput}
              onChange={(event) =>
                setSearchInput(event.target.value)
              }
              onKeyDown={handleSearchKeyDown}
              placeholder="Search name, email or phone..."
              className="h-11 w-full rounded-lg border border-gray-300 px-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:w-80"
            />

            <button
              type="button"
              onClick={handleSearch}
              disabled={loading}
              className="h-11 rounded-lg bg-indigo-600 px-6 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Search
            </button>

            {search && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="h-11 rounded-lg border border-gray-300 px-5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* ERROR */}
        {error && !loading && (
          <div className="flex min-h-[300px] flex-col items-center justify-center px-5 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl">
              ⚠️
            </div>

            <p className="mt-4 max-w-xl text-sm font-medium text-red-600">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchUsers}
              className="mt-5 rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
            >
              Retry
            </button>
          </div>
        )}

        {/* TABLE */}
        {!error && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px]">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      User
                    </th>

                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Email
                    </th>

                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Phone
                    </th>

                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Joined
                    </th>

                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Status
                    </th>

                    <th className="px-5 py-4 text-left text-xs font-medium text-gray-500 uppercase">
                      ACTIONS
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {/* LOADING */}
                  {loading &&
                    Array.from({ length: 5 }).map((_, index) => (
                      <tr
                        key={`loading-${index}`}
                        className="border-b border-gray-100"
                      >
                        <td className="px-5 py-5">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 animate-pulse rounded-full bg-gray-200" />

                            <div>
                              <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />

                              <div className="mt-2 h-3 w-20 animate-pulse rounded bg-gray-100" />
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-5">
                          <div className="h-4 w-48 animate-pulse rounded bg-gray-200" />
                        </td>

                        <td className="px-5 py-5">
                          <div className="h-4 w-28 animate-pulse rounded bg-gray-200" />
                        </td>

                        <td className="px-5 py-5">
                          <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
                        </td>

                        <td className="px-5 py-5">
                          <div className="h-6 w-16 animate-pulse rounded-full bg-gray-200" />
                        </td>
                      </tr>
                    ))}

                  {/* EMPTY */}
                  {!loading && users.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-20 text-center"
                      >
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-2xl">
                          👤
                        </div>

                        <h3 className="mt-4 text-base font-semibold text-gray-900">
                          {search
                            ? "No users found"
                            : "No users yet"}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          {search
                            ? "Try a different name, email or phone number."
                            : "Registered users will appear here."}
                        </p>

                        {search && (
                          <button
                            type="button"
                            onClick={handleClearSearch}
                            className="mt-4 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
                          >
                            Clear Search
                          </button>
                        )}
                      </td>
                    </tr>
                  )}

                  {/* USERS */}
                  {!loading &&
                    users.map((user) => (
                      <tr
                        key={user.id}
                        className="border-b border-gray-100 transition hover:bg-gray-50"
                      >
                        {/* USER */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            {user.image ? (
                              <img
                                src={user.image}
                                alt={user.name || "User"}
                                className="h-10 w-10 rounded-full border border-gray-200 object-cover"
                              />
                            ) : (
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-sm font-semibold text-indigo-600">
                                {getInitial(user.name)}
                              </div>
                            )}

                            <div className="min-w-0">
                              <div className="font-semibold text-gray-900">
                                {user.name?.trim() || "Unnamed User"}
                              </div>

                              <div className="mt-0.5 text-xs text-gray-500">
                                ID: #{user.id}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* EMAIL */}
                        <td className="px-5 py-4 text-sm text-gray-700">
                          {user.email || "-"}
                        </td>

                        {/* PHONE */}
                        <td className="px-5 py-4 text-sm text-gray-700">
                          {user.phone || "-"}
                        </td>

                        {/* JOINED */}
                        <td className="px-5 py-4 text-sm text-gray-700">
                          {formatDate(user.createdAt)}
                        </td>

                        {/* STATUS */}
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            disabled={
                              updatingUserId === user.id
                            }
                            onClick={() =>
                              handleStatusChange(user)
                            }
                            title="Click to change status"
                            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                              user.status
                                ? "bg-green-100 text-green-700 hover:bg-green-200"
                                : "bg-red-100 text-red-700 hover:bg-red-200"
                            } ${
                              updatingUserId === user.id
                                ? "cursor-not-allowed opacity-50"
                                : ""
                            }`}
                          >
                            {updatingUserId === user.id
                              ? "Updating..."
                              : user.status
                              ? "Active"
                              : "Inactive"}
                          </button>
                        </td>

                        <td className="px-5 py-4">
                            <button
                                onClick={() => openEditModal(user)}
                                className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                Edit
                            </button>
                        </td>

                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}
            {!loading && users.length > 0 && (
              <div className="flex flex-col gap-4 border-t border-gray-200 px-5 py-4 md:flex-row md:items-center md:justify-between">
                <div className="text-sm text-gray-500">
                  {pagination.total > 0 ? (
                    <>
                      Showing{" "}
                      <span className="font-medium text-gray-700">
                        {(currentPage - 1) * LIMIT + 1}
                      </span>{" "}
                      to{" "}
                      <span className="font-medium text-gray-700">
                        {Math.min(
                          currentPage * LIMIT,
                          pagination.total
                        )}
                      </span>{" "}
                      of{" "}
                      <span className="font-medium text-gray-700">
                        {pagination.total}
                      </span>{" "}
                      users
                    </>
                  ) : (
                    `Page ${currentPage}`
                  )}
                </div>

                <div className="flex items-center gap-1">
                  {/* PREVIOUS */}
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() =>
                      handlePageChange(currentPage - 1)
                    }
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  {/* FIRST PAGE */}
                  {pageNumbers.length > 0 &&
                    pageNumbers[0] > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => handlePageChange(1)}
                          className="h-9 min-w-9 rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                          1
                        </button>

                        {pageNumbers[0] > 2 && (
                          <span className="px-1 text-gray-400">
                            ...
                          </span>
                        )}
                      </>
                    )}

                  {/* PAGE NUMBERS */}
                  {pageNumbers.map((pageNumber) => (
                    <button
                      key={pageNumber}
                      type="button"
                      onClick={() =>
                        handlePageChange(pageNumber)
                      }
                      className={`h-9 min-w-9 rounded-lg px-3 text-sm font-medium ${
                        currentPage === pageNumber
                          ? "bg-indigo-600 text-white"
                          : "border border-gray-300 text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {pageNumber}
                    </button>
                  ))}

                  {/* LAST PAGE */}
                  {pageNumbers.length > 0 &&
                    pageNumbers[pageNumbers.length - 1] <
                      pagination.totalPages && (
                      <>
                        {pageNumbers[
                          pageNumbers.length - 1
                        ] <
                          pagination.totalPages - 1 && (
                          <span className="px-1 text-gray-400">
                            ...
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            handlePageChange(
                              pagination.totalPages
                            )
                          }
                          className="h-9 min-w-9 rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                          {pagination.totalPages}
                        </button>
                      </>
                    )}

                  {/* NEXT */}
                  <button
                    type="button"
                    disabled={
                      currentPage >= pagination.totalPages
                    }
                    onClick={() =>
                      handlePageChange(currentPage + 1)
                    }
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>


      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">

            {/* Header */}
            <div className="flex items-center justify-between border-b px-6 py-4">
                <div>
                <h2 className="text-xl font-semibold text-gray-900">
                    Edit User
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Update user information
                </p>
                </div>

                <button
                onClick={() => setEditingUser(null)}
                className="text-2xl text-gray-400 hover:text-gray-700"
                >
                ×
                </button>
            </div>

            {/* Form */}
            <div className="space-y-4 px-6 py-5">

                {/* Name */}
                <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                    Name
                </label>

                <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) =>
                    setEditForm({
                        ...editForm,
                        name: e.target.value,
                    })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-indigo-500"
                    placeholder="Enter name"
                />
                </div>

                {/* Email */}
                <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                    Email
                </label>

                <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) =>
                    setEditForm({
                        ...editForm,
                        email: e.target.value,
                    })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-indigo-500"
                    placeholder="Enter email"
                />
                </div>

                {/* Phone */}
                <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                    Phone
                </label>

                <input
                    type="text"
                    value={editForm.phone}
                    onChange={(e) =>
                    setEditForm({
                        ...editForm,
                        phone: e.target.value,
                    })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-indigo-500"
                    placeholder="Enter phone"
                />
                </div>

                {/* Image */}
                <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                    Image URL
                </label>

                <input
                    type="text"
                    value={editForm.image}
                    onChange={(e) =>
                    setEditForm({
                        ...editForm,
                        image: e.target.value,
                    })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-indigo-500"
                    placeholder="Image URL"
                />
                </div>

                {/* Status */}
                <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                    Status
                </label>

                <select
                    value={editForm.status ? "active" : "inactive"}
                    onChange={(e) =>
                    setEditForm({
                        ...editForm,
                        status: e.target.value === "active",
                    })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-indigo-500"
                >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                </select>
                </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 border-t px-6 py-4">

                <button
                onClick={() => setEditingUser(null)}
                disabled={savingUser}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
                >
                Cancel
                </button>

                <button
                onClick={handleUpdateUser}
                disabled={savingUser}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                {savingUser ? "Saving..." : "Save Changes"}
                </button>

            </div>
            </div>
        </div>
        )}


    </div>
  );
}