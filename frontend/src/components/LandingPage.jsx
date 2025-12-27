import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Wrench, BarChart3, ArrowRight } from 'lucide-react';

const LandingPage = () => {
    return (
        <div className="min-h-screen bg-[var(--bg-app)] text-[var(--text-main)] overflow-x-hidden">
            {/* Navbar */}
            <nav className="flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold">
                        G
                    </div>
                    <span className="text-xl font-bold tracking-tight">GearGuard</span>
                </div>
                <div className="flex gap-4">
                    <Link to="/login" className="btn btn-ghost">Log In</Link>
                    <Link to="/signup" className="btn btn-primary shadow-lg shadow-indigo-500/30">Get Started</Link>
                </div>
            </nav>

            {/* Hero */}
            <header className="px-8 py-20 max-w-7xl mx-auto flex flex-col items-center text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-color)] mb-6 animate-fade-in-up">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    <span className="text-xs font-medium text-[var(--text-muted)]">v1.0 Now Available</span>
                </div>
                <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight bg-gradient-to-b from-[var(--text-main)] to-[var(--text-muted)] bg-clip-text text-transparent">
                    Maintenance Management <br /> Reimagined
                </h1>
                <p className="text-xl text-[var(--text-muted)] max-w-2xl mb-10">
                    Track assets, schedule maintenance, and manage your team with an enterprise-grade system designed for the modern era.
                </p>
                <div className="flex gap-4">
                    <Link to="/signup" className="btn btn-primary py-3 px-8 text-lg hover:scale-105 transition-transform">
                        Start Free Trial <ArrowRight size={20} />
                    </Link>
                    <Link to="/login" className="btn btn-ghost border border-[var(--border-color)] py-3 px-8 text-lg">
                        View Demo
                    </Link>
                </div>
            </header>

            {/* Features */}
            <section className="px-8 py-20 bg-[var(--bg-surface)]/50 border-t border-[var(--border-color)]">
                <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
                    <div className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] shadow-sm hover:shadow-md transition-shadow">
                        <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center mb-4">
                            <Shield size={24} />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Asset Tracking</h3>
                        <p className="text-[var(--text-muted)]">Keep a detailed digital inventory of all your machinery with smart history logs.</p>
                    </div>
                    <div className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] shadow-sm hover:shadow-md transition-shadow">
                        <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center mb-4">
                            <Wrench size={24} />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Preventive Maintenance</h3>
                        <p className="text-[var(--text-muted)]">Schedule routine checkups and never miss a service date with our intuitive calendar.</p>
                    </div>
                    <div className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] shadow-sm hover:shadow-md transition-shadow">
                        <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center mb-4">
                            <BarChart3 size={24} />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Team Management</h3>
                        <p className="text-[var(--text-muted)]">Organize technicians into specialized teams and assign tasks effortlessly.</p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default LandingPage;
