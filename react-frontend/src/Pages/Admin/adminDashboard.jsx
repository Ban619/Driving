import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Briefcase, GraduationCap, Loader2, AlertCircle } from "lucide-react";
import { fetchDashboardStats } from '@/lib/services/AdmnServices/AdminServices';

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalStaff: 0,
    totalInstructors: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    handleFetchDashboardStats();
  }, []);

  const handleFetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetchDashboardStats();

      setStats({
        totalStudents: response.totalStudents || 0,
        totalStaff: response.totalStaff || 0,
        totalInstructors: response.totalInstructors || 0,
      });

    } catch (error) {
      console.error('Full error:', error);

      if (error.response?.status === 403) {
        setError("Error 403: Admin access forbidden. Are you logged in as ADMIN?");
      } else if (error.response?.status === 401) {
        setError("Error 401: Unauthorized. Login again.");
      } else {
        setError("Error loading dashboard.");
      }

    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded flex items-center gap-2">
          <AlertCircle className="w-5 h-5" /> {error}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Welcome Admin</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Total Instructors</CardTitle>
            <Users className="w-6 h-6 text-blue-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats.totalInstructors}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Total Staff</CardTitle>
            <Briefcase className="w-6 h-6 text-green-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats.totalStaff}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Total Students</CardTitle>
            <GraduationCap className="w-6 h-6 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats.totalStudents}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default AdminDashboard;
