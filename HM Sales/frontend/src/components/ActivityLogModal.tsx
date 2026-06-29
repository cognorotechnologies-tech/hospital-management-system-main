import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { activitiesApi } from '../api/activities.api';
import { X } from 'lucide-react';
import { ActivityType } from '../types/activity';

interface ActivityLogModalProps {
    leadId: string;
    leadName: string;
    onClose: () => void;
    onSuccess: () => void;
    defaultType?: string;
}

export default function ActivityLogModal({ leadId, leadName, onClose, onSuccess, defaultType }: ActivityLogModalProps) {
    const [formData, setFormData] = useState({
        type: (defaultType as ActivityType) || 'call',
        subject: '',
        description: '',
        outcome: '',
        duration_minutes: '',
    });

    const createMutation = useMutation({
        mutationFn: activitiesApi.create,
        onSuccess: () => {
            onSuccess();
            onClose();
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        createMutation.mutate({
            lead_id: leadId,
            type: formData.type,
            subject: formData.subject,
            description: formData.description || undefined,
            outcome: formData.outcome || undefined,
            duration_minutes: formData.duration_minutes ? parseInt(formData.duration_minutes) : undefined,
            completed_at: new Date().toISOString(),
        });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Log Activity</h2>
                        <p className="text-sm text-gray-500">{leadName}</p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="label">Activity Type</label>
                        <select
                            value={formData.type}
                            onChange={(e) => setFormData({ ...formData, type: e.target.value as ActivityType })}
                            className="input"
                            required
                        >
                            <option value="call">Call</option>
                            <option value="email">Email</option>
                            <option value="meeting">Meeting</option>
                            <option value="demo">Demo</option>
                            <option value="proposal">Proposal</option>
                            <option value="note">Note</option>
                        </select>
                    </div>

                    <div>
                        <label className="label">Subject</label>
                        <input
                            type="text"
                            value={formData.subject}
                            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                            className="input"
                            placeholder="e.g., Follow-up call to discuss pricing"
                            required
                        />
                    </div>

                    <div>
                        <label className="label">Description</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="input"
                            rows={4}
                            placeholder="Detailed notes about the activity..."
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="label">Outcome</label>
                            <select
                                value={formData.outcome}
                                onChange={(e) => setFormData({ ...formData, outcome: e.target.value })}
                                className="input"
                            >
                                <option value="">Select outcome...</option>
                                <option value="Connected">Connected</option>
                                <option value="Voicemail">Voicemail Left</option>
                                <option value="No Answer">No Answer</option>
                                <option value="Interested">Interested</option>
                                <option value="Not Interested">Not Interested</option>
                                <option value="Callback Requested">Callback Requested</option>
                                <option value="Meeting Scheduled">Meeting Scheduled</option>
                            </select>
                        </div>

                        <div>
                            <label className="label">Duration (minutes)</label>
                            <input
                                type="number"
                                value={formData.duration_minutes}
                                onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value })}
                                className="input"
                                placeholder="15"
                                min="1"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                        <button type="button" onClick={onClose} className="btn btn-secondary">
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={createMutation.isPending}
                            className="btn btn-primary disabled:opacity-50"
                        >
                            {createMutation.isPending ? 'Saving...' : 'Log Activity'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
