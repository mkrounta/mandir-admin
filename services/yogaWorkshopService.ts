import { API_URL } from "@/lib/config";

// =====================================================
// TYPES
// =====================================================

export interface YogaWorkshopTeacher {
  id: number;
  name: string;
  profileImage?: string | null;
  specialization?: string | null;
}

export interface YogaWorkshop {
  id: number;

  title: string;
  shortDescription: string | null;
  description: string | null;

  image: string | null;

  date: string | null;

  startTime: string | null;
  endTime: string | null;
  duration: string | null;

  level: string | null;
  location: string | null;
  mode: string | null;

  price: number | string;
  whatYouLearn: string[] | null;
  benefits: string[] | null;

  rating: number | string | null;
  reviewCount: number;

  teacherId: number | null;
  teacher?: YogaWorkshopTeacher | null;

  status: boolean;
  displayOrder: number;

  createdAt: string;
  updatedAt: string;
}

export interface YogaWorkshopsResponse {
  success: boolean;
  message: string;
  data: YogaWorkshop[];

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
// FORM DATA TYPE
// =====================================================

export interface YogaWorkshopPayload {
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

  price: number;

  whatYouLearn: string[];
  benefits: string[];

  rating: number | null;
  reviewCount: number;

  teacherId: number | null;

  status: boolean;
  displayOrder: number;
}

// =====================================================
// AUTH
// =====================================================

function getAuthHeaders() {
  const token = localStorage.getItem("token");

  if (!token) {
    window.location.href = "/login";

    throw new Error(
      "Authentication required"
    );
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

// =====================================================
// RESPONSE HANDLER
// =====================================================

async function handleResponse(
  res: Response
) {
  if (
    res.status === 401 ||
    res.status === 403
  ) {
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
    throw new Error(
      "Invalid server response"
    );
  }

  if (
    !res.ok ||
    data.success === false
  ) {
    throw new Error(
      data.message ||
        "Something went wrong"
    );
  }

  return data;
}

// =====================================================
// GET WORKSHOPS
// =====================================================

export async function getYogaWorkshops(
  page = 1,
  limit = 10,
  search = "",
  status = "",
  location = "",
  mode = "",
  level = "",
  teacherId = "",
  date = ""
): Promise<YogaWorkshopsResponse> {
  const params =
    new URLSearchParams();

  params.set(
    "page",
    String(page)
  );

  params.set(
    "limit",
    String(limit)
  );

  if (search.trim()) {
    params.set(
      "search",
      search.trim()
    );
  }

  if (status !== "") {
    params.set(
      "status",
      status
    );
  }

  if (location.trim()) {
    params.set(
      "location",
      location.trim()
    );
  }

  if (mode.trim()) {
    params.set(
      "mode",
      mode.trim()
    );
  }

  if (level.trim()) {
    params.set(
      "level",
      level.trim()
    );
  }

  if (teacherId !== "") {
    params.set(
      "teacherId",
      teacherId
    );
  }

  if (date) {
    params.set(
      "date",
      date
    );
  }

  const res = await fetch(
    `${API_URL}/api/admin/yoga/workshops?${params.toString()}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

// =====================================================
// GET SINGLE WORKSHOP
// =====================================================

export async function getYogaWorkshopById(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/workshops/${id}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

// =====================================================
// CREATE WORKSHOP
// =====================================================

export async function createYogaWorkshop(
  data: YogaWorkshopPayload
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/workshops`,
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

        date:
          data.date || null,

        startTime:
          data.startTime || null,

        endTime:
          data.endTime || null,

        duration:
          data.duration || null,

        level:
          data.level || null,

        location:
          data.location || null,

        mode:
          data.mode || null,

        price:
          Number(data.price),

        whatYouLearn:
          data.whatYouLearn?.length
            ? data.whatYouLearn
            : null,

        benefits:
          data.benefits?.length
            ? data.benefits
            : null,

        rating:
          data.rating === null
            ? null
            : Number(data.rating),

        reviewCount:
          Number(data.reviewCount),

        teacherId:
          data.teacherId === null
            ? null
            : Number(data.teacherId),

        displayOrder:
          Number(data.displayOrder),
      }),
    }
  );

  return handleResponse(res);
}

// =====================================================
// UPDATE WORKSHOP
// =====================================================

export async function updateYogaWorkshop(
  id: number,
  data: YogaWorkshopPayload
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/workshops/${id}`,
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

        date:
          data.date || null,

        startTime:
          data.startTime || null,

        endTime:
          data.endTime || null,

        duration:
          data.duration || null,

        level:
          data.level || null,

        location:
          data.location || null,

        mode:
          data.mode || null,

        price:
          Number(data.price),

        whatYouLearn:
          data.whatYouLearn?.length
            ? data.whatYouLearn
            : null,

        benefits:
          data.benefits?.length
            ? data.benefits
            : null,

        rating:
          data.rating === null
            ? null
            : Number(data.rating),

        reviewCount:
          Number(data.reviewCount),

        teacherId:
          data.teacherId === null
            ? null
            : Number(data.teacherId),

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

export async function toggleYogaWorkshopStatus(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/workshops/${id}/status`,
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

export async function deleteYogaWorkshop(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/workshops/${id}`,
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

export async function uploadYogaWorkshopImage(
  file: File
) {
  const token =
    localStorage.getItem("token");

  if (!token) {
    window.location.href = "/login";

    throw new Error(
      "Authentication required"
    );
  }

  const formData =
    new FormData();

  formData.append(
    "image",
    file
  );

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

  if (
    res.status === 401 ||
    res.status === 403
  ) {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");

    window.location.href = "/login";

    throw new Error(
      "Session expired. Please login again."
    );
  }

  const data =
    await res.json();

  if (
    !res.ok ||
    data.success === false
  ) {
    throw new Error(
      data.message ||
        "Image upload failed"
    );
  }

  return data;
}