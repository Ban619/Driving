import axiosInstance from '@/lib/axios/axios';
const BASE_URL = '/api/admin'; // ✅ CHANGED TO /admin

// ====== CSRF Token ======
export const getCsrfToken = async () => {
    try {
        await axiosInstance.get('/sanctum/csrf-cookie');
    } catch (error) {
        console.error('Error getting CSRF token:', error.message);
        throw new Error('Failed to get CSRF token');
    }
};

// ====== ADMIN INFO ======
export const getAdmin = async () => {
    try {
        const res = await axiosInstance.get(`${BASE_URL}/profile`); // ✅ CHANGED
        return res.data;
    } catch (error) {
        console.error("Get Admin Error:", error.message);
        throw error;
    }
};

// ====== DASHBOARD STATS ======
export const fetchDashboardStats = async () => {
    try {
        const res = await axiosInstance.get(`${BASE_URL}/dashboard-stats`); // ✅ ALREADY CORRECT
        return res.data;
    } catch (error) {
        console.error("Error fetching dashboard stats:", error.message);
        throw new Error("Failed to fetch dashboard stats");
    }
};

// ====== USERS ======
export const getListUser = async () => {
    try {
        const response = await axiosInstance.get(`${BASE_URL}/users`); // ✅ CHANGED
        return response.data;
    } catch (error) {
        console.error('Error getting user:', error.message);
        throw new Error('Failed to fetch user data');
    }
};

// ====== COURSES ======
export const getAllCourses = async () => {
    try {
        const response = await axiosInstance.get(`${BASE_URL}/courses`); // ✅ CHANGED
        return response.data;
    } catch (error) {
        console.error('Error getting courses:', error.message);
        throw new Error('Failed to fetch course data');
    }
};

export const createCourse = async (courseData) => {
    try {
        const response = await axiosInstance.post(`${BASE_URL}/courses`, courseData); // ✅ CHANGED
        return response.data;
    } catch (error) {
        console.error('Error creating course:', error.message);
        throw new Error('Failed to create course');
    }
};

export const updateCourse = async (id, courseData) => {
    try {
        const response = await axiosInstance.put(`${BASE_URL}/courses/${id}`, courseData); // ✅ CHANGED
        return response.data;
    } catch (error) {
        console.error('Error updating course:', error.message);
        throw new Error('Failed to update course');
    }
};

export const deleteCourse = async (id) => {
    try {
        const response = await axiosInstance.delete(`${BASE_URL}/courses/${id}`); // ✅ CHANGED
        return response.data;
    } catch (error) {
        console.error('Error deleting course:', error.message);
        throw new Error('Failed to delete course');
    }
};

// ====== ONLINE ENROLLMENTS ======
export const getOnlineEnrollmentRequest = async () => {
    try {
        const response = await axiosInstance.get(`${BASE_URL}/online-enrollment-requests`); // ✅ CHANGED
        return response.data;
    } catch (error) {
        console.error('Error getting Online Enrollment Request:', error.message);
        throw new Error('Failed to fetch data');
    }
};

// ====== BOOKING ENROLLMENTS ======
export const getBookingRequest = async () => {
    try {
        const response = await axiosInstance.get(`${BASE_URL}/booking-requests`); // ✅ CHANGED
        return response.data;
    } catch (error) {
        console.error('Error getting Booking Enrollment Request:', error.message);
        throw new Error('Failed to fetch data');
    }
};

export const approveBookingEnrollment = async (id) => {
    try {
        const response = await axiosInstance.post(`${BASE_URL}/booking-requests/${id}/approve`); // ✅ CHANGED
        return response.data;
    } catch (error) {
        console.error('Error approving booking enrollment:', error.message);
        throw new Error('Failed to approve booking enrollment');
    }
};

export const rejectBookingEnrollment = async (id) => {
    try {
        const response = await axiosInstance.post(`${BASE_URL}/booking-requests/${id}/reject`); // ✅ CHANGED
        return response.data;
    } catch (error) {
        console.error('Error rejecting booking enrollment:', error.message);
        throw new Error('Failed to reject booking enrollment');
    }
};

// ====== CREATE CREDENTIALS ======
export const generateUserCredentials = async (id) => {
    try {
        const response = await axiosInstance.post(`${BASE_URL}/create-user-credentials/${id}`); // ✅ ALREADY CORRECT
        return response.data;
    } catch (error) {
        console.error('Error generating user credentials:', error.message);
        throw new Error('Failed to generate credentials');
    }
};

// ====== AUDIT LOGS ======
export const getAuditLogs = async () => {
    try {
        const res = await axiosInstance.get(`${BASE_URL}/audit-logs`); // ✅ ALREADY CORRECT
        return res.data;
    } catch (error) {
        console.error('Error fetching audit logs:', error.message);
        throw new Error('Failed to fetch audit logs');
    }
};

// ====== FEEDBACK ======
export const getAllFeedbacks = async () => {
    try {
        const response = await axiosInstance.get(`${BASE_URL}/feedbacks`); // ✅ CHANGED
        return response.data;
    } catch (error) {
        console.error('Error getting feedbacks:', error.message);
        throw new Error('Failed to fetch feedback data');
    }
};

// ====== VIDEO UPLOAD ======
export const uploadVideo = async (videoData) => {
    try {
        const response = await axiosInstance.post(`${BASE_URL}/upload-video`, videoData); // ✅ ALREADY CORRECT
        return response.data;
    } catch (error) {
        console.error('Error uploading video:', error.message);
        throw new Error('Failed to upload video');
    }
};

// ====== AVAILABLE DATES ======
export const getAvailableDates = async () => {
    try {
        const response = await axiosInstance.get(`${BASE_URL}/available-dates`); // ✅ ALREADY CORRECT
        return response.data;
    } catch (error) {
        console.error('Error getting available dates:', error.message);
        throw new Error('Failed to fetch available dates');
    }
};