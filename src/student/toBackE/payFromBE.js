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

export async function fetchEnrolledCourses() {
  const cached = getCash('enrolledCourses');

  if (
    Array.isArray(cached) &&
    cached.length > 0
  ) {
    return {
      success: true,
      data: cached,
    };
  }

  const res = await apiReq( '/merlitech/enrolledCourses',
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  );

  if (res.success) {
    const list = Array.isArray(res.data)
      ? res.data
      : res.data?.courses || [];

    setCash(
      'enrolledCourses',
      list
    );

    return {
      success: true,
      data: list,
    };
  }

  return res;
}

export async function getPaymentInfo() {
  try {
    const user = getCash('user');

    const coursesRes =await fetchEnrolledCourses();

    const enrolledCourses =
      coursesRes?.success
        ? coursesRes.data
        : [];

    const courseCount =enrolledCourses.length;

    let totalAmount;
    if(courseCount==0){
      totalAmount= 2000;
      totalAmount= totalAmount+ (totalAmount*0.04);
    }else if(courseCount==1){
      totalAmount= 10000;
      totalAmount= totalAmount + (totalAmount*0.04);
    }else{
      totalAmount= 10000*courseCount*0.9 ;
      totalAmount= totalAmount+ (totalAmount*0.04);
    }
    return {
      success: true,
      data: {
        name:
          user?.name ||
          'Unknown Student',

        email:
          user?.email ||
          'No Email',

        courseCount,

        totalAmount,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

export async function startPayment(
  amount
) {
  return await apiReq(
    '/merlitech/payments/start',
    {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        amount,
      }),
    }
  );
}