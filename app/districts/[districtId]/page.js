'use client';
import { useState, useEffect } from 'react';
import { use } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MapPin, Calendar, Info, ChevronLeft } from 'lucide-react';
import { getDistrict, getPlacesByDistrict } from '@/lib/api';
import PlaceCard from '@/components/PlaceCard';
import CategoryFilter from '@/components/CategoryFilter';

const CATEGORIES = ['All', 'Temple', 'Tourist Place', 'Waterfall', 'Trekking Place', 'Historical Place', 'Nature Spot', 'Wildlife', 'Beach', 'Family Spot'];

export default function DistrictDetailPage({ params }) {
    const { districtId } = params;
    const [district, setDistrict] = useState(null);
    const [places, setPlaces] = useState([]);
    const [placeCounts, setPlaceCounts] = useState([]);
    const [activeCategory, setActiveCategory] = useState('All');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getDistrict(districtId)
            .then(res => {
                setDistrict(res.data);
                setPlaceCounts(res.placeCounts || []);
                return getPlacesByDistrict(res.data._id);
            })
            .then(res => setPlaces(res.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [districtId]);

    const handleCategoryChange = async (cat) => {
        setActiveCategory(cat);
        try {
            const res = await getPlacesByDistrict(district._id, cat === 'All' ? '' : cat);
            setPlaces(res.data);
        } catch (e) { console.error(e); }
    };

    if (loading) return (
        <div className="min-h-screen pt-28 flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />
                <p className="text-white/50">Loading district…</p>
            </div>
        </div>
    );

    if (!district) return (
        <div className="min-h-screen pt-28 flex flex-col items-center justify-center gap-4">
            <span className="text-6xl">😶</span>
            <p className="text-white/50 text-xl">District not found</p>
            <Link href="/districts" className="btn-primary">Back to Districts</Link>
        </div>
    );

    const totalPlaces = placeCounts.reduce((a, c) => a + c.count, 0);

    return (
        <div className="min-h-screen">
            {/* ── HERO ─────────────────────────────────── */}
            <div className="relative h-80 md:h-[420px]">
                {district.district_image ? (
                    <Image
                        src={district.district_image}
                        alt={district.district_name}
                        fill
                        className="object-cover"
                        unoptimized
                    />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-violet-900 to-purple-950" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0f0a1e] via-[#0f0a1e]/60 to-transparent" />

                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                    <Link href="/districts" className="inline-flex items-center gap-2 text-white/60 hover:text-white text-sm mb-4 transition-colors">
                        <ChevronLeft size={16} /> All Districts
                    </Link>
                    <h1 className="font-display text-4xl md:text-5xl font-black text-white mb-3">
                        {district.district_name}
                    </h1>
                    <div className="flex flex-wrap gap-4 text-sm text-white/70">
                        <span className="flex items-center gap-1.5"><MapPin size={14} /> {district.headquarters}</span>
                        <span className="flex items-center gap-1.5"><Calendar size={14} /> Best: {district.best_season_to_visit}</span>
                        <span className="flex items-center gap-1.5"><Info size={14} /> {totalPlaces} Places</span>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left sidebar */}
                    <aside className="lg:col-span-1">
                        <div className="glass-card p-6 mb-6 sticky top-24">
                            <h2 className="font-semibold text-white mb-3">About {district.district_name}</h2>
                            <p className="text-white/60 text-sm leading-relaxed mb-5">{district.full_description || district.short_description}</p>

                            <h3 className="font-semibold text-white mb-2 text-sm">Famous For</h3>
                            <div className="flex flex-wrap gap-2 mb-5">
                                {(district.famous_for || []).map(f => (
                                    <span key={f} className="text-xs bg-violet-500/20 text-violet-300 px-3 py-1 rounded-full">{f}</span>
                                ))}
                            </div>

                            <h3 className="font-semibold text-white mb-2 text-sm">How to Reach</h3>
                            {district.how_to_reach && (
                                <ul className="space-y-2 text-xs text-white/60">
                                    {district.how_to_reach.by_road && <li>🚗 {district.how_to_reach.by_road}</li>}
                                    {district.how_to_reach.by_rail && <li>🚆 {district.how_to_reach.by_rail}</li>}
                                    {district.how_to_reach.by_air && <li>✈️ {district.how_to_reach.by_air}</li>}
                                </ul>
                            )}

                            <div className="mt-5 pt-5 border-t border-white/10">
                                <h3 className="font-semibold text-white mb-3 text-sm">Places by Category</h3>
                                <div className="space-y-2">
                                    {placeCounts.map(c => (
                                        <div key={c._id} className="flex items-center justify-between text-xs">
                                            <span className="text-white/60">{c._id}</span>
                                            <span className="bg-violet-500/20 text-violet-300 px-2 py-0.5 rounded-full">{c.count}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Main content */}
                    <div className="lg:col-span-2">
                        <CategoryFilter
                            categories={CATEGORIES}
                            active={activeCategory}
                            onChange={handleCategoryChange}
                        />

                        <div className="mt-6">
                            {places.length === 0 ? (
                                <div className="text-center py-16 glass-card">
                                    <span className="text-4xl block mb-3">📍</span>
                                    <p className="text-white/50">No places found in this category</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    {places.map(p => <PlaceCard key={p._id} place={p} />)}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
