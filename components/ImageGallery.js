'use client';
import { useState, useRef } from 'react';
import Image from 'next/image';
import { X, ChevronLeft, ChevronRight, Upload, Loader2 } from 'lucide-react';
import { uploadPlacePhoto } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export default function ImageGallery({ images: initialImages, placeName, placeId }) {
    const [selected, setSelected] = useState(null);
    const [images, setImages] = useState(initialImages || []);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef(null);
    const { user } = useAuth();

    const prev = () => setSelected(s => (s > 0 ? s - 1 : images.length - 1));
    const next = () => setSelected(s => (s < images.length - 1 ? s + 1 : 0));

    const handleUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const formData = new FormData();
            formData.append('image', file);
            const res = await uploadPlacePhoto(placeId, formData);
            if (res.success && res.uploadedUrl) {
                setImages([...images, res.uploadedUrl]);
            }
        } catch (err) {
            console.error('Upload failed:', err);
            alert('Failed to upload image. Max size is 5MB.');
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    if (images.length === 0 && !user) return null;

    return (
        <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-white">Photo Gallery</h2>
                {user && (
                    <div>
                        <input 
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            ref={fileInputRef} 
                            onChange={handleUpload} 
                        />
                        <button 
                            onClick={() => fileInputRef.current?.click()} 
                            disabled={uploading}
                            className="bg-violet-600/30 hover:bg-violet-600/50 text-violet-300 text-sm font-medium py-1.5 px-3 rounded-full flex items-center gap-1.5 transition-colors"
                        >
                            {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                            {uploading ? 'Uploading...' : 'Add Photo'}
                        </button>
                    </div>
                )}
            </div>
            <div className="grid grid-cols-3 gap-2">
                {images.map((img, i) => (
                    <button
                        key={i}
                        onClick={() => setSelected(i)}
                        className="relative aspect-square rounded-xl overflow-hidden hover:opacity-90 transition-opacity"
                    >
                        <Image src={img} alt={`${placeName} ${i + 1}`} fill className="object-cover" unoptimized />
                    </button>
                ))}
            </div>

            {/* Lightbox */}
            {selected !== null && (
                <div
                    className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    onClick={() => setSelected(null)}
                >
                    <button className="absolute top-4 right-4 text-white/80 hover:text-white p-2" onClick={() => setSelected(null)}>
                        <X size={24} />
                    </button>
                    <button className="absolute left-4 text-white/80 hover:text-white p-2" onClick={(e) => { e.stopPropagation(); prev(); }}>
                        <ChevronLeft size={36} />
                    </button>
                    <div className="relative max-w-4xl max-h-[80vh] w-full aspect-video" onClick={e => e.stopPropagation()}>
                        <Image src={images[selected]} alt={`${placeName} ${selected + 1}`} fill className="object-contain rounded-xl" unoptimized />
                    </div>
                    <button className="absolute right-4 text-white/80 hover:text-white p-2" onClick={(e) => { e.stopPropagation(); next(); }}>
                        <ChevronRight size={36} />
                    </button>
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/50 text-sm">
                        {selected + 1} / {images.length}
                    </div>
                </div>
            )}
        </div>
    );
}
