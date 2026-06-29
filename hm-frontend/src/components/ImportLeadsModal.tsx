import { useState, useRef } from 'react';
import { Upload, X, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import axios from 'axios';

interface ImportLeadsModalProps {
    onClose: () => void;
    onSuccess: () => void;
}

export default function ImportLeadsModal({ onClose, onSuccess }: ImportLeadsModalProps) {
    const [file, setFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadResult, setUploadResult] = useState<any>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setUploadResult(null);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
            setUploadResult(null);
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/leads/upload`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });

            setUploadResult(response.data);
            if (response.data.success > 0) {
                toast.success(`Successfully imported ${response.data.success} leads`);
                setTimeout(() => {
                    onSuccess();
                    onClose();
                }, 2000);
            } else {
                toast.error('No leads were imported');
            }
        } catch (error: any) {
            console.error('Upload failed:', error);
            toast.error(error.response?.data?.error || 'Failed to upload leads');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={onClose}></div>

                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

                <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
                    <div className="absolute top-0 right-0 pt-4 pr-4">
                        <button
                            type="button"
                            className="bg-white rounded-md text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            onClick={onClose}
                        >
                            <span className="sr-only">Close</span>
                            <X className="h-6 w-6" />
                        </button>
                    </div>

                    <div className="text-center sm:text-left">
                        <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                            Import Leads from CSV
                        </h3>
                        <div className="mt-2">
                            <p className="text-sm text-gray-500">
                                Upload a CSV file with the following columns: Business Name, Address, Phone, Website.
                            </p>
                        </div>
                    </div>

                    <div className="mt-5 space-y-4">
                        <div
                            className={`border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-colors ${file ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-gray-400'
                                }`}
                            onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept=".csv"
                                onChange={handleFileChange}
                            />
                            {file ? (
                                <>
                                    <FileText className="h-12 w-12 text-indigo-500 mb-2" />
                                    <p className="text-sm font-medium text-gray-900">{file.name}</p>
                                    <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
                                </>
                            ) : (
                                <>
                                    <Upload className="h-12 w-12 text-gray-400 mb-2" />
                                    <p className="text-sm font-medium text-gray-900">Click to upload or drag and drop</p>
                                    <p className="text-xs text-gray-500">CSV files only</p>
                                </>
                            )}
                        </div>

                        {uploadResult && (
                            <div className={`rounded-md p-4 ${uploadResult.success > 0 ? 'bg-green-50' : 'bg-red-50'}`}>
                                <div className="flex">
                                    <div className="flex-shrink-0">
                                        {uploadResult.success > 0 ? (
                                            <CheckCircle className="h-5 w-5 text-green-400" />
                                        ) : (
                                            <AlertCircle className="h-5 w-5 text-red-400" />
                                        )}
                                    </div>
                                    <div className="ml-3">
                                        <h3 className={`text-sm font-medium ${uploadResult.success > 0 ? 'text-green-800' : 'text-red-800'}`}>
                                            Import Completed
                                        </h3>
                                        <div className={`mt-2 text-sm ${uploadResult.success > 0 ? 'text-green-700' : 'text-red-700'}`}>
                                            <p>Processed: {uploadResult.total} rows</p>
                                            <p>Success: {uploadResult.success}</p>
                                            <p>Failed: {uploadResult.failed}</p>
                                            {uploadResult.errors && uploadResult.errors.length > 0 && (
                                                <div className="mt-2 text-xs bg-white/50 p-2 rounded max-h-32 overflow-y-auto">
                                                    <p className="font-semibold">First few errors:</p>
                                                    <ul className="list-disc pl-4">
                                                        {uploadResult.errors.slice(0, 5).map((err: any, i: number) => (
                                                            <li key={i}>
                                                                Row {i + 1}: {err.error}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                        <button
                            type="button"
                            className={`w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:ml-3 sm:w-auto sm:text-sm ${isUploading || !file ? 'opacity-50 cursor-not-allowed' : ''
                                }`}
                            onClick={handleUpload}
                            disabled={isUploading || !file}
                        >
                            {isUploading ? 'Importing...' : 'Import Leads'}
                        </button>
                        <button
                            type="button"
                            className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:w-auto sm:text-sm"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
