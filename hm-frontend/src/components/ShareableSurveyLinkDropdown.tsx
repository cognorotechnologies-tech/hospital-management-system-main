import { useQuery } from '@tanstack/react-query';
import { surveysApi } from '../api/surveys.api';
import { Copy, ExternalLink, CheckCircle } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface ShareableSurveyLinkDropdownProps {
    leadId: string;
    onClose: () => void;
}

export default function ShareableSurveyLinkDropdown({ leadId, onClose }: ShareableSurveyLinkDropdownProps) {
    const [copiedSurveyId, setCopiedSurveyId] = useState<string | null>(null);

    const { data: surveys = [], isLoading } = useQuery({
        queryKey: ['surveys'],
        queryFn: surveysApi.getAll,
    });

    const generateSurveyLink = (surveyId: string) => {
        // Generate shareable link with leadId pre-filled (matches TakeSurvey component)
        const baseUrl = window.location.origin;
        return `${baseUrl}/surveys/${surveyId}/take?leadId=${leadId}`;
    };

    const copySurveyLink = async (surveyId: string, surveyTitle: string) => {
        const link = generateSurveyLink(surveyId);
        try {
            await navigator.clipboard.writeText(link);
            setCopiedSurveyId(surveyId);
            toast.success(
                <div className="text-sm">
                    <p className="font-medium">Survey link copied!</p>
                    <p className="text-xs text-gray-600 mt-1">Send to field agents via email/WhatsApp</p>
                </div>,
                { duration: 3000 }
            );
            setTimeout(() => setCopiedSurveyId(null), 3000);
        } catch (error) {
            toast.error('Failed to copy link');
        }
    };

    const openSurveyLink = (surveyId: string) => {
        const link = generateSurveyLink(surveyId);
        window.open(link, '_blank');
    };

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 z-10"
                onClick={onClose}
            />

            {/* Dropdown */}
            <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-xl border border-gray-200 z-20">
                <div className="p-4 border-b border-gray-200">
                    <h3 className="font-semibold text-gray-900">Generate Shareable Survey Link</h3>
                    <p className="text-xs text-gray-500 mt-1">
                        Send these links to field agents to collect info from this lead
                    </p>
                </div>

                {isLoading ? (
                    <div className="p-8 text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                    </div>
                ) : surveys.length === 0 ? (
                    <div className="p-8 text-center">
                        <p className="text-sm text-gray-500">No surveys available</p>
                        <p className="text-xs text-gray-400 mt-1">Create a survey first</p>
                    </div>
                ) : (
                    <div className="max-h-96 overflow-y-auto">
                        {surveys.map((survey) => (
                            <div
                                key={survey.id}
                                className="p-3 border-b border-gray-100 hover:bg-gray-50 transition-colors"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-sm font-medium text-gray-900 truncate">
                                            {survey.title}
                                        </h4>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            {survey.questions.length} questions
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <button
                                            onClick={() => copySurveyLink(survey.id, survey.title)}
                                            className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors"
                                            title="Copy link"
                                        >
                                            {copiedSurveyId === survey.id ? (
                                                <CheckCircle className="h-4 w-4 text-green-600" />
                                            ) : (
                                                <Copy className="h-4 w-4" />
                                            )}
                                        </button>
                                        <button
                                            onClick={() => openSurveyLink(survey.id)}
                                            className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors"
                                            title="Open in new tab"
                                        >
                                            <ExternalLink className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="p-3 bg-blue-50 border-t border-blue-200 text-xs text-blue-800">
                    <p className="font-medium">✅ No Login Required</p>
                    <p className="mt-0.5">Field agents can fill surveys directly. Responses auto-link to this lead!</p>
                </div>
            </div>
        </>
    );
}
