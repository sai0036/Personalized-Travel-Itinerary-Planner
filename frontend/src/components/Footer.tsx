import React from 'react';
import { Compass, Sparkles, Database, Cpu, Image as ImageIcon, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-slate-800/80 bg-slate-950/80 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center">
                <Compass className="w-5 h-5 text-slate-950 stroke-[2.5]" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">WanderAI</span>
            </div>
            <p className="text-slate-400 text-sm max-w-sm leading-relaxed">
              Full-stack AI travel planner generating bespoke day-by-day itineraries with optimal routing, curated dining, and transparent budget tracking.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs bg-slate-800 text-teal-300 border border-slate-700">
                <Cpu className="w-3 h-3 text-teal-400" />
                <span>Groq Llama 3</span>
              </span>
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs bg-slate-800 text-teal-300 border border-slate-700">
                <Database className="w-3 h-3 text-teal-400" />
                <span>Supabase</span>
              </span>
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs bg-slate-800 text-teal-300 border border-slate-700">
                <ImageIcon className="w-3 h-3 text-teal-400" />
                <span>Unsplash API</span>
              </span>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">Popular Journeys</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li className="hover:text-teal-400 cursor-pointer">Kyoto Temple Trail</li>
              <li className="hover:text-teal-400 cursor-pointer">Santorini Romantic Escape</li>
              <li className="hover:text-teal-400 cursor-pointer">Barcelona Tapas & Architecture</li>
              <li className="hover:text-teal-400 cursor-pointer">Bali Spiritual Retreat</li>
            </ul>
          </div>

          {/* Travel Styles */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">Travel Profiles</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li className="hover:text-teal-400 cursor-pointer">Solo Weekend Escapes</li>
              <li className="hover:text-teal-400 cursor-pointer">Couples & Honeymoons</li>
              <li className="hover:text-teal-400 cursor-pointer">Friend Groups & Squads</li>
              <li className="hover:text-teal-400 cursor-pointer">Backpacker to Luxury Tiers</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} WanderAI. Built with React, Vite, FastAPI & Groq AI.</p>
          <p className="flex items-center space-x-1 mt-2 sm:mt-0">
            <span>Designed for seamless travel experiences</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline ml-1" />
          </p>
        </div>
      </div>
    </footer>
  );
};
