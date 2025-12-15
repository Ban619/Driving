// src/lib/services/BookingEnrollmentServices/BookingEnrollment.jsx
import { useState, useEffect } from 'react';
import { getBookingRequests, getOnlineEnrollmentRequest } from '@/lib/services/StaffServices/StaffApi';
import axiosInstance from '@/lib/axios/axios';

// ✅ NEW: Add the Validator function that was missing
export const Validator = async (data) => {
  try {
    const response = await axiosInstance.post('/api/validator-book-enrollment', data);
    return { valid: true, data: response.data };
  } catch (error) {
    console.error('Validation Error:', error);
    throw error;
  }
};

// ✅ NEW: Add the submit function for booking enrollment
export const submitBookingEnrollment = async (enrollmentData, paymentDetails) => {
  try {
    const formData = new FormData();
    
    // Append enrollment data
    Object.keys(enrollmentData).forEach(key => {
      if (enrollmentData[key] !== null && enrollmentData[key] !== undefined) {
        formData.append(key, enrollmentData[key]);
      }
    });
    
    // Append payment details
    if (paymentDetails.paymentProof) {
      formData.append('proof_image', paymentDetails.paymentProof);
    }
    formData.append('amount', paymentDetails.amount);
    
    const response = await axiosInstance.post('/api/booking-enrollment', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  } catch (error) {
    console.error('Submit Booking Enrollment Error:', error);
    throw error;
  }
};

// ✅ The original component export
export default function BookingEnrollment() {
  const [bookingRequests, setBookingRequests] = useState([]);
  const [enrollmentRequests, setEnrollmentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch both booking and enrollment requests
      const [bookingData, enrollmentData] = await Promise.all([
        getBookingRequests(),
        getOnlineEnrollmentRequest()
      ]);

      console.log('Booking Data:', bookingData);
      console.log('Enrollment Data:', enrollmentData);

      // Handle different response structures
      const bookings = Array.isArray(bookingData) 
        ? bookingData 
        : (bookingData?.bookingRequest || []);
      
      const enrollments = Array.isArray(enrollmentData)
        ? enrollmentData
        : (enrollmentData?.enrollmentRequest || []);

      setBookingRequests(bookings);
      setEnrollmentRequests(enrollments);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.response?.data?.message || err.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-red-600">
          Error: {error}
          <button 
            onClick={fetchData}
            className="ml-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Booking & Enrollment Requests</h1>
      
      {/* Booking Requests Section */}
      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">
          Booking Requests ({bookingRequests.length})
        </h2>
        {bookingRequests.length === 0 ? (
          <p className="text-gray-500">No booking requests found.</p>
        ) : (
          <div className="grid gap-4">
            {bookingRequests.map((request) => (
              <div key={request.id} className="border p-4 rounded-lg shadow bg-white">
                <p><strong>Name:</strong> {request.firstname} {request.lastname}</p>
                <p><strong>Email:</strong> {request.email}</p>
                <p><strong>Date:</strong> {request.date_booked}</p>
                <p><strong>Time:</strong> {request.time_booked}</p>
                <p><strong>Status:</strong> 
                  <span className={`ml-2 px-2 py-1 rounded text-sm ${
                    request.status === 'approved' ? 'bg-green-100 text-green-800' :
                    request.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {request.status}
                  </span>
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Enrollment Requests Section */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">
          Enrollment Requests ({enrollmentRequests.length})
        </h2>
        {enrollmentRequests.length === 0 ? (
          <p className="text-gray-500">No enrollment requests found.</p>
        ) : (
          <div className="grid gap-4">
            {enrollmentRequests.map((request) => (
              <div key={request.id} className="border p-4 rounded-lg shadow bg-white">
                <p><strong>Name:</strong> {request.firstname} {request.lastname}</p>
                <p><strong>Email:</strong> {request.email}</p>
                <p><strong>Course:</strong> {request.course?.title || 'N/A'}</p>
                <p><strong>Status:</strong> 
                  <span className={`ml-2 px-2 py-1 rounded text-sm ${
                    request.status === 'approved' ? 'bg-green-100 text-green-800' :
                    request.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {request.status}
                  </span>
                </p>
              </div>
            ))}
          </div>
        )}
      </section>                                        
    </div>
  );
}