import React, { useEffect, useState } from 'react';
import { Plus, Search, Wrench, AlertCircle, FileText } from 'lucide-react';
import api from '../api';
import Modal from './ui/Modal';

const EquipmentList = () => {
    const [equipment, setEquipment] = useState([]);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [selectedEquipment, setSelectedEquipment] = useState(null);

    const [formData, setFormData] = useState({
        name: '',
        serial_number: '',
        department: '',
        location: '',
        purchase_date: new Date().toISOString().split('T')[0],
    });

    const fetchData = async () => {
        try {
            const [eqRes, reqRes] = await Promise.all([
                api.get('/equipment/'),
                api.get('/requests/')
            ]);
            setEquipment(eqRes.data);
            setRequests(reqRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/equipment/', formData);
            setIsModalOpen(false);
            fetchData();
            setFormData({
                name: '',
                serial_number: '',
                department: '',
                location: '',
                purchase_date: new Date().toISOString().split('T')[0],
            });
        } catch (error) {
            console.error('Error creating equipment:', error);
            alert('Failed to create equipment');
        }
    };

    const openHistory = (item) => {
        setSelectedEquipment(item);
        setIsHistoryOpen(true);
    };

    const getRequestCount = (eqId) => requests.filter(r => r.equipment_id === eqId).length;

    return (
        <div className="h-full flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold">Equipment Attributes</h2>
                    <p className="text-[var(--text-muted)]">Manage assets and machinery</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="btn btn-primary shadow-lg shadow-indigo-500/20"
                >
                    <Plus size={18} />
                    Add Equipment
                </button>
            </div>

            {/* Toolbar */}
            <div className="flex gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={18} />
                    <input
                        type="text"
                        placeholder="Search equipment..."
                        className="input-field pl-10"
                    />
                </div>
            </div>

            {/* Grid */}
            {loading ? (
                <div className="text-center py-10">Loading...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {equipment.map((item) => {
                        const reqCount = getRequestCount(item.id);
                        return (
                            <div key={item.id} className="glass-panel p-5 hover:border-[var(--primary)] transition-colors group relative">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
                                        <Wrench size={24} />
                                    </div>
                                    <div className="flex gap-2">
                                        {/* Smart Button */}
                                        <button
                                            onClick={() => openHistory(item)}
                                            className="text-xs font-bold text-[var(--text-muted)] hover:text-[var(--primary)] border border-[var(--border-color)] px-2 py-1 rounded flex items-center gap-1 hover:bg-[var(--bg-app)] transition-colors"
                                        >
                                            <FileText size={12} /> {reqCount} Req
                                        </button>
                                    </div>
                                </div>

                                <h3 className="font-bold text-lg mb-1">{item.name}</h3>
                                <p className="text-sm text-[var(--text-muted)] mb-4">{item.serial_number}</p>

                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-[var(--text-muted)]">Dept:</span>
                                        <span className="font-medium">{item.department}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-[var(--text-muted)]">Location:</span>
                                        <span className="font-medium">{item.location}</span>
                                    </div>
                                </div>

                                {!item.is_usable && (
                                    <div className="absolute inset-0 bg-red-500/10 backdrop-blur-[1px] rounded-[var(--radius-lg)] flex items-center justify-center">
                                        <span className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold">SCRAP</span>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Create Modal */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Equipment">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Equipment Name</label>
                        <input name="name" value={formData.name} onChange={handleChange} className="input-field" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Serial Number</label>
                        <input name="serial_number" value={formData.serial_number} onChange={handleChange} className="input-field" required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Department</label>
                            <input name="department" value={formData.department} onChange={handleChange} className="input-field" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Location</label>
                            <input name="location" value={formData.location} onChange={handleChange} className="input-field" required />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Purchase Date</label>
                        <input type="date" name="purchase_date" value={formData.purchase_date} onChange={handleChange} className="input-field" required />
                    </div>
                    <div className="pt-4 flex justify-end gap-3">
                        <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-ghost">Cancel</button>
                        <button type="submit" className="btn btn-primary">Create Asset</button>
                    </div>
                </form>
            </Modal>

            {/* History Modal */}
            <Modal isOpen={isHistoryOpen} onClose={() => setIsHistoryOpen(false)} title={`Maintenance History: ${selectedEquipment?.name}`}>
                <div className="space-y-4">
                    {selectedEquipment && requests.filter(r => r.equipment_id === selectedEquipment.id).length === 0 ? (
                        <div className="text-center text-[var(--text-muted)] py-4">No maintenance requests found.</div>
                    ) : (
                        selectedEquipment && requests.filter(r => r.equipment_id === selectedEquipment.id).map(req => (
                            <div key={req.id} className="p-3 border border-[var(--border-color)] rounded-lg bg-[var(--bg-app)]">
                                <div className="flex justify-between items-start">
                                    <h4 className="font-medium text-sm">{req.subject}</h4>
                                    <span className={`text-[10px] uppercase font-bold px-1 py-0.5 rounded ${req.status === 'repaired' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'
                                        }`}>
                                        {req.status.replace('_', ' ')}
                                    </span>
                                </div>
                                <p className="text-xs text-[var(--text-muted)] mt-1">
                                    Scheduled: {new Date(req.scheduled_date).toLocaleDateString()}
                                </p>
                            </div>
                        ))
                    )}
                </div>
                <div className="flex justify-end pt-4">
                    <button onClick={() => setIsHistoryOpen(false)} className="btn btn-ghost">Close</button>
                </div>
            </Modal>
        </div>
    );
};

export default EquipmentList;
