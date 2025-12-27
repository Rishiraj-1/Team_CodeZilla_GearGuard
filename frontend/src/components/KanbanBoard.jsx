import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Plus, Clock, User, AlertTriangle, CheckCircle, Trash2 } from 'lucide-react';
import api from '../api';
import Modal from './ui/Modal';

const COLUMNS = {
    new: { id: 'new', title: 'New Request', color: 'bg-blue-500' },
    in_progress: { id: 'in_progress', title: 'In Progress', color: 'bg-yellow-500' },
    repaired: { id: 'repaired', title: 'Repaired', color: 'bg-green-500' },
    scrap: { id: 'scrap', title: 'Scrap', color: 'bg-red-500' },
};

const KanbanBoard = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [equipmentList, setEquipmentList] = useState([]);
    const [technicians, setTechnicians] = useState([]);
    const [selectedRequest, setSelectedRequest] = useState(null);

    // Create Form Data
    const [formData, setFormData] = useState({
        subject: '',
        equipment_id: '',
        request_type: 'corrective',
        priority: 'normal'
    });

    // Edit Form Data
    const [editFormData, setEditFormData] = useState({
        technician_id: '',
        duration_hours: 0,
        status: ''
    });

    const fetchData = async () => {
        try {
            const [reqRes, eqRes, techRes] = await Promise.all([
                api.get('/requests/'),
                api.get('/equipment/'),
                api.get('/technicians/')
            ]);
            setRequests(reqRes.data);
            setEquipmentList(eqRes.data);
            setTechnicians(techRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const onDragEnd = async (result) => {
        const { destination, source, draggableId } = result;

        if (!destination) return;
        if (destination.droppableId === source.droppableId && destination.index === source.index) return;

        // Optimistic Update
        const newStatus = destination.droppableId;
        const updatedRequests = requests.map(req =>
            req.id.toString() === draggableId ? { ...req, status: newStatus } : req
        );
        setRequests(updatedRequests);

        // API Call
        try {
            await api.put(`/requests/${draggableId}`, { status: newStatus });
        } catch (error) {
            console.error('Failed to update status:', error);
            fetchData(); // Revert on error
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/requests/', formData);
            setIsModalOpen(false);
            setFormData({ subject: '', equipment_id: '', request_type: 'corrective', priority: 'normal' });
            fetchData();
        } catch (error) {
            alert('Failed to create request');
        }
    };

    const handleEdit = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/requests/${selectedRequest.id}`, editFormData);
            setIsEditModalOpen(false);
            fetchData();
        } catch (error) {
            alert('Failed to update request');
        }
    };

    const openEditModal = (req) => {
        setSelectedRequest(req);
        setEditFormData({
            technician_id: req.technician_id || '',
            duration_hours: req.duration_hours || 0,
            status: req.status
        });
        setIsEditModalOpen(true);
    };

    const getColumnRequests = (status) => requests.filter(r => r.status === status);

    // Filter technicians based on team? Requirement: "Only technicians of that team can pick or assign the task".
    // However, I didn't implement strict team linking in the frontend for simplicity, assumes all techs visible.
    // Ideally filter `technicians` where `tech.team_id === selectedRequest.team_id`.
    const availableTechnicians = selectedRequest?.team_id
        ? technicians.filter(t => t.team_id === selectedRequest.team_id)
        : technicians;

    return (
        <div className="h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Maintenance Operations</h2>
                <button onClick={() => setIsModalOpen(true)} className="btn btn-primary shadow-lg shadow-indigo-500/20">
                    <Plus size={18} /> New Request
                </button>
            </div>

            {loading ? (
                <div>Loading...</div>
            ) : (
                <DragDropContext onDragEnd={onDragEnd}>
                    <div className="flex gap-4 h-full overflow-x-auto pb-4">
                        {Object.entries(COLUMNS).map(([status, col]) => (
                            <div key={status} className="flex-1 min-w-[300px] flex flex-col bg-[var(--bg-glass)] border border-[var(--border-color)] rounded-xl backdrop-blur-md">
                                <div className={`p-4 border-b border-[var(--border-color)] flex items-center justify-between`}>
                                    <div className="flex items-center gap-2">
                                        <div className={`w-3 h-3 rounded-full ${col.color}`}></div>
                                        <h3 className="font-semibold">{col.title}</h3>
                                    </div>
                                    <span className="bg-[var(--bg-surface)] px-2 py-0.5 rounded text-xs text-[var(--text-muted)] border border-[var(--border-color)]">
                                        {getColumnRequests(status).length}
                                    </span>
                                </div>

                                <Droppable droppableId={status}>
                                    {(provided, snapshot) => (
                                        <div
                                            ref={provided.innerRef}
                                            {...provided.droppableProps}
                                            className={`flex-1 p-3 flex flex-col gap-3 overflow-y-auto transition-colors ${snapshot.isDraggingOver ? 'bg-[var(--primary)]/5' : ''
                                                }`}
                                        >
                                            {getColumnRequests(status).map((request, index) => (
                                                <Draggable key={request.id.toString()} draggableId={request.id.toString()} index={index}>
                                                    {(provided, snapshot) => (
                                                        <div
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            {...provided.dragHandleProps}
                                                            onClick={() => openEditModal(request)}
                                                            className={`bg-[var(--bg-surface)] p-4 rounded-lg shadow-sm border border-[var(--border-color)] hover:shadow-md transition-shadow group cursor-pointer ${snapshot.isDragging ? 'shadow-xl ring-2 ring-[var(--primary)] rotate-2' : ''
                                                                }`}
                                                            style={provided.draggableProps.style}
                                                        >
                                                            <div className="flex justify-between items-start mb-2">
                                                                <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${request.request_type === 'corrective' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'
                                                                    }`}>
                                                                    {request.request_type}
                                                                </span>
                                                                {request.priority === 'high' && <AlertTriangle size={14} className="text-orange-500" />}
                                                            </div>

                                                            <h4 className="font-medium text-sm mb-1">{request.subject}</h4>
                                                            <p className="text-xs text-[var(--text-muted)] mb-3">
                                                                {equipmentList.find(e => e.id === request.equipment_id)?.name || 'Unknown Equipment'}
                                                            </p>

                                                            <div className="flex items-center justify-between mt-auto pt-2 border-t border-[var(--border-color)]">
                                                                <div className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
                                                                    <User size={12} />
                                                                    <span>
                                                                        {request.technician_id
                                                                            ? technicians.find(t => t.id === request.technician_id)?.name || 'Assigned'
                                                                            : 'Unassigned'}
                                                                    </span>
                                                                </div>
                                                                <div className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
                                                                    <Clock size={12} />
                                                                    <span>{new Date(request.scheduled_date).toLocaleDateString()}</span>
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
                            </div>
                        ))}
                    </div>
                </DragDropContext>
            )}

            {/* Create Modal */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create Maintenance Request">
                <form onSubmit={handleCreate} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Subject</label>
                        <input
                            value={formData.subject}
                            onChange={e => setFormData({ ...formData, subject: e.target.value })}
                            className="input-field"
                            required
                            placeholder="e.g. Engine Overheating"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Equipment</label>
                            <select
                                value={formData.equipment_id}
                                onChange={e => setFormData({ ...formData, equipment_id: e.target.value })}
                                className="input-field"
                                required
                            >
                                <option value="">Select Equipment</option>
                                {equipmentList.map(eq => (
                                    <option key={eq.id} value={eq.id}>{eq.name} ({eq.serial_number})</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Type</label>
                            <select
                                value={formData.request_type}
                                onChange={e => setFormData({ ...formData, request_type: e.target.value })}
                                className="input-field"
                            >
                                <option value="corrective">Corrective</option>
                                <option value="preventive">Preventive</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-ghost">Cancel</button>
                        <button type="submit" className="btn btn-primary">Create Request</button>
                    </div>
                </form>
            </Modal>

            {/* Edit Modal (Assignment) */}
            <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Update Request">
                <form onSubmit={handleEdit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Technician Assignment</label>
                        <select
                            value={editFormData.technician_id}
                            onChange={e => setEditFormData({ ...editFormData, technician_id: e.target.value })}
                            className="input-field"
                        >
                            <option value="">Unassigned</option>
                            {availableTechnicians.map(tech => (
                                <option key={tech.id} value={tech.id}>{tech.name}</option>
                            ))}
                        </select>
                        {selectedRequest?.team_id && availableTechnicians.length === 0 && (
                            <p className="text-xs text-red-400 mt-1">No technicians found in assigned team.</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Duration (Hours)</label>
                        <input
                            type="number"
                            step="0.5"
                            value={editFormData.duration_hours}
                            onChange={e => setEditFormData({ ...editFormData, duration_hours: parseFloat(e.target.value) })}
                            className="input-field"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Status</label>
                        <select
                            value={editFormData.status}
                            onChange={e => setEditFormData({ ...editFormData, status: e.target.value })}
                            className="input-field"
                        >
                            {Object.keys(COLUMNS).map(key => (
                                <option key={key} value={key}>{COLUMNS[key].title}</option>
                            ))}
                        </select>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={() => setIsEditModalOpen(false)} className="btn btn-ghost">Cancel</button>
                        <button type="submit" className="btn btn-primary">Save Changes</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default KanbanBoard;
