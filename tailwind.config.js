/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#070B14',
          900: '#0B1220',
          800: '#111A2B',
          700: '#182238',
          600: '#1E2A44',
        },
        line: '#26324A',
        cream: '#F5F4EF',
        muted: '#9AA6BA',
        brand: {
          red: '#E3350D',
          'red-dark': '#A81F0E',
          'red-deep': '#701509',
          yellow: '#FFD93D',
          'yellow-deep': '#A87A00',
          blue: '#3E82C4',
          'blue-light': '#79B7EE',
          green: '#3FAE55',
        },
        screen: {
          DEFAULT: '#E9F1E6',
          ink: '#182B1C',
          line: '#C3D6BD',
        },
        black: '#1B1B19',
        type: {
          normal: '#A8A77A',
          fire: '#EE8130',
          water: '#6390F0',
          electric: '#F7D02C',
          grass: '#7AC74C',
          ice: '#96D9D6',
          fighting: '#C22E28',
          poison: '#A33EA1',
          ground: '#E2BF65',
          flying: '#A98FF3',
          psychic: '#F95587',
          bug: '#A6B91A',
          rock: '#B6A136',
          ghost: '#735797',
          dragon: '#6F35FC',
          dark: '#705746',
          steel: '#B7B7CE',
          fairy: '#D685AD',
        },
      },
      fontFamily: {
        body: ['Rubik', 'system-ui', 'sans-serif'],
        display: ['"Press Start 2P"', 'monospace'],
        screen: ['VT323', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      borderRadius: {
        '4xl': '2rem',
      },
      backgroundImage: {
        'pokedex-shell':
          'linear-gradient(160deg, #FF6B4A 0%, #E3350D 18%, #A81F0E 78%, #701509 100%)',
        'pokedex-screen':
          'repeating-linear-gradient(0deg, rgba(0,0,0,0.03) 0px, rgba(0,0,0,0.03) 1px, transparent 1px, transparent 3px)',
        'explorer-glow':
          'radial-gradient(circle at top left, rgba(227,53,13,0.28), transparent 62%)',
        radar:
          'linear-gradient(to right, rgba(121,183,238,0.10) 1px, transparent 1px), linear-gradient(to bottom, rgba(121,183,238,0.10) 1px, transparent 1px)',
        'hero-halo':
          'radial-gradient(ellipse at 50% 0%, rgba(227,53,13,0.22), transparent 62%)',
        'dot-grid':
          'radial-gradient(rgba(154,166,186,0.16) 1px, transparent 1px)',
        'fade-line':
          'linear-gradient(to right, transparent, rgba(154,166,186,0.35), transparent)',
      },
      backgroundSize: {
        grid: '44px 44px',
        dots: '22px 22px',
      },
      boxShadow: {
        'pokedex-lens':
          '0 0 0 3px #1B1B19, inset 0 0 10px rgba(255,255,255,0.6), 0 0 8px 2px rgba(121,183,238,0.35)',
        'pokedex-button': '0 4px 0 #701509',
        'button-yellow': '0 5px 0 #A87A00',
        'explorer-card': '0 24px 70px rgba(0,0,0,0.45)',
        'inset-screen': 'inset 0 0 26px rgba(24,43,28,0.22)',
      },
      keyframes: {
        'lens-glow': {
          '0%, 100%': { boxShadow: '0 0 8px 2px rgba(121,183,238,0.35)' },
          '50%': { boxShadow: '0 0 18px 7px rgba(121,183,238,0.8)' },
        },
        blink: {
          '0%, 88%, 100%': { opacity: '1' },
          '90%, 96%': { opacity: '0.25' },
        },
        'fade-in-up': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        scan: {
          '0%': { transform: 'translateY(-110%)' },
          '100%': { transform: 'translateY(110%)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '0.35' },
          '50%': { opacity: '0.9' },
        },
        'pokedex-lens': {
          '0%, 100%': {
            boxShadow:
              '0 0 0 3px #1B1B19, inset 0 0 10px rgba(255,255,255,0.6), 0 0 6px 2px rgba(121,183,238,0.3)',
          },
          '50%': {
            boxShadow:
              '0 0 0 3px #1B1B19, inset 0 0 10px rgba(255,255,255,0.6), 0 0 16px 6px rgba(121,183,238,0.75)',
          },
        },
        'pokedex-fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      },
      animation: {
        'lens-glow': 'lens-glow 3.2s ease-in-out infinite',
        blink: 'blink 2.6s infinite',
        'fade-in-up': 'fade-in-up 0.45s ease-out both',
        scan: 'scan 7s linear infinite',
        'pulse-soft': 'pulse-soft 2.4s ease-in-out infinite',
        'pokedex-lens': 'pokedex-lens 3.2s ease-in-out infinite',
        'pokedex-fade-in': 'pokedex-fade-in 0.5s ease forwards',
      },
    },
  },
  plugins: [],
}
