import { getCash, setCash } from '../cashe';
import { apiReq } from '../toBackend/api';

function getAuthHeaders() {

    const user = getCash('user');

    const token =
        getCash('token') ||
        user?.token ||
        localStorage.getItem('token');

    const headers = {
        'Content-Type': 'application/json'
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    return headers;
}


// ==========================================
// GET ALL NOTIFICATIONS (ADMIN)
// ==========================================

export async function fetchNotifications(
    forceRefresh = false
) {

    if (!forceRefresh) {

        const cached = getCash('admin_notifications');

        if (Array.isArray(cached)) {
            return {
                success: true,
                data: cached
            };
        }

    }

    const res = await apiReq(
        '/merlitech/getNotifications',
        {
            method: 'GET',
            headers: getAuthHeaders()
        }
    );

    if (res.success) {

        const list = Array.isArray(res.data)
            ? res.data
            : res.data?.notifications || [];

        setCash('admin_notifications', list);

        return {
            success: true,
            data: list
        };

    }

    return res;
}


// ==========================================
// CREATE NOTIFICATION
// ==========================================

export async function createNotification(notificationData) {

    const res = await apiReq(
        '/merlitech/createNotification',
        {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(notificationData)
        }
    );

    if (res.success) {

        setCash('admin_notifications', null);
        setCash('student_notifications', null);

    }

    return res;
}


// ==========================================
// DELETE NOTIFICATION
// ==========================================

export async function deleteNotification(id) {

    const res = await apiReq(
        `/merlitech/deleteNotification/${id}`,
        {
            method: 'DELETE',
            headers: getAuthHeaders()
        }
    );

    if (res.success) {

        setCash('admin_notifications', null);
        setCash('student_notifications', null);

    }

    return res;
}


// ==========================================
// FETCH COURSES
// ==========================================

export async function fetchCourses() {

    const res = await apiReq(
        '/merlitech/courses',
        {
            method: 'GET',
            headers: getAuthHeaders()
        }
    );

    if (res.success) {

        return {
            success: true,
            data: Array.isArray(res.data)
                ? res.data
                : res.data?.courses || []
        };

    }

    return res;
}


// ==========================================
// FETCH GROUPS
// ==========================================

export async function fetchGroups() {

    const res = await apiReq(
        '/merlitech/getGroups',
        {
            method: 'GET',
            headers: getAuthHeaders()
        }
    );

    if (res.success) {

        return {
            success: true,
            data: Array.isArray(res.data)
                ? res.data
                : res.data?.groups || []
        };

    }

    return res;
}


// ==========================================
// FETCH STUDENTS
// ==========================================

export async function fetchStudents() {

    const res = await apiReq(
        '/merlitech/allSt',
        {
            method: 'GET',
            headers: getAuthHeaders()
        }
    );

    if (res.success) {

        const list = Array.isArray(res.data)
            ? res.data
            : res.data?.users || [];

        return {
            success: true,
            data: list.filter(
                user => user.role === 'student'
            )
        };

    }

    return res;
}