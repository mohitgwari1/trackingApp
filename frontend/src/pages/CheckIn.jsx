import { useState, useEffect } from 'react';
import apiService from '../services/api';

function CheckIn({ user }) {
    const [clients, setClients] = useState([]);
    const [selectedClient, setSelectedClient] = useState('');
    const [notes, setNotes] = useState('');
    const [location, setLocation] = useState(null);
    const [activeCheckin, setActiveCheckin] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [distance, setDistance] = useState(null);

    /**
     * Calculate the great-circle distance between two points (Haversine formula).
     * Used for real-time proximity warnings in the UI.
     */
    const calculateDistance = (lat1, lon1, lat2, lon2) => {
        if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
        const R = 6371; // Earth's mean radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    };

    useEffect(() => {
        fetchData();
        getCurrentLocation();
    }, []);

    useEffect(() => {
        if (selectedClient && location) {
            const client = clients.find(c => c.id === parseInt(selectedClient));
            if (client) {
                const d = calculateDistance(
                    location.latitude,
                    location.longitude,
                    client.latitude,
                    client.longitude
                );
                setDistance(d);
            }
        } else {
            setDistance(null);
        }
    }, [selectedClient, location, clients]);

    const fetchData = async () => {
        try {
            const [clientsRes, activeRes] = await Promise.all([
                apiService.getClients(),
                apiService.getActiveCheckin()
            ]);

            if (clientsRes.data.success) {
                setClients(clientsRes.data.data);
            }
            if (activeRes.data.success) {
                setActiveCheckin(activeRes.data.data);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load clients');
        } finally {
            setLoading(false);
        }
    };

    const getCurrentLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setLocation({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude
                    });
                },
                (err) => {
                    // Fallback to Gurugram coordinates for development/testing if location is denied
                    setLocation({ latitude: 28.4595, longitude: 77.0266 });
                }
            );
        }
    };

    const handleCheckIn = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setSubmitting(true);

        try {
            const response = await apiService.checkIn({
                client_id: selectedClient,
                latitude: location?.latitude,
                longitude: location?.longitude,
                notes: notes
            });

            if (response.data.success) {
                setSuccess('Checked in successfully!');
                setSelectedClient('');
                setNotes('');
                fetchData(); // Refresh data
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Check-in failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handleCheckOut = async () => {
        setError('');
        setSuccess('');
        setSubmitting(true);

        try {
            const response = await apiService.checkOut();

            if (response.data.success) {
                setSuccess('Checked out successfully!');
                setActiveCheckin(null);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Checkout failed');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Check In / Out</h2>
                    <p className="mt-1 text-sm text-gray-500">Record your client visits with location validation.</p>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-md">
                    <div className="flex">
                        <span className="text-red-400">⚠️</span>
                        <p className="ml-3 text-sm text-red-700 font-medium">{error}</p>
                    </div>
                </div>
            )}

            {success && (
                <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded-md">
                    <div className="flex">
                        <span className="text-green-400">✅</span>
                        <p className="ml-3 text-sm text-green-700 font-medium">{success}</p>
                    </div>
                </div>
            )}

            {/* Current Status Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Location Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Your Location</h3>
                    {location ? (
                        <div className="flex items-center gap-3">
                            <div className="bg-blue-100 p-2 rounded-lg">
                                <span className="text-blue-600">📍</span>
                            </div>
                            <div>
                                <p className="text-lg font-bold text-gray-900">Active</p>
                                <p className="text-xs text-gray-500">{location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}</p>
                            </div>
                        </div>
                    ) : (
                        <div className="animate-pulse flex items-center gap-3">
                            <div className="bg-gray-100 h-10 w-10 rounded-lg"></div>
                            <div className="h-4 bg-gray-100 rounded w-24"></div>
                        </div>
                    )}
                </div>

                {/* Active Session Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Active Session</h3>
                    {activeCheckin ? (
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-lg font-bold text-blue-600">{activeCheckin.client_name}</p>
                                <p className="text-xs text-gray-500">Started: {new Date(activeCheckin.checkin_time).toLocaleTimeString()}</p>
                            </div>
                            <button
                                onClick={handleCheckOut}
                                disabled={submitting}
                                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-all active:scale-95 disabled:opacity-50"
                            >
                                {submitting ? '...' : 'Checkout'}
                            </button>
                        </div>
                    ) : (
                        <p className="text-gray-400 italic text-sm">No active check-in found.</p>
                    )}
                </div>
            </div>

            {/* Check-in Form */}
            {!activeCheckin && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
                        <h3 className="text-lg font-bold text-gray-800">New Client Visit</h3>
                    </div>
                    <form onSubmit={handleCheckIn} className="p-6 space-y-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Select Client</label>
                            <select
                                value={selectedClient}
                                onChange={(e) => setSelectedClient(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                required
                            >
                                <option value="">Choose a client...</option>
                                {clients.map((client) => (
                                    <option key={client.id} value={client.id}>
                                        {client.name} - {client.address.split(',')[0]}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Visit Notes</label>
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                rows="3"
                                placeholder="What's the purpose of this visit?"
                            />
                        </div>

                        {distance !== null && (
                            <div className={`p-4 rounded-xl flex items-center justify-between ${distance > 0.5 ? 'bg-yellow-50 border border-yellow-100' : 'bg-green-50 border border-green-100'}`}>
                                <div>
                                    <p className={`text-xs font-bold uppercase tracking-wider ${distance > 0.5 ? 'text-yellow-600' : 'text-green-600'}`}>Proximity</p>
                                    <p className={`text-sm font-medium ${distance > 0.5 ? 'text-yellow-800' : 'text-green-800'}`}>
                                        {distance.toFixed(2)} km from client
                                    </p>
                                </div>
                                {distance > 0.5 && <span className="text-xl">⚠️</span>}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={submitting || !selectedClient || !location}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold shadow-lg shadow-blue-200 transition-all active:scale-[0.98] disabled:opacity-50"
                        >
                            {submitting ? 'Recording Visit...' : 'Check In Now'}
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}

export default CheckIn;
