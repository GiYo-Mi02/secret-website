import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata = {
  title: "Gio & Bri's Memory Sketchbook",
  description: "An interactive 3D memories showcase and custom romantic sketchbook walk.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable}`}>
      <body className="bg-[#FFF8F0] text-[#1A1A2E] antialiased">
        {children}
      </body>
    </html>
  );
}
