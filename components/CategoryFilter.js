export default function CategoryFilter({ categories, active, onChange }) {
    return (
        <div className="flex flex-wrap gap-2">
            {categories.map(cat => {
                const isActive = active === cat;
                return (
                    <button
                        key={cat}
                        onClick={() => onChange(cat)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${isActive
                                ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/25'
                                : 'glass border border-white/10 text-white/60 hover:border-violet-400/30 hover:text-white hover:-translate-y-0.5'
                            }`}
                    >
                        {cat}
                    </button>
                );
            })}
        </div>
    );
}
