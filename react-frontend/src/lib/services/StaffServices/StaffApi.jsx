import axiosInstance from '@/lib/axios/axios';

// Get CSRF Token
export const getCsrfToken = async () => {
  try {
    await axiosInstance.get('/sanctum/csrf-cookie');
  } catch (error) {
    console.error('Error getting CSRF token:', error.message);
    throw new Error('Failed to get CSRF token');
  }
};

/* ============================================
   ADMIN ENDPOINTS (for admin users)
============================================ */
export const getOnlineEnrollmentRequest = async () => {
  try {
    const res = await axiosInstance.get('/api/admin/online-enrollment-requests');
    return res.data.enrollmentRequest || res.data;
  } catch (error) {
    console.error("Fetch enrollment error:", error);
    throw error;
  }
};

export const getBookingRequests = async () => {
  try {
    const response = await axiosInstance.get('/api/admin/booking-requests');
    return response.data.bookingRequest || response.data;
  } catch (error) {
    console.error('Get Booking Requests Error:', error.message);
    throw error;
  }
};

export const approveBooking = async (bookingId) => {
  try {
    const response = await axiosInstance.post(`/api/admin/booking-requests/${bookingId}/approve`);
    return response.data;
  } catch (error) {
    console.error('Approve Booking Error:', error.message);
    throw error;
  }
};

export const rejectBooking = async (bookingId) => {
  try {
    const response = await axiosInstance.post(`/api/admin/booking-requests/${bookingId}/reject`);
    return response.data;
  } catch (error) {
    console.error('Reject Booking Error:', error.message);
    throw error;
  }
};

export const generateUserCredentials = async (enrollmentId) => {
  try {
    const response = await axiosInstance.post(`/api/admin/create-user-credentials/${enrollmentId}`);
    return response.data;
  } catch (error) {
    console.error('Generate Credentials Error:', error.message);
    throw error;
  }
};

export const getAdminFeedbacks = async () => {
  try {
    const response = await axiosInstance.get('/api/admin/feedbacks');
    return response.data;
  } catch (error) {
    console.error('Error getting Feedbacks:', error.message);
    throw new Error('Failed to fetch feedbacks');
  }
};

export const getAdminProfile = async () => {
  try {
    const response = await axiosInstance.get('/api/admin/profile');
    return response.data;
  } catch (error) {
    console.error('Error getting Admin Profile:', error.message);
    throw new Error('Failed to fetch profile');
  }
};

export const getDashboardStats = async () => {
  try {
    const response = await axiosInstance.get('/api/admin/dashboard-stats');
    return response.data;
  } catch (error) {
    console.error('Get Dashboard Stats Error:', error.message);
    throw error;
  }
};

export const getAvailableDates = async () => {
  try {
    const response = await axiosInstance.get('/api/admin/available-dates');
    return response.data;
  } catch (error) {
    console.error('Get Available Dates Error:', error.message);
    throw error;
  }
};

/* ============================================
   STAFF ENDPOINTS (for staff users only)
============================================ */
export const getStaffOnlineEnrollmentRequest = async () => {
  try {
    const res = await axiosInstance.get('/api/staff/online-enrollment-requests');
    return res.data.enrollmentRequest || res.data;
  } catch (error) {
    console.error("Fetch staff enrollment error:", error);
    throw error;
  }
};

export const getStaffBookingRequests = async () => {
  try {
    const response = await axiosInstance.get('/api/staff/booking-requests');
    return response.data.bookingRequest || response.data;
  } catch (error) {
    console.error('Get Staff Booking Requests Error:', error.message);
    throw error;
  }
};

export const rescheduleBooking = async (bookingId, bookingData) => {
  try {
    const response = await axiosInstance.put(`/api/staff/booking-requests/${bookingId}/reschedule`, {
      date_booked: bookingData.date_booked,
      time_booked: bookingData.time_booked,
    });
    return response.data;
  } catch (error) {
    console.error('Reschedule Booking Error:', error.message);
    throw error;
  }
};

export const getStaffFeedbacks = async () => {
  try {
    const response = await axiosInstance.get('/api/staff/feedbacks');
    return response.data;
  } catch (error) {
    console.error('Error getting Staff Feedbacks:', error.message);
    throw new Error('Failed to fetch feedbacks');
  }
};

export const getStaffProfile = async () => {
  try {
    const response = await axiosInstance.get('/api/staff/profile');
    return response.data;
  } catch (error) {
    console.error('Error getting Staff Profile:', error.message);
    throw new Error('Failed to fetch profile');
  }
};