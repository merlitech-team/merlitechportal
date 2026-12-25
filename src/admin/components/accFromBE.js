import { getCash } from '../cashe';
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

export async function fetchAllPayments() {
    const res = await apiReq(
        '/merlitech/allPayments',
        {
            method: 'GET',
            headers: getAuthHeaders()
        }
    );

    if (res.success) {

        const payments = Array.isArray(res.data)
            ? res.data
            : res.data?.payments || [];

        // tipange sort
        const sortedPayments = [...payments].sort(
            (a, b) =>
                new Date(b.createdAt || 0) -
                new Date(a.createdAt || 0)
        );

        return {
            success: true,
            data: sortedPayments
        };
    }

    return res;
}

export async function deletePayment(id) {

    const res = await apiReq(
        `/merlitech/deletePayment/${id}`,
        {
            method: 'DELETE',
            headers: getAuthHeaders()
        }
    );

    return res;
}