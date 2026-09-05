"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";


export default function DashboardLayout({ children }: any) {
  const [open, setOpen] = useState(true);
  const [loading, setLoading] = useState(true);

  const router = useRouter();
  const pathname = usePathname();

  // Temples dropdown state
  const [templesOpen, setTemplesOpen] = useState(false);
  const [pujasOpen, setPujasOpen] = useState(
    pathname.startsWith("/dashboard/pujas")
  );

  const [yogaOpen, setYogaOpen] = useState(
    pathname.startsWith("/dashboard/yoga")
  );
  useEffect(() => {
    if (pathname.startsWith("/dashboard/yoga")) {
      setYogaOpen(true);
    }
  }, [pathname]);



  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
    } else {
      setLoading(false);
    }
  }, [router]);

  // Automatically open Temples dropdown
  // when user is on any temple-related page
  useEffect(() => {
    if (
      pathname.startsWith("/dashboard/temples") ||
      pathname.startsWith("/dashboard/temple-categories")
    ) {
      setTemplesOpen(true);
    }
  }, [pathname]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        Loading...
      </div>
    );
  }

  const isTemplesActive =
    pathname.startsWith("/dashboard/temples") ||
    pathname.startsWith("/dashboard/temple-categories");

  return (
    <div className="flex h-screen overflow-hidden">

      {/* ===================================================== */}
      {/* SIDEBAR */}
      {/* ===================================================== */}

      <div
        className={`bg-gray-900 text-white transition-all duration-300 ${
          open ? "w-64" : "w-20"
        } p-4 overflow-hidden`}
      >
        {/* Collapse Button */}

        <button
          onClick={() => setOpen(!open)}
          className="mb-6 text-sm bg-gray-700 px-2 py-1 rounded"
        >
          {open ? "<<" : ">>"}
        </button>

        {/* Admin Title */}

        <h2
          className={`text-xl font-bold mb-6 ${
            !open && "hidden"
          }`}
        >
          Admin
        </h2>

        {/* ================================================= */}
        {/* NAVIGATION */}
        {/* ================================================= */}

        <nav className="space-y-2">

          {/* ================================================= */}
          {/* DASHBOARD */}
          {/* ================================================= */}

          <Link
            href="/dashboard"
            className={`flex items-center gap-3 p-2 rounded ${
              pathname === "/dashboard"
                ? "bg-gray-800"
                : "hover:bg-gray-800"
            }`}
          >
            <span>🏠</span>

            {open && (
              <span>
                Dashboard
              </span>
            )}
          </Link>

          {/* ================================================= */}
          {/* HOME */}
          {/* ================================================= */}

          <Link
            href="/dashboard/home"
            className={`flex items-center gap-3 p-2 rounded ${
              pathname.startsWith("/dashboard/home")
                ? "bg-gray-800"
                : "hover:bg-gray-800"
            }`}
          >
            <span>📌</span>

            {open && (
              <span>
                Home
              </span>
            )}
          </Link>

          {/* ================================================= */}
          {/* TEMPLES */}
          {/* ================================================= */}

          <div>

            {/* Temples Parent */}

            <button
              type="button"
              onClick={() =>
                open &&
                setTemplesOpen(!templesOpen)
              }
              className={`w-full flex items-center justify-between gap-3 p-2 rounded ${
                isTemplesActive
                  ? "bg-gray-800"
                  : "hover:bg-gray-800"
              }`}
            >
              <div className="flex items-center gap-3">
                <span>🛕</span>

                {open && (
                  <span>
                    Temples
                  </span>
                )}
              </div>

              {open && (
                <span className="text-xs">
                  {templesOpen
                    ? "▲"
                    : "▼"}
                </span>
              )}
            </button>

            {/* Temples Dropdown */}

            {open && templesOpen && (
              <div className="ml-5 mt-1 space-y-1">

                {/* All Temples */}

                <Link
                  href="/dashboard/temples"
                  className={`flex items-center gap-2 p-2 rounded text-sm ${
                    pathname.startsWith(
                      "/dashboard/temples"
                    )
                      ? "bg-gray-800"
                      : "hover:bg-gray-800"
                  }`}
                >
                  <span>•</span>

                  <span>
                    All Temples
                  </span>
                </Link>

                {/* Temple Categories */}

                <Link
                  href="/dashboard/temple-categories"
                  className={`flex items-center gap-2 p-2 rounded text-sm ${
                    pathname.startsWith(
                      "/dashboard/temple-categories"
                    )
                      ? "bg-gray-800"
                      : "hover:bg-gray-800"
                  }`}
                >
                  <span>•</span>

                  <span>
                    Temple Categories
                  </span>
                </Link>

              </div>
            )}




          {/* ========================= */}
          {/* PUJAS DROPDOWN */}
          {/* ========================= */}

          <div>
            <button
              type="button"
              onClick={() => setPujasOpen(!pujasOpen)}
              className={`w-full flex items-center justify-between gap-3 p-2 rounded ${
                pathname.startsWith("/dashboard/pujas")
                  ? "bg-gray-800"
                  : "hover:bg-gray-800"
              }`}
            >
              <div className="flex items-center gap-3">
                <span>🪔</span>

                {open && (
                  <span>
                    Pujas
                  </span>
                )}
              </div>

              {open && (
                <span
                  className={`text-xs transition-transform duration-200 ${
                    pujasOpen ? "rotate-180" : ""
                  }`}
                >
                  ▼
                </span>
              )}
            </button>

            {/* PUJA SUB MENU */}
            {open && pujasOpen && (
              <div className="ml-8 mt-1 space-y-1">

                {/* All Pujas */}
                <Link
                  href="/dashboard/pujas"
                  className={`flex items-center gap-2 px-3 py-2 rounded text-sm ${
                    pathname === "/dashboard/pujas"
                      ? "bg-gray-700 text-white"
                      : "text-gray-300 hover:bg-gray-800 hover:text-white"
                  }`}
                >
                  <span>•</span>
                  <span>All Pujas</span>
                </Link>

                {/* Bookings */}
                <Link
                  href="/dashboard/pujas/bookings"
                  className={`flex items-center gap-2 px-3 py-2 rounded text-sm ${
                    pathname.startsWith("/dashboard/pujas/bookings")
                      ? "bg-gray-700 text-white"
                      : "text-gray-300 hover:bg-gray-800 hover:text-white"
                  }`}
                >
                  <span>•</span>
                  <span>Bookings</span>
                </Link>

              </div>
            )}
          </div>

          {/* ========================= */}
          {/* YOGA DROPDOWN */}
          {/* ========================= */}

          <div>
              <button
                type="button"
                onClick={() => open && setYogaOpen(!yogaOpen)}
                className={`w-full flex items-center justify-between gap-3 p-2 rounded ${
                  pathname.startsWith("/dashboard/yoga")
                    ? "bg-gray-800"
                    : "hover:bg-gray-800"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span>🧘</span>

                  {open && (
                    <span>
                      Yoga
                    </span>
                  )}
                </div>

                {open && (
                  <span
                    className={`text-xs transition-transform duration-200 ${
                      yogaOpen ? "rotate-180" : ""
                    }`}
                  >
                    ▼
                  </span>
                )}
              </button>

              {open && yogaOpen && (
                <div className="ml-8 mt-1 space-y-1">

                  <Link
                    href="/dashboard/yoga"
                    className={`flex items-center gap-2 px-3 py-2 rounded text-sm ${
                      pathname === "/dashboard/yoga"
                        ? "bg-gray-700 text-white"
                        : "text-gray-300 hover:bg-gray-800 hover:text-white"
                    }`}
                  >
                    <span>•</span>
                    <span>Overview</span>
                  </Link>

                  <Link
                    href="/dashboard/yoga/home"
                    className={`flex items-center gap-2 px-3 py-2 rounded text-sm ${
                      pathname.startsWith("/dashboard/yoga/home")
                        ? "bg-gray-700 text-white"
                        : "text-gray-300 hover:bg-gray-800 hover:text-white"
                    }`}
                  >
                    <span>•</span>
                    <span>Home</span>
                  </Link>

                  <Link
                    href="/dashboard/yoga/teachers"
                    className={`flex items-center gap-2 px-3 py-2 rounded text-sm ${
                      pathname.startsWith("/dashboard/yoga/teachers")
                        ? "bg-gray-700 text-white"
                        : "text-gray-300 hover:bg-gray-800 hover:text-white"
                    }`}
                  >
                    <span>•</span>
                    <span>Teachers</span>
                  </Link>

                  <Link
                    href="/dashboard/yoga/classes"
                    className={`flex items-center gap-2 px-3 py-2 rounded text-sm ${
                      pathname.startsWith("/dashboard/yoga/classes")
                        ? "bg-gray-700 text-white"
                        : "text-gray-300 hover:bg-gray-800 hover:text-white"
                    }`}
                  >
                    <span>•</span>
                    <span>Classes</span>
                  </Link>

                  <Link
                    href="/dashboard/yoga/retreats"
                    className={`flex items-center gap-2 px-3 py-2 rounded text-sm ${
                      pathname.startsWith("/dashboard/yoga/retreats")
                        ? "bg-gray-700 text-white"
                        : "text-gray-300 hover:bg-gray-800 hover:text-white"
                    }`}
                  >
                    <span>•</span>
                    <span>Retreats</span>
                  </Link>

                  <Link
                    href="/dashboard/yoga/workshops"
                    className={`flex items-center gap-2 px-3 py-2 rounded text-sm ${
                      pathname.startsWith("/dashboard/yoga/workshops")
                        ? "bg-gray-700 text-white"
                        : "text-gray-300 hover:bg-gray-800 hover:text-white"
                    }`}
                  >
                    <span>•</span>
                    <span>Workshops</span>
                  </Link>

                  <Link
                    href="/dashboard/yoga/programs"
                    className={`flex items-center gap-2 px-3 py-2 rounded text-sm ${
                      pathname.startsWith("/dashboard/yoga/programs")
                        ? "bg-gray-700 text-white"
                        : "text-gray-300 hover:bg-gray-800 hover:text-white"
                    }`}
                  >
                    <span>•</span>
                    <span>Programs</span>
                  </Link>

                </div>
              )}
            </div>


            <Link
              href="/dashboard/users"
              className={`flex items-center gap-3 p-2 rounded ${
                pathname.startsWith("/dashboard/users")
                  ? "bg-gray-800"
                  : "hover:bg-gray-800"
              }`}
            >
              <span>👥</span>

              {open && (
                <span>
                  Users
                </span>
              )}
            </Link>

          </div>

          {/* ================================================= */}
          {/* AARTI / BHAJAN */}
          {/* ================================================= */}

          {/* <Link
            href="/dashboard/aarti"
            className={`flex items-center gap-3 p-2 rounded ${
              pathname.startsWith("/dashboard/aarti")
                ? "bg-gray-800"
                : "hover:bg-gray-800"
            }`}
          >
            <span>🎵</span>

            {open && (
              <span>
                Aarti / Bhajan
              </span>
            )}
          </Link> */}

        </nav>
      </div>

      {/* ===================================================== */}
      {/* MAIN */}
      {/* ===================================================== */}

      <div className="flex-1 flex flex-col bg-gray-100">

        {/* ================================================= */}
        {/* HEADER */}
        {/* ================================================= */}

        <div className="bg-white p-4 shadow flex justify-between items-center">

          <h1 className="font-semibold text-lg">
            Admin Panel
          </h1>

          <button
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("admin");

              router.push("/login");
            }}
            className="text-red-500"
          >
            Logout
          </button>

        </div>

        {/* ================================================= */}
        {/* CONTENT */}
        {/* ================================================= */}

        <div className="p-6 overflow-y-auto">
          {children}
        </div>

      </div>

    </div>
  );
}