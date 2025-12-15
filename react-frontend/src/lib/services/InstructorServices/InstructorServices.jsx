// src/lib/services/InstructorServices/InstructorServices.jsx
import axiosInstance from "@/lib/axios/axios";

const BASE_URL = '/api/instructor'; // ✅ ADDED BASE URL

// Simple retry helper to handle transient 429/500 errors
const requestWithRetry = async (fn, retries = 3, backoff = 500) => {
    let attempt = 0;
    while (attempt <= retries) {
        try {
            return await fn();
        } catch (error) {
            const status = error?.response?.status;
            // Retry on 429 (Too Many Requests) or 5xx server errors
            if ((status === 429 || (status >= 500 && status < 600)) && attempt < retries) {
                const wait = backoff * Math.pow(2, attempt);
                await new Promise((res) => setTimeout(res, wait));
                attempt += 1;
                continue;
            }
            throw error;
        }
    }
};

/* ===========================
   GET INSTRUCTOR PROFILE
=========================== */
export const getInstructorProfile = async () => {
    try {
        const res = await requestWithRetry(() => axiosInstance.get(`${BASE_URL}/profile`)); // ✅ CHANGED
        return res.data;
    } catch (error) {
        console.error("GetInstructor Error:", error);
        throw error;
    }
};

/* ===========================
   GET DASHBOARD STATS
=========================== */
export const getDashboardStats = async () => {
    try {
        const res = await requestWithRetry(() => axiosInstance.get(`${BASE_URL}/dashboard-stats`)); // ✅ ALREADY CORRECT
        return res.data;
    } catch (error) {
        console.error("Dashboard Stats Error:", error);
        throw error;
    }
};

/* ===========================
   GET TDC PASSED STUDENTS
=========================== */
export const getTDCPassedStudents = async () => {
    try {
        const res = await requestWithRetry(() => axiosInstance.get(`${BASE_URL}/tdc-passed`)); // ✅ ALREADY CORRECT
        return res.data;
    } catch (error) {
        console.error("TDC Passed Students Error:", error);
        throw error;
    }
};

/* ===========================
   GET EXAM SCORES
=========================== */
export const getExamScores = async () => {
    try {
        const res = await requestWithRetry(() => axiosInstance.get(`${BASE_URL}/exam-scores`)); // ✅ ALREADY CORRECT
        return res.data;
    } catch (error) {
        console.error("Exam Scores Error:", error);
        throw error;
    }
};

/* ===========================
   GET APPROVED PRACTICAL DRIVING
=========================== */
export const getApprovedPracticalDriving = async () => {
    try {
        const res = await requestWithRetry(() => axiosInstance.get(`${BASE_URL}/practical-driving`)); // ✅ ALREADY CORRECT
        return res.data;
    } catch (error) {
        console.error("Practical Driving Error:", error);
        throw error;
    }
};

/* ===========================
   GET STUDENT PROGRESS
=========================== */
export const getStudentProgress = async () => {
    try {
        const res = await requestWithRetry(() => axiosInstance.get(`${BASE_URL}/student-progress`)); // ✅ ALREADY CORRECT
        return res.data;
    } catch (error) {
        console.error("Student Progress Error:", error);
        throw error;
    }
};

/* ===========================
   GET ENROLLED LEARNERS
=========================== */
export const getEnrolledLearners = async () => {
    try {
        const res = await requestWithRetry(() => axiosInstance.get(`${BASE_URL}/learners`)); // ✅ ALREADY CORRECT
        return res.data;
    } catch (error) {
        console.error("Enrolled Learners Error:", error);
        throw error;
    }
};

/* ===========================
   GET FEEDBACKS
=========================== */
export const getFeedbacks = async () => {
    try {
        const res = await requestWithRetry(() => axiosInstance.get(`${BASE_URL}/feedbacks`)); // ✅ ALREADY CORRECT
        return res.data;
    } catch (error) {
        console.error("Feedbacks Error:", error);
        throw error;
    }
};

/* ===========================
   DEFAULT EXPORT (optional but clean)
=========================== */
const InstructorServices = {
    getInstructorProfile,
    getDashboardStats,
    getTDCPassedStudents,
    getExamScores,
    getApprovedPracticalDriving,
    getStudentProgress,
    getEnrolledLearners,
    getFeedbacks,
};

export default InstructorServices;