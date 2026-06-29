import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { surveysApi } from '../api/surveys.api';
import { Plus, Copy, Edit, Trash2, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function Surveys() {
    const queryClient = useQueryClient();

    const { data: surveys = [], isLoading } = useQuery({
        queryKey: ['surveys'],
        queryFn: surveysApi.getAll,
    });

    const deleteMutation = useMutation({
        mutationFn: surveysApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['surveys'] });
            toast.success('Survey deleted successfully');
        },
        onError: () => {
            toast.error('Failed to delete survey');
        },
    });

    const duplicateMutation = useMutation({
        mutationFn: surveysApi.duplicate,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['surveys'] });
            toast.success('Survey duplicated successfully');
        },
        onError: () => {
            toast.error('Failed to duplicate survey');
        },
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
                    <h1 className="text-2xl font-bold text-gray-900">Survey Builder</h1>
                    <p className="mt-1 text-sm text-gray-500">Create and manage client feedback surveys</p>
                </div>
                <Link to="/surveys/new" className="btn btn-primary inline-flex items-center gap-2">
                    <Plus className="h-5 w-5" />
                    New Survey
                </Link>
            </div>

            {/* Surveys Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {surveys.map((survey) => (
                    <div key={survey.id} className="card hover:shadow-lg transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                                <h3 className="text-lg font-semibold text-gray-900">{survey.title}</h3>
                                {survey.description && (
                                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">{survey.description}</p>
                                )}
                            </div>
                            {survey.is_template && (
                                <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded-full">
                                    Template
                                </span>
                            )}
                        </div>

                        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                            <span>{survey.questions.length} questions</span>
                            <span>•</span>
                            <span>{new Date(survey.created_at).toLocaleDateString()}</span>
                        </div>

                        <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
                            <Link
                                to={`/surveys/${survey.id}`}
                                className="flex-1 btn btn-secondary text-sm inline-flex items-center justify-center gap-2"
                            >
                                <Edit className="h-4 w-4" />
                                Edit
                            </Link>
                            <button
                                onClick={() => duplicateMutation.mutate(survey.id)}
                                className="p-2 text-gray-400 hover:text-primary-600 transition-colors"
                                title="Duplicate"
                            >
                                <Copy className="h-5 w-5" />
                            </button>
                            <button
                                onClick={() => {
                                    if (confirm('Are you sure you want to delete this survey?')) {
                                        deleteMutation.mutate(survey.id);
                                    }
                                }}
                                className="p-2 text-gray-400 hover:text-danger-600 transition-colors"
                                title="Delete"
                            >
                                <Trash2 className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                ))}

                {surveys.length === 0 && (
                    <div className="col-span-full text-center py-12 card">
                        <p className="text-gray-500 mb-4">No surveys yet</p>
                        <Link to="/surveys/new" className="btn btn-primary inline-flex items-center gap-2">
                            <Plus className="h-5 w-5" />
                            Create Your First Survey
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
