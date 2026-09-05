"use client";

import { useEffect, useState } from "react";
import { API_URL } from "@/lib/config";

import {
  YogaTeacher,
  getYogaTeachers,
  createYogaTeacher,
  updateYogaTeacher,
  toggleYogaTeacherStatus,
  deleteYogaTeacher,
  uploadYogaTeacherImage,
} from "@/services/yogaTeacherService";

// =====================================================
// FORM TYPE
// =====================================================

type TeacherForm = {
  name: string;
  profileImage: string;
  bio: string;
  specialization: string;
  experience: string;
  languages: string;
  location: string;
  rating: string;
  reviewCount: string;
  status: boolean;
  displayOrder: string;
};

// =====================================================
// EMPTY FORM
// =====================================================

const emptyForm: TeacherForm = {
  name: "",
  profileImage: "",
  bio: "",
  specialization: "",
  experience: "",
  languages: "",
  location: "",
  rating: "",
  reviewCount: "0",
  status: true,
  displayOrder: "0",
};

// =====================================================
// PAGE
// =====================================================

export default function YogaTeachersPage() {
  const [teachers, setTeachers] = useState<
    YogaTeacher[]
  >([]);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  // ===================================================
  // SEARCH / FILTER
  // ===================================================

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("");

  const [page, setPage] =
    useState(1);

  const [limit] =
    useState(10);

  const [totalPages, setTotalPages] =
    useState(1);

  const [total, setTotal] =
    useState(0);

  // ===================================================
  // FORM
  // ===================================================

  const [showForm, setShowForm] =
    useState(false);

  const [editingTeacher, setEditingTeacher] =
    useState<YogaTeacher | null>(null);

  const [form, setForm] =
    useState<TeacherForm>(emptyForm);

  // ===================================================
  // LOAD TEACHERS
  // ===================================================

  const loadTeachers = async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await getYogaTeachers(
          page,
          limit,
          search,
          statusFilter
        );

      setTeachers(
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
          "Failed to load Yoga teachers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeachers();
  }, [
    page,
    statusFilter,
  ]);

  // ===================================================
  // SEARCH
  // ===================================================

  const handleSearch = () => {
    setPage(1);

    loadTeachers();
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
  // OPEN CREATE
  // ===================================================

  const openCreateTeacher = () => {
    setEditingTeacher(null);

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
  // OPEN EDIT
  // ===================================================

  const openEditTeacher = (
    teacher: YogaTeacher
  ) => {
    setEditingTeacher(teacher);

    setForm({
      name: teacher.name || "",

      profileImage:
        teacher.profileImage || "",

      bio:
        teacher.bio || "",

      specialization:
        teacher.specialization || "",

      experience:
        teacher.experience || "",

      languages:
        Array.isArray(
          teacher.languages
        )
          ? teacher.languages.join(", ")
          : "",

      location:
        teacher.location || "",

      rating:
        teacher.rating !== null &&
        teacher.rating !== undefined
          ? String(teacher.rating)
          : "",

      reviewCount:
        String(
          teacher.reviewCount ?? 0
        ),

      status:
        teacher.status,

      displayOrder:
        String(
          teacher.displayOrder ?? 0
        ),
    });

    setShowForm(true);
    setError("");
  };

  // ===================================================
  // CLOSE FORM
  // ===================================================

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingTeacher(null);
    setForm(emptyForm);
  };

  // ===================================================
  // FORM CHANGE
  // ===================================================

  const updateForm = (
    field: keyof TeacherForm,
    value: string | boolean
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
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
        await uploadYogaTeacherImage(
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

      setForm((prev) => ({
        ...prev,
        profileImage: imagePath,
      }));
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
  // SAVE TEACHER
  // ===================================================

  const handleSaveTeacher =
    async () => {
      if (!form.name.trim()) {
        alert(
          "Teacher name is required."
        );
        return;
      }

      let rating: number | null =
        null;

      if (form.rating.trim()) {
        rating = Number(
          form.rating
        );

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

      const reviewCount =
        Number(
          form.reviewCount || 0
        );

      if (
        !Number.isInteger(
          reviewCount
        ) ||
        reviewCount < 0
      ) {
        alert(
          "Review count must be a valid non-negative integer."
        );
        return;
      }

      const displayOrder =
        Number(
          form.displayOrder || 0
        );

      if (
        !Number.isInteger(
          displayOrder
        ) ||
        displayOrder < 0
      ) {
        alert(
          "Display order must be a valid non-negative integer."
        );
        return;
      }

      const languages =
        form.languages
          .split(",")
          .map((item) =>
            item.trim()
          )
          .filter(Boolean);

      try {
        setSaving(true);
        setError("");

        const payload = {
          name:
            form.name.trim(),

          profileImage:
            form.profileImage.trim(),

          bio:
            form.bio.trim(),

          specialization:
            form.specialization.trim(),

          experience:
            form.experience.trim(),

          languages,

          location:
            form.location.trim(),

          rating,

          reviewCount,

          status:
            form.status,

          displayOrder,
        };

        if (editingTeacher) {
          await updateYogaTeacher(
            editingTeacher.id,
            payload
          );
        } else {
          await createYogaTeacher(
            payload
          );
        }

        setShowForm(false);
        setEditingTeacher(null);
        setForm(emptyForm);

        await loadTeachers();
      } catch (err: any) {
        setError(
          err.message ||
            "Failed to save Yoga teacher."
        );
      } finally {
        setSaving(false);
      }
    };

  // ===================================================
  // TOGGLE STATUS
  // ===================================================

  const handleToggleStatus = async (
    teacher: YogaTeacher
  ) => {
    try {
      setError("");

      await toggleYogaTeacherStatus(
        teacher.id
      );

      await loadTeachers();
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to update teacher status."
      );
    }
  };

  // ===================================================
  // DELETE
  // ===================================================

  const handleDelete = async (
    teacher: YogaTeacher
  ) => {
    const confirmed =
      window.confirm(
        `Delete "${teacher.name}"?`
      );

    if (!confirmed) {
      return;
    }

    try {
      setSaving(true);
      setError("");

      await deleteYogaTeacher(
        teacher.id
      );

      await loadTeachers();
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to delete Yoga teacher."
      );
    } finally {
      setSaving(false);
    }
  };

  // ===================================================
  // LOADING
  // ===================================================

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-gray-500">
          Loading Yoga Teachers...
        </p>
      </div>
    );
  }

  // ===================================================
  // UI
  // ===================================================

  return (
    <div className="space-y-6">

      {/* HEADER */}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Yoga Teachers
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage Yoga teachers and their profiles.
          </p>
        </div>

        <button
          onClick={
            openCreateTeacher
          }
          className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          + Add Teacher
        </button>

      </div>

      {/* ERROR */}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* FILTERS */}

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">

        <div className="flex flex-col gap-3 md:flex-row">

          <div className="flex flex-1 gap-2">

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
              placeholder="Search teacher, specialization or location..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black"
            />

            <button
              onClick={
                handleSearch
              }
              className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-black"
            >
              Search
            </button>

          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value
              )
            }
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

        </div>

      </div>

      {/* TABLE */}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

        <div className="overflow-x-auto">

          <table className="w-full text-left">

            <thead className="border-b border-gray-200 bg-gray-50">

              <tr>

                <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500">
                  Teacher
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500">
                  Specialization
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500">
                  Experience
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500">
                  Rating
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500">
                  Classes
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500">
                  Status
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500">
                  Actions
                </th>

              </tr>

            </thead>

            <tbody>

              {!teachers.length ? (
                <tr>

                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-sm text-gray-500"
                  >
                    No Yoga teachers found.
                  </td>

                </tr>
              ) : (
                teachers.map(
                  (teacher) => (
                    <tr
                      key={
                        teacher.id
                      }
                      className="border-b border-gray-100 last:border-0"
                    >

                      {/* TEACHER */}

                      <td className="px-5 py-4">

                        <div className="flex items-center gap-3">

                          {teacher.profileImage ? (
                            <img
                              src={getImageUrl(
                                teacher.profileImage
                              )}
                              alt={
                                teacher.name
                              }
                              className="h-12 w-12 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-sm font-semibold text-gray-500">
                              {teacher.name
                                ?.charAt(
                                  0
                                )
                                ?.toUpperCase()}
                            </div>
                          )}

                          <div>

                            <p className="font-medium text-gray-900">
                              {teacher.name}
                            </p>

                            {teacher.location && (
                              <p className="mt-1 text-xs text-gray-500">
                                {teacher.location}
                              </p>
                            )}

                          </div>

                        </div>

                      </td>

                      {/* SPECIALIZATION */}

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {teacher.specialization ||
                          "—"}
                      </td>

                      {/* EXPERIENCE */}

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {teacher.experience ||
                          "—"}
                      </td>

                      {/* RATING */}

                      <td className="px-5 py-4">

                        {teacher.rating !==
                        null &&
                        teacher.rating !==
                        undefined ? (
                          <div>

                            <span className="font-medium text-gray-900">
                              ★{" "}
                              {Number(teacher.rating ?? 0).toFixed(1)}
                            </span>

                            <span className="ml-1 text-xs text-gray-500">
                              (
                              {
                                teacher.reviewCount
                              }
                              )
                            </span>

                          </div>
                        ) : (
                          <span className="text-sm text-gray-400">
                            No rating
                          </span>
                        )}

                      </td>

                      {/* CLASSES */}

                      <td className="px-5 py-4 text-sm text-gray-600">

                        {teacher._count
                          ?.classes ??
                          0}

                      </td>

                      {/* STATUS */}

                      <td className="px-5 py-4">

                        <button
                          onClick={() =>
                            handleToggleStatus(
                              teacher
                            )
                          }
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            teacher.status
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {teacher.status
                            ? "Active"
                            : "Inactive"}
                        </button>

                      </td>

                      {/* ACTIONS */}

                      <td className="px-5 py-4">

                        <div className="flex items-center gap-2">

                          <button
                            onClick={() =>
                              openEditTeacher(
                                teacher
                              )
                            }
                            className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() =>
                              handleDelete(
                                teacher
                              )
                            }
                            className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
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
        <div className="flex items-center justify-between">

          <p className="text-sm text-gray-500">
            Total {total} teachers
          </p>

          <div className="flex items-center gap-2">

            <button
              disabled={page <= 1}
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

          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl">

            {/* MODAL HEADER */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">

              <div>

                <h2 className="text-lg font-semibold text-gray-900">
                  {editingTeacher
                    ? "Edit Yoga Teacher"
                    : "Add Yoga Teacher"}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Manage teacher profile and display information.
                </p>

              </div>

              <button
                onClick={
                  closeForm
                }
                disabled={saving}
                className="text-xl text-gray-400 hover:text-gray-700"
              >
                ×
              </button>

            </div>

            {/* FORM */}

            <div className="space-y-5 p-6">

              {/* IMAGE */}

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Profile Image
                </label>

                <div className="flex items-center gap-4">

                  {form.profileImage ? (
                    <img
                      src={getImageUrl(
                        form.profileImage
                      )}
                      alt="Profile preview"
                      className="h-20 w-20 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 text-xs text-gray-400">
                      No Image
                    </div>
                  )}

                  <div>

                    <input
                      type="file"
                      accept="image/*"
                      onChange={(
                        e
                      ) => {
                        const file =
                          e.target.files?.[0];

                        if (
                          file
                        ) {
                          handleImageUpload(
                            file
                          );
                        }
                      }}
                      disabled={saving}
                      className="block text-sm"
                    />

                    <p className="mt-1 text-xs text-gray-400">
                      Upload teacher profile image.
                    </p>

                  </div>

                </div>

              </div>

              {/* NAME */}

              <div>

                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Name *
                </label>

                <input
                  value={
                    form.name
                  }
                  onChange={(e) =>
                    updateForm(
                      "name",
                      e.target.value
                    )
                  }
                  placeholder="Teacher name"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black"
                />

              </div>

              {/* BIO */}

              <div>

                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Bio
                </label>

                <textarea
                  value={
                    form.bio
                  }
                  onChange={(e) =>
                    updateForm(
                      "bio",
                      e.target.value
                    )
                  }
                  rows={4}
                  placeholder="Teacher biography..."
                  className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black"
                />

              </div>

              {/* TWO COLUMNS */}

              <div className="grid gap-4 md:grid-cols-2">

                {/* SPECIALIZATION */}

                <div>

                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Specialization
                  </label>

                  <input
                    value={
                      form.specialization
                    }
                    onChange={(e) =>
                      updateForm(
                        "specialization",
                        e.target.value
                      )
                    }
                    placeholder="Hatha Yoga, Meditation..."
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black"
                  />

                </div>

                {/* EXPERIENCE */}

                <div>

                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Experience
                  </label>

                  <input
                    value={
                      form.experience
                    }
                    onChange={(e) =>
                      updateForm(
                        "experience",
                        e.target.value
                      )
                    }
                    placeholder="10 years"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black"
                  />

                </div>

                {/* LOCATION */}

                <div>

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
                    placeholder="Delhi, India"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black"
                  />

                </div>

                {/* LANGUAGES */}

                <div>

                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Languages
                  </label>

                  <input
                    value={
                      form.languages
                    }
                    onChange={(e) =>
                      updateForm(
                        "languages",
                        e.target.value
                      )
                    }
                    placeholder="Hindi, English, Sanskrit"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black"
                  />

                  <p className="mt-1 text-xs text-gray-400">
                    Separate multiple languages with commas.
                  </p>

                </div>

                {/* RATING */}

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
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black"
                  />

                </div>

                {/* REVIEW COUNT */}

                <div>

                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Review Count
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={
                      form.reviewCount
                    }
                    onChange={(e) =>
                      updateForm(
                        "reviewCount",
                        e.target.value
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black"
                  />

                </div>

                {/* DISPLAY ORDER */}

                <div>

                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Display Order
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={
                      form.displayOrder
                    }
                    onChange={(e) =>
                      updateForm(
                        "displayOrder",
                        e.target.value
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black"
                  />

                </div>

                {/* STATUS */}

                <div className="flex items-end">

                  <label className="flex cursor-pointer items-center gap-3">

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

                    <span className="text-sm font-medium text-gray-700">
                      Active
                    </span>

                  </label>

                </div>

              </div>

            </div>

            {/* FOOTER */}

            <div className="sticky bottom-0 flex justify-end gap-3 border-t border-gray-200 bg-white px-6 py-4">

              <button
                onClick={
                  closeForm
                }
                disabled={saving}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={
                  handleSaveTeacher
                }
                disabled={
                  saving
                }
                className="rounded-lg bg-black px-5 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingTeacher
                  ? "Update Teacher"
                  : "Create Teacher"}
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}