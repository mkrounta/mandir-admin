import { API_URL } from "@/lib/config";

export interface YogaClass {
  id: number;

  title: string;
  shortDescription: string | null;
  description: string | null;

  image: string | null;
  duration: string | null;
  level: string | null;
  location: string | null;

  price: number | string;
  whatYouNeed: string[] | null;
  benefits: string[] | null;

  rating: number | null;
  reviewCount: number;

  teacherId: number | null;

  status: boolean;
  displayOrder: number;

  createdAt: string;
  updatedAt: string;

  teacher: YogaClassTeacher | null;

  schedules?: YogaClassSchedule[];

  _count?: {
    schedules?: number;
  };
}

export interface YogaClassSchedule {
  id: number;
  classId: number;
  date: string;
  startTime: string | null;
  endTime: string | null;
  status: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface YogaClassTeacher {
  id: number;
  name: string;
  profileImage: string | null;
  specialization: string | null;
}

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
// CLASSES
// =====================================================

export async function getYogaClasses(
  page = 1,
  limit = 10,
  search = "",
  level = "",
  teacherId = "",
  status = ""
) {
  const params = new URLSearchParams();

  params.set("page", String(page));
  params.set("limit", String(limit));

  if (search.trim()) {
    params.set("search", search.trim());
  }

  if (level) {
    params.set("level", level);
  }

  if (teacherId) {
    params.set("teacherId", teacherId);
  }

  if (status !== "") {
    params.set("status", status);
  }

  const res = await fetch(
    `${API_URL}/api/admin/yoga/classes?${params.toString()}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

export async function getYogaClassById(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/classes/${id}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

export async function createYogaClass(data: {
  title: string;
  shortDescription: string;
  description: string;
  image: string;
  duration: string;
  level: string;
  location: string;
  price: number;
  whatYouNeed: string[];
  benefits: string[];
  rating: number | null;
  reviewCount: number;
  teacherId: number | null;
  status: boolean;
  displayOrder: number;
}) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/classes`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    }
  );

  return handleResponse(res);
}

export async function updateYogaClass(
  id: number,
  data: {
    title: string;
    shortDescription: string;
    description: string;
    image: string;
    duration: string;
    level: string;
    location: string;
    price: number;
    whatYouNeed: string[];
    benefits: string[];
    rating: number | null;
    reviewCount: number;
    teacherId: number | null;
    status: boolean;
    displayOrder: number;
  }
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/classes/${id}`,
    {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    }
  );

  return handleResponse(res);
}

export async function toggleYogaClassStatus(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/classes/${id}/status`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

export async function deleteYogaClass(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/classes/${id}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

// =====================================================
// SCHEDULES
// =====================================================

export async function getYogaClassSchedules(
  classId: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/classes/${classId}/schedules`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

export async function createYogaClassSchedule(
  classId: number,
  data: {
    date: string;
    startTime: string;
    endTime: string;
    status: boolean;
    displayOrder: number;
  }
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/classes/${classId}/schedules`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    }
  );

  return handleResponse(res);
}

export async function updateYogaClassSchedule(
  id: number,
  data: {
    date: string;
    startTime: string;
    endTime: string;
    status: boolean;
    displayOrder: number;
  }
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/schedules/${id}`,
    {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    }
  );

  return handleResponse(res);
}

export async function toggleYogaClassScheduleStatus(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/schedules/${id}/status`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

export async function deleteYogaClassSchedule(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/schedules/${id}`,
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

export async function uploadYogaClassImage(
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