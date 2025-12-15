// src/lib/services/authservices.jsx
import axiosInstance from "@/lib/axios/axios";

/* ===========================
   CSRF
=========================== */
export const getCsrfToken = async () => {
    try {
        const BASE = import.meta.env.VITE_API_BASE_URL;
        const APP_ROOT = BASE.replace(/\/api\/?$/, "");
        
        await axiosInstance.get(`${APP_ROOT}/sanctum/csrf-cookie`, {
            withCredentials: true,
        });
    } catch (error) {
        console.error("CSRF Error:", error);
        throw error;
    }
};

/* ===========================
   LOGIN
=========================== */
export const loginUser = async (credentials) => {
    const response = await axiosInstance.post("/api/login", credentials);

    if (response.data.token) {
        localStorage.setItem("auth_token", response.data.token);
        localStorage.setItem("auth_user", JSON.stringify(response.data.user));

        axiosInstance.defaults.headers.common["Authorization"] =
            `Bearer ${response.data.token}`;
    }

    return response.data;
};

/* ===========================
   LOGOUT
=========================== */
export const logoutUser = async () => {
    await axiosInstance.post("/api/logout");
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    delete axiosInstance.defaults.headers.common["Authorization"];
};

/* ===========================
   GET USER (Student)
=========================== */
export const getUser = async () => {
    try {
        const res = await axiosInstance.get("/api/get-auth-user");
        return res.data.user;
    } catch (error) {
        console.error("Get User Error:", error);
        throw error;
    }
};

/* ===========================
   GET ADMIN
=========================== */
export const getAdmin = async () => {
    try {
        const res = await axiosInstance.get("/api/admin/profile");
        return res.data;
    } catch (error) {
        console.error("GetAdmin Error:", error);
        throw error;
    }
};

/* ===========================
   GET STAFF
=========================== */
export const getStaff = async () => {
    try {
        const res = await axiosInstance.get("/api/staff/profile");
        return res.data;
    } catch (error) {
        console.error("GetStaff Error:", error);
        throw error;
    }
};

/* ===========================
   GET INSTRUCTOR
=========================== */
export const getInstructor = async () => {
    try {
        const res = await axiosInstance.get("/api/instructor/profile");
        return res.data;
    } catch (error) {
        console.error("GetInstructor Error:", error);
        throw error;
    }
};