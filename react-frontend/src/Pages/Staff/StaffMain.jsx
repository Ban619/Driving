import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell, CalendarCheck, MessageSquare, Star } from "lucide-react";
import { getStaffBookingRequests, getStaffOnlineEnrollmentRequest, getStaffFeedbacks } from '@/lib/services/StaffServices/StaffApi';

function StaffMain() {
  const [bookingRequests, setBookingRequests] = useState([]);
  const [onlineRequests, setOnlineRequests] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetch = async () => {
      try {
        setLoading(true);
        const results = await Promise.allSettled([
          getStaffBookingRequests(),
          getStaffOnlineEnrollmentRequest(),
          getStaffFeedbacks().catch(() => ({ feedbacks: [] }))
        ]);

        if (!mounted) return;

        if (results[0].status === 'fulfilled') {
          const data = results[0].value?.bookingRequest || results[0].value || [];
          setBookingRequests(Array.isArray(data) ? data : []);
        }

        if (results[1].status === 'fulfilled') {
          const data = results[1].value?.enrollmentRequest || results[1].value || [];
          setOnlineRequests(Array.isArray(data) ? data : []);
        }

        if (results[2].status === 'fulfilled') {
          const data = results[2].value?.feedbacks || results[2].value || [];
          setFeedbacks(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error('StaffMain fetch error', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetch();
    return () => { mounted = false; };
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      return new Date(dateStr).toLocaleDateString();
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Banner */}
      <Card className="bg-green-600 text-white">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <Bell className="w-6 h-6" /> Welcome to the Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-lg">Manage your bookings and requests seamlessly.</p>
        </CardContent>
      </Card>

      {/* Booking Requests */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-green-600" /> Booking Requests
            {bookingRequests.length > 0 && <span className="ml-2 text-sm bg-green-200 text-green-800 px-2 py-1 rounded-full">{bookingRequests.length}</span>}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-gray-500">Loading booking requests…</p>
          ) : bookingRequests.length === 0 ? (
            <p className="text-gray-500">No booking requests found.</p>
          ) : (
            <div className="space-y-3">
              {bookingRequests.slice(0, 5).map((b) => (
                <div key={b.id || Math.random()} className="p-4 bg-gray-100 rounded-lg flex justify-between items-center">
                  <div>
                    <span className="font-medium">{b.firstname ? `${b.firstname} ${b.lastname}` : b.name || 'Unnamed'}</span>
                    <p className="text-sm text-gray-600">{formatDate(b.date_booked || b.created_at)}</p>
                  </div>
                  <button className="px-3 py-1 bg-green-500 text-white rounded-md text-sm hover:bg-green-600">View</button>
                </div>
              ))}
              {bookingRequests.length > 5 && (
                <p className="text-sm text-gray-500 text-center">+{bookingRequests.length - 5} more booking requests</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Online Requests */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-blue-600" /> Online Requests
            {onlineRequests.length > 0 && <span className="ml-2 text-sm bg-blue-200 text-blue-800 px-2 py-1 rounded-full">{onlineRequests.length}</span>}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-gray-500">Loading online requests…</p>
          ) : onlineRequests.length === 0 ? (
            <p className="text-gray-500">No online enrollment requests found.</p>
          ) : (
            <div className="space-y-3">
              {onlineRequests.slice(0, 5).map((r) => (
                <div key={r.id || Math.random()} className="p-4 bg-gray-100 rounded-lg flex justify-between items-center">
                  <div>
                    <span className="font-medium">{r.firstname ? `${r.firstname} ${r.lastname}` : r.name || 'Unnamed'}</span>
                    <p className="text-sm text-gray-600">{formatDate(r.created_at || r.date_booked)}</p>
                  </div>
                  <button className="px-3 py-1 bg-blue-500 text-white rounded-md text-sm hover:bg-blue-600">View</button>
                </div>
              ))}
              {onlineRequests.length > 5 && (
                <p className="text-sm text-gray-500 text-center">+{onlineRequests.length - 5} more online requests</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Feedbacks Summary */}
      {feedbacks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <MessageSquare className="w-6 h-6 text-orange-600" /> Recent Feedbacks
              <span className="ml-2 text-sm bg-orange-200 text-orange-800 px-2 py-1 rounded-full">{feedbacks.length}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {feedbacks.slice(0, 4).map((f) => (
                <div key={f.id || Math.random()} className="p-3 bg-gray-50 rounded-lg border">
                  <p className="font-medium text-sm">{f.user_name || f.user?.name || 'Anonymous'}</p>
                  <p className="text-xs text-gray-500 mb-2">{f.message?.substring(0, 50)}...</p>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3 h-3 ${star <= (f.rating || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {feedbacks.length > 4 && (
              <p className="text-sm text-gray-500 text-center mt-3">+{feedbacks.length - 4} more feedbacks</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default StaffMain;
