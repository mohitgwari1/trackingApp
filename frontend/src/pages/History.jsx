import { useState, useEffect } from 'react';
import apiService from '../services/api';

function History({ user }) {
    const [checkins, setCheckins] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    useEffect(() => {
        fetchHistory();
    }, []);

    const parseDate = (dateStr) => {
        if (!dateStr) return null;
        return new Date(dateStr.replace(' ', 'T') + 'Z');
    };

    const fetchHistory = async () => {
        setLoading(true);
        setError('');
        try {
            const params = {};
            if (startDate) params.start_date = startDate;
            if (endDate) params.end_date = endDate;

            const response = await apiService.getHistory(params);

            if (response.data.success) {
                setCheckins(response.data.data);
            }
        } catch (error) {
            setError(error.response?.data?.message || 'Failed to fetch history');
        } finally {
            setLoading(false);
        }
    };

    const handleFilter = (e) => {
        e.preventDefault();
        fetchHistory();
    };

    const totalHours = checkins?.reduce((total, checkin) => {
        if (checkin.checkout_time) {
            const checkinTime = parseDate(checkin.checkin_time);
            const checkoutTime = parseDate(checkin.checkout_time);
            const hours = (checkoutTime - checkinTime) / (1000 * 60 * 60);
            return total + hours;
        }
        return total;
    }, 0) || 0;

    if (loading && !checkins) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Visit History</h2>
                    <p className="mt-1 text-sm text-gray-500">Review your past check-ins and performance.</p>
                </div>
            </div>

            {/* Filter Form */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <form onSubmit={handleFilter} className="flex flex-wrap gap-4 items-end">
                    <div className="space-y-1">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Start Date</label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">End Date</label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                        />
                    </div>
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-md transition-all active:scale-95"
                        >
                            Filter
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setStartDate('');
                                setEndDate('');
                                fetchHistory();
                            }}
                            className="px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-bold transition-all"
                        >
                            Reset
                        </button>
                    </div>
                </form>
            </div>

            {/* Summary Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-4">
                    <div className="bg-blue-100 p-3 rounded-xl text-2xl">📋</div>
                    <div>
                        <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Total Visits</p>
                        <p className="text-2xl font-bold text-gray-900">{checkins?.length || 0}</p>
                    </div>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-4">
                    <div className="bg-green-100 p-3 rounded-xl text-2xl">⏳</div>
                    <div>
                        <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Hours Tracked</p>
                        <p className="text-2xl font-bold text-gray-900">{totalHours.toFixed(1)} h</p>
                    </div>
                </div>
            </div>

            {/* History Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {checkins?.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-4">Date / Time</th>
                                    <th className="px-6 py-4">Client</th>
                                    <th className="px-6 py-4">Duration</th>
                                    <th className="px-6 py-4">Distance</th>
                                    <th className="px-6 py-4">Notes</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {checkins.map((checkin) => {
                                    const checkinTime = parseDate(checkin.checkin_time);
                                    const checkoutTime = parseDate(checkin.checkout_time);
                                    const duration = checkoutTime
                                        ? ((checkoutTime - checkinTime) / (1000 * 60 * 60)).toFixed(1) + 'h'
                                        : 'Active';

                                    return (
                                        <tr key={checkin.id} className="hover:bg-blue-50/20 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="font-bold text-gray-900">{checkinTime.toLocaleDateString()}</div>
                                                <div className="text-xs text-gray-500">{checkinTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-gray-800">{checkin.client_name}</div>
                                                <div className="text-xs text-gray-400 max-w-xs truncate">{checkin.client_address}</div>
                                            </td>
                                            <td className="px-6 py-4 text-sm">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${duration === 'Active'
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-gray-100 text-gray-700'
                                                    }`}>
                                                    {duration}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {checkin.distance_from_client !== null ? (
                                                    <div className="flex flex-col">
                                                        <span className={`text-sm font-bold ${checkin.distance_from_client > 0.5 ? 'text-red-500' : 'text-gray-900'}`}>
                                                            {checkin.distance_from_client.toFixed(2)} km
                                                        </span>
                                                        <span className="text-[10px] text-gray-400 uppercase">proximity</span>
                                                    </div>
                                                ) : '-'}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500 italic max-w-xs truncate">
                                                {checkin.notes || '-'}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="p-20 text-center text-gray-400">
                        <p className="text-lg font-medium">No history found</p>
                        <p className="text-sm">Try adjusting your filters or complete a visit first.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default History;
