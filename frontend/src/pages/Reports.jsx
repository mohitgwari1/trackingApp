import { useState, useEffect } from 'react';
import apiService from '../services/api';

function Reports({ user }) {
    if (!user) return null;

    const [reportData, setReportData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    const fetchReport = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await apiService.getDailySummary(date);
            if (response.data.success) {
                setReportData(response.data.data);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch report');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReport();
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        fetchReport();
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Daily Team Summary</h2>
                    <p className="mt-1 text-sm text-gray-500">Monitor your team's productivity and visits.</p>
                </div>

                <form onSubmit={handleSubmit} className="flex items-center gap-2">
                    <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium shadow-md transition-all active:scale-95 disabled:opacity-50"
                    >
                        {loading ? 'Generating...' : 'Generate'}
                    </button>
                </form>
            </div>

            {error && (
                <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-md">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <span className="text-red-400">⚠️</span>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-red-700">{error}</p>
                        </div>
                    </div>
                </div>
            )}

            {reportData && (
                <>
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            { label: 'Total Check-ins', value: reportData.team_stats.total_checkins, color: 'blue' },
                            { label: 'Total Hours', value: reportData.team_stats.total_hours.toFixed(1), color: 'green' },
                            { label: 'Active Members', value: reportData.team_stats.active_members, color: 'purple' },
                            { label: 'Team Coverage', value: `${((reportData.team_stats.active_members / reportData.team_stats.total_team_members) * 100).toFixed(0)}%`, color: 'orange' }
                        ].map((stat, i) => (
                            <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
                                <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">{stat.label}</p>
                                <p className={`text-3xl font-bold text-${stat.color}-600 mt-2`}>{stat.value}</p>
                            </div>
                        ))}
                    </div>

                    {/* Employee Table */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800">Employee Performance</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Employee</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Check-ins</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Hours Worked</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Unique Clients</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {reportData.employee_breakdown.map((emp) => (
                                        <tr key={emp.employee_id} className="hover:bg-blue-50/30 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-gray-900">{emp.employee_name}</div>
                                                <div className="text-xs text-gray-500">{emp.email}</div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600 font-medium">
                                                {emp.total_checkins}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="flex-1 bg-gray-100 h-1.5 rounded-full max-w-[60px] overflow-hidden">
                                                        <div
                                                            className="bg-green-500 h-full rounded-full"
                                                            style={{ width: `${Math.min((emp.working_hours / 8) * 100, 100)}%` }}
                                                        ></div>
                                                    </div>
                                                    <span className="text-sm font-semibold">{emp.working_hours} h</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600">
                                                {emp.unique_clients_visited}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${emp.total_checkins > 0
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-gray-100 text-gray-600'
                                                    }`}>
                                                    {emp.total_checkins > 0 ? 'Active' : 'Missing'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}

            {!loading && !reportData && !error && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-20 text-center">
                    <p className="text-gray-400">Select a date and click Generate to see the report.</p>
                </div>
            )}
        </div>
    );
}

export default Reports;
