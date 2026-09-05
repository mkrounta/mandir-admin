import { API_URL } from "@/lib/config";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return {
    "Content-Type": "application/json",
    ...(token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {}),
  };
};

type ApiResponse<T> = {
  success?: boolean;
  data?: T;
  message?: string;
};

export type SelectOption = {
  id: number;
  name: string;
};

export type ContentOption = {
  id: number;
  title: string;
  name?: string;
};


// =====================================================
// COMMON RESPONSE HANDLER
// =====================================================

async function parseResponse<T>(res: Response): Promise<ApiResponse<T>> {
  const text = await res.text();

  let result: ApiResponse<T>;

  try {
    result = text
      ? JSON.parse(text)
      : {};
  } catch (error) {
    console.error("Invalid API response:", {
      status: res.status,
      statusText: res.statusText,
      url: res.url,
      response: text,
    });

    if (res.status === 401 || res.status === 403) {
      localStorage.removeItem("token");
      localStorage.removeItem("admin");

      window.location.href = "/login";

      throw new Error("Session expired. Please login again.");
    }

    throw new Error(
      `Server returned an invalid response (${res.status})`
    );
  }

  if (res.status === 401 || res.status === 403) {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");

    window.location.href = "/login";

    throw new Error("Session expired. Please login again.");
  }

  if (!res.ok) {
    throw new Error(
      result.message ||
        `Request failed (${res.status})`
    );
  }

  return result;
}


// =====================================================
// GET CATEGORIES
// =====================================================

export async function getHomeCategories(): Promise<SelectOption[]> {
  const res = await fetch(
    `${API_URL}/api/categories`,
    {
      headers: getAuthHeaders(),
    }
  );

  const result = await parseResponse<any>(res);

  const data = Array.isArray(result.data)
    ? result.data
    : Array.isArray(result.data?.categories)
      ? result.data.categories
      : [];

  return data.map((item: any) => ({
    id: Number(item.id),
    name: item.name,
  }));
}


// =====================================================
// GET TEMPLES
// =====================================================

export async function getHomeTemples(): Promise<SelectOption[]> {
  const res = await fetch(
    `${API_URL}/api/temples`,
    {
      headers: getAuthHeaders(),
    }
  );

  const result = await parseResponse<any>(res);

  const data = Array.isArray(result.data)
    ? result.data
    : Array.isArray(result.data?.temples)
      ? result.data.temples
      : [];

  return data.map((item: any) => ({
    id: Number(item.id),
    name: item.name,
  }));
}


// =====================================================
// GET CONTENT
// =====================================================

export async function getHomeContent(): Promise<ContentOption[]> {
  const res = await fetch(
    `${API_URL}/api/content`,
    {
      headers: getAuthHeaders(),
    }
  );

  const result = await parseResponse<any>(res);

  const data = Array.isArray(result.data)
    ? result.data
    : Array.isArray(result.data?.contents)
      ? result.data.contents
      : [];

  return data.map((item: any) => ({
    id: Number(item.id),
    title: item.title,
    name: item.title,
  }));
}