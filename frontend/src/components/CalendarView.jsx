import React, { useState, useEffect } from 'react';
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, format, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import api from '../api';
import Modal from './ui/Modal';

const CalendarView = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [requests, setRequests] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [equipmentList, setEquipmentList] = useState([]);

    // Reuse form logic or abstract it? For speed, duplicating simplified version
    const [formData, setFormData] = useState({
        subject: '',
        equipment_id: '',
        request_type: 'preventive',
        scheduled_date: ''
    });

    const fetchData = async () => {
        try {
            const [reqRes, eqRes] = await Promise.all([
                api.get('/requests/'),
                api.get('/equipment/')
            ]);
            setRequests(reqRes.data.filter(r => r.request_type === 'preventive'));
            setEquipmentList(eqRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    useEffect(() => {
        fetchData();
    }, [currentDate]);

    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

    const handleDayClick = (day) => {
        setSelectedDate(day);
        setFormData({
            ...formData,
            scheduled_date: format(day, 'yyyy-MM-dd'),
            request_type: 'preventive'
        });
        setIsModalOpen(true);
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/requests/', formData);
            setIsModalOpen(false);
            fetchData();
        } catch (error) {
            alert('Failed to schedule maintenance');
        }
    };

    return (
        <div className="h-full flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold">Preventive Schedule</h2>
                    <p className="text-[var(--text-muted)]">Plan maintenance activities</p>
                </div>
                <div className="flex items-center gap-4 bg-[var(--bg-surface)] p-1 rounded-lg border border-[var(--border-color)]">
                    <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="p-2 hover:bg-[var(--bg-app)] rounded"><ChevronLeft size={20} /></button>
                    <span className="font-bold min-w-[120px] text-center">{format(currentDate, 'MMMM yyyy')}</span>
                    <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-2 hover:bg-[var(--bg-app)] rounded"><ChevronRight size={20} /></button>
                </div>
            </div>

            <div className="flex-1 glass-panel p-6 overflow-hidden flex flex-col">
                {/* Week Headers */}
                <div className="grid grid-cols-7 mb-4">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                        <div key={day} className="text-center font-bold text-[var(--text-muted)] uppercase text-xs">{day}</div>
                    ))}
                </div>

                {/* Days Grid */}
                <div className="flex-1 grid grid-cols-7 grid-rows-6 gap-2">
                    {calendarDays.map((day, idx) => {
                        const dayRequests = requests.filter(r => isSameDay(new Date(r.scheduled_date), day));
                        const isCurrentMonth = isSameMonth(day, monthStart);
                        const isToday = isSameDay(day, new Date());

                        return (
                            <div
                                key={idx}
                                onClick={() => handleDayClick(day)}
                                className={`
                            border rounded-lg p-2 transition-all cursor-pointer hover:border-[var(--primary)] flex flex-col gap-1
                            ${isCurrentMonth ? 'bg-[var(--bg-surface)] border-[var(--border-color)]' : 'bg-transparent border-transparent opacity-30'}
                            ${isToday ? 'ring-2 ring-[var(--primary)]' : ''}
                        `}
                            >
                                <div className="text-sm font-medium flex justify-between">
                                    <span>{format(day, 'd')}</span>
                                    {dayRequests.length > 0 && (
                                        <span className="bg-blue-500 text-white text-[10px] px-1.5 rounded-full">{dayRequests.length}</span>
                                    )}
                                </div>

                                <div className="flex-1 overflow-y-auto space-y-1 scrollbar-hide">
                                    {dayRequests.map(req => (
                                        <div key={req.id} className="text-[10px] bg-blue-500/10 text-blue-500 p-1 rounded truncate border-l-2 border-blue-500">
                                            {req.subject}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={`Schedule on ${format(selectedDate, 'MMM d, yyyy')}`}>
                <form onSubmit={handleCreate} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Subject</label>
                        <input
                            value={formData.subject}
                            onChange={e => setFormData({ ...formData, subject: e.target.value })}
                            className="input-field"
                            required
                        />
                    </div>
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
                                <option key={eq.id} value={eq.id}>{eq.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-ghost">Cancel</button>
                        <button type="submit" className="btn btn-primary">Schedule Event</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default CalendarView;
