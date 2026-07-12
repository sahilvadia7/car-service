import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

export default function CustomerLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground relative selection:bg-primary/30 selection:text-primary">
      {/* Dynamic Background Blob */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-primary/10 via-primary/5 to-transparent -z-10 blur-3xl pointer-events-none" />
      
      <Navbar />
      
      {/* Main Content Area */}
      <main className="flex-1 flex flex-col mt-20"> 
        {/* mt-20 accounts for the fixed Navbar */}
        <Outlet />
      </main>
      
      <Footer />
    </div>
  );
}
