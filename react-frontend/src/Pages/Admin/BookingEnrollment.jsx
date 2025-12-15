import React, { useEffect, useState } from 'react';
import { 
  getBookingRequest, 
  approveBookingEnrollment, 
  rejectBookingEnrollment 
} from '@/lib/services/AdmnServices/AdminServices';

import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow
} from "@/components/ui/table";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import {
  Card, CardContent, CardHeader, CardTitle
} from "@/components/ui/card";

import {
  Eye, FileText, Download, X,
  ZoomIn, ZoomOut, RotateCw, Check
} from "lucide-react";

const BookingEnrollment = () => {
  const [enrollmentRequests, setEnrollmentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedItem, setSelectedItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [imageScale, setImageScale] = useState(1);
  const [rotation, setRotation] = useState(0);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    fetchEnrollmentRequests();
  }, []);

  useEffect(() => {
    if (!isImageModalOpen) {
      setImageScale(1);
      setRotation(0);
    }
  }, [isImageModalOpen]);

  const fetchEnrollmentRequests = async () => {
    try {
      const response = await getBookingRequest();
      setEnrollmentRequests(response?.bookingRequest || []);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching requests:", err);
      setError("Failed to fetch enrollment requests. Try again.");
      setLoading(false);
    }
  };

  const handleApproveEnrollment = async (id) => {
    try {
      await approveBookingEnrollment(id);
      fetchEnrollmentRequests();
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRejectEnrollment = async (id) => {
    try {
      await rejectBookingEnrollment(id);
      fetchEnrollmentRequests();
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleViewFiles = (item) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const formatDateTime = (dateString) => {
    try {
      return new Date(dateString).toLocaleString();
    } catch {
      return "Invalid Date";
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return "N/A";
    const hour = parseInt(timeString.split(":")[0]);
    if (hour >= 8 && hour <= 11) return timeString + " AM";
    if (hour >= 12 && hour <= 17) return timeString + " PM";
    return timeString;
  };

  const getFileExtension = (filename) => {
    if (!filename) return "";
    return filename.split(".").pop().toLowerCase();
  };
  
  const isImageFile = (filename) => {
    const ext = getFileExtension(filename);
    return ["jpg", "jpeg", "png", "gif", "webp"].includes(ext);
  };

  const getStatusColor = (status) => {
    const map = {
      pending: "bg-yellow-100 text-yellow-800",
      approved: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
    };
    return map[status?.toLowerCase()] || "bg-gray-100 text-gray-800";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin h-8 w-8 border-b-2 border-gray-900 rounded-full"></div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="w-full">
        <CardContent className="p-6 text-center text-red-500">
          <p>{error}</p>
          <Button onClick={fetchEnrollmentRequests} variant="outline" className="mt-4">
            <RotateCw className="h-4 w-4 mr-2" /> Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!enrollmentRequests.length) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-2xl">Booking Enrollment Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-gray-500">No enrollment requests found.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-2xl">Booking Enrollment Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead>First Name</TableHead>
                  <TableHead>Last Name</TableHead>
                  <TableHead>Middle Name</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Booking Date</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {enrollmentRequests.map((req) => (
                  <TableRow key={req.id}>
                    <TableCell>{req.firstname}</TableCell>
                    <TableCell>{req.lastname}</TableCell>
                    <TableCell>{req.middlename}</TableCell>
                    <TableCell>{req?.course?.title}</TableCell>
                    <TableCell>₱{req?.amount?.toLocaleString()}</TableCell>
                    <TableCell>{req.email}</TableCell>
                    <TableCell>{req.cellphone}</TableCell>
                    <TableCell>{req.date_booked}</TableCell>
                    <TableCell>{formatTime(req.time_booked)}</TableCell>
                    <TableCell>
                      <span className={"px-3 py-1 rounded-full text-xs " + getStatusColor(req.status)}>
                        {req.status}
                      </span>
                    </TableCell>

                    <TableCell>
                      <Button variant="ghost" size="sm" onClick={() => handleViewFiles(req)}>
                        <Eye className="h-4 w-4 mr-2" /> View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* MAIN MODAL */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Student Details: {selectedItem?.firstname} {selectedItem?.lastname}
            </DialogTitle>
          </DialogHeader>

          {selectedItem && (
            <div className="space-y-6 p-4">
              {/* Personal Info */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-lg mb-3">Personal Information</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-500">Name:</span>
                    <span className="ml-2 font-medium">
                      {selectedItem.firstname} {selectedItem.middlename} {selectedItem.lastname}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Email:</span>
                    <span className="ml-2 font-medium">{selectedItem.email}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Contact:</span>
                    <span className="ml-2 font-medium">{selectedItem.cellphone}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Address:</span>
                    <span className="ml-2 font-medium">{selectedItem.address || 'N/A'}</span>
                  </div>
                </div>
              </div>

              {/* Course Info */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-lg mb-3">Course Information</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-500">Course:</span>
                    <span className="ml-2 font-medium">{selectedItem?.course?.title}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Amount:</span>
                    <span className="ml-2 font-medium">₱{selectedItem.amount?.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Schedule Info */}
              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="font-semibold text-lg mb-3">Schedule</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-500">Date:</span>
                    <span className="ml-2 font-medium">{selectedItem.date_booked}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Time:</span>
                    <span className="ml-2 font-medium">{formatTime(selectedItem.time_booked)}</span>
                  </div>
                </div>
              </div>

              {/* Payment Proof */}
              {selectedItem.proof_image && (
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-lg mb-3">Payment Proof</h3>
                  <img
                    src={API_BASE_URL + "/storage/" + selectedItem.proof_image}
                    className="w-full max-w-md mx-auto rounded cursor-pointer"
                    onClick={() => setIsImageModalOpen(true)}
                    alt="Payment Proof"
                  />
                </div>
              )}

              {/* PSA Document */}
              {selectedItem.document_path && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-lg mb-3">Documents</h3>
                  <div className="border rounded-lg p-4">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-blue-500" />
                        <span>PSA Birth Certificate</span>
                      </div>
                      <div className="flex gap-2">
                        {isImageFile(selectedItem.document_path) && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(API_BASE_URL + "/storage/" + selectedItem.document_path)}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            View
                          </Button>
                        )}
                        <Button variant="outline" size="sm" asChild>
                          <a href={API_BASE_URL + "/storage/" + selectedItem.document_path} download>
                            <Download className="w-4 h-4 mr-2" />
                            Download
                          </a>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              {selectedItem.status === 'pending' && (
                <div className="flex justify-end gap-2 pt-4 border-t">
                  <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                    Close
                  </Button>
                  <Button variant="outline" onClick={() => handleRejectEnrollment(selectedItem.id)}>
                    <X className="h-4 w-4 mr-2" /> Reject
                  </Button>
                  <Button onClick={() => handleApproveEnrollment(selectedItem.id)}>
                    <Check className="h-4 w-4 mr-2" /> Approve
                  </Button>
                </div>
              )}

              {selectedItem.status !== 'pending' && (
                <div className="flex justify-end">
                  <Button onClick={() => setIsModalOpen(false)}>
                    Close
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* IMAGE ZOOM MODAL */}
      <Dialog open={isImageModalOpen} onOpenChange={setIsImageModalOpen}>
        <DialogContent className="max-w-[95vw] max-h-[95vh] flex justify-center items-center">
          {selectedItem?.proof_image && (
            <img
              src={API_BASE_URL + "/storage/" + selectedItem.proof_image}
              style={{
                transform: "scale(" + imageScale + ") rotate(" + rotation + "deg)",
                maxWidth: "100%",
                maxHeight: "100%"
              }}
              className="object-contain"
              alt="Payment Proof Zoomed"
            />
          )}

          <div className="absolute top-2 right-2 flex space-x-2">
            <Button variant="ghost" onClick={() => setImageScale(prev => Math.min(prev + 0.5, 3))}>
              <ZoomIn />
            </Button>
            <Button variant="ghost" onClick={() => setImageScale(prev => Math.max(prev - 0.5, 0.5))}>
              <ZoomOut />
            </Button>
            <Button variant="ghost" onClick={() => setRotation(prev => (prev + 90) % 360)}>
              <RotateCw />
            </Button>
            <Button variant="ghost" onClick={() => setIsImageModalOpen(false)}>
              <X />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default BookingEnrollment;