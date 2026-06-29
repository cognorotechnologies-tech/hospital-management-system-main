import { useQuery } from '@tanstack/react-query';
import { surveyResponsesApi } from '../api/surveyResponses.api';
import { surveysApi } from '../api/surveys.api';
import { X, FileText, Calendar, User, Mail, Phone, CheckCircle, AlertCircle, Printer, Star } from 'lucide-react';
import { format } from 'date-fns';

interface SurveyResponseDetailModalProps {
    responseId: string;
    onClose: () => void;
}

export default function SurveyResponseDetailModal({ responseId, onClose }: SurveyResponseDetailModalProps) {
    const { data: response, isLoading: responseLoading } = useQuery({
        queryKey: ['survey-response', responseId],
        queryFn: () => surveyResponsesApi.getById(responseId),
    });

    const { data: survey, isLoading: surveyLoading } = useQuery({
        queryKey: ['survey', response?.survey_id],
        queryFn: () => surveysApi.getById(response!.survey_id),
        enabled: !!response?.survey_id,
    });

    const isLoading = responseLoading || surveyLoading;

    if (!responseId) return null;

    const renderAnswer = (question: any, answer: any) => {
        if (answer === undefined || answer === null || answer === '') {
            return (
                <span className="text-gray-400 italic flex items-center gap-2 text-sm">
                    <AlertCircle className="h-4 w-4" />
                    Skipped / No Answer
                </span>
            );
        }

        switch (question.question_type) {
            case 'yes_no':
                return (
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${String(answer).toLowerCase() === 'yes'
                            ? 'bg-green-100 text-green-800 border border-green-200'
                            : 'bg-red-100 text-red-800 border border-red-200'
                        }`}>
                        {answer}
                    </span>
                );
            case 'rating':
            case 'range':
                return (
                    <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                                key={star}
                                className={`h-5 w-5 ${star <= Number(answer) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`}
                            />
                        ))}
                        <span className="ml-2 text-gray-700 font-medium">({answer}/5)</span>
                    </div>
                );
            case 'checkbox':
            case 'multiple_choice':
                if (Array.isArray(answer)) {
                    return (
                        <div className="flex flex-wrap gap-2">
                            {answer.map((item: string, idx: number) => (
                                <span key={idx} className="bg-primary-50 text-primary-700 border border-primary-200 px-3 py-1 rounded-md text-sm">
                                    {item}
                                </span>
                            ))}
                        </div>
                    );
                }
                return <span className="text-gray-800">{String(answer)}</span>;
            default:
                return <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">{String(answer)}</p>;
        }
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 bg-gray-900 bg-opacity-75 transition-opacity backdrop-blur-sm" aria-hidden="true" onClick={onClose}></div>

                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

                <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center p-12 space-y-4">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                            <p className="text-gray-500 font-medium">Loading response details...</p>
                        </div>
                    ) : survey && response ? (
                        <>
                            {/* Header */}
                            <div className="bg-gradient-to-r from-primary-50 to-white px-6 py-5 border-b border-gray-100 flex items-start justify-between">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="bg-primary-100 text-primary-700 text-xs px-2 py-0.5 rounded uppercase font-bold tracking-wide">Survey Response</span>
                                        <span className="text-gray-400 text-xs">•</span>
                                        <span className="text-gray-500 text-xs font-mono">{response.id.substring(0, 8)}</span>
                                    </div>
                                    <h3 className="text-2xl font-bold text-gray-900 leading-tight">
                                        {survey.title}
                                    </h3>
                                    {survey.description && (
                                        <p className="text-gray-500 text-sm mt-1 max-w-xl">{survey.description}</p>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => window.print()}
                                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                                        title="Print"
                                    >
                                        <Printer className="h-5 w-5" />
                                    </button>
                                    <button
                                        onClick={onClose}
                                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                                    >
                                        <X className="h-6 w-6" />
                                    </button>
                                </div>
                            </div>

                            {/* Meta Info Bar */}
                            <div className="bg-white px-6 py-3 border-b border-gray-100 flex flex-wrap gap-6 text-sm">
                                <div className="flex items-center gap-2 text-gray-600">
                                    <Calendar className="h-4 w-4 text-gray-400" />
                                    <span>{format(new Date(response.created_at), 'MMMM d, yyyy • h:mm a')}</span>
                                </div>
                                {response.lead_id && (
                                    <div className="flex items-center gap-2 text-primary-600 font-medium cursor-pointer hover:underline">
                                        <User className="h-4 w-4" />
                                        <span>View Lead Profile</span> {/* Contextually assumes we might link here later */}
                                    </div>
                                )}
                            </div>

                            {/* Content */}
                            <div className="px-6 py-6 bg-gray-50 max-h-[65vh] overflow-y-auto space-y-6">
                                {survey.questions.map((question: any, idx: number) => {
                                    // Robust Retrieval Logic
                                    const answer = response.responses ? response.responses[question.id] : undefined;
                                    const hasAnswer = answer !== undefined && answer !== null && answer !== '';

                                    return (
                                        <div
                                            key={question.id}
                                            className={`bg-white rounded-xl border p-5 shadow-sm transition-all duration-200 ${hasAnswer ? 'border-gray-200' : 'border-gray-100 opacity-90'
                                                }`}
                                        >
                                            <div className="flex gap-4">
                                                <div className={`flex-shrink-0 flex items-center justify-center h-8 w-8 rounded-full text-sm font-bold ${hasAnswer
                                                        ? 'bg-primary-50 text-primary-600 ring-1 ring-primary-100'
                                                        : 'bg-gray-100 text-gray-400'
                                                    }`}>
                                                    {idx + 1}
                                                </div>
                                                <div className="flex-1 space-y-3">
                                                    <div>
                                                        <h4 className="text-gray-900 font-medium text-lg">{question.question_text}</h4>
                                                        {question.required && (
                                                            <span className="text-xs text-red-500 font-medium mt-0.5 block">Required</span>
                                                        )}
                                                    </div>

                                                    <div className={`p-4 rounded-lg ${hasAnswer ? 'bg-gray-50 border border-gray-100' : 'bg-transparent border border-dashed border-gray-200'}`}>
                                                        {renderAnswer(question, answer)}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Footer */}
                            <div className="bg-gray-50 px-6 py-4 flex justify-end border-t border-gray-200 rounded-b-2xl">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="btn btn-secondary"
                                >
                                    Close Details
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center p-12 text-center">
                            <AlertCircle className="h-16 w-16 text-gray-300 mb-4" />
                            <h3 className="text-lg font-medium text-gray-900">Failed to load data</h3>
                            <p className="text-gray-500 mt-2">The survey or response could not be found.</p>
                            <button onClick={onClose} className="btn btn-secondary mt-6">Close</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
