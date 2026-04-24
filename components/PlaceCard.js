import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Clock, Star, Navigation } from 'lucide-react';
import SafetyBadge from './SafetyBadge';

const CATEGORY_STYLES = {
    'Temple': 'cat-temple',
    'Waterfall': 'cat-waterfall',
    'Trekking Place': 'cat-trekking',
    'Tourist Place': 'cat-tourist',
    'Historical Place': 'cat-historical',
    'Nature Spot': 'cat-nature',
    'Wildlife': 'cat-wildlife',
    'Beach': 'cat-beach',
    'Family Spot': 'cat-family',
};

export default function PlaceCard({ place }) {
    const [imageError, setImageError] = useState(false);
    const href = `/places/${place.slug || place._id}`;
    const catStyle = CATEGORY_STYLES[place.category] || 'bg-violet-500/20 text-violet-300';

    return (
        <div className="group glass-card overflow-hidden transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-violet-500/10 hover:border-violet-400/20 flex flex-col">
            {/* Image */}
            <div className="relative h-48 overflow-hidden">
                {place.main_image && !imageError ? (
                    <img
                        src={place.main_image}
                        alt={place.place_name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        onError={(e) => {
                            e.target.onerror = null;
                            setImageError(true);
                        }}
                    />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-violet-900/50 to-purple-900/50 flex items-center justify-center text-5xl">
                        {place.category === 'Temple' ? '🛕' : place.category === 'Waterfall' ? '💧' : place.category === 'Trekking Place' ? '⛰️' : '📍'}
                    </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />

                {/* Hover overlay with explore button */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Link href={href} className="btn-primary text-sm">
                        View Details →
                    </Link>
                </div>

                {/* Top badges */}
                <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${catStyle} border-current/20`}>
                        {place.category}
                    </span>
                </div>

                {/* Rating */}
                {place.average_rating > 0 && (
                    <div className="absolute top-3 right-3 flex items-center gap-1 glass px-2.5 py-1 rounded-full text-xs font-bold text-amber-400">
                        <Star size={11} className="fill-amber-400" /> {place.average_rating}
                    </div>
                )}
            </div>

            {/* Body */}
            <div className="p-5 flex flex-col flex-1">
                <div className="flex items-start justify-between mb-1">
                    <h3 className="font-display text-lg font-bold text-white group-hover:text-violet-300 transition-colors line-clamp-1">
                        {place.place_name}
                    </h3>
                </div>

                {place.district_id?.district_name && (
                    <div className="flex items-center gap-1 text-white/40 text-xs mb-2">
                        <MapPin size={11} /> {place.district_id.district_name}
                    </div>
                )}

                <p className="text-white/60 text-sm leading-relaxed line-clamp-2 flex-1 mb-4">
                    {place.short_description}
                </p>

                {/* Meta row */}
                <div className="flex flex-wrap gap-2 mb-4">
                    {place.best_time_to_visit && (
                        <div className="flex items-center gap-1 text-xs text-white/50">
                            <Clock size={11} /> {place.best_time_to_visit.split(';')[0]}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-white/5">
                    <SafetyBadge status={place.safety_status} />
                    <div className="flex gap-2">
                        {(place.google_maps_link || place.place_name) && (
                            <a
                                href={place.google_maps_link || `https://www.google.com/maps?q=${encodeURIComponent(place.place_name)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={e => e.stopPropagation()}
                                className="glass p-2 rounded-xl text-violet-400 hover:text-white transition-colors"
                                title="Open in Maps"
                            >
                                <Navigation size={14} />
                            </a>
                        )}
                        <Link href={href} className="btn-primary text-xs px-3 py-1.5">
                            View Details
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
