import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { meetingsApi, Meeting } from '../api/meetings.api';
import { Plus, Video, MapPin, Phone, Calendar, Clock, ExternalLink, Trash2, CheckCircle } from 'lucide-react';
import { format, isPast, isToday, isTomorrow, parseISO } from 'date-fns';
import toast from 'react-hot-toast';
import ScheduleMeetingModal from '../components/ScheduleMeetingModal';

export default function Meetings() {
    const queryClient = useQueryClient();
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [statusFilter, setStatusFilter] = useState<string>('all');

    const { data: meetings = [], isLoading } = useQuery({
        queryKey: ['meetings', statusFilter],
        queryFn: () => {
            const filters = statusFilter !== 'all' ? { status: statusFilter } : undefined;
            return meetingsApi.getAll(filters);
        },
    });

    const completeMutation = useMutation({
        mutationFn: (id: string) => meetingsApi.complete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['meetings'] });
            toast.success('Meeting marked as completed');
        },
        onError: () => {
            toast.error('Failed to complete meeting');
        },
    });

    const cancelMutation = useMutation({
        mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
            meetingsApi.cancel(id, reason),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['meetings'] });
            toast.success('Meeting cancelled');
        },
        onError: () => {
            toast.error('Failed to cancel meeting');
        },
    });

    const deleteMutation = useMutation({
        mutationFn: meetingsApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['meetings'] });
            toast.success('Meeting deleted');
        },
        onError: () => {
            toast.error('Failed to delete meeting');
        },
    });

    const getLocationIcon = (meeting: Meeting) => {
        switch (meeting.location_type) {
            case 'virtual':
                return <Video className="h-4 w-4" />;
            case 'in-person':
                return <MapPin className="h-4 w-4" />;
            case 'phone':
                return <Phone className="h-4 w-4" />;
            default:
                return <Calendar className="h-4 w-4" />;
        }
    };

    const getStatusColor = (meeting: Meeting) => {
        if (meeting.status === 'completed') return 'bg-green-100 text-green-800';
        if (meeting.status === 'cancelled') return 'bg-gray-100 text-gray-800';
        if (isPast(parseISO(meeting.start_time))) return 'bg-red-100 text-red-800';
        if (isToday(parseISO(meeting.start_time))) return 'bg-yellow-100 text-yellow-800';
        return 'bg-blue-100 text-blue-800';
    };

    const getStatusText = (meeting: Meeting) => {
        if (meeting.status === 'completed') return 'Completed';
        if (meeting.status === 'cancelled') return 'Cancelled';
        if (isPast(parseISO(meeting.start_time)) && meeting.status === 'scheduled') return 'Overdue';
        if (isToday(parseISO(meeting.start_time))) return 'Today';
        if (isTomorrow(parseISO(meeting.start_time))) return 'Tomorrow';
        return 'Upcoming';
    };

    const formatMeetingTime = (meeting: Meeting) => {
        const start = parseISO(meeting.start_time);
        const end = parseISO(meeting.end_time);
        return `${format(start, 'MMM dd, yyyy • h:mm a')} - ${format(end, 'h:mm a')}`;
    };

    const scheduledMeetings = meetings.filter(m => m.status === 'scheduled');
    const upcomingToday = scheduledMeetings.filter(m => isToday(parseISO(m.start_time)));
    const upcomingThisWeek = scheduledMeetings.filter(m => {
        const meetingDate = parseISO(m.start_time);
        const today = new Date();
        const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
        return meetingDate >= today && meetingDate <= weekFromNow;
    });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Meetings</h1>
                    <p className="mt-1 text-sm text-gray-500">Schedule and manage your client meetings</p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="btn btn-primary inline-flex items-center gap-2"
                >
                    <Plus className="h-5 w-5" />
                    Schedule Meeting
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card bg-blue-50 border-blue-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-blue-600 font-medium">Today</p>
                            <p className="text-2xl font-bold text-blue-900 mt-1">{upcomingToday.length}</p>
                        </div>
                        <div className="p-3 bg-blue-100 rounded-full">
                            <Calendar className="h-6 w-6 text-blue-600" />
                        </div>
                    </div>
                </div>

                <div className="card bg-purple-50 border-purple-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-purple-600 font-medium">This Week</p>
                            <p className="text-2xl font-bold text-purple-900 mt-1">{upcomingThisWeek.length}</p>
                        </div>
                        <div className="p-3 bg-purple-100 rounded-full">
                            <Clock className="h-6 w-6 text-purple-600" />
                        </div>
                    </div>
                </div>

                <div className="card bg-green-50 border-green-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-green-600 font-medium">Total Scheduled</p>
                            <p className="text-2xl font-bold text-green-900 mt-1">{scheduledMeetings.length}</p>
                        </div>
                        <div className="p-3 bg-green-100 rounded-full">
                            <CheckCircle className="h-6 w-6 text-green-600" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-4">
                <label className="text-sm font-medium text-gray-700">Filter:</label>
                <div className="flex gap-2">
                    {['all', 'scheduled', 'completed', 'cancelled'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={`px-3 py-1.5 text-sm rounded-md transition-colors ${statusFilter === status
                                    ? 'bg-primary-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Meetings List */}
            <div className="card p-0 overflow-hidden">
                <div className="divide-y divide-gray-200">
                    {meetings.length === 0 ? (
                        <div className="text-center py-12">
                            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                            <p className="text-gray-500 mb-4">No meetings found</p>
                            <button
                                onClick={() => setIsCreateModalOpen(true)}
                                className="btn btn-primary inline-flex items-center gap-2"
                            >
                                <Plus className="h-5 w-5" />
                                Schedule Your First Meeting
                            </button>
                        </div>
                    ) : (
                        meetings.map((meeting) => (
                            <div
                                key={meeting.id}
                                className="p-4 hover:bg-gray-50 transition-colors"
                            >
                                <div className="flex items-start gap-4">
                                    {/* Icon */}
                                    <div className="pt-1 text-gray-400">
                                        {getLocationIcon(meeting)}
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-4 mb-2">
                                            <div className="flex-1">
                                                <h3 className="font-medium text-gray-900">
                                                    {meeting.title}
                                                </h3>
                                                <p className="text-sm text-gray-600 mt-1">
                                                    {meeting.lead_practice_name || meeting.lead_name}
                                                </p>
                                            </div>
                                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(meeting)}`}>
                                                {getStatusText(meeting)}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-4 text-sm text-gray-500 mb-2">
                                            <span className="flex items-center gap-1">
                                                <Clock className="h-4 w-4" />
                                                {formatMeetingTime(meeting)}
                                            </span>
                                            {meeting.location_type === 'in-person' && meeting.location_address && (
                                                <span className="flex items-center gap-1">
                                                    <MapPin className="h-4 w-4" />
                                                    {meeting.location_address}
                                                </span>
                                            )}
                                        </div>

                                        {meeting.description && (
                                            <p className="text-sm text-gray-600 mb-3">
                                                {meeting.description}
                                            </p>
                                        )}

                                        {/* Actions */}
                                        <div className="flex items-center gap-2">
                                            {meeting.location_type === 'virtual' && meeting.virtual_meeting_url && meeting.status === 'scheduled' && (
                                                <a
                                                    href={meeting.virtual_meeting_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-md transition-colors"
                                                >
                                                    <Video className="h-4 w-4" />
                                                    Join Meeting
                                                    <ExternalLink className="h-3 w-3" />
                                                </a>
                                            )}

                                            {meeting.status === 'scheduled' && (
                                                <>
                                                    <button
                                                        onClick={() => completeMutation.mutate(meeting.id)}
                                                        className="text-sm text-green-600 hover:text-green-700 font-medium"
                                                    >
                                                        Mark Complete
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            const reason = prompt('Cancellation reason (optional):');
                                                            if (reason !== null) {
                                                                cancelMutation.mutate({ id: meeting.id, reason });
                                                            }
                                                        }}
                                                        className="text-sm text-orange-600 hover:text-orange-700 font-medium"
                                                    >
                                                        Cancel
                                                    </button>
                                                </>
                                            )}

                                            <button
                                                onClick={() => {
                                                    if (confirm('Are you sure you want to delete this meeting?')) {
                                                        deleteMutation.mutate(meeting.id);
                                                    }
                                                }}
                                                className="ml-auto p-2 text-gray-400 hover:text-red-600 transition-colors"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Create Modal */}
            {isCreateModalOpen && (
                <ScheduleMeetingModal onClose={() => setIsCreateModalOpen(false)} />
            )}
        </div>
    );
}
