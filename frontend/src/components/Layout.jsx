import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { LayoutDashboard, PenTool, Users, Settings, PlusCircle, Calendar, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Layout = ({ children }) => {
    const { user } = useAuth();

    const navItems = [
        { icon: LayoutDashboard, label: 'Maintenance Requests', path: '/' },
        { icon: Calendar, label: 'Calendar', path: '/calendar' },
        { icon: PenTool, label: 'Equipment', path: '/equipment' },
        { icon: Users, label: 'Teams', path: '/teams' },
    ];

    return (
        <div className="flex h-screen bg-[var(--bg-app)] text-[var(--text-main)] overflow-hidden">
            {/* Sidebar */}
            <aside className="w-64 bg-[var(--bg-surface)] border-r border-[var(--border-color)] flex flex-col glass-panel m-2">
                <div className="p-6 border-b border-[var(--border-color)]">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-[var(--primary)] to-purple-600 bg-clip-text text-transparent">
                        GearGuard
                    </h1>
                    <p className="text-xs text-[var(--text-muted)] mt-1">Maintenance System</p>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive
                                    ? 'bg-[var(--primary)] text-white shadow-lg shadow-indigo-500/30'
                                    : 'text-[var(--text-muted)] hover:bg-[var(--bg-app)] hover:text-[var(--text-main)]'
                                }`
                            }
                        >
                            <item.icon size={20} />
                            <span className="font-medium">{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="p-4 border-t border-[var(--border-color)]">
                    <Link to="/profile" className="flex items-center gap-3 w-full px-4 py-3 text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors">
                        <Settings size={20} />
                        <span>Profile & Settings</span>
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden relative">
                {/* Top Header */}
                <header className="h-16 flex items-center justify-between px-8 bg-[var(--bg-glass)] backdrop-blur-md z-10 border-b border-[var(--border-color)]/20">
                    <h2 className="text-lg font-semibold text-[var(--text-main)]">Dashboard</h2>
                    <div className="flex items-center gap-4">
                        <span className="text-sm font-medium">{user?.full_name}</span>
                        <Link to="/profile">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold ring-2 ring-white/10 hover:ring-white/30 transition-all cursor-pointer">
                                {user?.full_name?.charAt(0).toUpperCase() || 'U'}
                            </div>
                        </Link>
                    </div>
                </header>

                <div className="flex-1 overflow-auto p-8 relative">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default Layout;
