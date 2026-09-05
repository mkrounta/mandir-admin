"use client";

import { useEffect, useState } from "react";
import { API_URL } from "@/lib/config";

import {
  YogaClass,
  YogaClassSchedule,
  getYogaClasses,
  getYogaClassById,
  createYogaClass,
  updateYogaClass,
  toggleYogaClassStatus,
  deleteYogaClass,
  getYogaClassSchedules,
  createYogaClassSchedule,
  updateYogaClassSchedule,
  toggleYogaClassScheduleStatus,
  deleteYogaClassSchedule,
} from "@/services/yogaClassService";

import {
  YogaTeacher,
  getYogaTeachers,
} from "@/services/yogaTeacherService";

// =====================================================
// FORM TYPES
// =====================================================

type ClassForm = {
  title: string;
  shortDescription: string;
  description: string;
  image: string;
  duration: string;
  level: string;
  location: string;
  price: string;
  whatYouNeed: string;
  benefits: string;
  rating: string;
  reviewCount: string;
  teacherId: string;
  status: boolean;
  displayOrder: string;
};

type ScheduleForm = {
  date: string;
  startTime: string;
  endTime: string;
  status: boolean;
  displayOrder: string;
};

// =====================================================
// EMPTY FORMS
// =====================================================

const emptyClassForm: ClassForm = {
  title: "",
  shortDescription: "",
  description: "",
  image: "",
  duration: "",
  level: "",
  location: "",
  price: "",
  whatYouNeed: "",
  benefits: "",
  rating: "",
  reviewCount: "0",
  teacherId: "",
  status: true,
  displayOrder: "0",
};

const emptyScheduleForm: ScheduleForm = {
  date: "",
  startTime: "",
  endTime: "",
  status: true,
  displayOrder: "0",
};

// =====================================================
// PAGE
// =====================================================

