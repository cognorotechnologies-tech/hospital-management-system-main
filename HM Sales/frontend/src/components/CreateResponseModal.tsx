import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { responseLibraryApi } from '../api/responseLibrary.api';
import { X } from 'lucide-react';
import { ResponseCategory } from '../types/response';
import toast from 'react-hot-toast';

interface CreateResponseModalProps {
    onClose: () => void;
}

export default function CreateResponseModal({ onClose }: CreateResponseModalProps) {
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState({
        category: 'objection' as ResponseCategory,
        scenario: '',
        response_text: '',
    });

    const createMutation = useMutation({
        mutationFn: responseLibraryApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['response-library'] });
            toast.success('Response created successfully');
            onClose();
        },
        onError: () => {
            toast.error('Failed to create response');
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        createMutation.mutate(formData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-900">Create Response</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="label">Category</label>
                        <select
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value as ResponseCategory })}
                            className="input"
                            required
                        >
                            <option value="objection">Objection</option>
                            <option value="product_question">Product Question</option>
                            <option value="feature_question">Feature Question</option>
                            <option value="pricing">Pricing</option>
                            <option value="next_steps">Next Steps</option>
                        </select>
                    </div>

                    <div>
                        <label className="label">Scenario</label>
                        <input
                            type="text"
                            value={formData.scenario}
                            onChange={(e) => setFormData({ ...formData, scenario: e.target.value })}
                            className="input"
                            placeholder="e.g., Too expensive"
                            required
                        />
                    </div>

                    <div>
                        <label className="label">Response</label>
                        <textarea
                            value={formData.response_text}
                            onChange={(e) => setFormData({ ...formData, response_text: e.target.value })}
                            className="input"
                            rows={8}
                            placeholder="Enter your pre-filled response here..."
                            required
                        />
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
                            {createMutation.isPending ? 'Creating...' : 'Create Response'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
