import { NavLink } from 'react-router-dom';
import { Home, Users, BarChart3, LogOut, ListTodo, MessageSquare, ClipboardList, CheckSquare, Calendar, Search } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { authApi } from '../api/auth.api';
import toast from 'react-hot-toast';

export default function Sidebar() {
    const { user, clearAuth } = useAuthStore();

    const handleLogout = async () => {
        try {
            await authApi.logout();
            clearAuth();
            toast.success('Logged out successfully');
        } catch (error) {
            clearAuth();
        }
    };

    const navigation = [
        { name: 'Dashboard', icon: Home, href: '/' },
        { name: 'Lead Finder', icon: Search, href: '/lead-finder' },
        { name: 'Leads', icon: Users, href: '/leads' },
        { name: 'Pipeline', icon: ListTodo, href: '/pipeline' },
        { name: 'Follow-ups', icon: CheckSquare, href: '/follow-ups' },
        { name: 'Meetings', icon: Calendar, href: '/meetings' },
        { name: 'Response Library', icon: MessageSquare, href: '/response-library' },
        { name: 'Surveys', icon: ClipboardList, href: '/surveys' },
        { name: 'Analytics', icon: BarChart3, href: '/analytics' },
    ];

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <div className="flex flex-col h-screen w-64 bg-gray-900 text-white">
            {/* Logo */}
            <div className="p-6 border-b border-gray-800">
                <h1 className="text-2xl font-bold text-primary-400">HM Sales CRM</h1>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                {navigation.map((item) => (
                    <NavLink
                        key={item.name}
                        to={item.href}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                ? 'bg-primary-600 text-white'
                                : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                            }`
                        }
                    >
                        <item.icon className="h-5 w-5" />
                        <span>{item.name}</span>
                    </NavLink>
                ))}
            </nav>

            {/* User Profile */}
            <div className="p-4 border-t border-gray-800">
                <div className="flex items-center gap-3 mb-4">
                    <div className="h-10 w-10 rounded-full bg-primary-600 flex items-center justify-center font-semibold">
                        {user ? getInitials(`${user.first_name} ${user.last_name}`) : 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                            {user ? `${user.first_name} ${user.last_name}` : 'User'}
                        </p>
                        <p className="text-xs text-gray-400 capitalize">{user?.role || 'Sales'}</p>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded-lg transition-colors"
                >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
}
