import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { User, Shield, Mail, Users, Trash2 } from 'lucide-react';

const ProfilePage = () => {
    const { user, logout } = useAuth();
    const [allUsers, setAllUsers] = useState([]);
    const [isAdminView, setIsAdminView] = useState(false);

    useEffect(() => {
        if (user?.role === 'admin' && isAdminView) {
            fetchAllUsers();
        }
    }, [user, isAdminView]);

    const fetchAllUsers = async () => {
        try {
            const res = await api.get('/users/');
            setAllUsers(res.data);
        } catch (err) {
            console.error("Failed to fetch users");
        }
    };

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold mb-8">User Profile</h1>

            <div className="glass-panel p-8 flex flex-col items-center md:flex-row md:items-start gap-8">
                {/* Avatar */}
                <div className="flex-shrink-0">
                    <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white text-4xl font-bold shadow-lg">
                        {user?.full_name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                </div>

                {/* Details */}
                <div className="flex-grow space-y-6 w-full">
                    <div>
                        <label className="text-sm font-medium text-[var(--text-muted)] flex items-center gap-2 mb-1">
                            <User size={16} /> Full Name
                        </label>
                        <div className="text-xl font-semibold">{user?.full_name}</div>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-[var(--text-muted)] flex items-center gap-2 mb-1">
                            <Mail size={16} /> Email Address
                        </label>
                        <div className="text-xl font-semibold">{user?.email}</div>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-[var(--text-muted)] flex items-center gap-2 mb-1">
                            <Shield size={16} /> Role
                        </label>
                        <div className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-500 font-medium capitalize">
                            {user?.role || 'User'}
                        </div>
                    </div>

                    <div className="pt-6 border-t border-[var(--border-color)] flex gap-4">
                        <button
                            onClick={logout}
                            className="btn bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-transparent"
                        >
                            Sign Out
                        </button>

                        {user?.role === 'admin' && (
                            <button
                                onClick={() => setIsAdminView(!isAdminView)}
                                className="btn btn-primary"
                            >
                                {isAdminView ? 'Hide Users' : 'Manage Users'}
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Admin Section */}
            {isAdminView && (
                <div className="mt-8 animate-fade-in-up">
                    <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                        <Users size={24} /> All Users
                    </h2>
                    <div className="glass-panel overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-color)]">
                                <tr>
                                    <th className="p-4 font-medium text-[var(--text-muted)]">Name</th>
                                    <th className="p-4 font-medium text-[var(--text-muted)]">Email</th>
                                    <th className="p-4 font-medium text-[var(--text-muted)]">Role</th>
                                    <th className="p-4 font-medium text-[var(--text-muted)]">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {allUsers.map(u => (
                                    <tr key={u.id} className="border-b border-[var(--border-color)] last:border-0 hover:bg-[var(--bg-app)]/50 transition-colors">
                                        <td className="p-4 font-medium">{u.full_name}</td>
                                        <td className="p-4 text-[var(--text-muted)]">{u.email}</td>
                                        <td className="p-4 capitalize">{u.role}</td>
                                        <td className="p-4">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${u.is_active ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                                                {u.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProfilePage;
