"use client";

import { useEffect, useState } from "react";
import { API_URL } from "@/lib/config";

export default function Dashboard() {
  const [usersCount, setUsersCount] = useState<number | null>(null);
  const [templesCount, setTemplesCount] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getAuthHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  const loadDashboardStats = async () => {
    try {
      setLoading(true);
      setError("");

      // -----------------------------
      // GET TEMPLES
      // -----------------------------

      const templesRes = await fetch(
        `${API_URL}/api/temples?status=all`,
        {
          headers: getAuthHeaders(),
        }
      );

      if (!templesRes.ok) {
        throw new Error("Failed to load temples");
      }

      const templesData = await templesRes.json();

      if (templesData.success && Array.isArray(templesData.data)) {
        setTemplesCount(templesData.data.length);
      } else {
        setTemplesCount(0);
      }

      // -----------------------------
      // USERS
      // -----------------------------
      // User count endpoint will be added
      // in backend in the next step.

    } catch (err: any) {
      console.error("Dashboard error:", err);
      setError(err.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardStats();
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">
        Dashboard
      </h2>

      {error && (
        <div className="mb-4 rounded bg-red-50 border border-red-200 p-3 text-red-600">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {/* USERS */}

        <div className="bg-white p-4 rounded shadow">
          <h3 className="text-gray-500">
            Users
          </h3>

          <p className="text-2xl font-bold">
            {loading
              ? "..."
              : usersCount !== null
                ? usersCount
                : 0}
          </p>
        </div>


        {/* TEMPLES */}

        <div className="bg-white p-4 rounded shadow">
          <h3 className="text-gray-500">
            Temples
          </h3>

          <p className="text-2xl font-bold">
            {loading
              ? "..."
              : templesCount !== null
                ? templesCount
                : 0}
          </p>
        </div>

      </div>
    </div>
  );
}