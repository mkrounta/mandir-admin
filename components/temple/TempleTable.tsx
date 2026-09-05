"use client";

import React from "react";

import { API_URL } from "@/lib/config";

export interface TempleCategory {
  id: number;
  name: string;
  description?: string | null;
  image?: string | null;
  status?: boolean;
}

export interface Temple {
  id: number;
  name: string;

  description?: string | null;
  history?: string | null;
  image?: string | null;

  address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;

  latitude?: number | null;
  longitude?: number | null;

  contactNumber?: string | null;

  rating?: number | null;
  reviewCount?: number | null;

  isPopular: boolean;
  status: boolean;
  displayOrder: number;

  categoryId?: number | null;
  category?: TempleCategory | null;

  createdAt?: string;
  updatedAt?: string;
}

interface TempleTableProps {
  temples: Temple[];
  loading?: boolean;

  onEdit: (temple: Temple) => void;
  onDelete: (temple: Temple) => void;
  onToggleStatus: (temple: Temple) => void;
}

export default function TempleTable({
  temples,
  loading = false,
  onEdit,
  onDelete,
  onToggleStatus,
}: TempleTableProps) {
  // --------------------------------------------------
  // IMAGE URL
  // --------------------------------------------------
const getImageUrl = (image?: string | null) => {
  if (!image) {
    return null;
  }

  // Already a complete URL
  if (
    image.startsWith("http://") ||
    image.startsWith("https://")
  ) {
    return image;
  }

  // Remove /api from API_URL
  const backendUrl = API_URL.replace(/\/api\/?$/, "");

  // Relative uploaded image
  return `${backendUrl}${image.startsWith("/") ? image : `/${image}`}`;
};

  // --------------------------------------------------
  // LOADING
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="border border-gray-200 rounded-xl bg-white">
        <div className="p-8 text-center text-gray-500">
          Loading temples...
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // EMPTY
  // --------------------------------------------------

  if (!temples || temples.length === 0) {
    return (
      <div className="border border-gray-200 rounded-xl bg-white">
        <div className="border border-dashed border-gray-300 rounded-lg m-4 p-10 text-center text-gray-500">
          No temples found.
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // TABLE
  // --------------------------------------------------

  return (
    <div className="border border-gray-200 rounded-xl bg-white overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left px-5 py-4 font-semibold text-gray-700">
                IMAGE
              </th>

              <th className="text-left px-5 py-4 font-semibold text-gray-700">
                TEMPLE
              </th>

              <th className="text-left px-5 py-4 font-semibold text-gray-700">
                CATEGORY
              </th>

              <th className="text-left px-5 py-4 font-semibold text-gray-700">
                LOCATION
              </th>

              <th className="text-center px-5 py-4 font-semibold text-gray-700">
                POPULAR
              </th>

              <th className="text-center px-5 py-4 font-semibold text-gray-700">
                ORDER
              </th>

              <th className="text-center px-5 py-4 font-semibold text-gray-700">
                STATUS
              </th>

              <th className="text-right px-5 py-4 font-semibold text-gray-700">
                ACTIONS
              </th>
            </tr>
          </thead>

          <tbody>
            {temples.map((temple) => {
              const imageUrl = getImageUrl(temple.image);

              return (
                <tr
                  key={temple.id}
                  className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50"
                >
                  {/* -------------------------------- */}
                  {/* IMAGE */}
                  {/* -------------------------------- */}

                  <td className="px-5 py-4">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={temple.name}
                        className="w-14 h-14 rounded-lg object-cover border border-gray-200"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center text-xs text-gray-400 text-center">
                        No image
                      </div>
                    )}
                  </td>

                  {/* -------------------------------- */}
                  {/* TEMPLE */}
                  {/* -------------------------------- */}

                  <td className="px-5 py-4">
                    <div>
                      <div className="font-semibold text-gray-900">
                        {temple.name}
                      </div>

                      {temple.description && (
                        <div className="text-xs text-gray-500 mt-1 max-w-xs truncate">
                          {temple.description}
                        </div>
                      )}
                    </div>
                  </td>

                  {/* -------------------------------- */}
                  {/* CATEGORY */}
                  {/* -------------------------------- */}

                  <td className="px-5 py-4">
                    {temple.category ? (
                      <div>
                        <div className="font-medium text-gray-800">
                          {temple.category.name}
                        </div>

                        {temple.category.description && (
                          <div className="text-xs text-gray-500 mt-1 max-w-[180px] truncate">
                            {temple.category.description}
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-gray-400">
                        No category
                      </span>
                    )}
                  </td>

                  {/* -------------------------------- */}
                  {/* LOCATION */}
                  {/* -------------------------------- */}

                  <td className="px-5 py-4">
                    <div className="text-gray-800">
                      {temple.city || temple.state ? (
                        <>
                          {temple.city || ""}
                          {temple.city && temple.state
                            ? ", "
                            : ""}
                          {temple.state || ""}
                        </>
                      ) : (
                        "—"
                      )}
                    </div>

                    {temple.country && (
                      <div className="text-xs text-gray-500 mt-1">
                        {temple.country}
                      </div>
                    )}
                  </td>

                  {/* -------------------------------- */}
                  {/* POPULAR */}
                  {/* -------------------------------- */}

                  <td className="px-5 py-4 text-center">
                    {temple.isPopular ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
                        Popular
                      </span>
                    ) : (
                      <span className="text-gray-400">
                        —
                      </span>
                    )}
                  </td>

                  {/* -------------------------------- */}
                  {/* ORDER */}
                  {/* -------------------------------- */}

                  <td className="px-5 py-4 text-center text-gray-700">
                    {temple.displayOrder}
                  </td>

                  {/* -------------------------------- */}
                  {/* STATUS */}
                  {/* -------------------------------- */}

                  <td className="px-5 py-4 text-center">
                    <button
                      type="button"
                      onClick={() => onToggleStatus(temple)}
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer ${
                        temple.status
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                      title="Click to change status"
                    >
                      {temple.status
                        ? "Active"
                        : "Inactive"}
                    </button>
                  </td>

                  {/* -------------------------------- */}
                  {/* ACTIONS */}
                  {/* -------------------------------- */}

                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(temple)}
                        className="px-3 py-1.5 text-sm border border-gray-300 rounded-md bg-white hover:bg-gray-50 text-gray-700"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(temple)}
                        className="px-3 py-1.5 text-sm border border-red-300 rounded-md bg-white hover:bg-red-50 text-red-600"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}