// src/Pages/Instructor/InstructorMain.jsx
import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
    CalendarCheck, 
    FileText, 
    UserCheck, 
    Clock, 
    CheckCircle, 
    Users,
    Trophy,
    Car,
    MessageSquare,
    GraduationCap,
    TrendingUp,
    Loader2,
    Star,
    BookOpen
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
    getDashboardStats,
    getTDCPassedStudents,
    getExamScores,
    getApprovedPracticalDriving,
    getStudentProgress,
    getEnrolledLearners,
    getFeedbacks
} from "@/lib/services/InstructorServices/InstructorServices";

function InstructorMain() {
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const location = useLocation();
    const navigate = useNavigate();
    
    // Data states
    const [stats, setStats] = useState({
        tdc_passed: 0,
        practical_students: 0,
        learners_enrolled: 0,
        total_feedbacks: 0,
        total_students: 0
    });
    const [tdcPassed, setTdcPassed] = useState([]);
    const [examScores, setExamScores] = useState([]);
    const [practicalDriving, setPracticalDriving] = useState([]);
    const [studentProgress, setStudentProgress] = useState([]);
    const [learners, setLearners] = useState([]);
    const [feedbacks, setFeedbacks] = useState([]);
    const [showTdcModal, setShowTdcModal] = useState(false);
    const [showPracticalModal, setShowPracticalModal] = useState(false);

    useEffect(() => {
        fetchAllData();
    }, []);

    // Keep active tab in sync with route
    useEffect(() => {
        const pathname = location.pathname.toLowerCase();
        if (pathname.includes('exam-scores')) return setActiveTab('examScores');
        if (pathname.includes('student-progress')) return setActiveTab('progress');
        if (pathname.includes('practical-driving')) return setActiveTab('practical');
        if (pathname.includes('tdc-passed')) return setActiveTab('overview');
        if (pathname.includes('learners')) return setActiveTab('learners');
        if (pathname.includes('feedbacks')) return setActiveTab('feedbacks');
        // default
        setActiveTab('overview');
    }, [location.pathname]);

    const fetchAllData = async () => {
        try {
            setLoading(true);
            // Fetch dashboard stats first (lightweight)
            try {
                const statsData = await getDashboardStats();
                setStats(statsData);
            } catch (err) {
                console.error('Dashboard Stats Error:', err);
            }

            // Fetch smaller groups in sequence to avoid overloading backend
            try {
                const [tdcData, scoresData, learnersData] = await Promise.all([
                    getTDCPassedStudents(),
                    getExamScores(),
                    getEnrolledLearners(),
                ]);
                setTdcPassed(tdcData);
                setExamScores(scoresData);
                setLearners(learnersData);
            } catch (err) {
                console.error('Error fetching basic lists:', err);
            }

            try {
                const [practicalData, progressData, feedbacksData] = await Promise.all([
                    getApprovedPracticalDriving(),
                    getStudentProgress(),
                    getFeedbacks(),
                ]);
                setPracticalDriving(practicalData);
                setStudentProgress(progressData);
                setFeedbacks(feedbacksData);
            } catch (err) {
                console.error('Error fetching remaining data:', err);
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    // Progress Bar Component
    const ProgressBar = ({ percentage }) => (
        <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div 
                className={`h-2.5 rounded-full transition-all duration-500 ${
                    percentage === 100 ? 'bg-green-500' : 
                    percentage >= 50 ? 'bg-blue-500' : 
                    percentage > 0 ? 'bg-yellow-500' : 'bg-gray-300'
                }`}
                style={{ width: `${percentage}%` }}
            />
        </div>
    );

    // Status Badge Component
    const StatusBadge = ({ status }) => {
        const getStatusStyle = () => {
            switch (status?.toLowerCase()) {
                case 'completed':
                case 'passed':
                    return 'bg-green-100 text-green-800';
                case 'in progress':
                    return 'bg-yellow-100 text-yellow-800';
                case 'approved':
                    return 'bg-blue-100 text-blue-800';
                case 'not started':
                    return 'bg-gray-100 text-gray-800';
                default:
                    return 'bg-gray-100 text-gray-800';
            }
        };

        return (
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusStyle()}`}>
                {status}
            </span>
        );
    };

    // Format date helper
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto" />
                    <p className="mt-4 text-gray-500">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            {/* Page Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Instructor Dashboard</h1>
                <p className="text-gray-500 mt-1">Monitor student progress and manage your classes</p>
            </div>

            {/* Stats Cards */}
            <div className="mx-auto max-w-6xl">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 justify-center">
                <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0 shadow-lg">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Trophy className="w-5 h-5" /> TDC Passed
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold">{stats.tdc_passed}</p>
                        <p className="text-green-100 text-sm mt-1">Students completed TDC</p>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Car className="w-5 h-5" /> Practical Students
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold">{stats.practical_students}</p>
                        <p className="text-blue-100 text-sm mt-1">Enrolled in PDC/MDC</p>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-lg">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Users className="w-5 h-5" /> Enrolled Learners
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold">{stats.learners_enrolled}</p>
                        <p className="text-purple-100 text-sm mt-1">Active TDC learners</p>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0 shadow-lg">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <MessageSquare className="w-5 h-5" /> Feedbacks
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold">{stats.total_feedbacks}</p>
                        <p className="text-orange-100 text-sm mt-1">Student reviews</p>
                    </CardContent>
                </Card>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap gap-2 border-b pb-4">
                {[
                    { id: 'overview', label: 'Overview', icon: TrendingUp, route: '' },
                    { id: 'examScores', label: 'Exam Scores', icon: FileText, route: 'exam-scores' },
                    { id: 'practical', label: 'Practical Driving', icon: Car, route: 'practical-driving' },
                    { id: 'progress', label: 'Student Progress', icon: UserCheck, route: 'student-progress' },
                    { id: 'learners', label: 'Learners', icon: BookOpen, route: 'learners' },
                    { id: 'feedbacks', label: 'Feedbacks', icon: MessageSquare, route: 'feedbacks' },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => {
                            // update both UI state and route so URL reflects selected tab
                            setActiveTab(tab.id);
                            // navigate only if route is different
                            const base = '/L&SInstructors';
                            const target = tab.route ? `${base}/${tab.route}` : `${base}`;
                            if (location.pathname !== target) navigate(target);
                        }}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                            activeTab === tab.id
                                ? 'bg-blue-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        <tab.icon className="w-4 h-4" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="space-y-6">
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* TDC Passed - hidden list, opened via modal */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <Trophy className="w-6 h-6 text-green-600" /> 
                                    TDC Passed
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col items-center justify-center py-8">
                                <p className="text-gray-500 mb-4">TDC passed students are available in the modal.</p>
                                <button onClick={() => setShowTdcModal(true)} className="px-4 py-2 bg-blue-600 text-white rounded-md">View TDC Passed</button>
                            </CardContent>
                        </Card>

                        {/* Practical Schedules - hidden list, opened via modal */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <CalendarCheck className="w-6 h-6 text-blue-600" /> 
                                    Upcoming Practical Schedules
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col items-center justify-center py-8">
                                <p className="text-gray-500 mb-4">Upcoming practical schedules are available in the modal.</p>
                                <button onClick={() => setShowPracticalModal(true)} className="px-4 py-2 bg-blue-600 text-white rounded-md">View Schedules</button>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* TDC Passed Modal */}
                <Dialog open={showTdcModal} onOpenChange={setShowTdcModal}>
                    <DialogContent className="max-w-3xl transition-opacity duration-300">
                        <DialogHeader>
                            <DialogTitle>TDC Passed Students</DialogTitle>
                        </DialogHeader>
                        <div className="p-4">
                            {tdcPassed.length > 0 ? (
                                <div className="space-y-3">
                                    {tdcPassed.map((student, index) => (
                                        <div key={student.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                                                    <span className="text-green-600 font-semibold text-sm">{index + 1}</span>
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-800">{student.name}</p>
                                                    <p className="text-xs text-gray-500">{student.email}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-green-600">{student.total_score}</p>
                                                <p className="text-xs text-gray-400">Total Score</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500 text-center py-4">No students have passed TDC yet.</p>
                            )}
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Practical Schedules Modal */}
                <Dialog open={showPracticalModal} onOpenChange={setShowPracticalModal}>
                    <DialogContent className="max-w-3xl transition-opacity duration-300">
                        <DialogHeader>
                            <DialogTitle>Upcoming Practical Schedules</DialogTitle>
                        </DialogHeader>
                        <div className="p-4">
                            {practicalDriving.length > 0 ? (
                                <ul className="space-y-3">
                                    {practicalDriving.map((schedule) => (
                                        <li key={schedule.id} className="p-4 bg-gray-50 rounded-lg flex justify-between items-center">
                                            <div>
                                                <p className="font-medium text-gray-800">{schedule.name}</p>
                                                <p className="text-sm text-gray-500">{schedule.course_name}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-medium text-blue-600">
                                                    {formatDate(schedule.schedule_date)}
                                                </p>
                                                <p className="text-xs text-gray-500 flex items-center justify-end gap-1">
                                                    <Clock className="w-3 h-3" /> {schedule.schedule_time}
                                                </p>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-gray-500 text-center py-4">No upcoming schedules.</p>
                            )}
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Exam Scores Tab */}
                {activeTab === 'examScores' && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-xl flex items-center gap-2">
                                <FileText className="w-6 h-6 text-blue-600" /> Exam Scores
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Student Name</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead className="text-center">Session 1</TableHead>
                                        <TableHead className="text-center">Session 2</TableHead>
                                        <TableHead className="text-center">Total Score</TableHead>
                                        <TableHead className="text-center">Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {examScores.length > 0 ? (
                                        examScores.map((student) => (
                                            <TableRow key={student.id}>
                                                <TableCell className="font-medium">{student.name}</TableCell>
                                                <TableCell className="text-gray-500">{student.email}</TableCell>
                                                <TableCell className="text-center">{student.session_one_score}</TableCell>
                                                <TableCell className="text-center">{student.session_two_score}</TableCell>
                                                <TableCell className="text-center font-bold">{student.total_score}</TableCell>
                                                <TableCell className="text-center">
                                                    <StatusBadge status={student.status} />
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                                                No exam scores available.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )}

                {/* Practical Driving Tab */}
                {activeTab === 'practical' && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-xl flex items-center gap-2">
                                <Car className="w-6 h-6 text-green-600" /> Approved Practical Driving Enrollments
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Student Name</TableHead>
                                        <TableHead>Contact</TableHead>
                                        <TableHead>Course</TableHead>
                                        <TableHead>Schedule Date</TableHead>
                                        <TableHead>Time</TableHead>
                                        <TableHead className="text-center">Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {practicalDriving.length > 0 ? (
                                        practicalDriving.map((enrollment) => (
                                            <TableRow key={enrollment.id}>
                                                <TableCell className="font-medium">{enrollment.name}</TableCell>
                                                <TableCell>
                                                    <div>
                                                        <p className="text-sm">{enrollment.email}</p>
                                                        <p className="text-xs text-gray-500">{enrollment.phone}</p>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                                                        {enrollment.course_type}
                                                    </span>
                                                </TableCell>
                                                <TableCell>{formatDate(enrollment.schedule_date)}</TableCell>
                                                <TableCell>{enrollment.schedule_time}</TableCell>
                                                <TableCell className="text-center">
                                                    <StatusBadge status={enrollment.status} />
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                                                No approved practical driving enrollments.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )}

                {/* Student Progress Tab */}
                {activeTab === 'progress' && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-xl flex items-center gap-2">
                                <UserCheck className="w-6 h-6 text-purple-600" /> Student Progress
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Student Name</TableHead>
                                        <TableHead>Session 1</TableHead>
                                        <TableHead>Session 2</TableHead>
                                        <TableHead>Total Score</TableHead>
                                        <TableHead>Progress</TableHead>
                                        <TableHead className="text-center">Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {studentProgress.length > 0 ? (
                                        studentProgress.map((student) => (
                                            <TableRow key={student.id}>
                                                <TableCell>
                                                    <div>
                                                        <p className="font-medium">{student.name}</p>
                                                        <p className="text-xs text-gray-500">{student.email}</p>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <StatusBadge status={student.session_one_status} />
                                                </TableCell>
                                                <TableCell>
                                                    <StatusBadge status={student.session_two_status} />
                                                </TableCell>
                                                <TableCell className="font-bold">{student.total_score}</TableCell>
                                                <TableCell className="w-40">
                                                    <div className="space-y-1">
                                                        <ProgressBar percentage={student.progress_percentage} />
                                                        <p className="text-xs text-gray-500 text-right">{student.progress_percentage}%</p>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <StatusBadge status={student.overall_status} />
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                                                No student progress data available.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )}

                {/* Learners Tab */}
                {activeTab === 'learners' && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-xl flex items-center gap-2">
                                <BookOpen className="w-6 h-6 text-indigo-600" /> Enrolled Learners
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Student Name</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead>Phone</TableHead>
                                        <TableHead>Course</TableHead>
                                        <TableHead>Enrolled Date</TableHead>
                                        <TableHead className="text-center">Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {learners.length > 0 ? (
                                        learners.map((learner) => (
                                            <TableRow key={learner.id}>
                                                <TableCell className="font-medium">{learner.name}</TableCell>
                                                <TableCell className="text-gray-500">{learner.email}</TableCell>
                                                <TableCell>{learner.phone}</TableCell>
                                                <TableCell>
                                                    <span className="px-2 py-1 bg-indigo-100 text-indigo-800 rounded text-xs font-medium">
                                                        {learner.course_type}
                                                    </span>
                                                </TableCell>
                                                <TableCell>{formatDate(learner.enrolled_at)}</TableCell>
                                                <TableCell className="text-center">
                                                    <StatusBadge status={learner.status} />
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                                                No enrolled learners found.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )}

                {/* Feedbacks Tab - Card Design */}
                {activeTab === 'feedbacks' && (
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <MessageSquare className="w-6 h-6 text-orange-600" /> Student Feedbacks
                        </h2>
                        {feedbacks.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {feedbacks.map((feedback) => (
                                    <Card key={feedback.id} className="hover:shadow-lg transition-shadow duration-300">
                                        <CardHeader className="pb-2">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                                                    {feedback.user_name?.charAt(0)?.toUpperCase() || 'A'}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-800">{feedback.user_name}</p>
                                                    <p className="text-xs text-gray-500">{feedback.user_email}</p>
                                                </div>
                                            </div>
                                        </CardHeader>
                                        <CardContent>
                                            <h3 className="font-medium text-gray-800 mb-2">{feedback.title}</h3>
                                            <p className="text-gray-600 text-sm line-clamp-3">{feedback.message}</p>
                                            <div className="mt-4 pt-3 border-t flex justify-between items-center">
                                                <p className="text-xs text-gray-400">
                                                    {formatDate(feedback.created_at)}
                                                </p>
                                                <div className="flex items-center gap-1">
                                                    {[1, 2, 3, 4, 5].map((star) => (
                                                        <Star 
                                                            key={star} 
                                                            className="w-4 h-4 text-yellow-400 fill-yellow-400" 
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        ) : (
                            <Card>
                                <CardContent className="text-center py-12">
                                    <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                    <p className="text-gray-500">No feedbacks yet.</p>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default InstructorMain;