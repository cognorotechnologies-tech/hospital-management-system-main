import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { surveysApi } from '../api/surveys.api';
import { X, FileText, Loader2 } from 'lucide-react';

interface SelectSurveyModalProps {
    onClose: () => void;
    leadId: string;
}

export default function SelectSurveyModal({ onClose, leadId }: SelectSurveyModalProps) {
    const navigate = useNavigate();
    const { data: surveys = [], isLoading } = useQuery({
        queryKey: ['surveys'],
        queryFn: surveysApi.getAll,
    });

    const handleSelect = (surveyId: string) => {
        navigate(`/surveys/${surveyId}/take?leadId=${leadId}`);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-lg w-full max-h-[80vh] overflow-y-auto">
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-900">Select Survey</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <div className="p-6">
                    {isLoading ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
                        </div>
                    ) : surveys.length === 0 ? (
                        <p className="text-center text-gray-500 py-8">No survey templates available.</p>
                    ) : (
                        <div className="grid gap-4">
                            {surveys.map((survey) => (
                                <button
                                    key={survey.id}
                                    onClick={() => handleSelect(survey.id)}
                                    className="flex items-start gap-4 p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all text-left group"
                                >
                                    <div className="p-2 bg-gray-100 rounded-lg group-hover:bg-white transition-colors">
                                        <FileText className="h-6 w-6 text-gray-600 group-hover:text-primary-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900 group-hover:text-primary-700">
                                            {survey.title}
                                        </h3>
                                        {survey.description && (
                                            <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                                                {survey.description}
                                            </p>
                                        )}
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
