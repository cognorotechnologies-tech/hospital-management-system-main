import { Bell } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function Navbar() {
    const user = useAuthStore((state) => state.user);

    return (
        <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
            <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
                <div className="flex flex-1 items-center">
                    <h2 className="text-xl font-semibold text-gray-900">
                        Welcome back, {user?.first_name}
                    </h2>
                </div>
                <div className="flex items-center gap-x-4 lg:gap-x-6">
                    <button className="relative p-2 text-gray-400 hover:text-gray-500 transition-colors">
                        <Bell className="h-6 w-6" />
                        <span className="absolute top-1 right-1 block h-2 w-2 rounded-full bg-danger-500 ring-2 ring-white" />
                    </button>
                </div>
            </div>
        </div>
    );
}
