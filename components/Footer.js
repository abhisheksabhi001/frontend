import Link from 'next/link';

export default function Footer() {
    return (
        <footer className="border-t border-white/10 bg-black/20 py-12 px-4">
            <div className="max-w-6xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                    <div>
                        <div className="flex items-center gap-2 font-bold text-white text-lg mb-3">
                            <span>🗺️</span>
                            <span>ExploreKarnataka<span className="text-violet-400">.in</span></span>
                        </div>
                        <p className="text-white/40 text-sm leading-relaxed">
                            Your complete travel guide to Karnataka's 31 districts — temples, waterfalls, trekking, and more.
                        </p>
                    </div>
                    <div>
                        <h4 className="font-semibold text-white mb-3 text-sm">Quick Links</h4>
                        <ul className="space-y-2">
                            {[['Home', '/'], ['All Districts', '/districts'], ['Admin Panel', '/admin']].map(([l, h]) => (
                                <li key={h}><Link href={h} className="text-white/50 hover:text-violet-300 text-sm transition-colors">{l}</Link></li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold text-white mb-3 text-sm">Popular Districts</h4>
                        <ul className="space-y-2">
                            {[['Mysuru', 'mysuru'], ['Shivamogga', 'shivamogga'], ['Chikkamagaluru', 'chikkamagaluru'], ['Udupi', 'udupi'], ['Uttara Kannada', 'uttara-kannada']].map(([n, s]) => (
                                <li key={s}><Link href={`/districts/${s}`} className="text-white/50 hover:text-violet-300 text-sm transition-colors">{n}</Link></li>
                            ))}
                        </ul>
                    </div>
                </div>
                <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-2">
                    <p className="text-white/30 text-xs">© 2026 ExploreKarnataka.in · Made with ❤️ in Karnataka 🌺</p>
                    <p className="text-white/30 text-xs">ನಾಡು ಕನ್ನಡ · Celebrating Karnataka's Spirit</p>
                </div>
            </div>
        </footer>
    );
}
