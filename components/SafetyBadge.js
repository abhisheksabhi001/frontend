export default function SafetyBadge({ status }) {
    const styles = {
        Safe: 'badge-safe',
        Moderate: 'badge-moderate',
        Risky: 'badge-risky',
    };
    const icons = { Safe: '✅', Moderate: '⚠️', Risky: '🚨' };

    if (!status) return null;

    return (
        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border ${styles[status] || 'bg-white/10 text-white/50 border-white/10'}`}>
            {icons[status]} {status}
        </span>
    );
}
