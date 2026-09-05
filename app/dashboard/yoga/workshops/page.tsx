"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  API_URL,
} from "@/lib/config";

import {
  getYogaTeachers,
} from "@/services/yogaTeacherService";

import {
  YogaWorkshop,
  YogaWorkshopPayload,
  createYogaWorkshop,
  updateYogaWorkshop,
  toggleYogaWorkshopStatus,
  deleteYogaWorkshop,
  uploadYogaWorkshopImage,
} from "@/services/yogaWorkshopService";

// =====================================================
// FORM
// =====================================================

interface WorkshopForm {
  title: string;
  shortDescription: string;
  description: string;
  image: string;

  date: string;

  startTime: string;
  endTime: string;
  duration: string;

  level: string;
  location: string;
  mode: string;

  price: string;

  whatYouLearn: string;
  benefits: string;

  rating: string;
  reviewCount: string;

  teacherId: string;

  status: boolean;
  displayOrder: string;
}

const emptyForm: WorkshopForm = {
  title: "",
  shortDescription: "",
  description: "",
  image: "",

  date: "",

  startTime: "",
  endTime: "",
  duration: "",

  level: "",
  location: "",
  mode: "",

  price: "",

  whatYouLearn: "",
  benefits: "",

  rating: "",
  reviewCount: "0",

  teacherId: "",

  status: true,
  displayOrder: "0",
};

// =====================================================
// COMPONENT
// =====================================================