export default function YogaClassesPage() {
  const [classes, setClasses] = useState<YogaClass[]>([]);
  const [teachers, setTeachers] = useState<YogaTeacher[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  // ===================================================
  // FILTERS
  // ===================================================

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [teacherFilter, setTeacherFilter] = useState("");

  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // ===================================================
  // CLASS FORM
  // ===================================================

  const [showForm, setShowForm] = useState(false);

  const [editingClass, setEditingClass] =
    useState<YogaClass | null>(null);

  const [form, setForm] =
    useState<ClassForm>(emptyClassForm);

  // ===================================================
  // SCHEDULE MODAL
  // ===================================================

  const [showScheduleModal, setShowScheduleModal] =
    useState(false);

  const [selectedClass, setSelectedClass] =
    useState<YogaClass | null>(null);

  const [schedules, setSchedules] =
    useState<YogaClassSchedule[]>([]);

  const [scheduleLoading, setScheduleLoading] =
    useState(false);

  const [editingSchedule, setEditingSchedule] =
    useState<YogaClassSchedule | null>(null);

  const [scheduleForm, setScheduleForm] =
    useState<ScheduleForm>(emptyScheduleForm);

  // ===================================================
  // LOAD CLASSES
  // ===================================================

  const loadClasses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getYogaClasses(
        page,
        limit,
        search,
        levelFilter,
        teacherFilter,
        statusFilter
      );

      setClasses(response.data || []);

      setTotal(
        response.pagination?.total || 0
      );

      setTotalPages(
        response.pagination?.totalPages || 1
      );
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to load Yoga classes."
      );
    } finally {
      setLoading(false);
    }
  };

  // ===================================================
  // LOAD TEACHERS
  // ===================================================

  const loadTeachers = async () => {
    try {
      const response = await getYogaTeachers(
        1,
        100,
        "",
        "true"
      );

      setTeachers(response.data || []);
    } catch (err) {
      console.error(
        "Failed to load Yoga teachers",
        err
      );
    }
  };

  useEffect(() => {
    loadTeachers();
  }, []);

  useEffect(() => {
    loadClasses();
  }, [
    page,
    statusFilter,
    levelFilter,
    teacherFilter,
  ]);

  // ===================================================
  // SEARCH
  // ===================================================

  const handleSearch = () => {
    if (page !== 1) {
      setPage(1);
      return;
    }

    loadClasses();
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
    field: keyof ClassForm,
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

  const openCreateClass = () => {
    setEditingClass(null);

    setForm({
      ...emptyClassForm,
      displayOrder: String(total + 1),
    });

    setShowForm(true);
    setError("");
  };

  // ===================================================
  // OPEN EDIT
  // ===================================================

  const openEditClass = async (
    yogaClass: YogaClass
  ) => {
    try {
      setSaving(true);
      setError("");

      const response =
        await getYogaClassById(
          yogaClass.id
        );

      const item =
        response.data || yogaClass;

      setEditingClass(item);

      setForm({
        title: item.title || "",
        shortDescription:
          item.shortDescription || "",
        description:
          item.description || "",
        image:
          item.image || "",
        duration:
          item.duration || "",
        level:
          item.level || "",
        location:
          item.location || "",
        price:
          item.price !== null &&
          item.price !== undefined
            ? String(item.price)
            : "",
        whatYouNeed:
          Array.isArray(item.whatYouNeed)
            ? item.whatYouNeed.join("\n")
            : "",
        benefits:
          Array.isArray(item.benefits)
            ? item.benefits.join("\n")
            : "",
        rating:
          item.rating !== null &&
          item.rating !== undefined
            ? String(item.rating)
            : "",
        reviewCount:
          String(item.reviewCount ?? 0),
        teacherId:
          item.teacherId !== null &&
          item.teacherId !== undefined
            ? String(item.teacherId)
            : "",
        status:
          item.status,
        displayOrder:
          String(item.displayOrder ?? 0),
      });

      setShowForm(true);
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to load class."
      );
    } finally {
      setSaving(false);
    }
  };

  // ===================================================
  // CLOSE CLASS FORM
  // ===================================================

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingClass(null);
    setForm(emptyClassForm);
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

      const token =
        localStorage.getItem("token");

      const formData = new FormData();

      formData.append("image", file);

      const res = await fetch(
        `${API_URL}/api/upload/image`,
        {
          method: "POST",
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(
          result.message ||
            "Image upload failed."
        );
      }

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
  // SAVE CLASS
  // ===================================================

  const handleSaveClass = async () => {
    if (!form.title.trim()) {
      alert("Class title is required.");
      return;
    }

    if (!form.price.trim()) {
      alert("Price is required.");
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

    let rating: number | null = null;

    if (form.rating.trim()) {
      rating = Number(form.rating);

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
      !Number.isInteger(reviewCount) ||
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
      !Number.isInteger(displayOrder) ||
      displayOrder < 0
    ) {
      alert(
        "Display order must be a valid non-negative integer."
      );
      return;
    }

    const payload = {
      title:
        form.title.trim(),

      shortDescription:
        form.shortDescription.trim(),

      description:
        form.description.trim(),

      image:
        form.image.trim(),

      duration:
        form.duration.trim(),

      level:
        form.level.trim(),

      location:
        form.location.trim(),

      price,

      whatYouNeed:
        parseLines(
          form.whatYouNeed
        ),

      benefits:
        parseLines(
          form.benefits
        ),

      rating,

      reviewCount,

      teacherId:
        form.teacherId === ""
          ? null
          : Number(form.teacherId),

      status:
        form.status,

      displayOrder,
    };

    try {
      setSaving(true);
      setError("");

      if (editingClass) {
        await updateYogaClass(
          editingClass.id,
          payload
        );
      } else {
        await createYogaClass(
          payload
        );
      }

      setShowForm(false);
      setEditingClass(null);
      setForm(emptyClassForm);

      await loadClasses();
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to save Yoga class."
      );
    } finally {
      setSaving(false);
    }
  };

  // ===================================================
  // TOGGLE CLASS STATUS
  // ===================================================

  const handleToggleClassStatus =
    async (
      yogaClass: YogaClass
    ) => {
      try {
        setError("");

        await toggleYogaClassStatus(
          yogaClass.id
        );

        await loadClasses();
      } catch (err: any) {
        setError(
          err.message ||
            "Failed to update class status."
        );
      }
    };

  // ===================================================
  // DELETE CLASS
  // ===================================================

  const handleDeleteClass =
    async (
      yogaClass: YogaClass
    ) => {
      if (
        !window.confirm(
          `Delete "${yogaClass.title}"?`
        )
      ) {
        return;
      }

      try {
        setSaving(true);
        setError("");

        await deleteYogaClass(
          yogaClass.id
        );

        await loadClasses();
      } catch (err: any) {
        setError(
          err.message ||
            "Failed to delete Yoga class."
        );
      } finally {
        setSaving(false);
      }
    };

  // ===================================================
  // SCHEDULES
  // ===================================================

  const loadSchedules = async (
    classId: number
  ) => {
    try {
      setScheduleLoading(true);

      const response =
        await getYogaClassSchedules(
          classId
        );

      setSchedules(
        response.data || []
      );
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to load schedules."
      );
    } finally {
      setScheduleLoading(false);
    }
  };

  const openSchedules = async (
    yogaClass: YogaClass
  ) => {
    setSelectedClass(yogaClass);
    setEditingSchedule(null);

    setScheduleForm({
      ...emptyScheduleForm,
      displayOrder: String(
        (yogaClass._count?.schedules || 0) + 1
      ),
    });

    setShowScheduleModal(true);

    await loadSchedules(
      yogaClass.id
    );
  };

  const closeScheduleModal = () => {
    if (saving) return;

    setShowScheduleModal(false);
    setSelectedClass(null);
    setSchedules([]);
    setEditingSchedule(null);
    setScheduleForm(
      emptyScheduleForm
    );
  };

  const updateScheduleForm = (
    field: keyof ScheduleForm,
    value: string | boolean
  ) => {
    setScheduleForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const openEditSchedule = (
    schedule: YogaClassSchedule
  ) => {
    setEditingSchedule(schedule);

    setScheduleForm({
      date:
        schedule.date
          ? schedule.date.substring(0, 10)
          : "",
      startTime:
        schedule.startTime || "",
      endTime:
        schedule.endTime || "",
      status:
        schedule.status,
      displayOrder:
        String(
          schedule.displayOrder ?? 0
        ),
    });
  };

  const resetScheduleForm = () => {
    setEditingSchedule(null);

    setScheduleForm({
      ...emptyScheduleForm,
      displayOrder: String(
        schedules.length + 1
      ),
    });
  };

  const handleSaveSchedule =
    async () => {
      if (!selectedClass) {
        return;
      }

      if (!scheduleForm.date) {
        alert(
          "Schedule date is required."
        );
        return;
      }

      const displayOrder =
        Number(
          scheduleForm.displayOrder || 0
        );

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

        const payload = {
          date:
            scheduleForm.date,

          startTime:
            scheduleForm.startTime.trim(),

          endTime:
            scheduleForm.endTime.trim(),

          status:
            scheduleForm.status,

          displayOrder,
        };

        if (editingSchedule) {
          await updateYogaClassSchedule(
            editingSchedule.id,
            payload
          );
        } else {
          await createYogaClassSchedule(
            selectedClass.id,
            payload
          );
        }

        resetScheduleForm();

        await loadSchedules(
          selectedClass.id
        );

        await loadClasses();
      } catch (err: any) {
        setError(
          err.message ||
            "Failed to save schedule."
        );
      } finally {
        setSaving(false);
      }
    };

  const handleToggleSchedule =
    async (
      schedule: YogaClassSchedule
    ) => {
      try {
        setError("");

        await toggleYogaClassScheduleStatus(
          schedule.id
        );

        if (selectedClass) {
          await loadSchedules(
            selectedClass.id
          );
        }
      } catch (err: any) {
        setError(
          err.message ||
            "Failed to update schedule status."
        );
      }
    };

  const handleDeleteSchedule =
    async (
      schedule: YogaClassSchedule
    ) => {
      if (
        !window.confirm(
          "Delete this schedule?"
        )
      ) {
        return;
      }

      try {
        setSaving(true);
        setError("");

        await deleteYogaClassSchedule(
          schedule.id
        );

        if (selectedClass) {
          await loadSchedules(
            selectedClass.id
          );
        }

        await loadClasses();
      } catch (err: any) {
        setError(
          err.message ||
            "Failed to delete schedule."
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
          Loading Yoga Classes...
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
            Yoga Classes
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage Yoga classes, teachers and schedules.
          </p>
        </div>

        <button
          onClick={openCreateClass}
          className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          + Add Class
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

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">

          <div className="flex gap-2 xl:col-span-2">

            <input
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              onKeyDown={
                handleSearchKeyDown
              }
              placeholder="Search classes..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-500"
            />

            <button
              onClick={handleSearch}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Search
            </button>

          </div>

          <select
            value={levelFilter}
            onChange={(e) => {
              setLevelFilter(
                e.target.value
              );
              setPage(1);
            }}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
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

            <option value="All Levels">
              All Levels
            </option>
          </select>

          <select
            value={teacherFilter}
            onChange={(e) => {
              setTeacherFilter(
                e.target.value
              );
              setPage(1);
            }}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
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

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(
                e.target.value
              );
              setPage(1);
            }}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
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
                  Class
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500">
                  Teacher
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500">
                  Level
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500">
                  Price
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500">
                  Rating
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500">
                  Schedules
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

              {!classes.length ? (
                <tr>

                  <td
                    colSpan={8}
                    className="px-5 py-12 text-center text-sm text-gray-500"
                  >
                    No Yoga classes found.
                  </td>

                </tr>
              ) : (
                classes.map(
                  (yogaClass) => (
                    <tr
                      key={
                        yogaClass.id
                      }
                      className="border-b border-gray-100 last:border-0"
                    >

                      {/* CLASS */}

                      <td className="px-5 py-4">

                        <div className="flex items-center gap-3">

                          {yogaClass.image ? (
                            <img
                              src={getImageUrl(
                                yogaClass.image
                              )}
                              alt={
                                yogaClass.title
                              }
                              className="h-12 w-16 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-16 items-center justify-center rounded-lg bg-gray-100 text-lg">
                              🧘
                            </div>
                          )}

                          <div className="min-w-0">

                            <p className="font-medium text-gray-900">
                              {yogaClass.title}
                            </p>

                            {yogaClass.shortDescription && (
                              <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                                {
                                  yogaClass.shortDescription
                                }
                              </p>
                            )}

                            {yogaClass.duration && (
                              <p className="mt-1 text-xs text-gray-400">
                                {
                                  yogaClass.duration
                                }
                              </p>
                            )}

                          </div>

                        </div>

                      </td>

                      {/* TEACHER */}

                      <td className="px-5 py-4">

                        {yogaClass.teacher ? (
                          <div>

                            <p className="text-sm font-medium text-gray-900">
                              {
                                yogaClass.teacher.name
                              }
                            </p>

                            {yogaClass.teacher
                              .specialization && (
                              <p className="mt-1 text-xs text-gray-500">
                                {
                                  yogaClass.teacher
                                    .specialization
                                }
                              </p>
                            )}

                          </div>
                        ) : (
                          <span className="text-sm text-gray-400">
                            Not assigned
                          </span>
                        )}

                      </td>

                      {/* LEVEL */}

                      <td className="px-5 py-4">

                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                          {yogaClass.level ||
                            "Not set"}
                        </span>

                      </td>

                      {/* PRICE */}

                      <td className="px-5 py-4">

                        <span className="text-sm font-medium text-gray-900">
                          ₹
                          {Number(
                            yogaClass.price
                          ).toFixed(2)}
                        </span>

                      </td>

                      {/* RATING */}

                      <td className="px-5 py-4">

                        {yogaClass.rating !==
                        null &&
                        yogaClass.rating !==
                        undefined ? (
                          <span className="text-sm text-gray-700">
                            ★{" "}
                            {Number(
                              yogaClass.rating
                            ).toFixed(1)}
                          </span>
                        ) : (
                          <span className="text-sm text-gray-400">
                            —
                          </span>
                        )}

                      </td>

                      {/* SCHEDULES */}

                      <td className="px-5 py-4">

                        <button
                          onClick={() =>
                            openSchedules(
                              yogaClass
                            )
                          }
                          className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                        >
                          Manage
                          {" "}
                          (
                          {yogaClass
                            ._count
                            ?.schedules ??
                            yogaClass
                              .schedules
                              ?.length ??
                            0}
                          )
                        </button>

                      </td>

                      {/* STATUS */}

                      <td className="px-5 py-4">

                        <button
                          onClick={() =>
                            handleToggleClassStatus(
                              yogaClass
                            )
                          }
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            yogaClass.status
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {yogaClass.status
                            ? "Active"
                            : "Inactive"}
                        </button>

                      </td>

                      {/* ACTIONS */}

                      <td className="px-5 py-4">

                        <div className="flex items-center gap-2">

                          <button
                            onClick={() =>
                              openEditClass(
                                yogaClass
                              )
                            }
                            className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() =>
                              handleDeleteClass(
                                yogaClass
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
            Total {total} classes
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
          ADD / EDIT CLASS MODAL
      ================================================= */}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-xl bg-white shadow-xl">

            {/* HEADER */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">

              <div>

                <h2 className="text-lg font-semibold text-gray-900">
                  {editingClass
                    ? "Edit Yoga Class"
                    : "Add Yoga Class"}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Manage class information and content.
                </p>

              </div>

              <button
                onClick={closeForm}
                disabled={saving}
                className="text-xl text-gray-400 hover:text-gray-700"
              >
                ×
              </button>

            </div>

            <div className="space-y-6 p-6">

              {/* BASIC INFORMATION */}

              <div>

                <h3 className="mb-4 text-sm font-semibold text-gray-900">
                  Basic Information
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                  <div className="md:col-span-2">

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Title *
                    </label>

                    <input
                      value={form.title}
                      onChange={(e) =>
                        updateForm(
                          "title",
                          e.target.value
                        )
                      }
                      placeholder="Morning Yoga"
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
                      placeholder="Start your day with energy"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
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
                      placeholder="Detailed class description..."
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />

                  </div>

                </div>

              </div>

              {/* IMAGE */}

              <div>

                <h3 className="mb-4 text-sm font-semibold text-gray-900">
                  Class Image
                </h3>

                <div className="flex flex-col gap-4 md:flex-row md:items-start">

                  <div className="flex-1">

                    <input
                      type="file"
                      accept="image/*"
                      disabled={saving}
                      onChange={(e) => {

                        const file =
                          e.target.files?.[0];

                        if (file) {
                          handleImageUpload(
                            file
                          );
                        }

                      }}
                      className="w-full text-sm"
                    />

                    <p className="mt-1 text-xs text-gray-500">
                      Upload a class image.
                    </p>

                  </div>

                  {form.image && (
                    <img
                      src={getImageUrl(
                        form.image
                      )}
                      alt="Class preview"
                      className="h-28 w-40 rounded-lg border object-cover"
                    />
                  )}

                </div>

              </div>

              {/* CLASS DETAILS */}

              <div>

                <h3 className="mb-4 text-sm font-semibold text-gray-900">
                  Class Details
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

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
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    >

                      <option value="">
                        No teacher assigned
                      </option>

                      {teachers.map(
                        (teacher) => (
                          <option
                            key={
                              teacher.id
                            }
                            value={
                              teacher.id
                            }
                          >
                            {teacher.name}
                          </option>
                        )
                      )}

                    </select>

                  </div>

                  <div>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Level
                    </label>

                    <select
                      value={form.level}
                      onChange={(e) =>
                        updateForm(
                          "level",
                          e.target.value
                        )
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    >

                      <option value="">
                        Select level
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

                      <option value="All Levels">
                        All Levels
                      </option>

                    </select>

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
                      placeholder="45 minutes"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />

                  </div>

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
                      placeholder="Yoga Studio / Online"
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
                      placeholder="499"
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

                </div>

              </div>

              {/* CONTENT ARRAYS */}

              <div>

                <h3 className="mb-1 text-sm font-semibold text-gray-900">
                  Class Content
                </h3>

                <p className="mb-4 text-xs text-gray-500">
                  Enter one item per line.
                </p>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                  <div>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      What You Need
                    </label>

                    <textarea
                      rows={6}
                      value={
                        form.whatYouNeed
                      }
                      onChange={(e) =>
                        updateForm(
                          "whatYouNeed",
                          e.target.value
                        )
                      }
                      placeholder={
                        "Yoga mat\nWater bottle\nComfortable clothes"
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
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
                        "Improves flexibility\nBuilds strength\nReduces stress"
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />

                  </div>

                </div>

              </div>

              {/* RATING */}

              <div>

                <h3 className="mb-4 text-sm font-semibold text-gray-900">
                  Rating Information
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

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
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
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
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />

                  </div>

                </div>

              </div>

              {/* STATUS */}

              <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">

                <div>

                  <p className="text-sm font-medium text-gray-900">
                    Class Status
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Active classes are visible to users.
                  </p>

                </div>

                <button
                  type="button"
                  onClick={() =>
                    updateForm(
                      "status",
                      !form.status
                    )
                  }
                  className={`rounded-full px-4 py-2 text-xs font-medium ${
                    form.status
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {form.status
                    ? "Active"
                    : "Inactive"}
                </button>

              </div>

            </div>

            {/* FOOTER */}

            <div className="sticky bottom-0 flex justify-end gap-3 border-t border-gray-200 bg-white px-6 py-4">

              <button
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleSaveClass}
                disabled={saving}
                className="rounded-lg bg-black px-5 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingClass
                    ? "Update Class"
                    : "Create Class"}
              </button>

            </div>

          </div>

        </div>
      )}

      {/* =================================================
          SCHEDULE MODAL
      ================================================= */}

      {showScheduleModal && selectedClass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-xl bg-white shadow-xl">

            {/* HEADER */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">

              <div>

                <h2 className="text-lg font-semibold text-gray-900">
                  Class Schedules
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {selectedClass.title}
                </p>

              </div>

              <button
                onClick={
                  closeScheduleModal
                }
                disabled={saving}
                className="text-xl text-gray-400 hover:text-gray-700"
              >
                ×
              </button>

            </div>

            <div className="space-y-6 p-6">

              {/* SCHEDULE FORM */}

              <div className="rounded-xl border border-gray-200 p-5">

                <div className="mb-4 flex items-center justify-between">

                  <div>

                    <h3 className="text-sm font-semibold text-gray-900">
                      {editingSchedule
                        ? "Edit Schedule"
                        : "Add Schedule"}
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      Set the date and class timing.
                    </p>

                  </div>

                  {editingSchedule && (
                    <button
                      onClick={
                        resetScheduleForm
                      }
                      className="text-xs font-medium text-gray-600 hover:text-gray-900"
                    >
                      Add New
                    </button>
                  )}

                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">

                  <div>

                    <label className="mb-1 block text-xs font-medium text-gray-700">
                      Date *
                    </label>

                    <input
                      type="date"
                      value={
                        scheduleForm.date
                      }
                      onChange={(e) =>
                        updateScheduleForm(
                          "date",
                          e.target.value
                        )
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />

                  </div>

                  <div>

                    <label className="mb-1 block text-xs font-medium text-gray-700">
                      Start Time
                    </label>

                    <input
                      type="text"
                      value={
                        scheduleForm.startTime
                      }
                      onChange={(e) =>
                        updateScheduleForm(
                          "startTime",
                          e.target.value
                        )
                      }
                      placeholder="6:30 AM"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />

                  </div>

                  <div>

                    <label className="mb-1 block text-xs font-medium text-gray-700">
                      End Time
                    </label>

                    <input
                      type="text"
                      value={
                        scheduleForm.endTime
                      }
                      onChange={(e) =>
                        updateScheduleForm(
                          "endTime",
                          e.target.value
                        )
                      }
                      placeholder="7:30 AM"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />

                  </div>

                  <div>

                    <label className="mb-1 block text-xs font-medium text-gray-700">
                      Order
                    </label>

                    <input
                      type="number"
                      min="0"
                      value={
                        scheduleForm.displayOrder
                      }
                      onChange={(e) =>
                        updateScheduleForm(
                          "displayOrder",
                          e.target.value
                        )
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />

                  </div>

                  <div className="flex items-end">

                    <button
                      onClick={
                        handleSaveSchedule
                      }
                      disabled={saving}
                      className="w-full rounded-lg bg-black px-3 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                    >
                      {saving
                        ? "Saving..."
                        : editingSchedule
                          ? "Update"
                          : "Add"}
                    </button>

                  </div>

                </div>

                <div className="mt-4 flex items-center gap-3">

                  <span className="text-xs text-gray-500">
                    Status
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      updateScheduleForm(
                        "status",
                        !scheduleForm.status
                      )
                    }
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      scheduleForm.status
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {scheduleForm.status
                      ? "Active"
                      : "Inactive"}
                  </button>

                </div>

              </div>

              {/* SCHEDULE LIST */}

              <div>

                <div className="mb-3 flex items-center justify-between">

                  <h3 className="text-sm font-semibold text-gray-900">
                    Existing Schedules
                  </h3>

                  <span className="text-xs text-gray-500">
                    {schedules.length} schedule
                    {schedules.length !== 1
                      ? "s"
                      : ""}
                  </span>

                </div>

                {scheduleLoading ? (
                  <div className="py-10 text-center text-sm text-gray-500">
                    Loading schedules...
                  </div>
                ) : !schedules.length ? (
                  <div className="rounded-lg border border-dashed border-gray-300 py-10 text-center text-sm text-gray-500">
                    No schedules added yet.
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-lg border border-gray-200">

                    <table className="w-full text-left">

                      <thead className="border-b border-gray-200 bg-gray-50">

                        <tr>

                          <th className="px-4 py-3 text-xs font-semibold uppercase text-gray-500">
                            Date
                          </th>

                          <th className="px-4 py-3 text-xs font-semibold uppercase text-gray-500">
                            Time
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

                        {schedules.map(
                          (schedule) => (
                            <tr
                              key={
                                schedule.id
                              }
                              className="border-b border-gray-100 last:border-0"
                            >

                              <td className="px-4 py-3 text-sm text-gray-700">
                                {new Date(
                                  schedule.date
                                ).toLocaleDateString(
                                  "en-IN",
                                  {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  }
                                )}
                              </td>

                              <td className="px-4 py-3 text-sm text-gray-700">

                                {schedule.startTime ||
                                  "—"}

                                {" - "}

                                {schedule.endTime ||
                                  "—"}

                              </td>

                              <td className="px-4 py-3">

                                <button
                                  onClick={() =>
                                    handleToggleSchedule(
                                      schedule
                                    )
                                  }
                                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                                    schedule.status
                                      ? "bg-green-100 text-green-700"
                                      : "bg-gray-100 text-gray-600"
                                  }`}
                                >
                                  {schedule.status
                                    ? "Active"
                                    : "Inactive"}
                                </button>

                              </td>

                              <td className="px-4 py-3">

                                <div className="flex items-center gap-2">

                                  <button
                                    onClick={() =>
                                      openEditSchedule(
                                        schedule
                                      )
                                    }
                                    className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                                  >
                                    Edit
                                  </button>

                                  <button
                                    onClick={() =>
                                      handleDeleteSchedule(
                                        schedule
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
                        )}

                      </tbody>

                    </table>

                  </div>
                )}

              </div>

            </div>

            {/* FOOTER */}

            <div className="sticky bottom-0 flex justify-end border-t border-gray-200 bg-white px-6 py-4">

              <button
                onClick={
                  closeScheduleModal
                }
                disabled={saving}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Close
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}