import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { surveysApi } from '../api/surveys.api';
import { surveyResponsesApi } from '../api/surveyResponses.api';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TakeSurvey() {
    const { id } = useParams<{ id: string }>();
    const [searchParams] = useSearchParams();
    const leadId = searchParams.get('leadId');
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const [answers, setAnswers] = useState<Record<string, any>>({});

    const { data: survey, isLoading } = useQuery({
        queryKey: ['survey', id],
        queryFn: () => surveysApi.getById(id!),
        enabled: !!id,
    });

    const submitMutation = useMutation({
        mutationFn: surveyResponsesApi.create,
        onSuccess: () => {
            // Invalidate all related queries to refresh data immediately
            queryClient.invalidateQueries({ queryKey: ['survey-responses'] });
            queryClient.invalidateQueries({ queryKey: ['lead', leadId] });
            queryClient.invalidateQueries({ queryKey: ['survey-analytics'] });

            toast.success('Survey response saved successfully');
            if (leadId) {
                navigate(`/leads/${leadId}`);
            } else {
                navigate('/surveys');
            }
        },
        onError: () => {
            toast.error('Failed to save survey response');
        },
    });

    const handleAnswerChange = (questionId: string, value: any) => {
        setAnswers(prev => ({
            ...prev,
            [questionId]: value
        }));
    };

    const handleSubmit = () => {
        // Validate required questions
        const missingRequired = survey?.questions.filter(q => q.required && !answers[q.id]);
        if (missingRequired && missingRequired.length > 0) {
            toast.error(`Please answer all required questions: ${missingRequired.length} missing`);
            return;
        }

        submitMutation.mutate({
            survey_id: id!,
            lead_id: leadId || undefined,
            answers: answers
        });
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
            </div>
        );
    }

    if (!survey) return <div>Survey not found</div>;

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center text-gray-600 hover:text-gray-900"
                >
                    <ArrowLeft className="h-5 w-5 mr-2" />
                    Back
                </button>
                <h1 className="text-2xl font-bold text-gray-900">{survey.title}</h1>
                <div className="w-10" /> {/* Spacer */}
            </div>

            <div className="card space-y-8 p-8">
                {survey.description && (
                    <p className="text-gray-600 border-b border-gray-200 pb-4">{survey.description}</p>
                )}

                <div className="space-y-8">
                    {survey.questions.map((question, index) => (
                        <div key={question.id} className="space-y-3">
                            <label className="block text-sm font-medium text-gray-900">
                                {index + 1}. {question.question_text}
                                {question.required && <span className="text-red-500 ml-1">*</span>}
                            </label>

                            {question.question_type === 'text' && (
                                <input
                                    type="text"
                                    className="input"
                                    value={answers[question.id] || ''}
                                    onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                                    placeholder="Your answer"
                                />
                            )}

                            {question.question_type === 'textarea' && (
                                <textarea
                                    className="input"
                                    rows={4}
                                    value={answers[question.id] || ''}
                                    onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                                    placeholder="Your answer"
                                />
                            )}

                            {question.question_type === 'yes_no' && (
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name={question.id}
                                            checked={answers[question.id] === 'Yes'}
                                            onChange={() => handleAnswerChange(question.id, 'Yes')}
                                            className="text-primary-600 focus:ring-primary-500"
                                        />
                                        <span>Yes</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name={question.id}
                                            checked={answers[question.id] === 'No'}
                                            onChange={() => handleAnswerChange(question.id, 'No')}
                                            className="text-primary-600 focus:ring-primary-500"
                                        />
                                        <span>No</span>
                                    </label>
                                </div>
                            )}

                            {question.question_type === 'multiple_choice' && (
                                <div className="space-y-2">
                                    {question.options?.map((option) => (
                                        <label key={option} className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                name={question.id}
                                                checked={answers[question.id] === option}
                                                onChange={() => handleAnswerChange(question.id, option)}
                                                className="text-primary-600 focus:ring-primary-500"
                                            />
                                            <span>{option}</span>
                                        </label>
                                    ))}
                                </div>
                            )}

                            {question.question_type === 'checkbox' && (
                                <div className="space-y-2">
                                    {question.options?.map((option) => {
                                        const current = (answers[question.id] as string[]) || [];
                                        return (
                                            <label key={option} className="flex items-center gap-2 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={current.includes(option)}
                                                    onChange={(e) => {
                                                        const next = e.target.checked
                                                            ? [...current, option]
                                                            : current.filter(o => o !== option);
                                                        handleAnswerChange(question.id, next);
                                                    }}
                                                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                                                />
                                                <span>{option}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                            )}

                            {question.question_type === 'range' && ( // Handling old 'rating' type as range/rating
                                <div className="flex gap-4">
                                    {(question.options || ['1', '2', '3', '4', '5']).map((val) => (
                                        <button
                                            key={val}
                                            type="button"
                                            onClick={() => handleAnswerChange(question.id, val)}
                                            className={`w-10 h-10 rounded border flex items-center justify-center transition-colors ${answers[question.id] === val
                                                ? 'bg-primary-600 text-white border-primary-600'
                                                : 'border-gray-300 hover:border-primary-500 hover:text-primary-600'
                                                }`}
                                        >
                                            {val}
                                        </button>
                                    ))}
                                </div>
                            )}
                            {/* Fallback for 'rating' type from seed if options missing */}
                            {question.question_type === 'rating' && !question.options && (
                                <div className="flex gap-4">
                                    {['1', '2', '3', '4', '5'].map((val) => (
                                        <button
                                            key={val}
                                            type="button"
                                            onClick={() => handleAnswerChange(question.id, val)}
                                            className={`w-10 h-10 rounded border flex items-center justify-center transition-colors ${answers[question.id] === val
                                                ? 'bg-primary-600 text-white border-primary-600'
                                                : 'border-gray-300 hover:border-primary-500 hover:text-primary-600'
                                                }`}
                                        >
                                            {val}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="pt-6 border-t border-gray-200 flex justify-end">
                    <button
                        onClick={handleSubmit}
                        disabled={submitMutation.isPending}
                        className="btn btn-primary inline-flex items-center gap-2 px-8"
                    >
                        {submitMutation.isPending ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save className="h-4 w-4" />
                                Submit Response
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
