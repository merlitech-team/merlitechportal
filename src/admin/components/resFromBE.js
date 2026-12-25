import { getCash, setCash } from '../cashe';
import { apiReq } from '../toBackend/api';

function getAuthHeaders() {
  const user = getCash('user');

  const headers = {
    'Content-Type': 'application/json',
  };

  if (user?.token) {
    headers.Authorization = `Bearer ${user.token}`;
  }

  return headers;
}

export async function fetchResources(
  forceRefresh = false
) {
  if (!forceRefresh) {
    const cached =
      getCash('resources');

    if (
      Array.isArray(cached) &&
      cached.length > 0
    ) {
      return {
        success: true,
        data: cached,
      };
    }
  }

  const res = await apiReq(
    '/merlitech/getAllResources',
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  );

  if (res.success) {
    const list = Array.isArray(res.data)
      ? res.data
      : res.data?.list || [];

    setCash('resources', list);

    return {
      success: true,
      data: list,
    };
  }

  return res;
}

export async function fetchCourses() {
  const cached =
    getCash('courses');

  if (
    Array.isArray(cached) &&
    cached.length > 0
  ) {
    return {
      success: true,
      data: cached,
    };
  }

  const res = await apiReq(
    '/merlitech/courses',
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  );

  if (res.success) {
    const list = Array.isArray(res.data)
      ? res.data
      : res.data?.courses || [];

    setCash('courses', list);

    return {
      success: true,
      data: list,
    };
  }

  return res;
}

/* -----------------------------
   CREATE RESOURCE
------------------------------ */
export async function createResourceReq(
  formData
) {
  const payload = {
    title: formData.title,
    course: formData.courseId,
    link: formData.link,
  };

  const res = await apiReq(
    '/merlitech/addresource',
    {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    }
  );

  if (res.success) {
    const newResource =
      res.data.resource ||
      res.data;

    const cached =
      getCash('resources') || [];

    setCash('resources', [
      ...cached,
      newResource,
    ]);
  }

  return res;
}


export async function deleteResourceReq(
  resourceId
) {
  const res = await apiReq(
    `/merlitech/deleteRes/${resourceId}`,
    {
      method: 'DELETE',
      headers: getAuthHeaders(),
    }
  );

  if (res.success) {
    const cached =
      getCash('resources') || [];

    setCash(
      'resources',
      cached.filter(
        resource =>
          (resource._id ||
            resource.id) !==
          resourceId
      )
    );
  }

  return res;
}