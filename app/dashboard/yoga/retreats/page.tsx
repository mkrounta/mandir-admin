"use client";

import { useEffect, useState } from "react";

import {
  YogaRetreat,
  getYogaRetreats,
  getYogaRetreatById,
  createYogaRetreat,
  updateYogaRetreat,
  toggleYogaRetreatStatus,
  deleteYogaRetreat,
  uploadYogaRetreatImage,
} from "@/services/yogaRetreatService";

import { API_URL } from "@/lib/config";

// =====================================================
// FORM TYPE
// =====================================================

type RetreatForm = {
  title: string;
  shortDescription: string;
  description: string;

  image: string;
  gallery: string;

  location: string;
  destinationType: string;

  days: string;
  nights: string;

  price: string;

  rating: string;
  reviewCount: string;

  meals: string;
  sessions: string;
  meditation: string;
  activities: string;
  amenities: string;
  includes: string;

  status: boolean;
  displayOrder: string;
};

// =====================================================
// EMPTY FORM
// =====================================================

const emptyForm: RetreatForm = {
  title: "",
  shortDescription: "",
  description: "",

  image: "",
  gallery: "",

  location: "",
  destinationType: "",

  days: "",
  nights: "",

  price: "",

  rating: "",
  reviewCount: "0",

  meals: "",
  sessions: "",
  meditation: "",
  activities: "",
  amenities: "",
  includes: "",

  status: true,
  displayOrder: "0",
};

// =====================================================
// PAGE
// =====================================================

