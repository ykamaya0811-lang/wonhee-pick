import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = { title: 'WONHEE PICK', description: '好きなウォンヒをスワイプで選ぶ、あなただけの推しアルバム。' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="ja"><body>{children}</body></html>; }
