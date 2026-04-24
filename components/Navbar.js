'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, MapPin, LogOut, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const NAV_LINKS = [
    { label: 'Home', href: '/' },
    { label: 'Districts', href: '/districts' },
];

export default function Navbar() {
    const [open, setOpen] = useState(false);
    const pathname = usePathname();
    const { user, logout } = useAuth();

    return (
        <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10">
            <nav className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2 font-bold text-white text-lg">
                    <span className="text-2xl">🗺️</span>
                    <span>ExploreKarnataka<span className="text-violet-400">.in</span></span>
                </Link>

                {/* Desktop Links */}
                <ul className="hidden md:flex items-center gap-1">
                    {NAV_LINKS.map(n => (
                        <li key={n.href}>
                            <Link href={n.href} className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${pathname === n.href ? 'bg-violet-500/30 text-white' : 'text-white/60 hover:text-white hover:bg-white/5'}`}>
                                {n.label}
                            </Link>
                        </li>
                    ))}
                    {user?.role === 'admin' && (
                        <li>
                            <Link href="/admin" className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${pathname === '/admin' ? 'bg-violet-500/30 text-white' : 'text-white/60 hover:text-white hover:bg-white/5'}`}>
                                Admin
                            </Link>
                        </li>
                    )}
                    {user ? (
                        <li>
                            <button onClick={logout} className="px-4 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-full text-sm font-medium transition-all">
                                Logout
                            </button>
                        </li>
                    ) : (
                        <li>
                            <Link href="/login" className="px-5 py-2 rounded-full text-sm font-medium bg-violet-600 hover:bg-violet-500 text-white transition-all ml-2 shadow-lg shadow-violet-500/20">
                                Login
                            </Link>
                        </li>
                    )}
                </ul>

                {/* Hamburger */}
                <button
                    className="md:hidden text-white p-2"
                    onClick={() => setOpen(!open)}
                    aria-label="Toggle navigation"
                >
                    {open ? <X size={22} /> : <Menu size={22} />}
                </button>
            </nav>

            {/* Mobile menu */}
            {open && (
                <div className="md:hidden glass border-t border-white/10 px-4 py-4">
                    {NAV_LINKS.map(n => (
                        <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className={`block px-4 py-3 rounded-xl text-sm font-medium mb-1 transition-colors ${pathname === n.href ? 'bg-violet-500/30 text-white' : 'text-white/60 hover:text-white'}`}>
                            {n.label}
                        </Link>
                    ))}
                    {user?.role === 'admin' && (
                        <Link href="/admin" onClick={() => setOpen(false)} className="block px-4 py-3 rounded-xl text-sm font-medium mb-1 text-white/60 hover:text-white">
                            Admin
                        </Link>
                    )}
                    {user ? (
                        <button onClick={() => { logout(); setOpen(false); }} className="w-full text-left block px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 mt-2">
                            Logout
                        </button>
                    ) : (
                        <Link href="/login" onClick={() => setOpen(false)} className="mt-2 block w-full text-center px-4 py-3 rounded-xl text-sm font-medium bg-violet-600 text-white">
                            Login
                        </Link>
                    )}
                </div>
            )}
        </header>
    );
}
