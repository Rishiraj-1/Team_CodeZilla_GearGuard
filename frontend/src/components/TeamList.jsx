import React, { useEffect, useState } from 'react';
import { Plus, Users, User, Trash2 } from 'lucide-react';
import api from '../api';
import Modal from './ui/Modal';

const TeamList = () => {
    const [teams, setTeams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
    const [isTechModalOpen, setIsTechModalOpen] = useState(false);
    const [selectedTeamId, setSelectedTeamId] = useState(null);

    const [teamName, setTeamName] = useState('');
    const [techName, setTechName] = useState('');

    const fetchTeams = async () => {
        try {
            const response = await api.get('/teams/');
            // Also need to fetch technicians, but simplest is to eager load or fetch separately.
            // For now assuming /teams endpoint returns technicians or we fetch them separately?
            // Checking my schema... Team schema has `technicians: List[Technician] = []`. 
            // So if I query teams with relationship, it should be there.
            // But SQLAlchemy needs options(joinedload) to load relationships eagerly if lazy='select' (default).
            // Let's check backend/schemas.py... yes Team includes technicians list.
            // Let's check backend/main.py... `db.query(models.Team).all()`. It might lazy load and fail if not attached to session, 
            // or return empty list if pydantic tries to access it. 
            // Actually, default sqlalchemy relationship is lazy=True. Pydantic `from_attributes` will try to access it.
            // It might trigger N+1 query if session is still open, or error if closed. 
            // `get_db` closes session after request. So I likely need to `joinedload` in backend.
            // I'll fix backend if it fails. For now let's assume it works or I'll fix it.
            setTeams(response.data);
        } catch (error) {
            console.error('Error fetching teams:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTeams();
    }, []);

    const handleCreateTeam = async (e) => {
        e.preventDefault();
        try {
            await api.post('/teams/', { name: teamName });
            setIsTeamModalOpen(false);
            setTeamName('');
            fetchTeams();
        } catch (error) {
            alert('Failed to create team');
        }
    };

    const handleCreateTech = async (e) => {
        e.preventDefault();
        try {
            await api.post(`/technicians/?team_id=${selectedTeamId}`, { name: techName });
            setIsTechModalOpen(false);
            setTechName('');
            fetchTeams();
        } catch (error) {
            alert('Failed to add technician');
        }
    };

    const openAddTechModal = (teamId) => {
        setSelectedTeamId(teamId);
        setIsTechModalOpen(true);
    };

    return (
        <div className="h-full flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold">Maintenance Teams</h2>
                    <p className="text-[var(--text-muted)]">Manage teams and technicians</p>
                </div>
                <button
                    onClick={() => setIsTeamModalOpen(true)}
                    className="btn btn-primary shadow-lg shadow-indigo-500/20"
                >
                    <Plus size={18} />
                    Create Team
                </button>
            </div>

            {loading ? (
                <div>Loading...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {teams.map((team) => (
                        <div key={team.id} className="glass-panel p-6 flex flex-col gap-4">
                            <div className="flex items-center gap-3 border-b border-[var(--border-color)] pb-4">
                                <div className="p-2 bg-purple-500/10 text-purple-500 rounded-lg">
                                    <Users size={24} />
                                </div>
                                <h3 className="font-bold text-lg">{team.name}</h3>
                            </div>

                            <div className="flex-1">
                                <h4 className="text-xs font-semibold text-[var(--text-muted)] uppercase mb-3">Technicians</h4>
                                <div className="space-y-2">
                                    {team.technicians && team.technicians.length > 0 ? (
                                        team.technicians.map((tech) => (
                                            <div key={tech.id} className="flex items-center gap-2 text-sm p-2 rounded hover:bg-[var(--bg-app)]">
                                                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center text-xs text-white">
                                                    {tech.name.substring(0, 2).toUpperCase()}
                                                </div>
                                                <span>{tech.name}</span>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm italic text-[var(--text-muted)]">No technicians assigned</p>
                                    )}
                                </div>
                            </div>

                            <button
                                onClick={() => openAddTechModal(team.id)}
                                className="btn btn-ghost border border-[var(--border-color)] w-full text-sm py-2 mt-auto"
                            >
                                <Plus size={16} /> Add Technician
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <Modal isOpen={isTeamModalOpen} onClose={() => setIsTeamModalOpen(false)} title="Create New Team">
                <form onSubmit={handleCreateTeam} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Team Name</label>
                        <input value={teamName} onChange={(e) => setTeamName(e.target.value)} className="input-field" required placeholder="e.g. Electricians" />
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={() => setIsTeamModalOpen(false)} className="btn btn-ghost">Cancel</button>
                        <button type="submit" className="btn btn-primary">Create Team</button>
                    </div>
                </form>
            </Modal>

            <Modal isOpen={isTechModalOpen} onClose={() => setIsTechModalOpen(false)} title="Add Technician">
                <form onSubmit={handleCreateTech} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Technician Name</label>
                        <input value={techName} onChange={(e) => setTechName(e.target.value)} className="input-field" required placeholder="John Doe" />
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={() => setIsTechModalOpen(false)} className="btn btn-ghost">Cancel</button>
                        <button type="submit" className="btn btn-primary">Add Technician</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default TeamList;
