import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { surveysApi } from '../api/surveys.api';
import { SurveyQuestion, QuestionType } from '../types/survey';
import { ArrowLeft, Plus, GripVertical, Trash2, Eye } from 'lucide-react';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import toast from 'react-hot-toast';

export default function SurveyBuilder() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const isNew = id === 'new';

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [questions, setQuestions] = useState<SurveyQuestion[]>([]);
    const [isPreview, setIsPreview] = useState(false);

    const { data: survey, isLoading } = useQuery({
        queryKey: ['survey', id],
        queryFn: () => surveysApi.getById(id!),
        enabled: !isNew && !!id,
    });

    useEffect(() => {
        if (survey && !isNew) {
            setTitle(survey.title);
            setDescription(survey.description || '');
            setQuestions(survey.questions);
        }
    }, [survey, isNew]);

    const saveMutation = useMutation({
        mutationFn: (data: any) => {
            if (isNew) {
                return surveysApi.create(data);
            } else {
                return surveysApi.update(id!, data);
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['surveys'] });
            toast.success(isNew ? 'Survey created successfully' : 'Survey updated successfully');
            if (isNew) {
                navigate('/surveys');
            }
        },
        onError: () => {
            toast.error('Failed to save survey');
        },
    });

    const addQuestion = (type: QuestionType) => {
        const newQuestion: SurveyQuestion = {
            id: `temp-${Date.now()}`,
            question_text: '',
            question_type: type,
            options: type === 'multiple_choice' || type === 'checkbox' ? ['Option 1'] : undefined,
            required: false,
            order_index: questions.length,
        };
        setQuestions([...questions, newQuestion]);
    };

    const updateQuestion = (index: number, updates: Partial<SurveyQuestion>) => {
        const updated = [...questions];
        updated[index] = { ...updated[index], ...updates };
        setQuestions(updated);
    };

    const deleteQuestion = (index: number) => {
        setQuestions(questions.filter((_, i) => i !== index));
    };

    const handleDragEnd = (result: DropResult) => {
        if (!result.destination) return;

        const items = Array.from(questions);
        const [reordered] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reordered);

        // Update order_index
        items.forEach((item, index) => {
            item.order_index = index;
        });

        setQuestions(items);
    };

    const handleSave = () => {
        if (!title.trim()) {
            toast.error('Please enter a survey title');
            return;
        }

        if (questions.length === 0) {
            toast.error('Please add at least one question');
            return;
        }

        const hasEmptyQuestions = questions.some(q => !q.question_text.trim());
        if (hasEmptyQuestions) {
            toast.error('All questions must have text');
            return;
        }

        saveMutation.mutate({
            title,
            description,
            questions: questions.map(({ id, ...rest }) => rest),
        });
    };

    if (isLoading && !isNew) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between sticky top-0 z-10 bg-gray-50/95 backdrop-blur py-4 border-b border-gray-200 -mx-6 px-6 -mt-6">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/surveys')} className="text-gray-400 hover:text-gray-600">
                        <ArrowLeft className="h-6 w-6" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            {isNew ? 'Create Survey' : 'Edit Survey'}
                        </h1>
                        <p className="text-sm text-gray-500">Build your client feedback survey</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsPreview(!isPreview)}
                        className="btn btn-secondary inline-flex items-center gap-2"
                    >
                        <Eye className="h-5 w-5" />
                        {isPreview ? 'Back to Editor' : 'Preview'}
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saveMutation.isPending}
                        className="btn btn-primary"
                    >
                        {saveMutation.isPending ? 'Saving...' : 'Save Survey'}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative">
                {/* Main Editor */}
                <div className="lg:col-span-8 space-y-6">
                    {/* Survey Details */}
                    {!isPreview && (
                        <div className="card shadow-sm border-0 ring-1 ring-gray-900/5">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Survey Details</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="label">Title *</label>
                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        className="input text-lg font-medium"
                                        placeholder="e.g., Client Satisfaction Survey"
                                    />
                                </div>
                                <div>
                                    <label className="label">Description</label>
                                    <textarea
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        className="input"
                                        rows={3}
                                        placeholder="Brief description of the survey purpose..."
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Questions */}
                    <div className={`${isPreview ? 'max-w-3xl mx-auto' : ''}`}>
                        <div className="flex items-center justify-between mb-4">
                            {!isPreview && <h3 className="text-lg font-semibold text-gray-900">Questions</h3>}
                            {!isPreview && (
                                <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">{questions.length} questions</span>
                            )}
                        </div>

                        {!isPreview ? (
                            <DragDropContext onDragEnd={handleDragEnd}>
                                <Droppable droppableId="questions">
                                    {(provided) => (
                                        <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-4">
                                            {questions.map((question, index) => (
                                                <Draggable key={question.id} draggableId={question.id} index={index}>
                                                    {(provided, snapshot) => (
                                                        <div
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            className={`group border border-gray-200 rounded-xl bg-white p-5 transition-all
                                                                ${snapshot.isDragging ? 'shadow-xl ring-2 ring-primary-500 rotate-2' : 'shadow-sm hover:shadow-md'}
                                                            `}
                                                        >
                                                            <div className="flex items-start gap-4">
                                                                <div
                                                                    {...provided.dragHandleProps}
                                                                    className="pt-3 cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-500"
                                                                >
                                                                    <GripVertical className="h-5 w-5" />
                                                                </div>
                                                                <div className="flex-1 space-y-4">
                                                                    <div className="flex items-start gap-4">
                                                                        <div className="flex-1">
                                                                            <input
                                                                                type="text"
                                                                                value={question.question_text}
                                                                                onChange={(e) =>
                                                                                    updateQuestion(index, { question_text: e.target.value })
                                                                                }
                                                                                className="input font-medium mb-2 border-transparent hover:border-gray-300 focus:border-primary-500 bg-transparent hover:bg-gray-50 focus:bg-white transition-colors"
                                                                                placeholder="Type your question here..."
                                                                            />
                                                                        </div>
                                                                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                            <button
                                                                                onClick={() => {
                                                                                    const copy = { ...question, id: `temp-${Date.now()}`, order_index: index + 1 };
                                                                                    const newQuestions = [...questions];
                                                                                    newQuestions.splice(index + 1, 0, copy);
                                                                                    setQuestions(newQuestions.map((q, i) => ({ ...q, order_index: i })));
                                                                                }}
                                                                                className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                                                                                title="Duplicate"
                                                                            >
                                                                                <Plus className="h-4 w-4" />
                                                                            </button>
                                                                            <button
                                                                                onClick={() => deleteQuestion(index)}
                                                                                className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                                                                                title="Delete"
                                                                            >
                                                                                <Trash2 className="h-4 w-4" />
                                                                            </button>
                                                                        </div>
                                                                    </div>

                                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50/50 p-4 rounded-lg">
                                                                        <div>
                                                                            <label className="text-xs font-semibold uppercase text-gray-500 mb-1.5 block">Response Type</label>
                                                                            <select
                                                                                value={question.question_type}
                                                                                onChange={(e) =>
                                                                                    updateQuestion(index, {
                                                                                        question_type: e.target.value as QuestionType,
                                                                                    })
                                                                                }
                                                                                className="input text-sm bg-white"
                                                                            >
                                                                                <option value="text">Short Answer</option>
                                                                                <option value="textarea">Paragraph</option>
                                                                                <option value="multiple_choice">Multiple Choice</option>
                                                                                <option value="checkbox">Checkboxes</option>
                                                                                <option value="rating">Star Rating</option>
                                                                                <option value="yes_no">Yes / No</option>
                                                                            </select>
                                                                        </div>

                                                                        <div className="flex items-end pb-2">
                                                                            <label className="flex items-center gap-3 text-sm cursor-pointer select-none">
                                                                                <div className={`w-10 h-6 rounded-full p-1 transition-colors ${question.required ? 'bg-primary-600' : 'bg-gray-200'}`}>
                                                                                    <div className={`bg-white w-4 h-4 rounded-full shadow-sm transform transition-transform ${question.required ? 'translate-x-4' : 'translate-x-0'}`} />
                                                                                </div>
                                                                                <input
                                                                                    type="checkbox"
                                                                                    checked={question.required}
                                                                                    onChange={(e) =>
                                                                                        updateQuestion(index, { required: e.target.checked })
                                                                                    }
                                                                                    className="hidden"
                                                                                />
                                                                                <span className="text-gray-700">Required Question</span>
                                                                            </label>
                                                                        </div>
                                                                    </div>

                                                                    {(question.question_type === 'multiple_choice' ||
                                                                        question.question_type === 'checkbox') && (
                                                                            <div className="space-y-3 pl-1">
                                                                                <label className="text-xs font-semibold uppercase text-gray-500">Options</label>
                                                                                {question.options?.map((option, optIndex) => (
                                                                                    <div key={optIndex} className="flex items-center gap-3">
                                                                                        <div className={`w-4 h-4 rounded border-2 ${question.question_type === 'multiple_choice' ? 'rounded-full' : 'rounded-sm'} border-gray-300`} />
                                                                                        <input
                                                                                            type="text"
                                                                                            value={option}
                                                                                            onChange={(e) => {
                                                                                                const newOptions = [...(question.options || [])];
                                                                                                newOptions[optIndex] = e.target.value;
                                                                                                updateQuestion(index, { options: newOptions });
                                                                                            }}
                                                                                            className="flex-1 input text-sm py-1.5 h-auto"
                                                                                            placeholder={`Option ${optIndex + 1}`}
                                                                                        />
                                                                                        <button
                                                                                            onClick={() => {
                                                                                                const newOptions = question.options?.filter((_, i) => i !== optIndex);
                                                                                                updateQuestion(index, { options: newOptions });
                                                                                            }}
                                                                                            className="p-1 text-gray-300 hover:text-red-500 transition-colors"
                                                                                        >
                                                                                            <Trash2 className="h-4 w-4" />
                                                                                        </button>
                                                                                    </div>
                                                                                ))}
                                                                                <button
                                                                                    onClick={() => {
                                                                                        const newOptions = [
                                                                                            ...(question.options || []),
                                                                                            `Option ${(question.options?.length || 0) + 1}`,
                                                                                        ];
                                                                                        updateQuestion(index, { options: newOptions });
                                                                                    }}
                                                                                    className="text-sm font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1 pl-7"
                                                                                >
                                                                                    <Plus className="h-4 w-4" />
                                                                                    Add Option
                                                                                </button>
                                                                            </div>
                                                                        )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </Draggable>
                                            ))}
                                            {provided.placeholder}
                                        </div>
                                    )}
                                </Droppable>
                            </DragDropContext>
                        ) : (
                            // Preview Mode
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-8">
                                <div className="text-center mb-8 border-b border-gray-100 pb-8">
                                    <h2 className="text-3xl font-bold text-gray-900 mb-2">{title || 'Untitled Survey'}</h2>
                                    {description && <p className="text-gray-600 max-w-2xl mx-auto">{description}</p>}
                                </div>
                                {questions.map((question, index) => (
                                    <div key={question.id} className="space-y-3">
                                        <label className="block text-base font-semibold text-gray-900">
                                            {index + 1}. {question.question_text}
                                            {question.required && <span className="text-red-500 ml-1">*</span>}
                                        </label>

                                        {question.question_type === 'text' && (
                                            <input type="text" className="input" placeholder="Your answer..." disabled />
                                        )}
                                        {question.question_type === 'textarea' && (
                                            <textarea className="input" rows={4} placeholder="Your answer..." disabled />
                                        )}
                                        {question.question_type === 'multiple_choice' && (
                                            <div className="space-y-2">
                                                {question.options?.map((option, i) => (
                                                    <label key={i} className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors">
                                                        <input type="radio" name={`q${index}`} className="w-4 h-4 text-primary-600 focus:ring-primary-500" disabled />
                                                        <span className="text-gray-700">{option}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        )}
                                        {question.question_type === 'checkbox' && (
                                            <div className="space-y-2">
                                                {question.options?.map((option, i) => (
                                                    <label key={i} className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors">
                                                        <input type="checkbox" className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500" disabled />
                                                        <span className="text-gray-700">{option}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        )}
                                        {question.question_type === 'rating' && (
                                            <div className="flex gap-2">
                                                {[1, 2, 3, 4, 5].map((num) => (
                                                    <button
                                                        key={num}
                                                        className="w-12 h-12 flex items-center justify-center border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:text-primary-600 text-lg font-medium transition-all"
                                                        disabled
                                                    >
                                                        {num}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                        {question.question_type === 'yes_no' && (
                                            <div className="flex gap-4">
                                                <button className="flex-1 py-3 px-4 rounded-lg border-2 border-gray-200 font-medium text-gray-600 hover:border-gray-300">Yes</button>
                                                <button className="flex-1 py-3 px-4 rounded-lg border-2 border-gray-200 font-medium text-gray-600 hover:border-gray-300">No</button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        {questions.length === 0 && !isPreview && (
                            <div className="text-center py-16 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                                <Plus className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-900">Start Building Your Survey</h3>
                                <p className="text-gray-500 mt-1">Select a question type from the sidebar to begin</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar - Question Types */}
                {!isPreview && (
                    <div className="lg:col-span-4 space-y-6">
                        <div className="sticky top-24">
                            <div className="card shadow-sm border-0 ring-1 ring-gray-900/5">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-4">Add Elements</h3>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => addQuestion('text')}
                                        className="flex flex-col items-center justify-center p-4 rounded-xl border border-gray-200 hover:border-primary-500 hover:bg-primary-50/50 hover:text-primary-700 transition-all text-gray-600 gap-2"
                                    >
                                        <div className="p-2 bg-gray-100 rounded-lg w-10 h-10 flex items-center justify-center text-gray-500">
                                            <span className="text-lg font-serif">Aa</span>
                                        </div>
                                        <span className="text-sm font-medium">Short Text</span>
                                    </button>
                                    <button
                                        onClick={() => addQuestion('textarea')}
                                        className="flex flex-col items-center justify-center p-4 rounded-xl border border-gray-200 hover:border-primary-500 hover:bg-primary-50/50 hover:text-primary-700 transition-all text-gray-600 gap-2"
                                    >
                                        <div className="p-2 bg-gray-100 rounded-lg w-10 h-10 flex items-center justify-center text-gray-500">
                                            <span className="text-lg font-serif">¶</span>
                                        </div>
                                        <span className="text-sm font-medium">Details</span>
                                    </button>
                                    <button
                                        onClick={() => addQuestion('multiple_choice')}
                                        className="flex flex-col items-center justify-center p-4 rounded-xl border border-gray-200 hover:border-primary-500 hover:bg-primary-50/50 hover:text-primary-700 transition-all text-gray-600 gap-2"
                                    >
                                        <div className="p-2 bg-gray-100 rounded-lg w-10 h-10 flex items-center justify-center text-gray-500">
                                            <div className="w-5 h-5 flex flex-col gap-1">
                                                <div className="h-1 w-full bg-current rounded-full opacity-40"></div>
                                                <div className="h-1 w-full bg-current rounded-full opacity-40"></div>
                                                <div className="h-1 w-3 bg-current rounded-full opacity-40"></div>
                                            </div>
                                        </div>
                                        <span className="text-sm font-medium">Choices</span>
                                    </button>
                                    <button
                                        onClick={() => addQuestion('checkbox')}
                                        className="flex flex-col items-center justify-center p-4 rounded-xl border border-gray-200 hover:border-primary-500 hover:bg-primary-50/50 hover:text-primary-700 transition-all text-gray-600 gap-2"
                                    >
                                        <div className="p-2 bg-gray-100 rounded-lg w-10 h-10 flex items-center justify-center text-gray-500">
                                            <div className="w-4 h-4 border-2 border-current rounded opacity-60"></div>
                                        </div>
                                        <span className="text-sm font-medium">Checkboxes</span>
                                    </button>
                                    <button
                                        onClick={() => addQuestion('rating')}
                                        className="flex flex-col items-center justify-center p-4 rounded-xl border border-gray-200 hover:border-primary-500 hover:bg-primary-50/50 hover:text-primary-700 transition-all text-gray-600 gap-2"
                                    >
                                        <div className="p-2 bg-gray-100 rounded-lg w-10 h-10 flex items-center justify-center text-gray-500">
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                                            </svg>
                                        </div>
                                        <span className="text-sm font-medium">Rating</span>
                                    </button>
                                    <button
                                        onClick={() => addQuestion('yes_no')}
                                        className="flex flex-col items-center justify-center p-4 rounded-xl border border-gray-200 hover:border-primary-500 hover:bg-primary-50/50 hover:text-primary-700 transition-all text-gray-600 gap-2"
                                    >
                                        <div className="p-2 bg-gray-100 rounded-lg w-10 h-10 flex items-center justify-center text-gray-500">
                                            <div className="flex gap-1">
                                                <div className="w-2 h-2 rounded-full bg-current opacity-60"></div>
                                                <div className="w-2 h-2 rounded-full border border-current opacity-60"></div>
                                            </div>
                                        </div>
                                        <span className="text-sm font-medium">Yes / No</span>
                                    </button>
                                </div>
                            </div>

                            <div className="bg-blue-50 rounded-xl p-5 border border-blue-100">
                                <h4 className="font-semibold text-blue-900 mb-2 text-sm">Pro Tip</h4>
                                <p className="text-blue-700 text-xs leading-relaxed">
                                    Keep your surveys short and focused. Questions with clear options (like Ratings or Multiple Choice) get higher response rates than open text fields.
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
