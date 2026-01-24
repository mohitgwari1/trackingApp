import { useState, useEffect } from 'react';
import apiService from '../services/api';

function Dashboard({ user }) {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (user) {
            fetchDashboardData();
        }
    }, [user?.role]);

    const fetchDashboardData = async () => {
        if (!user) return;
        setLoading(true);
        setError('');
        try {
            const response = user.role === 'manager'
                ? await apiService.getManagerStats()
                : await apiService.getEmployeeStats();

            if (response.data.success) {
                setStats(response.data.data);
            }
        } catch (err) {
            setError('Failed to load dashboard data');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-md">
                <p className="text-sm text-red-700 font-medium">{error}</p>
                <button
                    onClick={fetchDashboardData}
                    className="mt-2 text-xs text-red-600 underline hover:text-red-800"
                >
                    Try Again
                </button>
            </div>
        );
    }

    if (!user) return null;

    // Manager Dashboard View
    if (user.role === 'manager') {
        const summary = stats?.summary || {};
        const recentActivity = stats?.recent_activity || [];

        return (
            <div className="space-y-8 animate-fade-in">
                <div>
                    <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Team Overview</h2>
                    <p className="mt-1 text-sm text-gray-500">Real-time status of your field force today.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h3 className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Active Employees</h3>
                        <p className="text-4xl font-bold text-blue-600 mt-2">{summary.active_employees || 0}</p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h3 className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Total Check-ins</h3>
                        <p className="text-4xl font-bold text-green-600 mt-2">{summary.total_checkins || 0}</p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="text-lg font-bold text-gray-800">Recent Activity</h3>
                    </div>
                    <div className="overflow-x-auto">
                        {recentActivity.length > 0 ? (
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase">
                                    <tr>
                                        <th className="px-6 py-4">Employee</th>
                                        <th className="px-6 py-4">Client</th>
                                        <th className="px-6 py-4">Check-in Time</th>
                                        <th className="px-6 py-4">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {recentActivity.map((checkin) => (
                                        <tr key={checkin.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 font-medium text-gray-900">{checkin.employee_name}</td>
                                            <td className="px-6 py-4 text-gray-600">{checkin.client_name}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500">
                                                {new Date(checkin.checkin_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${checkin.status === 'checked_in'
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                    {checkin.status === 'checked_in' ? 'On Site' : 'Visited'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <div className="p-10 text-center text-gray-400">
                                No activity recorded yet today.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // Employee Dashboard View
    const todayStats = stats?.today_stats || {};
    const clients = stats?.assigned_clients || [];

    return (
        <div className="space-y-8 animate-fade-in">
            <div>
                <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Worker Dashboard</h2>
                <p className="mt-1 text-sm text-gray-500">Your schedule and performance for today.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Assigned Clients</h3>
                    <p className="text-4xl font-bold text-blue-600 mt-2">{clients.length}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Today's Visits</h3>
                    <p className="text-4xl font-bold text-purple-600 mt-2">{todayStats.checkins_count || 0}</p>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                    <h3 className="text-lg font-bold text-gray-800">My Clients</h3>
                </div>
                <div className="p-6">
                    {clients.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {clients.map((client) => (
                                <div key={client.id} className="p-4 border border-gray-100 rounded-xl hover:bg-blue-50/50 transition-colors shadow-sm">
                                    <h4 className="font-bold text-gray-900">{client.name}</h4>
                                    <p className="text-sm text-gray-500 mt-1">{client.address}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-10 text-gray-400">
                            No clients assigned to you yet.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
