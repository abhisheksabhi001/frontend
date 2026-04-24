'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Building2, MapPin, Star, ToggleLeft, ToggleRight, Plus, PenSquare, Trash2, Search } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getAdminStats, getAllDistricts, getAllPlaces, togglePlaceActive, togglePlaceFeatured, deletePlace, createDistrict, createPlace, updatePlace, searchGoogleImages } from '@/lib/api';

export default function AdminPage() {
    const [stats, setStats] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');
    const [districts, setDistricts] = useState([]);
    const [places, setPlaces] = useState([]);
    const [loading, setLoading] = useState(true);
    const [fetchingImages, setFetchingImages] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [districtForm, setDistrictForm] = useState({ district_name: '', short_description: '', best_season_to_visit: '', famous_for: '' });
    const [placeForm, setPlaceForm] = useState({ 
        place_name: '', 
        district_id: '', 
        category: 'Temple', 
        short_description: '', 
        full_description: '',
        entry_fee: 'Free', 
        safety_status: 'Safe',
        google_maps_link: '',
        main_image: '',
        image_gallery: '' // Comma separated string for the form
    });
    const [editingPlace, setEditingPlace] = useState(null);
    const [msg, setMsg] = useState('');
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!authLoading && (!user || user.role !== 'admin')) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (!user || user.role !== 'admin') return;
        Promise.all([getAdminStats(), getAllDistricts(), getAllPlaces({ limit: 50 })])
            .then(([s, d, p]) => {
                setStats(s.data);
                setDistricts(d.data);
                setPlaces(p.data);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const flash = (m) => { setMsg(m); setTimeout(() => setMsg(''), 3000); };

    const handleToggleActive = async (id) => {
        try {
            const res = await togglePlaceActive(id);
            setPlaces(p => p.map(x => x._id === id ? { ...x, is_active: res.data.is_active } : x));
            flash('Updated!');
        } catch (e) { console.error(e); }
    };

    const handleAutoFetchImages = async () => {
        if (!placeForm.place_name) {
            flash('Please enter a Place Name first!');
            return;
        }
        setFetchingImages(true);
        try {
            const res = await searchGoogleImages(placeForm.place_name);
            if (res.data && res.data.length > 0) {
                setPlaceForm(p => ({
                    ...p,
                    main_image: res.data[0],
                    image_gallery: res.data.slice(1, 10).join(', ')
                }));
                flash('Images auto-filled from Google!');
            } else {
                flash('No images found on Google.');
            }
        } catch (err) {
            flash('Error fetching images.');
        } finally {
            setFetchingImages(false);
        }
    };

    const handleAddDistrict = async (e) => {
        e.preventDefault();
        try {
            await createDistrict({ ...districtForm, famous_for: districtForm.famous_for.split(',').map(s => s.trim()) });
            flash('District added!');
            const d = await getAllDistricts();
            setDistricts(d.data);
            setDistrictForm({ district_name: '', short_description: '', best_season_to_visit: '', famous_for: '' });
        } catch (e) { flash('Error: ' + e.message); }
    };

    const handleAddPlace = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...placeForm,
                image_gallery: placeForm.image_gallery.split(',').map(s => s.trim()).filter(s => s)
            };

            if (editingPlace) {
                await updatePlace(editingPlace._id, payload);
                flash('Place updated!');
            } else {
                await createPlace(payload);
                flash('Place added!');
            }

            const p = await getAllPlaces({ limit: 50 });
            setPlaces(p.data);
            setEditingPlace(null);
            setPlaceForm({ 
                place_name: '', district_id: '', category: 'Temple', 
                short_description: '', full_description: '', 
                entry_fee: 'Free', safety_status: 'Safe',
                google_maps_link: '', main_image: '', image_gallery: ''
            });
            setActiveTab('places');
        } catch (e) { flash('Error: ' + e.message); }
    };

    const startEditPlace = (p) => {
        setEditingPlace(p);
        setPlaceForm({
            place_name: p.place_name,
            district_id: p.district_id?._id || p.district_id,
            category: p.category,
            short_description: p.short_description,
            full_description: p.full_description || '',
            entry_fee: p.entry_fee || 'Free',
            safety_status: p.safety_status || 'Safe',
            google_maps_link: p.google_maps_link || '',
            main_image: p.main_image || '',
            image_gallery: (p.image_gallery || []).join(', ')
        });
        setActiveTab('add-place');
    };

    const TABS = ['overview', 'districts', 'places', 'api-keys', 'add-district', 'add-place'];

    if (authLoading || !user || user.role !== 'admin') {
        return (
            <div className="min-h-screen pt-28 flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />
                <p className="text-white/60">Verifying access...</p>
            </div>
        );
    }

    const searchResults = searchQuery.trim() 
        ? places
            .filter(p => p.place_name.toLowerCase().includes(searchQuery.toLowerCase().trim()))
            .sort((a, b) => {
                const query = searchQuery.toLowerCase().trim();
                const nameA = a.place_name.toLowerCase();
                const nameB = b.place_name.toLowerCase();
                if (nameA === query && nameB !== query) return -1;
                if (nameB === query && nameA !== query) return 1;
                const startsA = nameA.startsWith(query);
                const startsB = nameB.startsWith(query);
                if (startsA && !startsB) return -1;
                if (!startsA && startsB) return 1;
                return nameA.localeCompare(nameB);
            })
        : [];

    return (
        <div className="min-h-screen pt-28 pb-20 px-4">
            <div className="max-w-6xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="font-display text-3xl font-bold text-white">Admin Dashboard</h1>
                        <p className="text-white/50">Manage districts, places, and content</p>
                    </div>
                    <Link href="/" className="btn-outline text-sm">← Back to Site</Link>
                </div>

                {msg && (
                    <div className="mb-6 bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 px-5 py-3 rounded-xl text-sm">{msg}</div>
                )}

                {/* Tabs and Global Search */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div className="flex flex-wrap gap-2">
                        {TABS.map(tab => (
                            <button
                                key={tab}
                                onClick={() => {
                                    setActiveTab(tab);
                                    if (tab !== 'add-place') setEditingPlace(null);
                                }}
                                className={`px-4 py-2 rounded-full text-sm font-semibold capitalize transition-all ${activeTab === tab ? 'bg-violet-600 text-white' : 'glass text-white/60 hover:text-white'}`}
                            >
                                {tab === 'add-place' ? (editingPlace ? 'Edit Place' : 'Add Place') : tab.replace('-', ' ')}
                            </button>
                        ))}
                    </div>

                    {/* Search Bar */}
                    <div className="relative w-full md:w-72 z-50">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={16} />
                            <input
                                type="text"
                                placeholder="Search & edit place..."
                                className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-9 pr-4 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-violet-500/50 transition-colors"
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setShowSuggestions(true);
                                }}
                                onFocus={() => setShowSuggestions(true)}
                                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                            />
                        </div>
                        {showSuggestions && searchQuery.trim().length > 0 && (
                            <div className="absolute top-full mt-2 w-full bg-[#1a142e] border border-white/10 rounded-xl shadow-xl overflow-hidden max-h-60 overflow-y-auto">
                                {searchResults.length > 0 ? (
                                    searchResults.map(p => (
                                        <div
                                            key={p._id}
                                            className="px-4 py-3 hover:bg-white/5 cursor-pointer border-b border-white/5 last:border-0 transition-colors"
                                            onClick={() => {
                                                startEditPlace(p);
                                                setSearchQuery('');
                                                setShowSuggestions(false);
                                            }}
                                        >
                                            <div className="text-white text-sm font-medium">{p.place_name}</div>
                                            <div className="text-white/40 text-xs">{p.district_id?.district_name || 'No District'} • {p.category}</div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="px-4 py-3 text-white/40 text-sm">No places found</div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="w-10 h-10 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : (
                    <>
                        {/* ── Overview ─────────────────────────────── */}
                        {activeTab === 'overview' && stats && (
                            <div className="space-y-6">
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {[
                                        { label: 'Districts', value: stats.districts, icon: '🗺️' },
                                        { label: 'Places', value: stats.places, icon: '📍' },
                                        { label: 'Reviews', value: stats.reviews, icon: '⭐' },
                                    ].map(s => (
                                        <div key={s.label} className="glass-card p-6 text-center">
                                            <div className="text-4xl mb-2">{s.icon}</div>
                                            <div className="text-3xl font-black text-white">{s.value}</div>
                                            <div className="text-white/50 text-sm">{s.label}</div>
                                        </div>
                                    ))}
                                </div>

                                {stats.categoryCounts?.length > 0 && (
                                    <div className="glass-card p-6">
                                        <h3 className="font-semibold text-white mb-4">Places by Category</h3>
                                        <div className="space-y-3">
                                            {stats.categoryCounts.map(c => (
                                                <div key={c._id} className="flex items-center gap-3">
                                                    <span className="text-white/60 text-sm w-32">{c._id}</span>
                                                    <div className="flex-1 bg-white/5 rounded-full h-2 overflow-hidden">
                                                        <div className="h-full bg-gradient-to-r from-violet-500 to-purple-600 rounded-full" style={{ width: `${(c.count / stats.places) * 100}%` }} />
                                                    </div>
                                                    <span className="text-violet-300 text-sm font-semibold w-6">{c.count}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ── Districts List ────────────────────────── */}
                        {activeTab === 'districts' && (
                            <div className="glass-card overflow-hidden">
                                <table className="w-full text-sm">
                                    <thead className="border-b border-white/10">
                                        <tr className="text-left text-white/40 text-xs uppercase tracking-wider">
                                            <th className="px-5 py-3">District</th>
                                            <th className="px-5 py-3">HQ</th>
                                            <th className="px-5 py-3">Best Season</th>
                                            <th className="px-5 py-3">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {districts.map(d => (
                                            <tr key={d._id} className="hover:bg-white/5 transition-colors">
                                                <td className="px-5 py-3 text-white font-medium">{d.district_name}</td>
                                                <td className="px-5 py-3 text-white/60">{d.headquarters}</td>
                                                <td className="px-5 py-3 text-white/60">{d.best_season_to_visit}</td>
                                                <td className="px-5 py-3">
                                                    <Link href={`/districts/${d.slug || d._id}`} className="text-violet-400 hover:text-violet-300 text-xs transition-colors">View →</Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* ── Places List ───────────────────────────── */}
                        {activeTab === 'places' && (
                            <div className="glass-card overflow-hidden">
                                <table className="w-full text-sm">
                                    <thead className="border-b border-white/10">
                                        <tr className="text-left text-white/40 text-xs uppercase tracking-wider">
                                            <th className="px-5 py-3">Place</th>
                                            <th className="px-5 py-3">Category</th>
                                            <th className="px-5 py-3">District</th>
                                            <th className="px-5 py-3">Active</th>
                                            <th className="px-5 py-3">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {places.map(p => (
                                            <tr key={p._id} className="hover:bg-white/5 transition-colors">
                                                <td className="px-5 py-3 text-white font-medium">{p.place_name}</td>
                                                <td className="px-5 py-3 text-white/60">{p.category}</td>
                                                <td className="px-5 py-3 text-white/60">{p.district_id?.district_name}</td>
                                                <td className="px-5 py-3">
                                                    <button onClick={() => handleToggleActive(p._id)}>
                                                        {p.is_active
                                                            ? <ToggleRight className="text-emerald-400" size={22} />
                                                            : <ToggleLeft className="text-white/30" size={22} />}
                                                    </button>
                                                </td>
                                                <td className="px-5 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <button 
                                                            onClick={() => startEditPlace(p)}
                                                            className="text-violet-400 hover:text-violet-300 transition-colors"
                                                            title="Edit Details"
                                                        >
                                                            <PenSquare size={16} />
                                                        </button>
                                                        <Link href={`/places/${p.slug || p._id}`} className="text-white/40 hover:text-white text-xs transition-colors" target="_blank">View →</Link>
                                                        <button 
                                                            onClick={async () => {
                                                                if (window.confirm(`Are you sure you want to delete ${p.place_name}?`)) {
                                                                    try {
                                                                        await deletePlace(p._id);
                                                                        setPlaces(prev => prev.filter(x => x._id !== p._id));
                                                                        flash('Place deleted successfully!');
                                                                    } catch (err) {
                                                                        flash('Error deleting place: ' + err.message);
                                                                    }
                                                                }
                                                            }}
                                                            className="text-red-400 hover:text-red-300 transition-colors"
                                                            title="Delete Place"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* ── API Keys ──────────────────────────── */}
                        {activeTab === 'api-keys' && (
                            <div className="space-y-6">
                                <div className="glass-card p-8">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="w-12 h-12 bg-amber-500/20 rounded-2xl flex items-center justify-center text-2xl">🔑</div>
                                        <div>
                                            <h2 className="font-display text-xl font-bold text-white">Project API Keys</h2>
                                            <p className="text-white/40 text-sm">Manage external integrations and secret keys</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {[
                                            {
                                                name: 'Google Maps API',
                                                description: 'Required for displaying interactive maps on place details.',
                                                status: 'Embedded (No key needed)',
                                                active: true,
                                                tag: 'Internal',
                                                color: 'emerald'
                                            },
                                            {
                                                name: 'Google Image Search',
                                                description: 'Used for auto-filling place images from Google search.',
                                                status: stats.integrations?.google_search ? 'Scraper Active' : 'Not Found',
                                                active: stats.integrations?.google_search,
                                                tag: stats.integrations?.google_search ? 'Active' : 'Missing',
                                                color: stats.integrations?.google_search ? 'emerald' : 'red'
                                            },
                                            {
                                                name: 'MongoDB Atlas',
                                                description: 'Connection string for the cloud/local database.',
                                                status: stats.integrations?.mongodb ? 'Connected' : 'Disconnected',
                                                active: stats.integrations?.mongodb,
                                                tag: stats.integrations?.mongodb ? 'Configured' : 'Missing',
                                                color: stats.integrations?.mongodb ? 'violet' : 'red'
                                            },
                                            {
                                                name: 'JWT Secret Key',
                                                description: 'Secures user authentication and admin sessions.',
                                                status: stats.integrations?.jwt ? 'Generated & Active' : 'Fallback Used',
                                                active: stats.integrations?.jwt,
                                                tag: stats.integrations?.jwt ? 'Secured' : 'Weak',
                                                color: stats.integrations?.jwt ? 'amber' : 'red'
                                            }
                                        ].map(k => (
                                            <div key={k.name} className="glass p-5 rounded-2xl border border-white/5 hover:border-white/10 transition-all group">
                                                <div className="flex items-center justify-between mb-3">
                                                    <h3 className="font-semibold text-white group-hover:text-violet-400 transition-colors uppercase text-xs tracking-widest">{k.name}</h3>
                                                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${k.active ? `bg-${k.color}-500/20 text-${k.color}-400 border border-${k.color}-500/30` : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}>
                                                        {k.tag}
                                                    </span>
                                                </div>
                                                <p className="text-white/50 text-xs mb-4 leading-relaxed">{k.description}</p>
                                                <div className="flex items-center gap-2 text-xs font-mono bg-black/40 p-2.5 rounded-lg border border-white/5 text-white/80">
                                                    <span className="shrink-0">Status:</span>
                                                    <span className="truncate">{k.status}</span>
                                                    {k.active && <div className="ml-auto w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)] animate-pulse" />}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="glass-card p-6 border-violet-500/20 bg-violet-500/5">
                                    <div className="flex gap-4 items-start">
                                        <div className="bg-violet-500/20 p-3 rounded-xl">💡</div>
                                        <div className="text-sm">
                                            <p className="text-violet-300 font-semibold mb-1">How to update these keys?</p>
                                            <p className="text-white/60 leading-relaxed">
                                                To update these configuration keys permanently, edit the <code className="text-amber-400">backend/.env</code> file in your project directory. 
                                                If you add a Google Search API Key there, the backend will prioritize the official API over the built-in scraper.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ── Add District ──────────────────────────── */}
                        {activeTab === 'add-district' && (
                            <div className="glass-card p-8 max-w-2xl">
                                <h2 className="font-display text-xl font-bold text-white mb-6">Add New District</h2>
                                <form onSubmit={handleAddDistrict} className="space-y-4">
                                    <input className="input" placeholder="District name *" value={districtForm.district_name} onChange={e => setDistrictForm(p => ({ ...p, district_name: e.target.value }))} required />
                                    <textarea className="input resize-none" rows={3} placeholder="Short description *" value={districtForm.short_description} onChange={e => setDistrictForm(p => ({ ...p, short_description: e.target.value }))} required />
                                    <input className="input" placeholder="Best season to visit" value={districtForm.best_season_to_visit} onChange={e => setDistrictForm(p => ({ ...p, best_season_to_visit: e.target.value }))} />
                                    <input className="input" placeholder="Famous for (comma separated)" value={districtForm.famous_for} onChange={e => setDistrictForm(p => ({ ...p, famous_for: e.target.value }))} />
                                    <button type="submit" className="btn-primary w-full"><Plus size={16} className="inline mr-2" />Add District</button>
                                </form>
                            </div>
                        )}

                        {/* ── Add/Edit Place ──────────────────────────── */}
                        {activeTab === 'add-place' && (
                            <div className="glass-card p-8 max-w-4xl">
                                <h2 className="font-display text-xl font-bold text-white mb-6">
                                    {editingPlace ? `Edit: ${editingPlace.place_name}` : 'Add New Place'}
                                </h2>
                                <form onSubmit={handleAddPlace} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-xs text-white/40 uppercase mb-1 block">Place Name *</label>
                                            <input className="input" placeholder="e.g. Pattadakal UNESCO Site" value={placeForm.place_name} onChange={e => setPlaceForm(p => ({ ...p, place_name: e.target.value }))} required />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="text-xs text-white/40 uppercase mb-1 block">District *</label>
                                                <select className="input" value={placeForm.district_id} onChange={e => setPlaceForm(p => ({ ...p, district_id: e.target.value }))} required>
                                                    <option value="">Select...</option>
                                                    {districts.map(d => <option key={d._id} value={d._id}>{d.district_name}</option>)}
                                                </select>
                                            </div>
                                            <div>
                                                <label className="text-xs text-white/40 uppercase mb-1 block">Category</label>
                                                <select className="input" value={placeForm.category} onChange={e => setPlaceForm(p => ({ ...p, category: e.target.value }))}>
                                                    {['Temple', 'Tourist Place', 'Waterfall', 'Trekking Place', 'Historical Place', 'Nature Spot', 'Wildlife', 'Beach', 'Family Spot'].map(c => <option key={c}>{c}</option>)}
                                                </select>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-xs text-white/40 uppercase mb-1 block">Short Description *</label>
                                            <textarea className="input resize-none" rows={2} placeholder="Brief summary for cards" value={placeForm.short_description} onChange={e => setPlaceForm(p => ({ ...p, short_description: e.target.value }))} required />
                                        </div>
                                        <div>
                                            <label className="text-xs text-white/40 uppercase mb-1 block">The Story (Full Description)</label>
                                            <textarea className="input resize-none" rows={6} placeholder="Detailed history and story about the place..." value={placeForm.full_description} onChange={e => setPlaceForm(p => ({ ...p, full_description: e.target.value }))} />
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="text-xs text-white/40 uppercase mb-1 block">Entry Fee</label>
                                                <input className="input" placeholder="e.g. Free" value={placeForm.entry_fee} onChange={e => setPlaceForm(p => ({ ...p, entry_fee: e.target.value }))} />
                                            </div>
                                            <div>
                                                <label className="text-xs text-white/40 uppercase mb-1 block">Safety</label>
                                                <select className="input" value={placeForm.safety_status} onChange={e => setPlaceForm(p => ({ ...p, safety_status: e.target.value }))}>
                                                    <option>Safe</option><option>Moderate</option><option>Risky</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-xs text-white/40 uppercase mb-1 block">Google Maps URL</label>
                                            <input className="input" placeholder="https://google.com/maps/..." value={placeForm.google_maps_link || ''} onChange={e => setPlaceForm(p => ({ ...p, google_maps_link: e.target.value }))} />
                                        </div>
                                        <div>
                                            <div className="flex items-center justify-between mb-1">
                                                <label className="text-xs text-white/40 uppercase block">Main Image URL</label>
                                                <button 
                                                    type="button" 
                                                    onClick={handleAutoFetchImages}
                                                    disabled={fetchingImages}
                                                    className="text-xs text-violet-300 hover:text-white bg-violet-500/20 px-2 py-0.5 rounded transition-colors"
                                                >
                                                    {fetchingImages ? 'Fetching...' : '🔍 Auto-Fill Images'}
                                                </button>
                                            </div>
                                            <input className="input" placeholder="https://images.com/main.jpg" value={placeForm.main_image || ''} onChange={e => setPlaceForm(p => ({ ...p, main_image: e.target.value }))} />
                                        </div>
                                        <div>
                                            <label className="text-xs text-white/40 uppercase mb-1 block">Image Gallery (Comma-separated URLs)</label>
                                            <textarea className="input resize-none" rows={3} placeholder="url1, url2, url3..." value={placeForm.image_gallery} onChange={e => setPlaceForm(p => ({ ...p, image_gallery: e.target.value }))} />
                                        </div>
                                        
                                        <div className="pt-4 flex gap-3">
                                            {editingPlace && (
                                                <button type="button" onClick={() => { setEditingPlace(null); setActiveTab('places'); }} className="btn-outline flex-1">Cancel</button>
                                            )}
                                            <button type="submit" className="btn-primary flex-[2]">
                                                {editingPlace ? <PenSquare size={16} className="inline mr-2" /> : <Plus size={16} className="inline mr-2" />}
                                                {editingPlace ? 'Update Place' : 'Add Place'}
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
