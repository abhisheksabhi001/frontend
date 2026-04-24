import './globals.css';
import { Outfit, Playfair_Display } from 'next/font/google';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { AuthProvider } from '@/context/AuthContext';

const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit', display: 'swap' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', display: 'swap' });

export const metadata = {
    title: 'Explore Karnataka — Discover Every District',
    description: 'A comprehensive travel guide to Karnataka\'s 31 districts. Find temples, waterfalls, trekking spots, tourist places, and more.',
    keywords: 'Karnataka tourism, district guide, temples Karnataka, waterfalls Karnataka, trekking Karnataka',
};

export default function RootLayout({ children }) {
    return (
        <html lang="en" className={`${outfit.variable} ${playfair.variable}`}>
            <body className="font-sans bg-[#0f0a1e] text-white">
                <AuthProvider>
                    <Navbar />
                    <main>{children}</main>
                    <Footer />
                </AuthProvider>
            </body>
        </html>
    );
}
