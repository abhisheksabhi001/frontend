import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Car } from 'lucide-react';

export default function NearbyPlaces({ places }) {
    if (!places || places.length === 0) return null;

    return (
        <div className="glass-card p-6">
            <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
                <MapPin className="text-violet-400" size={18} /> Nearby Places
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {places.map((p) => (
                    <Link
                        href={`/places/${p.slug || p._id}`}
                        key={p._id}
                        className="flex gap-3 p-3 rounded-xl glass hover:border-violet-400/30 transition-all group"
                    >
                        <div className="relative w-16 h-16 rounded-lg overflow-hidden shrink-0">
                            {p.main_image ? (
                                <Image src={p.main_image} alt={p.place_name} fill className="object-cover" unoptimized />
                            ) : (
                                <div className="w-full h-full bg-violet-900/40 flex items-center justify-center text-2xl">📍</div>
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-semibold text-white text-sm group-hover:text-violet-300 transition-colors truncate">
                                {p.place_name}
                            </p>
                            <p className="text-xs text-white/50">{p.category}</p>
                            <div className="flex items-center gap-2 mt-1 text-xs text-violet-400">
                                <Car size={11} /> {p.distance_km} km · {p.travel_time}
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