export default function YogaRetreatsPage() {
  const [retreats, setRetreats] =
    useState<YogaRetreat[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  // ===================================================
  // FILTERS
  // ===================================================

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("");

  const [locationFilter, setLocationFilter] =
    useState("");

  const [destinationTypeFilter, setDestinationTypeFilter] =
    useState("");

  const [page, setPage] =
    useState(1);

  const [limit] =
    useState(10);

  const [total, setTotal] =
    useState(0);

  const [totalPages, setTotalPages] =
    useState(1);

  // ===================================================
  // FORM
  // ===================================================

  const [showForm, setShowForm] =
    useState(false);

  const [editingRetreat, setEditingRetreat] =
    useState<YogaRetreat | null>(null);

  const [form, setForm] =
    useState<RetreatForm>(emptyForm);

  // ===================================================
  // LOAD
  // ===================================================

  const loadRetreats = async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await getYogaRetreats(
          page,
          limit,
          search,
          locationFilter,
          destinationTypeFilter,
          statusFilter
        );

      setRetreats(
        response.data || []
      );

      setTotal(
        response.pagination?.total || 0
      );

      setTotalPages(
        response.pagination?.totalPages || 1
      );
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to load Yoga retreats."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRetreats();
  }, [
    page,
    statusFilter,
    locationFilter,
    destinationTypeFilter,
  ]);

  // ===================================================
  // SEARCH
  // ===================================================

  const handleSearch = () => {
    if (page !== 1) {
      setPage(1);
      return;
    }

    loadRetreats();
  };

  const handleSearchKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  // ===================================================
  // IMAGE URL
  // ===================================================

  const getImageUrl = (
    image?: string | null
  ) => {
    if (!image) return "";

    if (
      image.startsWith("http://") ||
      image.startsWith("https://")
    ) {
      return image;
    }

    return `${API_URL}${image}`;
  };

  // ===================================================
  // FORM CHANGE
  // ===================================================

  const updateForm = (
    field: keyof RetreatForm,
    value: string | boolean
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // ===================================================
  // OPEN CREATE
  // ===================================================

  const openCreateRetreat = () => {
    setEditingRetreat(null);

    setForm({
      ...emptyForm,
      displayOrder: String(
        total + 1
      ),
    });

    setShowForm(true);
    setError("");
  };

  // ===================================================
  // ARRAY PARSER
  // ===================================================

  const parseLines = (
    value: string
  ) => {
    return value
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);
  };

  // ===================================================
  // OPEN EDIT
  // ===================================================

  const openEditRetreat = async (
    retreat: YogaRetreat
  ) => {
    try {
      setSaving(true);
      setError("");

      const response =
        await getYogaRetreatById(
          retreat.id
        );

      const item =
        response.data || retreat;

      setEditingRetreat(item);

      setForm({
        title:
          item.title || "",

        shortDescription:
          item.shortDescription || "",

        description:
          item.description || "",

        image:
          item.image || "",

        gallery:
          Array.isArray(item.gallery)
            ? item.gallery.join("\n")
            : "",

        location:
          item.location || "",

        destinationType:
          item.destinationType || "",

        days:
          item.days !== null &&
          item.days !== undefined
            ? String(item.days)
            : "",

        nights:
          item.nights !== null &&
          item.nights !== undefined
            ? String(item.nights)
            : "",

        price:
          item.price !== null &&
          item.price !== undefined
            ? String(item.price)
            : "",

        rating:
          item.rating !== null &&
          item.rating !== undefined
            ? String(item.rating)
            : "",

        reviewCount:
          String(
            item.reviewCount ?? 0
          ),

        meals:
          Array.isArray(item.meals)
            ? item.meals.join("\n")
            : "",

        sessions:
          Array.isArray(item.sessions)
            ? item.sessions.join("\n")
            : "",

        meditation:
          Array.isArray(item.meditation)
            ? item.meditation.join("\n")
            : "",

        activities:
          Array.isArray(item.activities)
            ? item.activities.join("\n")
            : "",

        amenities:
          Array.isArray(item.amenities)
            ? item.amenities.join("\n")
            : "",

        includes:
          Array.isArray(item.includes)
            ? item.includes.join("\n")
            : "",

        status:
          item.status,

        displayOrder:
          String(
            item.displayOrder ?? 0
          ),
      });

      setShowForm(true);
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to load retreat."
      );
    } finally {
      setSaving(false);
    }
  };

  // ===================================================
  // CLOSE
  // ===================================================

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingRetreat(null);
    setForm(emptyForm);
  };

  // ===================================================
  // IMAGE UPLOAD
  // ===================================================

  const handleImageUpload = async (
    file: File
  ) => {
    try {
      setSaving(true);
      setError("");

      const result =
        await uploadYogaRetreatImage(
          file
        );

      const imagePath =
        result.data?.path ||
        result.data?.filename;

      if (!imagePath) {
        throw new Error(
          "Image path was not returned."
        );
      }

      updateForm(
        "image",
        imagePath
      );
    } catch (err: any) {
      alert(
        err.message ||
          "Image upload failed."
      );
    } finally {
      setSaving(false);
    }
  };

  // ===================================================
  // SAVE
  // ===================================================

  const handleSaveRetreat = async () => {
    if (!form.title.trim()) {
      alert(
        "Retreat title is required."
      );
      return;
    }

    if (!form.price.trim()) {
      alert(
        "Price is required."
      );
      return;
    }

    const price =
      Number(form.price);

    if (
      Number.isNaN(price) ||
      price < 0
    ) {
      alert(
        "Price must be a valid non-negative number."
      );
      return;
    }

    let rating:
      number | null = null;

    if (form.rating.trim()) {
      rating =
        Number(form.rating);

      if (
        Number.isNaN(rating) ||
        rating < 0 ||
        rating > 5
      ) {
        alert(
          "Rating must be between 0 and 5."
        );
        return;
      }
    }

    const days =
      form.days.trim()
        ? Number(form.days)
        : null;

    const nights =
      form.nights.trim()
        ? Number(form.nights)
        : null;

    if (
      days !== null &&
      (!Number.isInteger(days) ||
        days < 0)
    ) {
      alert(
        "Days must be a valid non-negative integer."
      );
      return;
    }

    if (
      nights !== null &&
      (!Number.isInteger(nights) ||
        nights < 0)
    ) {
      alert(
        "Nights must be a valid non-negative integer."
      );
      return;
    }

    const reviewCount =
      Number(form.reviewCount);

    const displayOrder =
      Number(form.displayOrder);

    if (
      !Number.isInteger(reviewCount) ||
      reviewCount < 0
    ) {
      alert(
        "Review count must be a valid non-negative integer."
      );
      return;
    }

    if (
      !Number.isInteger(displayOrder) ||
      displayOrder < 0
    ) {
      alert(
        "Display order must be a valid non-negative integer."
      );
      return;
    }

    try {
      setSaving(true);
      setError("");

      const data = {
        title:
          form.title.trim(),

        shortDescription:
          form.shortDescription.trim(),

        description:
          form.description.trim(),

        image:
          form.image.trim(),

        gallery:
          parseLines(form.gallery),

        location:
          form.location.trim(),

        destinationType:
          form.destinationType.trim(),

        days,

        nights,

        price,

        rating,

        reviewCount,

        meals:
          parseLines(form.meals),

        sessions:
          parseLines(form.sessions),

        meditation:
          parseLines(
            form.meditation
          ),

        activities:
          parseLines(
            form.activities
          ),

        amenities:
          parseLines(
            form.amenities
          ),

        includes:
          parseLines(
            form.includes
          ),

        status:
          form.status,

        displayOrder,
      };

      if (editingRetreat) {
        await updateYogaRetreat(
          editingRetreat.id,
          data
        );
      } else {
        await createYogaRetreat(
          data
        );
      }

      setShowForm(false);
      setEditingRetreat(null);
      setForm(emptyForm);

      await loadRetreats();

      alert(
        editingRetreat
          ? "Yoga retreat updated successfully."
          : "Yoga retreat created successfully."
      );
    } catch (err: any) {
      alert(
        err.message ||
          "Failed to save retreat."
      );
    } finally {
      setSaving(false);
    }
  };

  // ===================================================
  // STATUS
  // ===================================================

  const handleToggleStatus = async (
    retreat: YogaRetreat
  ) => {
    try {
      await toggleYogaRetreatStatus(
        retreat.id
      );

      await loadRetreats();
    } catch (err: any) {
      alert(
        err.message ||
          "Failed to update status."
      );
    }
  };

  // ===================================================
  // DELETE
  // ===================================================

  const handleDelete = async (
    retreat: YogaRetreat
  ) => {
    const confirmed =
      window.confirm(
        `Are you sure you want to delete "${retreat.title}"?`
      );

    if (!confirmed) return;

    try {
      await deleteYogaRetreat(
        retreat.id
      );

      if (
        retreats.length === 1 &&
        page > 1
      ) {
        setPage(
          (prev) => prev - 1
        );
      } else {
        await loadRetreats();
      }
    } catch (err: any) {
      alert(
        err.message ||
          "Failed to delete retreat."
      );
    }
  };

  // ===================================================
  // LOADING
  // ===================================================

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-sm text-gray-500">
          Loading Yoga retreats...
        </p>
      </div>
    );
  }

  // ===================================================
  // UI
  // ===================================================

  return (
    <div className="mx-auto max-w-[1400px] p-6">

      {/* HEADER */}

      <div className="mb-6 flex items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Yoga Retreats
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage yoga retreats, destinations,
            pricing and wellness experiences.
          </p>
        </div>

        <button
          onClick={
            openCreateRetreat
          }
          className="rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
        >
          + Add Retreat
        </button>

      </div>

      {/* ERROR */}

      {error && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* FILTERS */}

      <div className="mb-5 rounded-xl border border-gray-200 bg-white p-4">

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">

          <input
            value={search}
            onChange={(e) =>
              setSearch(
                e.target.value
              )
            }
            onKeyDown={
              handleSearchKeyDown
            }
            placeholder="Search retreats..."
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-500"
          />

          <input
            value={locationFilter}
            onChange={(e) => {
              setLocationFilter(
                e.target.value
              );
              setPage(1);
            }}
            placeholder="Location"
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-500"
          />

          <input
            value={
              destinationTypeFilter
            }
            onChange={(e) => {
              setDestinationTypeFilter(
                e.target.value
              );
              setPage(1);
            }}
            placeholder="Destination type"
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-500"
          />

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(
                e.target.value
              );
              setPage(1);
            }}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none"
          >
            <option value="">
              All Status
            </option>

            <option value="true">
              Active
            </option>

            <option value="false">
              Inactive
            </option>
          </select>

          <button
            onClick={
              handleSearch
            }
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
          >
            Search
          </button>

        </div>

      </div>

      {/* TABLE */}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">

        <div className="overflow-x-auto">

          <table className="min-w-[1100px] w-full text-left">

            <thead className="border-b border-gray-200 bg-gray-50">

              <tr>

                <th className="px-4 py-3 text-xs font-semibold uppercase text-gray-500">
                  Retreat
                </th>

                <th className="px-4 py-3 text-xs font-semibold uppercase text-gray-500">
                  Location
                </th>

                <th className="px-4 py-3 text-xs font-semibold uppercase text-gray-500">
                  Duration
                </th>

                <th className="px-4 py-3 text-xs font-semibold uppercase text-gray-500">
                  Price
                </th>

                <th className="px-4 py-3 text-xs font-semibold uppercase text-gray-500">
                  Rating
                </th>

                <th className="px-4 py-3 text-xs font-semibold uppercase text-gray-500">
                  Status
                </th>

                <th className="px-4 py-3 text-xs font-semibold uppercase text-gray-500">
                  Actions
                </th>

              </tr>

            </thead>

            <tbody>

              {retreats.length === 0 ? (

                <tr>

                  <td
                    colSpan={7}
                    className="px-4 py-12 text-center text-sm text-gray-500"
                  >
                    No Yoga retreats found.
                  </td>

                </tr>

              ) : (

                retreats.map(
                  (retreat) => (

                    <tr
                      key={
                        retreat.id
                      }
                      className="border-b border-gray-100 last:border-0"
                    >

                      {/* RETREAT */}

                      <td className="px-4 py-4">

                        <div className="flex items-center gap-3">

                          {retreat.image ? (

                            <img
                              src={getImageUrl(
                                retreat.image
                              )}
                              alt={
                                retreat.title
                              }
                              className="h-14 w-20 rounded-lg border border-gray-200 object-cover"
                            />

                          ) : (

                            <div className="flex h-14 w-20 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                              No image
                            </div>

                          )}

                          <div>

                            <p className="font-medium text-gray-900">
                              {retreat.title}
                            </p>

                            {retreat.shortDescription && (
                              <p className="mt-1 max-w-[320px] truncate text-xs text-gray-500">
                                {
                                  retreat.shortDescription
                                }
                              </p>
                            )}

                          </div>

                        </div>

                      </td>

                      {/* LOCATION */}

                      <td className="px-4 py-4">

                        <p className="text-sm text-gray-800">
                          {
                            retreat.location ||
                            "—"
                          }
                        </p>

                        {retreat.destinationType && (
                          <p className="mt-1 text-xs text-gray-500">
                            {
                              retreat.destinationType
                            }
                          </p>
                        )}

                      </td>

                      {/* DURATION */}

                      <td className="px-4 py-4">

                        <p className="text-sm text-gray-800">
                          {retreat.days ??
                            "—"}{" "}
                          days
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {retreat.nights ??
                            "—"}{" "}
                          nights
                        </p>

                      </td>

                      {/* PRICE */}

                      <td className="px-4 py-4">

                        <p className="text-sm font-medium text-gray-900">
                          ₹
                          {Number(
                            retreat.price
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </p>

                      </td>

                      {/* RATING */}

                      <td className="px-4 py-4">

                        <p className="text-sm text-gray-800">
                          {retreat.rating ??
                            "—"}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {
                            retreat.reviewCount
                          }{" "}
                          reviews
                        </p>

                      </td>

                      {/* STATUS */}

                      <td className="px-4 py-4">

                        <button
                          onClick={() =>
                            handleToggleStatus(
                              retreat
                            )
                          }
                          className={
                            retreat.status
                              ? "rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700"
                              : "rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600"
                          }
                        >
                          {retreat.status
                            ? "Active"
                            : "Inactive"}
                        </button>

                      </td>

                      {/* ACTIONS */}

                      <td className="px-4 py-4">

                        <div className="flex gap-2">

                          <button
                            onClick={() =>
                              openEditRetreat(
                                retreat
                              )
                            }
                            className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() =>
                              handleDelete(
                                retreat
                              )
                            }
                            className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                          >
                            Delete
                          </button>

                        </div>

                      </td>

                    </tr>

                  )
                )

              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* PAGINATION */}

      {totalPages > 1 && (

        <div className="mt-5 flex items-center justify-between">

          <p className="text-sm text-gray-500">
            Total {total} retreats
          </p>

          <div className="flex items-center gap-2">

            <button
              disabled={
                page <= 1
              }
              onClick={() =>
                setPage(
                  (prev) =>
                    prev - 1
                )
              }
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="px-3 text-sm text-gray-600">
              Page {page} of{" "}
              {totalPages}
            </span>

            <button
              disabled={
                page >=
                totalPages
              }
              onClick={() =>
                setPage(
                  (prev) =>
                    prev + 1
                )
              }
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>

          </div>

        </div>

      )}

      {/* =================================================
          ADD / EDIT MODAL
      ================================================= */}

      {showForm && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-xl bg-white shadow-xl">

            {/* HEADER */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">

              <div>

                <h2 className="text-lg font-semibold text-gray-900">
                  {editingRetreat
                    ? "Edit Yoga Retreat"
                    : "Add Yoga Retreat"}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Manage retreat information,
                  destination and wellness
                  experiences.
                </p>

              </div>

              <button
                onClick={
                  closeForm
                }
                disabled={saving}
                className="text-2xl text-gray-400 hover:text-gray-700"
              >
                ×
              </button>

            </div>

            <div className="space-y-6 p-6">

              {/* BASIC INFORMATION */}

              <section>

                <h3 className="mb-3 text-sm font-semibold text-gray-900">
                  Basic Information
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                  <div className="md:col-span-2">

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Title *
                    </label>

                    <input
                      value={
                        form.title
                      }
                      onChange={(e) =>
                        updateForm(
                          "title",
                          e.target.value
                        )
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />

                  </div>

                  <div className="md:col-span-2">

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Short Description
                    </label>

                    <input
                      value={
                        form.shortDescription
                      }
                      onChange={(e) =>
                        updateForm(
                          "shortDescription",
                          e.target.value
                        )
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />

                  </div>

                  <div className="md:col-span-2">

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Description
                    </label>

                    <textarea
                      value={
                        form.description
                      }
                      onChange={(e) =>
                        updateForm(
                          "description",
                          e.target.value
                        )
                      }
                      rows={4}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />

                  </div>

                </div>

              </section>

              {/* IMAGE */}

              <section>

                <h3 className="mb-3 text-sm font-semibold text-gray-900">
                  Images
                </h3>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                  <div>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Cover Image
                    </label>

                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file =
                          e.target.files?.[0];

                        if (file) {
                          handleImageUpload(
                            file
                          );
                        }
                      }}
                      className="block w-full text-sm"
                    />

                    {form.image && (

                      <div className="mt-3">

                        <img
                          src={getImageUrl(
                            form.image
                          )}
                          alt="Retreat"
                          className="h-40 w-full rounded-lg border object-cover"
                        />

                        <p className="mt-1 break-all text-xs text-gray-500">
                          {
                            form.image
                          }
                        </p>

                      </div>

                    )}

                  </div>

                  <div>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Gallery Images
                    </label>

                    <textarea
                      value={
                        form.gallery
                      }
                      onChange={(e) =>
                        updateForm(
                          "gallery",
                          e.target.value
                        )
                      }
                      rows={7}
                      placeholder="One image path per line"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />

                    <p className="mt-1 text-xs text-gray-500">
                      Gallery paths can be added
                      one per line.
                    </p>

                  </div>

                </div>

              </section>

              {/* LOCATION / DURATION */}

              <section>

                <h3 className="mb-3 text-sm font-semibold text-gray-900">
                  Destination & Duration
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-4">

                  <div className="md:col-span-2">

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Location
                    </label>

                    <input
                      value={
                        form.location
                      }
                      onChange={(e) =>
                        updateForm(
                          "location",
                          e.target.value
                        )
                      }
                      placeholder="Rishikesh"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />

                  </div>

                  <div className="md:col-span-2">

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Destination Type
                    </label>

                    <input
                      value={
                        form.destinationType
                      }
                      onChange={(e) =>
                        updateForm(
                          "destinationType",
                          e.target.value
                        )
                      }
                      placeholder="Mountain / Beach / Forest"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />

                  </div>

                  <div>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Days
                    </label>

                    <input
                      type="number"
                      min="0"
                      value={
                        form.days
                      }
                      onChange={(e) =>
                        updateForm(
                          "days",
                          e.target.value
                        )
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />

                  </div>

                  <div>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Nights
                    </label>

                    <input
                      type="number"
                      min="0"
                      value={
                        form.nights
                      }
                      onChange={(e) =>
                        updateForm(
                          "nights",
                          e.target.value
                        )
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />

                  </div>

                  <div>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Price *
                    </label>

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={
                        form.price
                      }
                      onChange={(e) =>
                        updateForm(
                          "price",
                          e.target.value
                        )
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />

                  </div>

                  <div>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Rating
                    </label>

                    <input
                      type="number"
                      min="0"
                      max="5"
                      step="0.1"
                      value={
                        form.rating
                      }
                      onChange={(e) =>
                        updateForm(
                          "rating",
                          e.target.value
                        )
                      }
                      placeholder="0 - 5"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />

                  </div>

                </div>

              </section>

              {/* CONTENT */}

              <section>

                <h3 className="mb-3 text-sm font-semibold text-gray-900">
                  Retreat Experience
                </h3>

                <p className="mb-4 text-xs text-gray-500">
                  Add one item per line.
                </p>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                  {[
                    [
                      "meals",
                      "Meals",
                      form.meals,
                      "Breakfast\nLunch\nDinner",
                    ],
                    [
                      "sessions",
                      "Yoga Sessions",
                      form.sessions,
                      "Morning Yoga\nEvening Yoga",
                    ],
                    [
                      "meditation",
                      "Meditation",
                      form.meditation,
                      "Guided Meditation\nBreathing Practice",
                    ],
                    [
                      "activities",
                      "Activities",
                      form.activities,
                      "Nature Walk\nGanga Visit",
                    ],
                    [
                      "amenities",
                      "Amenities",
                      form.amenities,
                      "WiFi\nYoga Hall\nAccommodation",
                    ],
                    [
                      "includes",
                      "What's Included",
                      form.includes,
                      "Stay\nMeals\nYoga Sessions",
                    ],
                  ].map(
                    (item) => (
                      <div
                        key={
                          item[0]
                        }
                      >

                        <label className="mb-1 block text-sm font-medium text-gray-700">
                          {item[1]}
                        </label>

                        <textarea
                          value={
                            item[2]
                          }
                          onChange={(e) =>
                            updateForm(
                              item[0] as keyof RetreatForm,
                              e.target.value
                            )
                          }
                          rows={5}
                          placeholder={
                            item[3]
                          }
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                        />

                      </div>
                    )
                  )}

                </div>

              </section>

              {/* ADMIN */}

              <section>

                <h3 className="mb-3 text-sm font-semibold text-gray-900">
                  Admin Settings
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                  <div>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Review Count
                    </label>

                    <input
                      type="number"
                      min="0"
                      value={
                        form.reviewCount
                      }
                      onChange={(e) =>
                        updateForm(
                          "reviewCount",
                          e.target.value
                        )
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />

                  </div>

                  <div>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Display Order
                    </label>

                    <input
                      type="number"
                      min="0"
                      value={
                        form.displayOrder
                      }
                      onChange={(e) =>
                        updateForm(
                          "displayOrder",
                          e.target.value
                        )
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />

                  </div>

                  <div className="flex items-end">

                    <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-700">

                      <input
                        type="checkbox"
                        checked={
                          form.status
                        }
                        onChange={(e) =>
                          updateForm(
                            "status",
                            e.target.checked
                          )
                        }
                        className="h-4 w-4"
                      />

                      Active Retreat

                    </label>

                  </div>

                </div>

              </section>

              {/* ACTIONS */}

              <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">

                <button
                  onClick={
                    closeForm
                  }
                  disabled={saving}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  onClick={
                    handleSaveRetreat
                  }
                  disabled={saving}
                  className="rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingRetreat
                      ? "Update Retreat"
                      : "Create Retreat"}
                </button>

              </div>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}