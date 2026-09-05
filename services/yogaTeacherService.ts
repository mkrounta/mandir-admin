import { API_URL } from "@/lib/config";

// =====================================================
// TYPES
// =====================================================

export interface YogaTeacher {
  id: number;
  name: string;
  profileImage: string | null;
  bio: string | null;
  specialization: string | null;
  experience: string | null;
  languages: string[] | null;
  location: string | null;
  rating: number | null;
  reviewCount: number;
  status: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;

  _count?: {
    classes: number;
    workshops: number;
  };
}

export interface YogaTeachersResponse {
  success: boolean;
  message: string;
  data: YogaTeacher[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

// =====================================================
// AUTH
// =====================================================

function getAuthHeaders() {
  const token = localStorage.getItem("token");

  if (!token) {
    window.location.href = "/login";
    throw new Error("Authentication required");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

// =====================================================
// RESPONSE HANDLER
// =====================================================

async function handleResponse(res: Response) {
  if (res.status === 401 || res.status === 403) {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");

    window.location.href = "/login";

    throw new Error(
      "Session expired. Please login again."
    );
  }

  let data: any;

  try {
    data = await res.json();
  } catch {
    throw new Error("Invalid server response");
  }

  if (!res.ok || data.success === false) {
    throw new Error(
      data.message || "Something went wrong"
    );
  }

  return data;
}

// =====================================================
// GET TEACHERS
// =====================================================

export async function getYogaTeachers(
  page = 1,
  limit = 10,
  search = "",
  status = ""
): Promise<YogaTeachersResponse> {
  const params = new URLSearchParams();

  params.set("page", String(page));
  params.set("limit", String(limit));

  if (search.trim()) {
    params.set("search", search.trim());
  }

  if (status !== "") {
    params.set("status", status);
  }

  const res = await fetch(
    `${API_URL}/api/admin/yoga/teachers?${params.toString()}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

// =====================================================
// GET SINGLE TEACHER
// =====================================================

export async function getYogaTeacherById(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/teachers/${id}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

// =====================================================
// CREATE TEACHER
// =====================================================

export async function createYogaTeacher(
  data: {
    name: string;
    profileImage: string;
    bio: string;
    specialization: string;
    experience: string;
    languages: string[];
    location: string;
    rating: number | null;
    reviewCount: number;
    status: boolean;
    displayOrder: number;
  }
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/teachers`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        ...data,
        profileImage:
          data.profileImage || null,
        bio: data.bio || null,
        specialization:
          data.specialization || null,
        experience:
          data.experience || null,
        languages:
          data.languages.length
            ? data.languages
            : null,
        location:
          data.location || null,
        rating:
          data.rating === null
            ? null
            : Number(data.rating),
        reviewCount:
          Number(data.reviewCount),
        displayOrder:
          Number(data.displayOrder),
      }),
    }
  );

  return handleResponse(res);
}

// =====================================================
// UPDATE TEACHER
// =====================================================

export async function updateYogaTeacher(
  id: number,
  data: {
    name: string;
    profileImage: string;
    bio: string;
    specialization: string;
    experience: string;
    languages: string[];
    location: string;
    rating: number | null;
    reviewCount: number;
    status: boolean;
    displayOrder: number;
  }
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/teachers/${id}`,
    {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        ...data,
        profileImage:
          data.profileImage || null,
        bio: data.bio || null,
        specialization:
          data.specialization || null,
        experience:
          data.experience || null,
        languages:
          data.languages.length
            ? data.languages
            : null,
        location:
          data.location || null,
        rating:
          data.rating === null
            ? null
            : Number(data.rating),
        reviewCount:
          Number(data.reviewCount),
        displayOrder:
          Number(data.displayOrder),
      }),
    }
  );

  return handleResponse(res);
}

// =====================================================
// TOGGLE STATUS
// =====================================================

export async function toggleYogaTeacherStatus(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/teachers/${id}/status`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

// =====================================================
// DELETE
// =====================================================

export async function deleteYogaTeacher(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/teachers/${id}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

// =====================================================
// IMAGE UPLOAD
// =====================================================

export async function uploadYogaTeacherImage(
  file: File
) {
  const token = localStorage.getItem("token");

  if (!token) {
    window.location.href = "/login";
    throw new Error("Authentication required");
  }

  const formData = new FormData();

  formData.append("image", file);

  const res = await fetch(
    `${API_URL}/api/upload/image`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    }
  );

  if (res.status === 401 || res.status === 403) {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");

    window.location.href = "/login";

    throw new Error(
      "Session expired. Please login again."
    );
  }

  const data = await res.json();

  if (!res.ok || data.success === false) {
    throw new Error(
      data.message || "Image upload failed"
    );
  }

  return data;
}