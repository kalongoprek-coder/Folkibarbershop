import { Archivo_Black, IBM_Plex_Mono, Inter } from 'next/font/google';
import './globals.css';

const archivo = Archivo_Black({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-display',
  display: 'swap',
});

const plex = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

export const metadata = {
  title: 'FÓLKI Barbershop — Bekasi',
  description:
    'Potongan yang pas bukan cuma bikin kamu terlihat lebih baik, tapi juga bikin kamu merasa lebih percaya diri. Temukan FÓLKI di Bekasi.',
  openGraph: {
    title: 'FÓLKI Barbershop — Bekasi',
    description: 'Find your style. Own your look.',
    locale: 'id_ID',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${archivo.variable} ${plex.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
