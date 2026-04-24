import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Calendar, ArrowRight } from 'lucide-react';

const CATEGORY_COLORS = {
    Temples: 'bg-orange-500/20 text-orange-300',
    Waterfalls: 'bg-blue-500/20 text-blue-300',
    Trekking: 'bg-green-500/20 text-green-300',
    Beaches: 'bg-cyan-500/20 text-cyan-300',
};

export default function DistrictCard({ district, showDetails = false }) {
    const [imageError, setImageError] = useState(false);
    const href = `/districts/${district.slug || district._id}`;

    return (
        <Link href={href} className="group block h-full">
            <div className="glass-card overflow-hidden transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-violet-500/15 hover:border-violet-400/30 h-full flex flex-col">
                {/* Image */}
                <div className="relative h-44 overflow-hidden">
                    {district.district_image && !imageError ? (
                        <Image
                            src={district.district_image}
                            alt={district.district_name}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-110"
                            unoptimized
                            onError={() => setImageError(true)}
                        />
                    ) : (
                        <div className="w-full h-full bg-gradient-to-br from-violet-800/60 to-purple-900/60 flex items-center justify-center text-5xl">
                            🗺️
                        </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />

                    {/* Famous for badges */}
                    <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
                        {(district.famous_for || []).slice(0, 2).map(f => (
                            <span key={f} className="text-xs bg-black/50 backdrop-blur-sm text-white/80 px-2.5 py-1 rounded-full border border-white/10">
                                {f}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Body */}
                <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between mb-2">
                        <h3 className="font-display text-xl font-bold text-white group-hover:text-violet-300 transition-colors">
                            {district.district_name}
                        </h3>
                        <ArrowRight size={18} className="text-white/30 group-hover:text-violet-400 group-hover:translate-x-1 transition-all mt-1 shrink-0" />
                    </div>

                    {district.headquarters && (
                        <div className="flex items-center gap-1.5 text-white/40 text-xs mb-3">
                            <MapPin size={12} /> {district.headquarters}
                        </div>
                    )}

                    <p className="text-white/60 text-sm leading-relaxed line-clamp-2 mb-4">
                        {district.short_description}
                    </p>

                    {district.best_season_to_visit && (
                        <div className="mt-auto flex items-center gap-1.5 text-xs text-violet-400 bg-violet-500/10 px-3 py-1.5 rounded-full w-fit">
                            <Calendar size={12} /> {district.best_season_to_visit}
                        </div>
                    )}
                </div>
            </div>
        </Link>
    );
}
