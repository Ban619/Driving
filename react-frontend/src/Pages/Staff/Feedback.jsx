import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  MessageSquare, 
  User, 
  Mail, 
  Calendar, 
  Star,
  Search,
  AlertCircle,
  Filter,
  Loader2
} from 'lucide-react';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { getStaffFeedbacks } from '@/lib/services/StaffServices/StaffApi';

function StaffFeedback() {
    const [feedbacks, setFeedbacks] = useState([]);
    const [filteredFeedbacks, setFilteredFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [ratingFilter, setRatingFilter] = useState('all');

    useEffect(() => {
        fetchFeedbacks();
    }, []);

    useEffect(() => {
        filterFeedbacks();
    }, [searchQuery, ratingFilter, feedbacks]);

    const fetchFeedbacks = async () => {
        try {
            setLoading(true);
            setError(null);
            
            const response = await getStaffFeedbacks();
            console.log('Staff Feedback response:', response);

            setFeedbacks(response?.feedbacks || response?.data || []);
            setFilteredFeedbacks(response?.feedbacks || response?.data || []);
        } catch (error) {
            console.error('Failed to fetch feedbacks', error);
            setError('Failed to load feedbacks. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const filterFeedbacks = () => {
        let filtered = [...feedbacks];

        // Filter by search query
        if (searchQuery) {
            filtered = filtered.filter(feedback => {
                const name = feedback.user_name || feedback.user?.name || '';
                const email = feedback.user_email || feedback.user?.email || '';
                const message = feedback.message || '';
                const searchLower = searchQuery.toLowerCase();
                
                return name.toLowerCase().includes(searchLower) ||
                       email.toLowerCase().includes(searchLower) ||
                       message.toLowerCase().includes(searchLower);
            });
        }

        // Filter by rating
        if (ratingFilter !== 'all') {
            filtered = filtered.filter(feedback => 
                feedback.rating === parseInt(ratingFilter)
            );
        }

        setFilteredFeedbacks(filtered);
    };

    const getRatingColor = (rating) => {
        if (rating >= 4) return 'text-green-600';
        if (rating >= 3) return 'text-yellow-600';
        return 'text-red-600';
    };

    const getRatingBadgeColor = (rating) => {
        if (rating >= 4) return 'bg-green-100 text-green-800 border-green-300';
        if (rating >= 3) return 'bg-yellow-100 text-yellow-800 border-yellow-300';
        return 'bg-red-100 text-red-800 border-red-300';
    };

    const formatDate = (dateString) => {
        try {
            return new Date(dateString).toLocaleDateString('en-US', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch {
            return 'Invalid Date';
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Student Feedback</h1>
                    <p className="text-gray-600 mt-1">View and manage student feedback submissions</p>
                </div>
                <Badge variant="secondary" className="text-lg px-4 py-2">
                    {filteredFeedbacks.length} Feedback{filteredFeedbacks.length !== 1 ? 's' : ''}
                </Badge>
            </div>

            {/* Filters Card */}
            <Card>
                <CardContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Search Box */}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <Input
                                type="text"
                                placeholder="Search by name, email, or message..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>

                        {/* Rating Filter Buttons */}
                        <div className="flex items-center space-x-2">
                            <Filter className="w-4 h-4 text-gray-500" />
                            <Button
                                variant={ratingFilter === 'all' ? 'default' : 'outline'}
                                onClick={() => setRatingFilter('all')}
                                size="sm"
                            >
                                All
                            </Button>
                            {[5, 4, 3, 2, 1].map((rating) => (
                                <Button
                                    key={rating}
                                    variant={ratingFilter === rating.toString() ? 'default' : 'outline'}
                                    onClick={() => setRatingFilter(rating.toString())}
                                    size="sm"
                                    className="flex items-center gap-1"
                                >
                                    {rating} <Star className="w-3 h-3 fill-current" />
                                </Button>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Error Alert */}
            {error && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                        {error}
                        <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={fetchFeedbacks}
                            className="ml-4"
                        >
                            Retry
                        </Button>
                    </AlertDescription>
                </Alert>
            )}

            {/* Feedback List */}
            {filteredFeedbacks.length === 0 ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600 text-lg">
                            {searchQuery || ratingFilter !== 'all' 
                                ? 'No feedback found matching your filters' 
                                : 'No feedback submissions yet'}
                        </p>
                        {(searchQuery || ratingFilter !== 'all') && (
                            <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => {
                                    setSearchQuery('');
                                    setRatingFilter('all');
                                }}
                                className="mt-4"
                            >
                                Clear Filters
                            </Button>
                        )}
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {filteredFeedbacks.map((feedback) => (
                        <Card key={feedback.id} className="hover:shadow-lg transition-shadow">
                            <CardHeader className="pb-3">
                                <div className="flex items-start justify-between">
                                    {/* User Info */}
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-primary/10 p-2 rounded-full">
                                            <User className="w-5 h-5 text-primary" />
                                        </div>
                                        <div>
                                            <CardTitle className="text-lg">
                                                {feedback.user_name || feedback.user?.name || 'Anonymous'}
                                            </CardTitle>
                                            <div className="flex items-center space-x-2 text-sm text-gray-500 mt-1">
                                                <Mail className="w-4 h-4" />
                                                <span>{feedback.user_email || feedback.user?.email || 'No email'}</span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {/* Rating Badge */}
                                    <Badge className={'border-2 px-3 py-1 ' + getRatingBadgeColor(feedback.rating || 0)}>
                                        <div className="flex items-center gap-1">
                                            {[...Array(5)].map((_, i) => (
                                                <Star
                                                    key={i}
                                                    className={'w-4 h-4 ' + 
                                                        (i < (feedback.rating || 0)
                                                            ? 'fill-current'
                                                            : 'stroke-current fill-transparent') + 
                                                        ' ' + getRatingColor(feedback.rating || 0)
                                                    }
                                                />
                                            ))}
                                        </div>
                                    </Badge>
                                </div>
                            </CardHeader>

                            <CardContent>
                                <div className="space-y-3">
                                    {/* Message */}
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <div className="flex items-start space-x-2">
                                            <MessageSquare className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                                            <p className="text-gray-700 leading-relaxed">
                                                {feedback.message || 'No message provided'}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Date */}
                                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                                        <Calendar className="w-4 h-4" />
                                        <span>Submitted: {formatDate(feedback.created_at)}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Summary Stats */}
            {feedbacks.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Feedback Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                            {[5, 4, 3, 2, 1].map((rating) => {
                                const count = feedbacks.filter(f => f.rating === rating).length;
                                const percentage = feedbacks.length > 0 
                                    ? ((count / feedbacks.length) * 100).toFixed(1) 
                                    : 0;
                                
                                return (
                                    <div key={rating} className="text-center p-3 bg-gray-50 rounded-lg">
                                        <div className="flex items-center justify-center gap-1 mb-1">
                                            <span className="font-bold text-lg">{rating}</span>
                                            <Star className={'w-4 h-4 fill-current ' + getRatingColor(rating)} />
                                        </div>
                                        <p className="text-2xl font-bold text-gray-900">{count}</p>
                                        <p className="text-xs text-gray-500">{percentage}%</p>
                                    </div>
                                );
                            })}
                        </div>
                        
                        {/* Average Rating */}
                        <div className="mt-4 p-4 bg-primary/5 rounded-lg text-center">
                            <p className="text-sm text-gray-600 mb-1">Average Rating</p>
                            <div className="flex items-center justify-center gap-2">
                                <span className="text-3xl font-bold text-primary">
                                    {feedbacks.length > 0 
                                        ? (feedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / feedbacks.length).toFixed(1)
                                        : '0.0'
                                    }
                                </span>
                                <Star className="w-6 h-6 fill-current text-primary" />
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                                Based on {feedbacks.length} review{feedbacks.length !== 1 ? 's' : ''}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

export default StaffFeedback;
