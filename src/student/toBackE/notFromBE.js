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
// FETCH STUDENT NOTIFICATIONS
// ==========================================

export async function fetchNotifications(
    forceRefresh = false
) {

    if (!forceRefresh) {

        const cached = getCash('student_notifications');

        if (Array.isArray(cached)) {
            return {
                success: true,
                data: cached
            };
        }

    }

    const res = await apiReq(
        '/merlitech/sdtNotifications',
        {
            method: 'GET',
            headers: getAuthHeaders()
        }
    );

    if (res.success) {

        const list = Array.isArray(res.data)
            ? res.data
            : res.data?.notifications || [];

        setCash('student_notifications', list);

        return {
            success: true,
            data: list
        };

    }

    return res;
}