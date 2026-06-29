import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { meetingsApi, CreateMeetingDto } from '../api/meetings.api';
import { leadsApi } from '../api/leads.api';
import { X, Calendar, Clock, MapPin, Video, Phone, Users } from 'lucide-react';
import toast from 'react-hot-toast';

interface ScheduleMeetingModalProps {
    onClose: () => void;
    leadId?: string;
}

export default function ScheduleMeetingModal({ onClose, leadId }: ScheduleMeetingModalProps) {
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState<Partial<CreateMeetingDto>>({
        lead_id: leadId || '',
        title: '',
        description: '',
        agenda: '',
        start_time: '',
        end_time: '',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        location_type: 'virtual',
        location_address: '',
        virtual_meeting_url: '',
        virtual_meeting_platform: 'google-meet',
        attendees: []
    });

    const { data: leads = [] } = useQuery({
        queryKey: ['leads'],
        queryFn: () => leadsApi.getAll(),
    });

    const createMutation = useMutation({
        mutationFn: meetingsApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['meetings'] });
            toast.success('Meeting scheduled successfully!');
            onClose();
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.error || 'Failed to schedule meeting');
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Validation
        if (!formData.lead_id || !formData.title || !formData.start_time || !formData.end_time) {
            toast.error('Please fill in all required fields');
            return;
        }

        // Ensure end_time is after start_time
        if (new Date(formData.end_time) <= new Date(formData.start_time)) {
            toast.error('End time must be after start time');
            return;
        }

        createMutation.mutate(formData as CreateMeetingDto);
    };

    const handleChange = (field: keyof CreateMeetingDto, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    // Auto-calculate end time (1 hour after start by default)
    const handleStartTimeChange = (startTime: string) => {
        handleChange('start_time', startTime);
        if (!formData.end_time && startTime) {
            const start = new Date(startTime);
            const end = new Date(start.getTime() + 60 * 60 * 1000); // +1 hour
            handleChange('end_time', end.toISOString().slice(0, 16));
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-gray-900">Schedule Meeting</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X className="h-5 w-5 text-gray-500" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Lead Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Lead / Client *
                        </label>
                        <select
                            value={formData.lead_id}
                            onChange={(e) => handleChange('lead_id', e.target.value)}
                            className="input w-full"
                            required
                            disabled={!!leadId}
                        >
                            <option value="">Select a lead...</option>
                            {leads.map((lead) => (
                                <option key={lead.id} value={lead.id}>
                                    {lead.practice_name} - {lead.contact_person}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Meeting Title */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Meeting Title *
                        </label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => handleChange('title', e.target.value)}
                            placeholder="e.g., Product Demo, Follow-up Call"
                            className="input w-full"
                            required
                        />
                    </div>

                    {/* Date & Time */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                <Calendar className="h-4 w-4 inline mr-1" />
                                Start Date & Time *
                            </label>
                            <input
                                type="datetime-local"
                                value={formData.start_time?.slice(0, 16) || ''}
                                onChange={(e) => handleStartTimeChange(e.target.value)}
                                className="input w-full"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                <Clock className="h-4 w-4 inline mr-1" />
                                End Date & Time *
                            </label>
                            <input
                                type="datetime-local"
                                value={formData.end_time?.slice(0, 16) || ''}
                                onChange={(e) => handleChange('end_time', e.target.value)}
                                className="input w-full"
                                required
                            />
                        </div>
                    </div>

                    {/* Location Type */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Location Type *
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {[
                                { value: 'virtual', icon: Video, label: 'Virtual' },
                                { value: 'in-person', icon: MapPin, label: 'In Person' },
                                { value: 'phone', icon: Phone, label: 'Phone' },
                                { value: 'hybrid', icon: Users, label: 'Hybrid' },
                            ].map(({ value, icon: Icon, label }) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => handleChange('location_type', value)}
                                    className={`p-3 border rounded-lg transition-all ${formData.location_type === value
                                            ? 'border-primary-600 bg-primary-50 text-primary-700'
                                            : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                >
                                    <Icon className="h-5 w-5 mx-auto mb-1" />
                                    <div className="text-xs font-medium">{label}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Conditional Location Fields */}
                    {formData.location_type === 'virtual' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                <Video className="h-4 w-4 inline mr-1" />
                                Virtual Meeting Link (Optional)
                            </label>
                            <input
                                type="url"
                                value={formData.virtual_meeting_url || ''}
                                onChange={(e) => handleChange('virtual_meeting_url', e.target.value)}
                                placeholder="https://meet.google.com/xxx-xxxx-xxx or Zoom/Teams link"
                                className="input w-full"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                Create a meeting in Google Meet, Zoom, or Teams and paste the link here.
                            </p>
                        </div>
                    )}

                    {formData.location_type === 'in-person' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                <MapPin className="h-4 w-4 inline mr-1" />
                                Address
                            </label>
                            <input
                                type="text"
                                value={formData.location_address || ''}
                                onChange={(e) => handleChange('location_address', e.target.value)}
                                placeholder="Enter meeting location address"
                                className="input w-full"
                            />
                        </div>
                    )}

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Description
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => handleChange('description', e.target.value)}
                            placeholder="Brief description of the meeting..."
                            rows={2}
                            className="input w-full"
                        />
                    </div>

                    {/* Agenda */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Agenda
                        </label>
                        <textarea
                            value={formData.agenda}
                            onChange={(e) => handleChange('agenda', e.target.value)}
                            placeholder="Meeting agenda (optional)&#10;- Topic 1&#10;- Topic 2&#10;- Q&A"
                            rows={4}
                            className="input w-full"
                        />
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn btn-secondary"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={createMutation.isPending}
                            className="btn btn-primary"
                        >
                            {createMutation.isPending ? 'Scheduling...' : 'Schedule Meeting'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
