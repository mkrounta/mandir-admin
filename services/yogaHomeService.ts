import { API_URL } from "@/lib/config";

const getAuthHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

const handleResponse = async (res: Response) => {
  const data = await res.json();

  if (res.status === 401 || res.status === 403) {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
    window.location.href = "/login";
    throw new Error("Session expired. Please login again.");
  }

  if (!res.ok || data.success === false) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

// =====================================================
// GET YOGA HOME
// =====================================================

export async function getYogaHome() {
  const res = await fetch(`${API_URL}/api/admin/yoga/home`, {
    headers: getAuthHeaders(),
  });

  return handleResponse(res);
}

// =====================================================
// SETTINGS
// =====================================================

export async function updateYogaHomeSettings(data: {
  title: string;
  subtitle: string;
}) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/home/settings`,
    {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    }
  );

  return handleResponse(res);
}

// =====================================================
// BANNERS
// =====================================================

export async function createYogaHomeBanner(data: {
  title: string;
  subtitle: string;
  description: string;
  image: string;
  buttonText: string;
  linkType: string;
  linkId: string;
  status: boolean;
  displayOrder: number;
}) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/home/banners`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        ...data,
        linkId:
          data.linkId === ""
            ? null
            : Number(data.linkId),
      }),
    }
  );

  return handleResponse(res);
}

export async function updateYogaHomeBanner(
  id: number,
  data: {
    title: string;
    subtitle: string;
    description: string;
    image: string;
    buttonText: string;
    linkType: string;
    linkId: string;
    status: boolean;
    displayOrder: number;
  }
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/home/banners/${id}`,
    {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        ...data,
        linkId:
          data.linkId === ""
            ? null
            : Number(data.linkId),
      }),
    }
  );

  return handleResponse(res);
}

export async function toggleYogaHomeBannerStatus(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/home/banners/${id}/status`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

export async function deleteYogaHomeBanner(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/home/banners/${id}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

// =====================================================
// SECTIONS
// =====================================================

export async function createYogaHomeSection(data: {
  title: string;
  subtitle: string;
  sectionType: string;
  status: boolean;
  displayOrder: number;
}) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/home/sections`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    }
  );

  return handleResponse(res);
}

export async function updateYogaHomeSection(
  id: number,
  data: {
    title: string;
    subtitle: string;
    sectionType: string;
    status: boolean;
    displayOrder: number;
  }
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/home/sections/${id}`,
    {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    }
  );

  return handleResponse(res);
}

export async function toggleYogaHomeSectionStatus(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/home/sections/${id}/status`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

export async function deleteYogaHomeSection(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/home/sections/${id}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

// =====================================================
// ITEMS
// =====================================================

export async function createYogaHomeItem(
  sectionId: number,
  data: {
    title: string;
    subtitle: string;
    description: string;
    image: string;
    icon: string;
    linkType: string;
    linkId: string;
    status: boolean;
    displayOrder: number;
  }
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/home/sections/${sectionId}/items`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        ...data,
        linkId:
          data.linkId === ""
            ? null
            : Number(data.linkId),
      }),
    }
  );

  return handleResponse(res);
}

export async function updateYogaHomeItem(
  id: number,
  data: {
    title: string;
    subtitle: string;
    description: string;
    image: string;
    icon: string;
    linkType: string;
    linkId: string;
    status: boolean;
    displayOrder: number;
  }
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/home/items/${id}`,
    {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        ...data,
        linkId:
          data.linkId === ""
            ? null
            : Number(data.linkId),
      }),
    }
  );

  return handleResponse(res);
}

export async function toggleYogaHomeItemStatus(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/home/items/${id}/status`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(res);
}

export async function deleteYogaHomeItem(
  id: number
) {
  const res = await fetch(
    `${API_URL}/api/admin/yoga/home/items/${id}`,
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

export async function uploadYogaHomeImage(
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