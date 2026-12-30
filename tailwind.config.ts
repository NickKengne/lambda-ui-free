import animate from "tailwindcss-animate";
import type { Config } from "tailwindcss";

const config: Config = {
    darkMode: ["class"],
    content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  	extend: {
  		fontFamily: {
  			sans: ['var(--font-inter)', 'sans-serif'],
  			display: ['var(--font-geist)', 'sans-serif'],
  			mono: ['var(--font-geist-mono)', 'ui-monospace', 'monospace'],
  		},
  		letterSpacing: {
  			display: '-0.045em',
  		},
  		fontSize: {
  			xs: ['0.75rem', { lineHeight: '1.4' }],
  			sm: ['0.8125rem', { lineHeight: '1.5' }],
  			base: ['0.9375rem', { lineHeight: '1.55' }],
  			lg: ['1.0625rem', { lineHeight: '1.55' }],
  			xl: ['1.25rem', { lineHeight: '1.4' }],
  			'2xl': ['1.375rem', { lineHeight: '1.3' }],
  			'3xl': ['1.75rem', { lineHeight: '1.15' }],
  			'4xl': ['2.5rem', { lineHeight: '1.1' }],
  			'5xl': ['3rem', { lineHeight: '1.08' }],
  			'6xl': ['4.25rem', { lineHeight: '1.065' }],
  			'7xl': ['4.5rem', { lineHeight: '1.065' }],
  		},
  		colors: {
  			ink: 'rgb(var(--ink) / <alpha-value>)',
  			coal: '#262931',
  			page: 'rgb(var(--page) / <alpha-value>)',
  			raised: 'rgb(var(--raised) / <alpha-value>)',
  			neutral: {
  				50: 'rgb(var(--neutral-50) / <alpha-value>)',
  				100: 'rgb(var(--neutral-100) / <alpha-value>)',
  				200: 'rgb(var(--neutral-200) / <alpha-value>)',
  				300: 'rgb(var(--neutral-300) / <alpha-value>)',
  				400: 'rgb(var(--neutral-400) / <alpha-value>)',
  				500: 'rgb(var(--neutral-500) / <alpha-value>)',
  				600: 'rgb(var(--neutral-600) / <alpha-value>)',
  				700: 'rgb(var(--neutral-700) / <alpha-value>)',
  				800: 'rgb(var(--neutral-800) / <alpha-value>)',
  				900: 'rgb(var(--neutral-900) / <alpha-value>)',
  				950: 'rgb(var(--neutral-950) / <alpha-value>)',
  			},
			
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			},
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
  		},
  		borderRadius: {
  			control: '0.875rem',
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			},
  			'marquee': {
  				from: { transform: 'translateX(0)' },
  				to: { transform: 'translateX(-50%)' }
  			},
  			'marquee-reverse': {
  				from: { transform: 'translateX(-50%)' },
  				to: { transform: 'translateX(0)' }
  			}
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
  			'marquee': 'marquee 30s linear infinite',
  			'marquee-reverse': 'marquee-reverse 30s linear infinite'
  		}
  	}
  },
  plugins: [animate],
};
export default config;
