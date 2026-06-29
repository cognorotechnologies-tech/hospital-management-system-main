import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { followUpsApi } from '../api/followUps.api';
import { X, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { FollowUp, FollowUpTaskType } from '../types/followUp';

interface CompleteFollowUpModalProps {
    followUp: FollowUp;
    onClose: () => void;
}

const OUTCOME_OPTIONS: Record<FollowUpTaskType, string[]> = {
    call: ['Connected', 'No Answer', 'Left Voicemail', 'Wrong Number', 'Busy', 'Scheduled Meeting'],
    email: ['Sent', 'Replied', 'Bounced', 'Opened', 'Clicked'],
    meeting: ['Held', 'Rescheduled', 'No Show', 'Cancelled', 'Follow-up Needed'],
    todo: ['Done', 'Partially Done', 'Deferred', 'Cancelled'],
};

export default function CompleteFollowUpModal({ followUp, onClose }: CompleteFollowUpModalProps) {
    const queryClient = useQueryClient();
    const [outcome, setOutcome] = useState('');
    const [notes, setNotes] = useState('');

    const completeMutation = useMutation({
        mutationFn: (data: { id: string; outcome: string; outcome_notes: string }) =>
            followUpsApi.markCompleted(data.id, data.outcome, data.outcome_notes),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['follow-ups'] });
            toast.success('Follow-up completed successfully');
            onClose();
        },
        onError: () => {
            toast.error('Failed to complete follow-up');
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!outcome) {
            toast.error('Please select an outcome');
            return;
        }
        completeMutation.mutate({
            id: followUp.id,
            outcome,
            outcome_notes: notes,
        });
    };

    const options = OUTCOME_OPTIONS[followUp.task_type] || OUTCOME_OPTIONS.todo;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full shadow-xl">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <CheckCircle2 className="h-6 w-6 text-success-600" />
                        Complete Task
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 mb-4">
                        <p className="text-sm font-medium text-gray-900">{followUp.title}</p>
                        <p className="text-xs text-gray-500 capitalize mt-1">
                            Type: {followUp.task_type} • Due: {new Date(followUp.due_date).toLocaleDateString()}
                        </p>
                    </div>

                    <div>
                        <label className="label">Outcome *</label>
                        <div className="grid grid-cols-2 gap-2 mt-2">
                            {options.map((opt) => (
                                <button
                                    key={opt}
                                    type="button"
                                    onClick={() => setOutcome(opt)}
                                    className={`px-3 py-2 text-sm font-medium rounded-lg border transition-colors text-left ${outcome === opt
                                            ? 'bg-primary-50 border-primary-500 text-primary-700 ring-1 ring-primary-500'
                                            : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300'
                                        }`}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="label">Notes</label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="input"
                            rows={3}
                            placeholder="How did it go? Any next steps?"
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={onClose} className="btn btn-secondary">
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={completeMutation.isPending}
                            className="btn btn-primary"
                        >
                            {completeMutation.isPending ? 'Saving...' : 'Complete Task'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
