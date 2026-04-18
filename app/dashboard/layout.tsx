"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function DashboardLayout({ children }: any) {
  const [open, setOpen] = useState(true);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
    } else {
      setLoading(false);
    }
  }, []);

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  return (
    <div className="flex h-screen overflow-hidden">

      {/* Sidebar */}
      <div className={`bg-gray-900 text-white transition-all duration-300 ${open ? "w-64" : "w-20"} p-4 overflow-hidden`}>

        <button
          onClick={() => setOpen(!open)}
          className="mb-6 text-sm bg-gray-700 px-2 py-1 rounded"
        >
          {open ? "<<" : ">>"}
        </button>

        <h2 className={`text-xl font-bold mb-6 ${!open && "hidden"}`}>
          Admin
        </h2>

        <nav className="space-y-2">
            <Link href="/dashboard" className="flex items-center gap-3 p-2 rounded hover:bg-gray-800">
                <span>🏠</span>
                {open && <span>Dashboard</span>}
            </Link>

            <Link href="/dashboard/home" className="flex items-center gap-3 p-2 rounded hover:bg-gray-800">
                <span>📌</span>
                {open && <span>Home</span>}
            </Link>

            <Link href="/dashboard/mandir" className="flex items-center gap-3 p-2 rounded hover:bg-gray-800">
                <span>🛕</span>
                {open && <span>Mandir</span>}
            </Link>

            <Link href="/dashboard/aarti" className="flex items-center gap-3 p-2 rounded hover:bg-gray-800">
                <span>🎵</span>
                {open && <span>Aarti / Bhajan</span>}
            </Link>
        </nav>
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col bg-gray-100">

        {/* Header */}
        <div className="bg-white p-4 shadow flex justify-between items-center">
          <h1 className="font-semibold text-lg">Admin Panel</h1>

          <button
            onClick={() => {
              localStorage.removeItem("token");
              router.push("/login");
            }}
            className="text-red-500"
          >
            Logout
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}