'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Search, MapPin, Mountain, Droplets, Camera, Building2, ChevronDown, Star } from 'lucide-react';
import { getAllDistricts, getAllPlaces } from '@/lib/api';
import DistrictCard from '@/components/DistrictCard';
import PlaceCard from '@/components/PlaceCard';
import CategoryFilter from '@/components/CategoryFilter';

const CATEGORIES = [
    { label: 'All', value: '', icon: '🌟' },
    { label: 'Temples', value: 'Temple', icon: '🛕' },
    { label: 'Tourist Places', value: 'Tourist Place', icon: '📸' },
    { label: 'Trekking', value: 'Trekking Place', icon: '🥾' },
    { label: 'Waterfalls', value: 'Waterfall', icon: '💧' },
    { label: 'Historical', value: 'Historical Place', icon: '🏛️' },
    { label: 'Nature', value: 'Nature Spot', icon: '🌿' },
    { label: 'Wildlife', value: 'Wildlife', icon: '🦁' },
];

const STATS = [
    { number: '31', label: 'Districts' },
    { number: '500+', label: 'Temples' },
    { number: '200+', label: 'Waterfalls' },
    { number: '100+', label: 'Trek Trails' },
];

export default function HomePage() {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [districts, setDistricts] = useState([]);
    const [allDistricts, setAllDistricts] = useState([]);
    const [featuredPlaces, setFeaturedPlaces] = useState([]);
    const [activeCategory, setActiveCategory] = useState('');
    const [loading, setLoading] = useState(true);
    const [suggestions, setSuggestions] = useState([]);
    const [particles, setParticles] = useState([]);

    useEffect(() => {
        setParticles([...Array(12)].map(() => ({
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`
        })));
        Promise.all([getAllDistricts(), getAllPlaces({ featured: 'true', limit: 6 })])
            .then(([d, p]) => {
                setAllDistricts(d.data);
                setDistricts(d.data.slice(0, 9));
                setFeaturedPlaces(p.data);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const handleSearch = (e) => {
        const val = e.target.value;
        setSearchQuery(val);
        if (!val.trim()) { setSuggestions([]); return; }
        const filtered = allDistricts.filter(d =>
            d.district_name.toLowerCase().includes(val.toLowerCase())
        );
        setSuggestions(filtered.slice(0, 5));
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) router.push(`/districts?search=${encodeURIComponent(searchQuery)}`);
    };

    const handleCategoryFilter = (cat) => {
        setActiveCategory(cat);
        router.push(`/districts?category=${encodeURIComponent(cat)}`);
    };

    return (
        <>
            {/* ── HERO ──────────────────────────────────────── */}
            <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
                {/* Background */}
                <div className="absolute inset-0 bg-gradient-to-b from-[#0f0a1e] via-[#1a0a3e]/90 to-[#0f0a1e]" />
                <div
                    className="absolute inset-0 opacity-30"
                    style={{
                        backgroundImage: "url('https://images.unsplash.com/photo-1604999333679-b86d54738315?w=1600&q=80')",
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                />

                {/* Particles */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    {particles.map((p, i) => (
                        <div
                            key={i}
                            className="absolute w-1 h-1 bg-violet-400/40 rounded-full animate-pulse-slow"
                            style={{ left: p.left, top: p.top, animationDelay: `${i * 0.5}s` }}
                        />
                    ))}
                </div>

                <div className="relative z-10 text-center px-4 max-w-5xl mx-auto pt-24 pb-16">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 glass px-5 py-2 rounded-full text-sm font-semibold text-violet-300 tracking-widest uppercase mb-6">
                        <span className="w-2 h-2 bg-violet-400 rounded-full animate-pulse" />
                        Karnataka Tourism
                    </div>

                    {/* Title */}
                    <h1 className="font-display text-5xl md:text-7xl font-black text-white leading-tight tracking-tight mb-6">
                        Discover Karnataka<br />
                        <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-pink-500 bg-clip-text text-transparent">
                            by District
                        </span>
                    </h1>

                    <p className="text-white/70 text-lg md:text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
                        From ancient temples to misty waterfalls — explore the rich culture and
                        natural wonders hidden across all 31 districts of Karnataka.
                    </p>

                    {/* Search Box */}
                    <form onSubmit={handleSearchSubmit} className="relative max-w-2xl mx-auto mb-12">
                        <div className="flex items-center gap-3 glass px-5 py-2 rounded-full border border-violet-400/30 focus-within:border-violet-400 focus-within:shadow-lg focus-within:shadow-violet-500/20 transition-all duration-300">
                            <Search className="text-white/40 shrink-0" size={20} />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={handleSearch}
                                placeholder="Enter district name…"
                                className="flex-1 bg-transparent outline-none text-white placeholder-white/40 text-lg py-2"
                            />
                            <button
                                type="submit"
                                className="btn-primary shrink-0 text-sm px-5 py-2"
                            >
                                Search
                            </button>
                        </div>

                        {/* Suggestions */}
                        {suggestions.length > 0 && (
                            <div className="absolute top-full left-0 right-0 mt-2 glass rounded-2xl overflow-hidden z-50 shadow-2xl">
                                {suggestions.map(s => (
                                    <button
                                        key={s._id}
                                        onClick={() => { router.push(`/districts/${s.slug || s._id}`); setSuggestions([]); }}
                                        className="w-full flex items-center gap-3 px-5 py-3.5 text-left hover:bg-violet-500/20 transition-colors border-b border-white/5 last:border-0"
                                    >
                                        <MapPin size={16} className="text-violet-400" />
                                        <span className="text-white">{s.district_name}</span>
                                        <span className="ml-auto text-xs text-white/40">{s.headquarters}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </form>

                    {/* Stats */}
                    <div className="flex flex-wrap justify-center gap-0 divide-x divide-white/10">
                        {STATS.map(s => (
                            <div key={s.label} className="px-8 py-2 text-center">
                                <div className="text-3xl font-black text-white">{s.number}</div>
                                <div className="text-xs text-white/50 uppercase tracking-widest mt-1">{s.label}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Scroll hint */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/30 text-xs uppercase tracking-widest animate-bounce">
                    <span>Scroll to explore</span>
                    <ChevronDown size={20} />
                </div>
            </section>

            {/* ── CATEGORY BUTTONS ──────────────────────────── */}
            <section className="py-20 px-4">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-12">
                        <span className="section-tag">Browse By</span>
                        <h2 className="section-title">What Are You Looking For?</h2>
                        <p className="text-white/50 text-lg">Filter Karnataka's best experiences by category</p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
                        {CATEGORIES.map(cat => (
                            <button
                                key={cat.value}
                                onClick={() => handleCategoryFilter(cat.value)}
                                className={`flex flex-col items-center gap-2 px-6 py-4 rounded-2xl border transition-all duration-300 min-w-[110px]
                  ${activeCategory === cat.value
                                        ? 'bg-violet-500/30 border-violet-400 shadow-lg shadow-violet-500/20 text-white'
                                        : 'glass border-white/10 text-white/60 hover:border-violet-400/40 hover:text-white hover:-translate-y-1'
                                    }`}
                            >
                                <span className="text-2xl">{cat.icon}</span>
                                <span className="text-sm font-semibold">{cat.label}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── POPULAR DISTRICTS ─────────────────────────── */}
            <section className="py-10 pb-20 px-4">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <span className="section-tag">Top Picks</span>
                        <h2 className="section-title">Popular Districts</h2>
                        <p className="text-white/50 text-lg">The most visited and loved destinations across Karnataka</p>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="glass-card h-72 animate-pulse" />
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {districts.map(d => <DistrictCard key={d._id} district={d} />)}
                        </div>
                    )}

                    <div className="text-center mt-10">
                        <Link href="/districts" className="btn-outline">
                            View All 31 Districts →
                        </Link>
                    </div>
                </div>
            </section>

            {/* ── FEATURED PLACES ───────────────────────────── */}
            {featuredPlaces.length > 0 && (
                <section className="py-10 pb-24 px-4 bg-gradient-to-b from-violet-950/20 to-transparent">
                    <div className="max-w-7xl mx-auto">
                        <div className="text-center mb-12">
                            <span className="section-tag">Featured</span>
                            <h2 className="section-title">Must-Visit Places</h2>
                            <p className="text-white/50 text-lg">Editor's top picks from across Karnataka</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {featuredPlaces.map(p => <PlaceCard key={p._id} place={p} />)}
                        </div>
                        <div className="text-center mt-10">
                            <Link href="/districts" className="btn-primary">
                                Explore All Places →
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            {/* ── CTA ───────────────────────────────────────── */}
            <section className="py-16 px-4">
                <div className="max-w-4xl mx-auto">
                    <div className="glass-card p-12 text-center relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-violet-600/20 to-purple-900/10 pointer-events-none" />
                        <span className="text-5xl block mb-4">🌄</span>
                        <h2 className="font-display text-3xl md:text-4xl font-black text-white mb-4">
                            Start Your Karnataka Journey
                        </h2>
                        <p className="text-white/60 text-lg mb-8 max-w-md mx-auto">
                            Pick a district, choose a category, and discover Karnataka's hidden gems — all in one place.
                        </p>
                        <div className="flex flex-wrap gap-4 justify-center">
                            <Link href="/districts" className="btn-primary text-base px-8 py-3">
                                Explore Districts
                            </Link>
                            <Link href="/districts?category=Temple" className="btn-outline text-base px-8 py-3">
                                Find Temples
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