export default function YogaWorkshopsPage() {
  // ===================================================
  // DATA
  // ===================================================

  const [
    workshops,
    setWorkshops,
  ] = useState<YogaWorkshop[]>([]);

  const [
    teachers,
    setTeachers,
  ] = useState<any[]>([]);

  // ===================================================
  // LOADING / ERROR
  // ===================================================

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  // ===================================================
  // PAGINATION
  // ===================================================

  const [
    page,
    setPage,
  ] = useState(1);

  const [
    limit,
    setLimit,
  ] = useState(10);

  const [
    total,
    setTotal,
  ] = useState(0);

  const [
    totalPages,
    setTotalPages,
  ] = useState(1);

  // ===================================================
  // SEARCH / FILTERS
  // ===================================================

  const [
    search,
    setSearch,
  ] = useState("");

  const [
    statusFilter,
    setStatusFilter,
  ] = useState("");

  const [
    locationFilter,
    setLocationFilter,
  ] = useState("");

  const [
    modeFilter,
    setModeFilter,
  ] = useState("");

  const [
    levelFilter,
    setLevelFilter,
  ] = useState("");

  const [
    teacherFilter,
    setTeacherFilter,
  ] = useState("");

  const [
    dateFilter,
    setDateFilter,
  ] = useState("");

  // ===================================================
  // FORM
  // ===================================================

  const [
    showForm,
    setShowForm,
  ] = useState(false);

  const [
    editingWorkshop,
    setEditingWorkshop,
  ] = useState<YogaWorkshop | null>(
    null
  );

  const [
    form,
    setForm,
  ] = useState<WorkshopForm>(
    emptyForm
  );

  // ===================================================
  // LOAD TEACHERS
  // ===================================================

  const loadTeachers = async () => {
    try {
      const response =
        await getYogaTeachers(
          1,
          100,
          "",
          "true"
        );

      setTeachers(
        response.data || []
      );
    } catch (err) {
      console.error(
        "Failed to load teachers:",
        err
      );
    }
  };

  // ===================================================
  // LOAD WORKSHOPS
  // ===================================================

  const loadWorkshops = async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await import(
          "@/services/yogaWorkshopService"
        ).then(
          (module) =>
            module.getYogaWorkshops(
              page,
              limit,
              search,
              statusFilter,
              locationFilter,
              modeFilter,
              levelFilter,
              teacherFilter,
              dateFilter
            )
        );

      setWorkshops(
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
          "Failed to load Yoga workshops."
      );
    } finally {
      setLoading(false);
    }
  };

  // ===================================================
  // INITIAL LOAD
  // ===================================================

  useEffect(() => {
    loadTeachers();
  }, []);

  useEffect(() => {
    loadWorkshops();
  }, [
    page,
    limit,
    statusFilter,
  ]);

  // ===================================================
  // SEARCH
  // ===================================================

  const handleSearch =
    () => {
      setPage(1);
      loadWorkshops();
    };

  const handleSearchKeyDown =
    (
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
    if (!image) {
      return "";
    }

    if (
      image.startsWith("http://") ||
      image.startsWith("https://")
    ) {
      return image;
    }

    return `${API_URL}${image}`;
  };

  // ===================================================
  // FORM UPDATE
  // ===================================================

  const updateForm = (
    field: keyof WorkshopForm,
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

  const openCreateWorkshop =
    () => {
      setEditingWorkshop(null);

      setForm({
        ...emptyForm,

        displayOrder:
          String(total + 1),
      });

      setShowForm(true);
      setError("");
    };

  // ===================================================
  // OPEN EDIT
  // ===================================================

  const openEditWorkshop =
    (
      workshop: YogaWorkshop
    ) => {
      setEditingWorkshop(
        workshop
      );

      setForm({
        title:
          workshop.title || "",

        shortDescription:
          workshop.shortDescription ||
          "",

        description:
          workshop.description ||
          "",

        image:
          workshop.image || "",

        date:
          workshop.date
            ? workshop.date.substring(
                0,
                10
              )
            : "",

        startTime:
          workshop.startTime || "",

        endTime:
          workshop.endTime || "",

        duration:
          workshop.duration || "",

        level:
          workshop.level || "",

        location:
          workshop.location || "",

        mode:
          workshop.mode || "",

        price:
          workshop.price !== null &&
          workshop.price !== undefined
            ? String(
                workshop.price
              )
            : "",

        whatYouLearn:
          Array.isArray(
            workshop.whatYouLearn
          )
            ? workshop.whatYouLearn.join(
                "\n"
              )
            : "",

        benefits:
          Array.isArray(
            workshop.benefits
          )
            ? workshop.benefits.join(
                "\n"
              )
            : "",

        rating:
          workshop.rating !== null &&
          workshop.rating !== undefined
            ? String(
                workshop.rating
              )
            : "",

        reviewCount:
          String(
            workshop.reviewCount ??
              0
          ),

        teacherId:
          workshop.teacherId !==
            null &&
          workshop.teacherId !==
            undefined
            ? String(
                workshop.teacherId
              )
            : "",

        status:
          workshop.status,

        displayOrder:
          String(
            workshop.displayOrder ??
              0
          ),
      });

      setShowForm(true);
      setError("");
    };

  // ===================================================
  // CLOSE FORM
  // ===================================================

  const closeForm = () => {
    if (saving) {
      return;
    }

    setShowForm(false);

    setEditingWorkshop(
      null
    );

    setForm(emptyForm);
  };

  // ===================================================
  // IMAGE UPLOAD
  // ===================================================

  const handleImageUpload =
    async (
      file: File
    ) => {
      try {
        setSaving(true);
        setError("");

        const result =
          await uploadYogaWorkshopImage(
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
          image:
            imagePath,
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
  // ARRAY PARSER
  // ===================================================

  const parseLines = (
    value: string
  ) => {
    return value
      .split("\n")
      .map(
        (item) =>
          item.trim()
      )
      .filter(Boolean);
  };

  // ===================================================
  // SAVE WORKSHOP
  // ===================================================

  const handleSaveWorkshop =
    async () => {
      // TITLE

      if (!form.title.trim()) {
        alert(
          "Workshop title is required."
        );

        return;
      }

      // PRICE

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

      // RATING

      let rating:
        | number
        | null = null;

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

      // REVIEW COUNT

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

      // DISPLAY ORDER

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

      // TEACHER

      let teacherId:
        | number
        | null = null;

      if (
        form.teacherId.trim()
      ) {
        teacherId =
          Number(
            form.teacherId
          );

        if (
          !Number.isInteger(
            teacherId
          ) ||
          teacherId <= 0
        ) {
          alert(
            "Invalid teacher."
          );

          return;
        }
      }

      // PAYLOAD

      const payload:
        YogaWorkshopPayload = {
        title:
          form.title.trim(),

        shortDescription:
          form.shortDescription.trim(),

        description:
          form.description.trim(),

        image:
          form.image.trim(),

        date:
          form.date,

        startTime:
          form.startTime.trim(),

        endTime:
          form.endTime.trim(),

        duration:
          form.duration.trim(),

        level:
          form.level.trim(),

        location:
          form.location.trim(),

        mode:
          form.mode.trim(),

        price,

        whatYouLearn:
          parseLines(
            form.whatYouLearn
          ),

        benefits:
          parseLines(
            form.benefits
          ),

        rating,

        reviewCount,

        teacherId,

        status:
          form.status,

        displayOrder,
      };

      try {
        setSaving(true);
        setError("");

        if (
          editingWorkshop
        ) {
          await updateYogaWorkshop(
            editingWorkshop.id,
            payload
          );
        } else {
          await createYogaWorkshop(
            payload
          );
        }

        closeForm();

        await loadWorkshops();
      } catch (err: any) {
        setError(
          err.message ||
            "Failed to save Yoga workshop."
        );
      } finally {
        setSaving(false);
      }
    };

  // ===================================================
  // TOGGLE STATUS
  // ===================================================

  const handleToggleStatus =
    async (
      workshop: YogaWorkshop
    ) => {
      try {
        setError("");

        await toggleYogaWorkshopStatus(
          workshop.id
        );

        await loadWorkshops();
      } catch (err: any) {
        setError(
          err.message ||
            "Failed to update workshop status."
        );
      }
    };

  // ===================================================
  // DELETE
  // ===================================================

  const handleDelete =
    async (
      workshop: YogaWorkshop
    ) => {
      const confirmed =
        window.confirm(
          `Delete "${workshop.title}"?`
        );

      if (!confirmed) {
        return;
      }

      try {
        setSaving(true);
        setError("");

        await deleteYogaWorkshop(
          workshop.id
        );

        await loadWorkshops();
      } catch (err: any) {
        setError(
          err.message ||
            "Failed to delete Yoga workshop."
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
          Loading Yoga Workshops...
        </p>
      </div>
    );
  }

  // ===================================================
  // UI
  // ===================================================

  return (
    <div className="p-6">

      {/* HEADER */}

      <div className="mb-6 flex items-center justify-between">

        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Yoga Workshops
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage yoga workshops,
            sessions and workshop
            information.
          </p>
        </div>

        <button
          onClick={
            openCreateWorkshop
          }
          className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          + Add Workshop
        </button>

      </div>

      {/* ERROR */}

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* FILTERS */}

      <div className="mb-6 rounded-lg border border-gray-200 bg-white p-4">

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">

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
            placeholder="Search workshops..."
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />

          <select
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(
                e.target.value
              );
            }}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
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

          <select
            value={levelFilter}
            onChange={(e) => {
              setPage(1);
              setLevelFilter(
                e.target.value
              );
              setTimeout(
                loadWorkshops,
                0
              );
            }}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">
              All Levels
            </option>

            <option value="Beginner">
              Beginner
            </option>

            <option value="Intermediate">
              Intermediate
            </option>

            <option value="Advanced">
              Advanced
            </option>
          </select>

          <select
            value={modeFilter}
            onChange={(e) => {
              setPage(1);
              setModeFilter(
                e.target.value
              );
              setTimeout(
                loadWorkshops,
                0
              );
            }}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">
              All Modes
            </option>

            <option value="Online">
              Online
            </option>

            <option value="Offline">
              Offline
            </option>

            <option value="Hybrid">
              Hybrid
            </option>
          </select>

          <input
            value={locationFilter}
            onChange={(e) =>
              setLocationFilter(
                e.target.value
              )
            }
            placeholder="Location"
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />

          <select
            value={teacherFilter}
            onChange={(e) => {
              setPage(1);
              setTeacherFilter(
                e.target.value
              );
            }}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">
              All Teachers
            </option>

            {teachers.map(
              (teacher) => (
                <option
                  key={teacher.id}
                  value={teacher.id}
                >
                  {teacher.name}
                </option>
              )
            )}
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) =>
              setDateFilter(
                e.target.value
              )
            }
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />

          <button
            onClick={
              handleSearch
            }
            className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white"
          >
            Search
          </button>

        </div>

      </div>

      {/* TABLE */}

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="border-b border-gray-200 bg-gray-50">

              <tr>

                <th className="px-4 py-3 font-semibold">
                  Workshop
                </th>

                <th className="px-4 py-3 font-semibold">
                  Date
                </th>

                <th className="px-4 py-3 font-semibold">
                  Location
                </th>

                <th className="px-4 py-3 font-semibold">
                  Mode
                </th>

                <th className="px-4 py-3 font-semibold">
                  Teacher
                </th>

                <th className="px-4 py-3 font-semibold">
                  Price
                </th>

                <th className="px-4 py-3 font-semibold">
                  Status
                </th>

                <th className="px-4 py-3 text-right font-semibold">
                  Actions
                </th>

              </tr>

            </thead>

            <tbody>

              {workshops.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-gray-500"
                  >
                    No Yoga workshops
                    found.
                  </td>
                </tr>
              ) : (
                workshops.map(
                  (workshop) => (
                    <tr
                      key={
                        workshop.id
                      }
                      className="border-b border-gray-100"
                    >

                      {/* WORKSHOP */}

                      <td className="px-4 py-4">

                        <div className="flex items-center gap-3">

                          {workshop.image ? (
                            <img
                              src={getImageUrl(
                                workshop.image
                              )}
                              alt={
                                workshop.title
                              }
                              className="h-14 w-20 rounded-md object-cover"
                            />
                          ) : (
                            <div className="flex h-14 w-20 items-center justify-center rounded-md bg-gray-100 text-xs text-gray-400">
                              No image
                            </div>
                          )}

                          <div>

                            <div className="font-medium text-gray-900">
                              {
                                workshop.title
                              }
                            </div>

                            {workshop.shortDescription && (
                              <div className="mt-1 max-w-xs truncate text-xs text-gray-500">
                                {
                                  workshop.shortDescription
                                }
                              </div>
                            )}

                            {workshop.level && (
                              <div className="mt-1 text-xs text-gray-400">
                                {
                                  workshop.level
                                }
                              </div>
                            )}

                          </div>

                        </div>

                      </td>

                      {/* DATE */}

                      <td className="px-4 py-4">

                        <div>
                          {workshop.date
                            ? new Date(
                                workshop.date
                              ).toLocaleDateString()
                            : "-"}
                        </div>

                        {(workshop.startTime ||
                          workshop.endTime) && (
                          <div className="mt-1 text-xs text-gray-500">
                            {workshop.startTime ||
                              ""}
                            {" - "}
                            {workshop.endTime ||
                              ""}
                          </div>
                        )}

                      </td>

                      {/* LOCATION */}

                      <td className="px-4 py-4 text-gray-600">
                        {workshop.location ||
                          "-"}
                      </td>

                      {/* MODE */}

                      <td className="px-4 py-4">
                        {workshop.mode ||
                          "-"}
                      </td>

                      {/* TEACHER */}

                      <td className="px-4 py-4">
                        {workshop.teacher
                          ?.name ||
                          "-"}
                      </td>

                      {/* PRICE */}

                      <td className="px-4 py-4 font-medium">
                        ₹
                        {Number(
                          workshop.price
                        ).toLocaleString(
                          "en-IN"
                        )}
                      </td>

                      {/* STATUS */}

                      <td className="px-4 py-4">

                        <span
                          className={
                            workshop.status
                              ? "rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700"
                              : "rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600"
                          }
                        >
                          {workshop.status
                            ? "Active"
                            : "Inactive"}
                        </span>

                      </td>

                      {/* ACTIONS */}

                      <td className="px-4 py-4">

                        <div className="flex justify-end gap-2">

                          <button
                            onClick={() =>
                              openEditWorkshop(
                                workshop
                              )
                            }
                            className="rounded-md border border-gray-300 px-3 py-1.5 text-xs hover:bg-gray-50"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() =>
                              handleToggleStatus(
                                workshop
                              )
                            }
                            className="rounded-md border border-gray-300 px-3 py-1.5 text-xs hover:bg-gray-50"
                          >
                            {workshop.status
                              ? "Disable"
                              : "Enable"}
                          </button>

                          <button
                            onClick={() =>
                              handleDelete(
                                workshop
                              )
                            }
                            className="rounded-md border border-red-200 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50"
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

        {/* PAGINATION */}

        <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">

          <div className="text-sm text-gray-500">
            Total: {total}
          </div>

          <div className="flex items-center gap-2">

            <button
              disabled={
                page <= 1
              }
              onClick={() =>
                setPage(
                  (prev) =>
                    Math.max(
                      1,
                      prev - 1
                    )
                )
              }
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>

            <span className="text-sm text-gray-600">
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
                    Math.min(
                      totalPages,
                      prev + 1
                    )
                )
              }
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>

          </div>

        </div>

      </div>

      {/* =================================================
          FORM MODAL
      ================================================= */}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-xl bg-white shadow-xl">

            {/* MODAL HEADER */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">

              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingWorkshop
                    ? "Edit Yoga Workshop"
                    : "Add Yoga Workshop"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Manage workshop
                  details, schedule
                  and wellness
                  content.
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

            {/* FORM */}

            <div className="space-y-6 p-6">

              {/* BASIC INFO */}

              <section>

                <h3 className="mb-4 text-sm font-bold text-gray-900">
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
                      className="w-full rounded-md border border-gray-300 px-3 py-2"
                      placeholder="Yoga Wellness Workshop"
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
                      className="w-full rounded-md border border-gray-300 px-3 py-2"
                    />

                  </div>

                  <div className="md:col-span-2">

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Description
                    </label>

                    <textarea
                      rows={4}
                      value={
                        form.description
                      }
                      onChange={(e) =>
                        updateForm(
                          "description",
                          e.target.value
                        )
                      }
                      className="w-full rounded-md border border-gray-300 px-3 py-2"
                    />

                  </div>

                </div>

              </section>

              {/* IMAGE */}

              <section>

                <h3 className="mb-4 text-sm font-bold text-gray-900">
                  Workshop Image
                </h3>

                <div className="flex items-start gap-4">

                  {form.image && (
                    <img
                      src={getImageUrl(
                        form.image
                      )}
                      alt="Workshop"
                      className="h-24 w-36 rounded-md object-cover"
                    />
                  )}

                  <div>

                    <input
                      type="file"
                      accept="image/*"
                      disabled={
                        saving
                      }
                      onChange={(e) => {
                        const file =
                          e.target.files?.[0];

                        if (file) {
                          handleImageUpload(
                            file
                          );
                        }
                      }}
                      className="text-sm"
                    />

                    <p className="mt-1 text-xs text-gray-500">
                      Upload workshop
                      image.
                    </p>

                  </div>

                </div>

              </section>

              {/* SCHEDULE */}

              <section>

                <h3 className="mb-4 text-sm font-bold text-gray-900">
                  Schedule
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-4">

                  <div>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Date
                    </label>

                    <input
                      type="date"
                      value={
                        form.date
                      }
                      onChange={(e) =>
                        updateForm(
                          "date",
                          e.target.value
                        )
                      }
                      className="w-full rounded-md border border-gray-300 px-3 py-2"
                    />

                  </div>

                  <div>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Start Time
                    </label>

                    <input
                      type="time"
                      value={
                        form.startTime
                      }
                      onChange={(e) =>
                        updateForm(
                          "startTime",
                          e.target.value
                        )
                      }
                      className="w-full rounded-md border border-gray-300 px-3 py-2"
                    />

                  </div>

                  <div>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      End Time
                    </label>

                    <input
                      type="time"
                      value={
                        form.endTime
                      }
                      onChange={(e) =>
                        updateForm(
                          "endTime",
                          e.target.value
                        )
                      }
                      className="w-full rounded-md border border-gray-300 px-3 py-2"
                    />

                  </div>

                  <div>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Duration
                    </label>

                    <input
                      value={
                        form.duration
                      }
                      onChange={(e) =>
                        updateForm(
                          "duration",
                          e.target.value
                        )
                      }
                      placeholder="2 hours"
                      className="w-full rounded-md border border-gray-300 px-3 py-2"
                    />

                  </div>

                </div>

              </section>

              {/* WORKSHOP SETTINGS */}

              <section>

                <h3 className="mb-4 text-sm font-bold text-gray-900">
                  Workshop Settings
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                  <div>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Level
                    </label>

                    <select
                      value={
                        form.level
                      }
                      onChange={(e) =>
                        updateForm(
                          "level",
                          e.target.value
                        )
                      }
                      className="w-full rounded-md border border-gray-300 px-3 py-2"
                    >
                      <option value="">
                        Select Level
                      </option>

                      <option value="Beginner">
                        Beginner
                      </option>

                      <option value="Intermediate">
                        Intermediate
                      </option>

                      <option value="Advanced">
                        Advanced
                      </option>
                    </select>

                  </div>

                  <div>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Mode
                    </label>

                    <select
                      value={
                        form.mode
                      }
                      onChange={(e) =>
                        updateForm(
                          "mode",
                          e.target.value
                        )
                      }
                      className="w-full rounded-md border border-gray-300 px-3 py-2"
                    >
                      <option value="">
                        Select Mode
                      </option>

                      <option value="Online">
                        Online
                      </option>

                      <option value="Offline">
                        Offline
                      </option>

                      <option value="Hybrid">
                        Hybrid
                      </option>
                    </select>

                  </div>

                  <div>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Teacher
                    </label>

                    <select
                      value={
                        form.teacherId
                      }
                      onChange={(e) =>
                        updateForm(
                          "teacherId",
                          e.target.value
                        )
                      }
                      className="w-full rounded-md border border-gray-300 px-3 py-2"
                    >
                      <option value="">
                        Select Teacher
                      </option>

                      {teachers.map(
                        (
                          teacher
                        ) => (
                          <option
                            key={
                              teacher.id
                            }
                            value={
                              teacher.id
                            }
                          >
                            {
                              teacher.name
                            }
                          </option>
                        )
                      )}

                    </select>

                  </div>

                  <div className="md:col-span-3">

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
                      placeholder="Rishikesh Yoga Center"
                      className="w-full rounded-md border border-gray-300 px-3 py-2"
                    />

                  </div>

                </div>

              </section>

              {/* PRICE / RATINGS */}

              <section>

                <h3 className="mb-4 text-sm font-bold text-gray-900">
                  Pricing & Ratings
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-4">

                  <div>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Price *
                    </label>

                    <input
                      type="number"
                      min="0"
                      value={
                        form.price
                      }
                      onChange={(e) =>
                        updateForm(
                          "price",
                          e.target.value
                        )
                      }
                      className="w-full rounded-md border border-gray-300 px-3 py-2"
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
                      placeholder="4.8"
                      className="w-full rounded-md border border-gray-300 px-3 py-2"
                    />

                  </div>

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
                      className="w-full rounded-md border border-gray-300 px-3 py-2"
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
                      className="w-full rounded-md border border-gray-300 px-3 py-2"
                    />

                  </div>

                </div>

              </section>

              {/* WELLNESS CONTENT */}

              <section>

                <h3 className="mb-1 text-sm font-bold text-gray-900">
                  Wellness Content
                </h3>

                <p className="mb-4 text-xs text-gray-500">
                  Add one item per line.
                </p>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                  <div>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      What You Learn
                    </label>

                    <textarea
                      rows={6}
                      value={
                        form.whatYouLearn
                      }
                      onChange={(e) =>
                        updateForm(
                          "whatYouLearn",
                          e.target.value
                        )
                      }
                      placeholder={
                        "Yoga techniques\nBreathing practices\nMindfulness"
                      }
                      className="w-full rounded-md border border-gray-300 px-3 py-2"
                    />

                  </div>

                  <div>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Benefits
                    </label>

                    <textarea
                      rows={6}
                      value={
                        form.benefits
                      }
                      onChange={(e) =>
                        updateForm(
                          "benefits",
                          e.target.value
                        )
                      }
                      placeholder={
                        "Improved flexibility\nStress reduction\nBetter sleep"
                      }
                      className="w-full rounded-md border border-gray-300 px-3 py-2"
                    />

                  </div>

                </div>

              </section>

              {/* STATUS */}

              <section>

                <div className="flex items-center gap-6">

                  <div>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Status
                    </label>

                    <label className="flex items-center gap-2 text-sm">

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
                      />

                      Active Workshop

                    </label>

                  </div>

                </div>

              </section>

            </div>

            {/* FOOTER */}

            <div className="sticky bottom-0 flex justify-end gap-3 border-t border-gray-200 bg-white px-6 py-4">

              <button
                onClick={
                  closeForm
                }
                disabled={saving}
                className="rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={
                  handleSaveWorkshop
                }
                disabled={saving}
                className="rounded-md bg-black px-5 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingWorkshop
                    ? "Update Workshop"
                    : "Create Workshop"}
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}