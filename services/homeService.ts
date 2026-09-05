import {
  HomeApiResponse,
  HomeSection,
  HomeItem,
  HomeSettingsForm,
  HomeSectionForm,
  HomeItemForm,
} from "../types/home";


import { API_URL } from "@/lib/config";

const getToken = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }

  // Supports the common token keys so we don't disturb
  // your existing login implementation.
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("adminToken") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("authToken")
  );
};

const getHeaders = () => {
  const token = getToken();

  return {
    "Content-Type": "application/json",
    ...(token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {}),
  };
};

const handleResponse = async (response: Response) => {
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message || "Something went wrong. Please try again."
    );
  }

  return data;
};


// =====================================================
// GET COMPLETE HOME FOR ADMIN
// =====================================================

export const getAdminHome = async (): Promise<HomeApiResponse> => {
  const response = await fetch(`${API_URL}/api/home/admin`, {
    method: "GET",
    headers: getHeaders(),
    cache: "no-store",
  });

  return handleResponse(response);
};


// =====================================================
// HOME SETTINGS
// =====================================================

export const updateHomeSettings = async (
  data: HomeSettingsForm
) => {
  const response = await fetch(`${API_URL}/api/home/settings`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse(response);
};


// =====================================================
// HOME SECTIONS
// =====================================================

export const createHomeSection = async (
  data: HomeSectionForm
): Promise<{ success: boolean; message: string; data: HomeSection }> => {
  const response = await fetch(`${API_URL}/api/home/sections`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse(response);
};


export const updateHomeSection = async (
  id: number,
  data: HomeSectionForm
): Promise<{ success: boolean; message: string; data: HomeSection }> => {
  const response = await fetch(`${API_URL}/api/home/sections/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse(response);
};


export const toggleHomeSectionStatus = async (
  id: number
) => {
  const response = await fetch(
    `${API_URL}/api/home/sections/${id}/status`,
    {
      method: "PATCH",
      headers: getHeaders(),
    }
  );

  return handleResponse(response);
};


export const deleteHomeSection = async (
  id: number
) => {
  const response = await fetch(
    `${API_URL}/api/home/sections/${id}`,
    {
      method: "DELETE",
      headers: getHeaders(),
    }
  );

  return handleResponse(response);
};


// =====================================================
// HOME ITEMS
// =====================================================

export const createHomeItem = async (
  sectionId: number,
  data: HomeItemForm
): Promise<{ success: boolean; message: string; data: HomeItem }> => {
  const response = await fetch(
    `${API_URL}/api/home/sections/${sectionId}/items`,
    {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        ...data,
        linkId:
          data.linkId === ""
            ? null
            : Number(data.linkId),
      }),
    }
  );

  return handleResponse(response);
};


export const updateHomeItem = async (
  id: number,
  data: HomeItemForm
): Promise<{ success: boolean; message: string; data: HomeItem }> => {
  const response = await fetch(
    `${API_URL}/api/home/items/${id}`,
    {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify({
        ...data,
        linkId:
          data.linkId === ""
            ? null
            : Number(data.linkId),
      }),
    }
  );

  return handleResponse(response);
};


export const toggleHomeItemStatus = async (
  id: number
) => {
  const response = await fetch(
    `${API_URL}/api/home/items/${id}/status`,
    {
      method: "PATCH",
      headers: getHeaders(),
    }
  );

  return handleResponse(response);
};


export const deleteHomeItem = async (
  id: number
) => {
  const response = await fetch(
    `${API_URL}/api/home/items/${id}`,
    {
      method: "DELETE",
      headers: getHeaders(),
    }
  );

  return handleResponse(response);
};



export async function uploadHomeImage(file: File) {
  const token = localStorage.getItem("token");

  console.log("UPLOAD TOKEN:", token);
  console.log("UPLOAD FILE:", file);

  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`${API_URL}/api/upload/image`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  console.log("UPLOAD STATUS:", res.status);

  const result = await res.json();

  console.log("UPLOAD RESPONSE:", result);

  return result;
}