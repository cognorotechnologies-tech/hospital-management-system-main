import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function Layout() {
    return (
        <div className="flex h-screen overflow-hidden bg-gray-50">
            {/* Sidebar Wrapper - Fixed width, no scroll */}
            <aside className="w-64 flex-shrink-0 border-r border-gray-200 bg-white shadow-sm z-10">
                <Sidebar />
            </aside>

            {/* Main Content Wrapper - Takes remaining width, handles vertical scrolling */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <Navbar />
                <main className="flex-1 overflow-y-auto p-6 scroll-smooth">
                    <div className="max-w-7xl mx-auto">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
