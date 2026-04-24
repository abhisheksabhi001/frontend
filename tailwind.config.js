/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './app/**/*.{js,jsx,ts,tsx}',
        './components/**/*.{js,jsx,ts,tsx}',
        './lib/**/*.{js,jsx,ts,tsx}',
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    50: '#fdf4ff',
                    100: '#fae8ff',
                    200: '#f3d0fe',
                    300: '#e9a8fc',
                    400: '#d875f8',
                    500: '#c34dec',
                    600: '#a42ed3',
                    700: '#8823ae',
                    800: '#6b1d87',
                    900: '#4c1270',
                    950: '#32084d',
                },
                karnataka: {
                    red: '#CC0000',
                    yellow: '#FFFF00',
                    green: '#006400',
                },
            },
            fontFamily: {
                sans: ['var(--font-outfit)', 'sans-serif'],
                display: ['var(--font-playfair)', 'serif'],
            },
            backgroundImage: {
                'hero-gradient': 'linear-gradient(135deg, #0f0a1e 0%, #1a0a3e 100%)',
            },
            animation: {
                'fade-in': 'fadeIn 0.5s ease-in-out',
                'slide-up': 'slideUp 0.4s ease-out',
                'pulse-slow': 'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
            },
            keyframes: {
                fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
                slideUp: { from: { opacity: 0, transform: 'translateY(20px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
            },
        },
    },
    plugins: [],
};
