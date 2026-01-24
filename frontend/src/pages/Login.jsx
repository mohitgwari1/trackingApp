import { useState } from 'react';
import apiService from '../services/api';

function Login({ onLogin }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await apiService.login({ email, password });

            if (response.data.success) {
                onLogin(response.data.data.user, response.data.data.token);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
            <div className="bg-white p-10 rounded-3xl shadow-xl shadow-slate-200 w-full max-w-md border border-slate-100">
                <div className="text-center mb-10">
                    <div className="inline-block bg-blue-600 p-4 rounded-2xl shadow-lg shadow-blue-100 mb-4">
                        <span className="text-white text-3xl font-bold">U</span>
                    </div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                        Unolo Tracker
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">Field Force Management Simplified</p>
                </div>

                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg mb-6 flex items-center gap-3">
                        <span className="text-red-500 text-lg">⚠️</span>
                        <p className="text-red-800 text-sm font-semibold">{error}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-slate-700 text-xs font-bold uppercase tracking-widest mb-2 px-1">
                            Email Address
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-5 py-3 border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder:text-slate-300"
                            placeholder="name@unolo.com"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-slate-700 text-xs font-bold uppercase tracking-widest mb-2 px-1">
                            Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-5 py-3 border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder:text-slate-300"
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-bold shadow-lg shadow-blue-100 transition-all active:scale-[0.98] disabled:opacity-50"
                    >
                        {loading ? 'Authenticating...' : 'Sign In To Dashboard'}
                    </button>
                </form>

                <div className="mt-10 pt-8 border-t border-slate-100">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Manager</p>
                            <p className="text-[11px] text-slate-600 break-all">manager@unolo.com</p>
                        </div>
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Worker</p>
                            <p className="text-[11px] text-slate-600 break-all">rahul@unolo.com</p>
                        </div>
                    </div>
                    <p className="text-center text-slate-400 text-[10px] mt-4 font-medium uppercase tracking-widest">Default Password: password123</p>
                </div>
            </div>
        </div>
    );
}

export default Login;
