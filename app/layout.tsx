import { Metadata } from 'next';
import './globals.css';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "JFSS Swim Team Attendance Tracker",
  description: "Made by Yang Xue",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center bg-white">
        {children}
      </body>
    </html>
  );
}