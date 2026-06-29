import { useQuery } from '@tanstack/react-query';
import { surveyResponsesApi } from '../api/surveyResponses.api';
import { format } from 'date-fns';
import { FileText, Calendar, User } from 'lucide-react';

interface SurveyResponseListProps {
    leadId: string;
    onViewResponse: (responseId: string) => void;
}

export default function SurveyResponseList({ leadId, onViewResponse }: SurveyResponseListProps) {
    const { data: responses = [], isLoading } = useQuery({
        queryKey: ['survey-responses', leadId],
        queryFn: () => surveyResponsesApi.getByLead(leadId),
    });

    if (isLoading) {
        return (
            <div className="animate-pulse space-y-4">
                {[1, 2].map((i) => (
                    <div key={i} className="h-20 bg-gray-100 rounded-lg"></div>
                ))}
            </div>
        );
    }

    if (responses.length === 0) {
        return (
            <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                <FileText className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">No surveys conducted yet.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {responses.map((response) => (
                <div
                    key={response.id}
                    className="p-4 bg-white border border-gray-200 rounded-lg hover:border-primary-300 transition-colors cursor-pointer"
                    onClick={() => onViewResponse(response.id)}
                >
                    <div className="flex items-start justify-between">
                        <div>
                            <h4 className="font-medium text-gray-900">{response.survey_title || 'Untitled Survey'}</h4>
                            <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
                                <div className="flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    <span>{format(new Date(response.created_at), 'MMM d, yyyy')}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <User className="h-3 w-3" />
                                    <span>By User</span>
                                </div>
                            </div>
                        </div>
                        <button className="text-xs font-medium text-primary-600 hover:text-primary-700">
                            View Details
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
