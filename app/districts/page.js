'use client';
import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, Filter } from 'lucide-react';
import { getAllDistricts } from '@/lib/api';
import DistrictCard from '@/components/DistrictCard';

function DistrictsContent() {
    const searchParams = useSearchParams();
    const initSearch = searchParams.get('search') || '';
    const [districts, setDistricts] = useState([]);
    const [search, setSearch] = useState(initSearch);
    const [inputVal, setInputVal] = useState(initSearch);
    const [loading, setLoading] = useState(true);

    const [allDistricts, setAllDistricts] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);

    const fetchDistricts = useCallback(async (q) => {
        setLoading(true);
        try {
            const data = await getAllDistricts(q);
            setDistricts(data.data || []);
        } catch (e) { 
            console.error(e); 
            setDistricts([]);
        }
        finally { setLoading(false); }
    }, []);

    // Load full list for suggestions cache
    useEffect(() => {
        getAllDistricts('').then(res => setAllDistricts(res.data || [])).catch(console.error);
    }, []);

    useEffect(() => { fetchDistricts(search); }, [search, fetchDistricts]);

    const handleSearch = (e) => {
        e.preventDefault();
        setSearch(inputVal);
        setShowSuggestions(false);
    };

    const handleSuggestionClick = (name) => {
        setInputVal(name);
        setSearch(name);
        setShowSuggestions(false);
    };

    const handleInputChange = (e) => {
        setInputVal(e.target.value);
        setShowSuggestions(true);
    };

    const suggestions = showSuggestions 
        ? allDistricts.filter(d => d.district_name.toLowerCase().includes(inputVal.toLowerCase()))
        : [];

    return (
        <div className="min-h-screen pt-28 pb-20 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="text-center mb-12">
                    <span className="section-tag">Explore</span>
                    <h1 className="section-title text-4xl md:text-5xl">All Karnataka Districts</h1>
                    <p className="text-white/50 text-lg max-w-xl mx-auto">
                        Browse all 31 districts of Karnataka and discover their unique places, culture, and experiences.
                    </p>
                </div>

                {/* Search */}
                <form onSubmit={handleSearch} className="max-w-xl mx-auto mb-12 relative">
                    <div className="flex items-center gap-3 glass px-5 py-2 rounded-full border border-violet-400/30 focus-within:border-violet-400 transition-all">
                        <Search size={18} className="text-white/40" />
                        <input
                            type="text"
                            value={inputVal}
                            onChange={handleInputChange}
                            onFocus={() => setShowSuggestions(true)}
                            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                            placeholder="Search district by name…"
                            className="flex-1 bg-transparent outline-none text-white placeholder-white/40"
                        />
                        <button type="submit" className="btn-primary text-sm px-4 py-1.5">Search</button>
                    </div>

                    {/* Suggestions Dropdown */}
                    {suggestions.length > 0 && (
                        <div className="absolute top-full mt-2 w-full glass-card border border-white/10 rounded-xl overflow-hidden z-20 shadow-2xl">
                            {suggestions.map(d => (
                                <div
                                    key={d._id}
                                    onClick={() => handleSuggestionClick(d.district_name)}
                                    className="px-5 py-3 hover:bg-violet-500/20 cursor-pointer text-white flex items-center gap-3 transition-colors border-b border-white/5 last:border-none"
                                >
                                    <Search size={14} className="text-white/30" />
                                    <span>{d.district_name}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </form>

                {/* Results count */}
                {!loading && (
                    <p className="text-white/40 text-sm mb-6">
                        {districts.length} district{districts.length !== 1 ? 's' : ''} found
                        {search && ` for "${search}"`}
                    </p>
                )}

                {/* Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(6)].map((_, i) => <div key={i} className="glass-card h-72 animate-pulse" />)}
                    </div>
                ) : districts.length === 0 ? (
                    <div className="text-center py-24">
                        <span className="text-6xl block mb-4">🗺️</span>
                        <h3 className="text-xl font-semibold text-white/70 mb-2">No districts found</h3>
                        <p className="text-white/40">Try searching with a different name</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {districts.map(d => <DistrictCard key={d._id} district={d} showDetails />)}
                    </div>
                )}
            </div>
        </div>
    );
}

export default function DistrictsPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-white">Loading districts...</div>}>
            <DistrictsContent />
        </Suspense>
    );
}
