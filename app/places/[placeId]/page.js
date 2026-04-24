'use client';
import { useState, useEffect } from 'react';
import { use } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
    MapPin, Clock, Ticket, AlertTriangle, CheckCircle,
    ChevronLeft, Star, ExternalLink, Car, Users, Package,
    Wifi, Navigation, Phone,
} from 'lucide-react';
import { getPlace, getReviews, addReview } from '@/lib/api';
import SafetyBadge from '@/components/SafetyBadge';
import NearbyPlaces from '@/components/NearbyPlaces';
import ImageGallery from '@/components/ImageGallery';

const InfoChip = ({ icon, label, value }) => value ? (
    <div className="glass rounded-xl p-3 flex items-start gap-2">
        <span className="text-violet-400 shrink-0 mt-0.5">{icon}</span>
        <div>
            <div className="text-xs text-white/40 uppercase tracking-wider">{label}</div>
            <div className="text-sm text-white font-medium mt-0.5">{value}</div>
        </div>
    </div>
) : null;

const FacilityDot = ({ available, label }) => (
    <div className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full ${available ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/5 text-white/30'}`}>
        <span>{available ? '✅' : '❌'}</span> {label}
    </div>
);

export default function PlaceDetailPage({ params }) {
    const { placeId } = params;
    const [place, setPlace] = useState(null);
    const [guideline, setGuideline] = useState(null);
    const [nearby, setNearby] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [reviewForm, setReviewForm] = useState({ user_name: '', rating: 5, comment: '' });
    const [submitting, setSubmitting] = useState(false);
    const [reviewMsg, setReviewMsg] = useState('');

    useEffect(() => {
        Promise.allSettled([getPlace(placeId), getReviews(placeId)])
            .then(([pRes, rRes]) => {
                if (pRes.status === 'fulfilled') {
                    const p = pRes.value;
                    setPlace(p.data);
                    setGuideline(p.guideline);
                    setNearby(p.nearby || []);
                }
                if (rRes.status === 'fulfilled') {
                    setReviews(rRes.value.data);
                }
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [placeId]);

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        if (!reviewForm.user_name || !reviewForm.comment) return;
        setSubmitting(true);
        try {
            await addReview(place._id, reviewForm);
            const r = await getReviews(place._id);
            setReviews(r.data);
            setReviewForm({ user_name: '', rating: 5, comment: '' });
            setReviewMsg('Review submitted! Thanks ❤️');
            setTimeout(() => setReviewMsg(''), 3000);
        } catch (e) { console.error(e); }
        finally { setSubmitting(false); }
    };

    const getCategoryColor = (cat) => {
        const map = { Temple: 'cat-temple', Waterfall: 'cat-waterfall', 'Trekking Place': 'cat-trekking', 'Tourist Place': 'cat-tourist', 'Historical Place': 'cat-historical', 'Nature Spot': 'cat-nature', Wildlife: 'cat-wildlife' };
        return map[cat] || 'bg-violet-500/20 text-violet-300';
    };

    if (loading) return (
        <div className="min-h-screen pt-28 flex items-center justify-center">
            <div className="w-12 h-12 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />
        </div>
    );
    if (!place) return (
        <div className="min-h-screen pt-28 flex flex-col items-center justify-center gap-4">
            <span className="text-6xl">😶</span>
            <p className="text-white/50">Place not found</p>
            <Link href="/districts" className="btn-primary">Back to Districts</Link>
        </div>
    );

    return (
        <div className="min-h-screen">
            {/* Hero Image */}
            <div className="relative h-72 md:h-[480px]">
                {place.main_image ? (
                    <Image src={place.main_image} alt={place.place_name} fill className="object-cover" unoptimized />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-violet-900 to-purple-950" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0f0a1e] via-[#0f0a1e]/50 to-transparent" />

                {/* Top controls */}
                <div className="absolute top-28 left-0 right-0 px-6 flex items-center justify-between">
                    <Link href={place.district_id?.slug ? `/districts/${place.district_id.slug}` : '/districts'} className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full text-sm text-white/80 hover:text-white transition-colors">
                        <ChevronLeft size={16} /> {place.district_id?.district_name || 'Back'}
                    </Link>
                    {(place.google_maps_link || (place.latitude && place.longitude)) && (
                        <a href={place.google_maps_link || `https://www.google.com/maps?q=${place.latitude},${place.longitude}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 btn-primary text-sm">
                            <Navigation size={14} /> Open Maps
                        </a>
                    )}
                </div>

                <div className="absolute bottom-0 left-0 right-0 px-6 md:px-10 pb-8">
                    <div className="flex flex-wrap gap-2 mb-3">
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${getCategoryColor(place.category)}`}>
                            {place.category}
                        </span>
                        <SafetyBadge status={place.safety_status} />
                        {place.is_featured && (
                            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                ⭐ Featured
                            </span>
                        )}
                    </div>
                    <h1 className="font-display text-4xl md:text-5xl font-black text-white mb-2">{place.place_name}</h1>
                    <div className="flex flex-wrap gap-4 text-sm text-white/60">
                        <span className="flex items-center gap-1"><MapPin size={14} /> {place.location_name}</span>
                        {place.average_rating > 0 && (
                            <span className="flex items-center gap-1"><Star size={14} className="fill-amber-400 text-amber-400" /> {place.average_rating} ({place.total_reviews} reviews)</span>
                        )}
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Description */}
                        <div className="glass-card p-6">
                            <h2 className="font-display text-xl font-bold text-white mb-3">About this Place</h2>
                            <p className="text-white/70 leading-relaxed">{place.full_description || place.short_description}</p>
                        </div>

                        {/* Info Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            <InfoChip icon={<Clock size={16} />} label="Best Time" value={place.best_time_to_visit} />
                            <InfoChip icon={<Ticket size={16} />} label="Entry Fee" value={place.entry_fee} />
                            <InfoChip icon={<Clock size={16} />} label="Opens" value={place.opening_time} />
                            <InfoChip icon={<Clock size={16} />} label="Closes" value={place.closing_time} />
                            <InfoChip icon={<MapPin size={16} />} label="Distance" value={place.distance_from_district_center} />
                            <InfoChip icon={<Car size={16} />} label="Travel Time" value={place.travel_time_from_city} />
                            {place.category === 'Trekking Place' && <>
                                <InfoChip icon={<Navigation size={16} />} label="Difficulty" value={place.difficulty_level} />
                                {place.trek_distance_km && <InfoChip icon={<Navigation size={16} />} label="Trek Distance" value={`${place.trek_distance_km} km`} />}
                                {place.altitude_meters && <InfoChip icon={<Navigation size={16} />} label="Altitude" value={`${place.altitude_meters} m`} />}
                            </>}
                        </div>

                        {/* Facilities */}
                        <div className="glass-card p-6">
                            <h2 className="font-semibold text-white mb-4">Facilities</h2>
                            <div className="flex flex-wrap gap-2">
                                <FacilityDot available={place.parking_available} label="Parking" />
                                <FacilityDot available={place.food_available} label="Food" />
                                <FacilityDot available={place.washroom_available} label="Washroom" />
                                <FacilityDot available={place.guide_available} label="Guide" />
                                <FacilityDot available={place.wheelchair_accessible} label="Wheelchair" />
                                <FacilityDot available={place.medical_help_nearby} label="Medical" />
                            </div>
                        </div>

                        {/* Things to Carry */}
                        {place.things_to_carry?.length > 0 && (
                            <div className="glass-card p-6">
                                <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
                                    <Package size={18} className="text-violet-400" /> Things to Carry
                                </h2>
                                <div className="flex flex-wrap gap-2">
                                    {place.things_to_carry.map(item => (
                                        <span key={item} className="text-sm bg-white/5 text-white/70 px-3 py-1.5 rounded-full border border-white/10">
                                            {item}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Safety */}
                        <div className="glass-card p-6">
                            <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
                                <AlertTriangle size={18} className="text-amber-400" /> Safety & Travel Notes
                            </h2>
                            <div className="space-y-3 text-sm text-white/70">
                                {place.safety_notes && <p>⚠️ {place.safety_notes}</p>}
                                <div className="flex flex-wrap gap-3 mt-3">
                                    <span className={`px-3 py-1 rounded-full border text-xs ${place.safe_for_women ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' : 'bg-red-500/15 text-red-300 border-red-500/30'}`}>
                                        {place.safe_for_women ? '✅' : '⚠️'} Women
                                    </span>
                                    <span className={`px-3 py-1 rounded-full border text-xs ${place.safe_for_children ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' : 'bg-red-500/15 text-red-300 border-red-500/30'}`}>
                                        {place.safe_for_children ? '✅' : '⚠️'} Children
                                    </span>
                                    <span className="px-3 py-1 rounded-full border text-xs bg-blue-500/15 text-blue-300 border-blue-500/30">
                                        📶 Network: {place.mobile_network}
                                    </span>
                                    <span className="px-3 py-1 rounded-full border text-xs bg-amber-500/15 text-amber-300 border-amber-500/30">
                                        🛣️ Road: {place.road_condition}
                                    </span>
                                </div>
                                {place.trekking_permission_required && <p className="text-amber-300">⚠️ Trekking permission required</p>}
                                {place.forest_permission_required && <p className="text-amber-300">⚠️ Forest department permission required</p>}
                                {place.emergency_notes && <p className="text-red-300">🚨 {place.emergency_notes}</p>}
                            </div>
                        </div>

                        {/* Travel Guidelines */}
                        {guideline && (
                            <div className="glass-card p-6">
                                <h2 className="font-semibold text-white mb-4">Travel Guidelines</h2>
                                <div className="space-y-2 text-sm text-white/70">
                                    {guideline.best_months_to_visit?.length > 0 && (
                                        <p>📅 Best months: {guideline.best_months_to_visit.join(', ')}</p>
                                    )}
                                    {guideline.avoid_during_rainy_season && <p className="text-amber-300">🌧️ Avoid during rainy season: {guideline.rainy_season_notes}</p>}
                                    {guideline.local_transport_options?.length > 0 && (
                                        <p>🚌 Transport: {guideline.local_transport_options.join(', ')}</p>
                                    )}
                                    {guideline.additional_tips?.map((tip, i) => (
                                        <p key={i} className="text-emerald-300">💡 {tip}</p>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Image Gallery */}
                        <ImageGallery images={place.image_gallery} placeName={place.place_name} placeId={place._id} />

                        {/* Nearby Places */}
                        {nearby.length > 0 && <NearbyPlaces places={nearby} />}

                        {/* Reviews */}
                        <div className="glass-card p-6" id="reviews">
                            <h2 className="font-display text-xl font-bold text-white mb-6">
                                Reviews <span className="text-white/40 text-base font-normal">({reviews.length})</span>
                            </h2>

                            {reviews.length === 0 ? (
                                <p className="text-white/40 mb-6">No reviews yet. Be the first!</p>
                            ) : (
                                <div className="space-y-4 mb-8">
                                    {reviews.map(r => (
                                        <div key={r._id} className="border-b border-white/5 pb-4">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="font-semibold text-white text-sm">{r.user_name}</span>
                                                <div className="flex items-center gap-0.5">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star key={i} size={12} className={i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-white/20'} />
                                                    ))}
                                                </div>
                                                {r.visit_month && <span className="text-xs text-white/30">{r.visit_month} {r.visit_year}</span>}
                                            </div>
                                            <p className="text-white/60 text-sm">{r.comment}</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Add Review Form */}
                            <h3 className="font-semibold text-white mb-4">Write a Review</h3>
                            <form onSubmit={handleReviewSubmit} className="space-y-4">
                                <input
                                    className="input"
                                    placeholder="Your name"
                                    value={reviewForm.user_name}
                                    onChange={e => setReviewForm(p => ({ ...p, user_name: e.target.value }))}
                                    required
                                />
                                <div className="flex items-center gap-2">
                                    <span className="text-white/60 text-sm">Rating:</span>
                                    {[1, 2, 3, 4, 5].map(n => (
                                        <button
                                            key={n}
                                            type="button"
                                            onClick={() => setReviewForm(p => ({ ...p, rating: n }))}
                                        >
                                            <Star size={20} className={n <= reviewForm.rating ? 'fill-amber-400 text-amber-400' : 'text-white/20'} />
                                        </button>
                                    ))}
                                </div>
                                <textarea
                                    className="input resize-none"
                                    rows={4}
                                    placeholder="Share your experience…"
                                    value={reviewForm.comment}
                                    onChange={e => setReviewForm(p => ({ ...p, comment: e.target.value }))}
                                    required
                                />
                                {reviewMsg && <p className="text-emerald-400 text-sm">{reviewMsg}</p>}
                                <button type="submit" disabled={submitting} className="btn-primary w-full">
                                    {submitting ? 'Submitting…' : 'Submit Review'}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <aside className="lg:col-span-1">
                        <div className="glass-card p-6 sticky top-24 space-y-5">
                            <h3 className="font-semibold text-white">Quick Info</h3>

                            {place.suitable_for?.length > 0 && (
                                <div>
                                    <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Suitable For</p>
                                    <div className="flex flex-wrap gap-2">
                                        {place.suitable_for.map(s => (
                                            <span key={s} className="text-xs bg-violet-500/20 text-violet-300 px-2.5 py-1 rounded-full">{s}</span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {(place.google_maps_link || (place.latitude && place.longitude)) && (
                                <a
                                    href={place.google_maps_link || `https://www.google.com/maps?q=${place.latitude},${place.longitude}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-primary w-full flex items-center justify-center gap-2 text-sm py-3"
                                >
                                    <Navigation size={16} /> Open in Google Maps
                                </a>
                            )}

                            <div className="space-y-2 text-xs text-white/50">
                                <p>Latitude: {place.latitude}</p>
                                <p>Longitude: {place.longitude}</p>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}
