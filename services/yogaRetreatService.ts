import { API_URL } from "@/lib/config";

// =====================================================
// TYPES
// =====================================================

export interface YogaRetreat {
  id: number;

  title: string;
  shortDescription: string | null;
  description: string | null;

  image: string | null;
  gallery: string[] | null;

  location: string | null;
  destinationType: string | null;

  days: number | null;
  nights: number | null;

  price: number | string;

  rating: number | string | null;
  reviewCount: number;

  meals: string[] | null;
  sessions: string[] | null;
  meditation: string[] | null;
  activities: string[] | null;
  amenities: string[] | null;
  includes: string[] | null;

  status: boolean;
  displayOrder: number;

  createdAt: string;
  updatedAt: string;
}

export interface YogaRetreatsResponse {
  success: boolean;
  message: string;
  data: YogaRetreat[];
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
// GET ALL RETREATS
// =====================================================

export async function getYogaRetreats(
  page = 1,
  limit = 10,
  search = "",
  location = "",
  destinationType = "",
  status = ""
): Promise<YogaRetreatsResponse> {
  const params = new URLSearchParams();

  params.set("page", String(page));
  params.set("limit", String(limit));

  if (search.trim()) {
    params.set("search", search.trim());
  }

  if (location.trim()) {
    params.set("location", location.trim());
  }

  if (destinationType.trim()) {
    params.set(
      "destinationType",
      destinationType.trim()
    );
  }

  if (status !== "") {
    params.set("status", status);
  }

  const res = await fetch(
    `${API_URL}/api/admin/yoga/retreats?${params.toString()}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

// =====================================================
// GET SINGLE RETREAT
// =====================================================

export async function getYogaRetreatById(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/retreats/${id}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

// =====================================================
// CREATE RETREAT
// =====================================================

export async function createYogaRetreat(
  data: {
    title: string;
    shortDescription: string;
    description: string;
    image: string;
    gallery: string[];

    location: string;
    destinationType: string;

    days: number | null;
    nights: number | null;

    price: number;

    rating: number | null;
    reviewCount: number;

    meals: string[];
    sessions: string[];
    meditation: string[];
    activities: string[];
    amenities: string[];
    includes: string[];

    status: boolean;
    displayOrder: number;
  }
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/retreats`,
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

        location:
          data.location || null,

        destinationType:
          data.destinationType || null,

        days:
          data.days === null
            ? null
            : Number(data.days),

        nights:
          data.nights === null
            ? null
            : Number(data.nights),

        price:
          Number(data.price),

        rating:
          data.rating === null
            ? null
            : Number(data.rating),

        reviewCount:
          Number(data.reviewCount),

        meals:
          data.meals.length
            ? data.meals
            : null,

        sessions:
          data.sessions.length
            ? data.sessions
            : null,

        meditation:
          data.meditation.length
            ? data.meditation
            : null,

        activities:
          data.activities.length
            ? data.activities
            : null,

        amenities:
          data.amenities.length
            ? data.amenities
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
// UPDATE RETREAT
// =====================================================

export async function updateYogaRetreat(
  id: number,
  data: {
    title: string;
    shortDescription: string;
    description: string;
    image: string;
    gallery: string[];

    location: string;
    destinationType: string;

    days: number | null;
    nights: number | null;

    price: number;

    rating: number | null;
    reviewCount: number;

    meals: string[];
    sessions: string[];
    meditation: string[];
    activities: string[];
    amenities: string[];
    includes: string[];

    status: boolean;
    displayOrder: number;
  }
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/retreats/${id}`,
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

        location:
          data.location || null,

        destinationType:
          data.destinationType || null,

        days:
          data.days === null
            ? null
            : Number(data.days),

        nights:
          data.nights === null
            ? null
            : Number(data.nights),

        price:
          Number(data.price),

        rating:
          data.rating === null
            ? null
            : Number(data.rating),

        reviewCount:
          Number(data.reviewCount),

        meals:
          data.meals.length
            ? data.meals
            : null,

        sessions:
          data.sessions.length
            ? data.sessions
            : null,

        meditation:
          data.meditation.length
            ? data.meditation
            : null,

        activities:
          data.activities.length
            ? data.activities
            : null,

        amenities:
          data.amenities.length
            ? data.amenities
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

export async function toggleYogaRetreatStatus(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/retreats/${id}/status`,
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

export async function deleteYogaRetreat(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/retreats/${id}`,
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

export async function uploadYogaRetreatImage(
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