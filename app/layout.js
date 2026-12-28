import { Onest } from 'next/font/google';
import './globals.css';

const onest = Onest({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

export const metadata = {
  title: 'TradesXO — Trade Every Market',
  description: 'Execute across equities, F&O, commodities, and global indices from one fast, transparent platform.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={onest.className}>
      <body>{children}</body>
    </html>
  );
}
