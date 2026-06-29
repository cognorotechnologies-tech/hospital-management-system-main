import { useQuery } from '@tanstack/react-query';
import apiClient from '../api/client';
import { meetingsApi } from '../api/meetings.api';
import { Phone, Mail, Users, TrendingUp, AlertCircle, CheckCircle2, Calendar, Video, ExternalLink } from 'lucide-react';
import { formatRelativeTime } from '../utils/dateUtils';
import { isToday, parseISO, format } from 'date-fns';
import AiInsightsWidget from '../components/dashboard/AiInsightsWidget';

interface DashboardStats {
    totalLeads: number;
    leadsByStage: { stage: string; count: string }[];
    activitiesByType: { type: string; count: string }[];
    estimatedPipelineValue: number;
}

export default function Dashboard() {
    const { data: stats, isLoading } = useQuery<DashboardStats>({
        queryKey: ['dashboard-stats'],
        queryFn: async () => {
            const response = await apiClient.get('/dashboard/stats');
            return response.data;
        },
    });

    const { data: followUps } = useQuery({
        queryKey: ['dashboard-followups'],
        queryFn: async () => {
            const response = await apiClient.get('/dashboard/follow-ups');
            return response.data;
        },
    });

    const { data: upcomingMeetings = [] } = useQuery({
        queryKey: ['dashboard-meetings'],
        queryFn: () => meetingsApi.getUpcoming(10),
    });

    const todaysMeetings = upcomingMeetings.filter(m => isToday(parseISO(m.start_time)));

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    const activityCounts = stats?.activitiesByType.reduce((acc, item) => {
        acc[item.type] = parseInt(item.count);
        return acc;
    }, {} as Record<string, number>) || {};

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                <p className="mt-1 text-sm text-gray-500">Overview of your sales activities</p>
            </div>

            {/* AI Insights Widget */}
            <AiInsightsWidget />

            {/* Stats Grid */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="card">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <Users className="h-8 w-8 text-primary-600" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                            <dl>
                                <dt className="text-sm font-medium text-gray-500 truncate">Total Leads</dt>
                                <dd className="text-2xl font-semibold text-gray-900">{stats?.totalLeads || 0}</dd>
                            </dl>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <Phone className="h-8 w-8 text-success-600" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                            <dl>
                                <dt className="text-sm font-medium text-gray-500 truncate">Calls This Month</dt>
                                <dd className="text-2xl font-semibold text-gray-900">{activityCounts.call || 0}</dd>
                            </dl>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <Mail className="h-8 w-8 text-warning-600" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                            <dl>
                                <dt className="text-sm font-medium text-gray-500 truncate">Emails Sent</dt>
                                <dd className="text-2xl font-semibold text-gray-900">{activityCounts.email || 0}</dd>
                            </dl>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <TrendingUp className="h-8 w-8 text-danger-600" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                            <dl>
                                <dt className="text-sm font-medium text-gray-500 truncate">Pipeline Value</dt>
                                <dd className="text-2xl font-semibold text-gray-900">
                                    ${(stats?.estimatedPipelineValue || 0).toLocaleString()}
                                </dd>
                            </dl>
                        </div>
                    </div>
                </div>
            </div>

            {/* Three Column Layout */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Pipeline by Stage */}
                <div className="card">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Leads by Stage</h3>
                    <div className="space-y-3">
                        {stats?.leadsByStage.map((item) => (
                            <div key={item.stage} className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">{item.stage}</span>
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                                    {item.count}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Today's Meetings */}
                <div className="card">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900">Today's Meetings</h3>
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {todaysMeetings.length}
                        </span>
                    </div>
                    <div className="space-y-3">
                        {todaysMeetings.length === 0 ? (
                            <div className="text-center py-4">
                                <Calendar className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                                <p className="text-sm text-gray-500">No meetings scheduled for today</p>
                            </div>
                        ) : (
                            todaysMeetings.slice(0, 5).map((meeting: any) => (
                                <div key={meeting.id} className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                                    <div className="flex items-start justify-between gap-2 mb-1">
                                        <h4 className="text-sm font-medium text-gray-900 truncate">
                                            {meeting.title}
                                        </h4>
                                        {meeting.location_type === 'virtual' && (
                                            <Video className="h-4 w-4 text-primary-600 flex-shrink-0" />
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-600 mb-2">
                                        {format(parseISO(meeting.start_time), 'h:mm a')} · {meeting.lead_practice_name || meeting.lead_name}
                                    </p>
                                    {meeting.location_type === 'virtual' && meeting.virtual_meeting_url && (
                                        <a
                                            href={meeting.virtual_meeting_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700"
                                        >
                                            <Video className="h-3 w-3" />
                                            Join Meeting
                                            <ExternalLink className="h-3 w-3" />
                                        </a>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Follow-up Reminders */}
                <div className="card">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Follow-up Reminders</h3>
                    <div className="space-y-3">
                        {followUps?.overdue && followUps.overdue.length > 0 && (
                            <div>
                                <div className="flex items-center gap-2 text-sm font-medium text-danger-600 mb-2">
                                    <AlertCircle className="h-4 w-4" />
                                    Overdue ({followUps.overdue.length})
                                </div>
                                {followUps.overdue.slice(0, 3).map((task: any) => (
                                    <div key={task.id} className="pl-6 text-sm py-1 border-l-2 border-danger-500">
                                        <div className="text-gray-900 font-medium">{task.title}</div>
                                        <div className="text-gray-500 text-xs">
                                            {task.lead_name} · Due {formatRelativeTime(task.due_date)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {followUps?.upcoming && followUps.upcoming.length > 0 && (
                            <div>
                                <div className="flex items-center gap-2 text-sm font-medium text-warning-600 mb-2">
                                    <CheckCircle2 className="h-4 w-4" />
                                    Upcoming ({followUps.upcoming.length})
                                </div>
                                {followUps.upcoming.slice(0, 3).map((task: any) => (
                                    <div key={task.id} className="pl-6 text-sm py-1 border-l-2 border-warning-500">
                                        <div className="text-gray-900 font-medium">{task.title}</div>
                                        <div className="text-gray-500 text-xs">
                                            {task.lead_name} · Due {formatRelativeTime(task.due_date)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {(!followUps?.overdue?.length && !followUps?.upcoming?.length) && (
                            <p className="text-sm text-gray-500">No follow-ups scheduled</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
