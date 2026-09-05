import { API_URL } from "@/lib/config";

// =====================================================
// TYPES
// =====================================================

export interface YogaProgram {
  id: number;

  title: string;
  shortDescription: string | null;
  description: string | null;

  image: string | null;
  gallery: string[] | null;

  duration: number | null;
  durationUnit: string | null;

  level: string | null;

  price: number | string;
  rating: number | string | null;
  reviewCount: number;

  sessions: string[] | null;
  meditation: string[] | null;
  benefits: string[] | null;
  includes: string[] | null;

  status: boolean;
  displayOrder: number;

  createdAt: string;
  updatedAt: string;
}

export interface YogaProgramsResponse {
  success: boolean;
  message: string;
  data: YogaProgram[];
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
// GET ALL PROGRAMS
// =====================================================

export async function getYogaPrograms(
  page = 1,
  limit = 10,
  search = "",
  level = "",
  status = ""
): Promise<YogaProgramsResponse> {
  const params = new URLSearchParams();

  params.set("page", String(page));
  params.set("limit", String(limit));

  if (search.trim()) {
    params.set("search", search.trim());
  }

  if (level.trim()) {
    params.set("level", level.trim());
  }

  if (status !== "") {
    params.set("status", status);
  }

  const res = await fetch(
    `${API_URL}/api/admin/yoga/programs?${params.toString()}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

// =====================================================
// GET SINGLE PROGRAM
// =====================================================

export async function getYogaProgramById(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/programs/${id}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

// =====================================================
// CREATE PROGRAM
// =====================================================

export async function createYogaProgram(
  data: {
    title: string;
    shortDescription: string;
    description: string;

    image: string;
    gallery: string[];

    duration: number | null;
    durationUnit: string;

    level: string;

    price: number;
    rating: number | null;
    reviewCount: number;

    sessions: string[];
    meditation: string[];
    benefits: string[];
    includes: string[];

    status: boolean;
    displayOrder: number;
  }
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/programs`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        ...data,

        shortDescription:
          data.shortDescription || null,

        description:
          data.description || null,

        image:
          data.image || null,

        gallery:
          data.gallery.length
            ? data.gallery
            : null,

        duration:
          data.duration === null
            ? null
            : Number(data.duration),

        durationUnit:
          data.durationUnit || null,

        level:
          data.level || null,

        price:
          Number(data.price),

        rating:
          data.rating === null
            ? null
            : Number(data.rating),

        reviewCount:
          Number(data.reviewCount),

        sessions:
          data.sessions.length
            ? data.sessions
            : null,

        meditation:
          data.meditation.length
            ? data.meditation
            : null,

        benefits:
          data.benefits.length
            ? data.benefits
            : null,

        includes:
          data.includes.length
            ? data.includes
            : null,

        displayOrder:
          Number(data.displayOrder),
      }),
    }
  );

  return handleResponse(res);
}

// =====================================================
// UPDATE PROGRAM
// =====================================================

export async function updateYogaProgram(
  id: number,
  data: {
    title: string;
    shortDescription: string;
    description: string;

    image: string;
    gallery: string[];

    duration: number | null;
    durationUnit: string;

    level: string;

    price: number;
    rating: number | null;
    reviewCount: number;

    sessions: string[];
    meditation: string[];
    benefits: string[];
    includes: string[];

    status: boolean;
    displayOrder: number;
  }
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/programs/${id}`,
    {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        ...data,

        shortDescription:
          data.shortDescription || null,

        description:
          data.description || null,

        image:
          data.image || null,

        gallery:
          data.gallery.length
            ? data.gallery
            : null,

        duration:
          data.duration === null
            ? null
            : Number(data.duration),

        durationUnit:
          data.durationUnit || null,

        level:
          data.level || null,

        price:
          Number(data.price),

        rating:
          data.rating === null
            ? null
            : Number(data.rating),

        reviewCount:
          Number(data.reviewCount),

        sessions:
          data.sessions.length
            ? data.sessions
            : null,

        meditation:
          data.meditation.length
            ? data.meditation
            : null,

        benefits:
          data.benefits.length
            ? data.benefits
            : null,

        includes:
          data.includes.length
            ? data.includes
            : null,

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

export async function toggleYogaProgramStatus(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/programs/${id}/status`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

// =====================================================
// DELETE PROGRAM
// =====================================================

export async function deleteYogaProgram(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/programs/${id}`,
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

export async function uploadYogaProgramImage(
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

  let data: any;

  try {
    data = await res.json();
  } catch {
    throw new Error("Invalid server response");
  }

  if (!res.ok || data.success === false) {
    throw new Error(
      data.message || "Image upload failed"
    );
  }

  return data;
}