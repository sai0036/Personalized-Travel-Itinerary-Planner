import React, { useState } from 'react';
import { 
  Sparkles, 
  MapPin, 
  Calendar, 
  Users, 
  ArrowRight, 
  Compass, 
  Coffee, 
  Heart, 
  Flame, 
  CheckCircle2, 
  Clock,
  ShieldCheck,
  Star,
  Zap,
  HelpCircle,
  ChevronDown,
  Mountain,
  Palmtree,
  Car,
  Laptop
} from 'lucide-react';
import { PopularDestination, CuratedTrail, TripGenerateRequest } from '../types/trip';

interface HeroProps {
  onStartPlanning: (initialDestination?: string, preset?: Partial<TripGenerateRequest>) => void;
  popularDestinations: PopularDestination[];
  curatedTrails: CuratedTrail[];
  onOpenConcierge: (destination?: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ 
  onStartPlanning, 
  popularDestinations,
  curatedTrails,
  onOpenConcierge
}) => {
  const [quickDest, setQuickDest] = useState('');
  const [activeTheme, setActiveTheme] = useState('All');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickDest.trim()) {
      onStartPlanning(quickDest.trim());
    } else {
      onStartPlanning();
    }
  };

  const filteredTrails = activeTheme === 'All' 
    ? curatedTrails 
    : curatedTrails.filter((t) => t.theme.toLowerCase().includes(activeTheme.toLowerCase()));

  const faqs = [
    {
      q: "How does WanderAI personalize my travel itinerary?",
      a: "Unlike static tour agencies with pre-packaged tours, WanderAI uses generative AI trained on real local curator guides. It synthesizes your travel style (solo, couple, group), pacing, dietary restrictions, and budget into a cohesive, geographically clustered daily itinerary in Indian Rupees (₹)."
    },
    {
      q: "Can I regenerate or edit specific days after my trip is created?",
      a: "Yes! Every single day includes a 'Regenerate Day' button where you can give custom prompts (e.g., 'Make Day 3 more relaxed with cozy cafes and artisan shops'). You can also edit, delete, or add custom activities anytime."
    },
    {
      q: "How are estimated budgets and split costs calculated?",
      a: "We calculate projected costs in INR (₹) based on your selected tier (Backpacker, Balanced, Luxury), covering accommodations, dining, sightseeing entries, and local transit. For groups, it automatically calculates per-person shares."
    },
    {
      q: "What is the 24/7 AI Concierge (Kaira)?",
      a: "Kaira is your on-trip AI companion. While traveling, you can open the concierge drawer anytime to ask about hidden sunset spots, local scams to avoid, dress codes for temples, or spontaneous cafe recommendations."
    }
  ];

  return (
    <div className="relative overflow-hidden pt-6 pb-20 transition-colors">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-teal-500/10 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-1/3 left-1/4 w-[350px] h-[350px] bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24">
        {/* HERO SECTION */}
        <div className="text-center max-w-4xl mx-auto space-y-6 pt-6">
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-600 dark:text-teal-300 text-xs font-semibold tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-teal-500" />
            <span>AI Travel Planning in INR (₹) &bull; Inspired by Authentic Local Curators</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.12]">
            Tell us the shape of your trip. <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-teal-500 via-emerald-400 to-cyan-500 dark:from-teal-400 dark:via-emerald-300 dark:to-cyan-300 bg-clip-text text-transparent">
              We'll handle the 40 open Chrome tabs.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
            Eliminate planning chaos. From high-altitude Himalayan road trips to romantic cliffside getaways, get tailor-made day-by-day itineraries with route maps, verified stays, and 24/7 on-trip AI concierge support.
          </p>

          {/* Search Form */}
          <form onSubmit={handleQuickSubmit} className="max-w-2xl mx-auto pt-2">
            <div className="flex flex-col sm:flex-row items-center gap-2 p-2.5 rounded-3xl glass-panel border dark:border-slate-700/80 border-slate-200 shadow-2xl dark:shadow-teal-950/40 shadow-slate-300/40">
              <div className="flex items-center space-x-3 px-3 py-2 w-full flex-1">
                <MapPin className="w-5 h-5 text-teal-500 shrink-0" />
                <input
                  type="text"
                  placeholder="Where to? (e.g. Ladakh, Kyoto, Kerala, Santorini, Bali)"
                  value={quickDest}
                  onChange={(e) => setQuickDest(e.target.value)}
                  className="w-full bg-transparent border-none text-slate-900 dark:text-white placeholder-slate-400 text-sm sm:text-base focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto flex items-center justify-center space-x-2 px-7 py-3.5 bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 font-extrabold text-sm rounded-2xl transition-all shadow-xl shadow-teal-500/25 shrink-0"
              >
                <span>Build My Itinerary</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
          </form>

          {/* Intent / Vibe Pills */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Explore travel shapes:</span>
            {[
              { label: 'Himalayan Road Trip', icon: <Mountain className="w-3.5 h-3.5 text-amber-500" />, dest: 'Ladakh', days: 6, style: 'group' },
              { label: 'Romantic Backwaters', icon: <Heart className="w-3.5 h-3.5 text-rose-500" />, dest: 'Kerala', days: 5, style: 'couple' },
              { label: 'Workation & Zen', icon: <Laptop className="w-3.5 h-3.5 text-sky-500" />, dest: 'Kyoto', days: 4, style: 'solo' },
              { label: 'Island Bliss', icon: <Palmtree className="w-3.5 h-3.5 text-emerald-500" />, dest: 'Bali', days: 6, style: 'solo' },
              { label: 'Desert Royals', icon: <Compass className="w-3.5 h-3.5 text-yellow-500" />, dest: 'Rajasthan', days: 5, style: 'couple' },
            ].map((vibe, idx) => (
              <button
                key={idx}
                onClick={() => onStartPlanning(vibe.dest, { duration_days: vibe.days, travel_type: vibe.style as any })}
                className="px-3.5 py-1.5 rounded-xl dark:bg-slate-900/90 bg-white hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border dark:border-slate-700/80 border-slate-200 shadow-sm flex items-center space-x-1.5 transition-all hover:border-teal-500 hover:scale-[1.02]"
              >
                {vibe.icon}
                <span>{vibe.label}</span>
              </button>
            ))}
          </div>

          {/* Social Proof Line */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center space-x-1">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <span className="font-bold text-slate-900 dark:text-white ml-1">4.9 / 5</span>
              <span>from 14,000+ travelers</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-teal-500" />
              <span>0% Hidden Commissions</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <Zap className="w-4 h-4 text-emerald-500" />
              <span>Instant AI Generation</span>
            </div>
          </div>
        </div>

        {/* HANDCRAFTED CURATED TRAILS */}
        <div id="curated-trails" className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 mb-1">
                Curated Travel Trails
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Handcrafted Experiential Journeys
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Hand-picked by local curators. Customize any trail with AI in one click.
              </p>
            </div>

            {/* Theme filter tabs */}
            <div className="flex flex-wrap gap-1.5">
              {['All', 'Road Trip', 'Romance', 'Cultural', 'Offbeat', 'Workation'].map((th) => (
                <button
                  key={th}
                  onClick={() => setActiveTheme(th)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    activeTheme === th
                      ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20'
                      : 'dark:bg-slate-900 bg-white text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border dark:border-slate-800 border-slate-200'
                  }`}
                >
                  {th}
                </button>
              ))}
            </div>
          </div>

          {/* Curated Trails Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTrails.map((trail) => (
              <div
                key={trail.id}
                className="group rounded-3xl border dark:border-slate-800 border-slate-200 dark:bg-slate-900/80 bg-white overflow-hidden flex flex-col justify-between hover:border-teal-500/50 transition-all hover:shadow-2xl dark:hover:shadow-teal-950/40 hover:shadow-slate-300/60 hover:-translate-y-1"
              >
                {/* Trail Cover Image */}
                <div className="aspect-[16/10] w-full overflow-hidden relative bg-slate-950">
                  <img
                    src={trail.image_url}
                    alt={trail.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                  
                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 flex items-center space-x-1.5">
                    <span className="px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-teal-300 text-xs font-bold border border-slate-700">
                      {trail.duration_days} Days
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-slate-300 text-xs font-semibold border border-slate-700">
                      {trail.theme}
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-4 right-4">
                    <div className="flex items-center space-x-1 text-xs text-teal-300 font-medium">
                      <MapPin className="w-3 h-3 text-teal-400" />
                      <span>{trail.destination}</span>
                    </div>
                    <h3 className="text-lg font-bold text-white group-hover:text-teal-300 transition-colors line-clamp-1">
                      {trail.title}
                    </h3>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {trail.tagline}
                  </p>

                  {/* Highlights */}
                  <div className="space-y-1.5">
                    {trail.highlights.slice(0, 3).map((hl, i) => (
                      <div key={i} className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400">
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-500 shrink-0" />
                        <span className="truncate">{hl}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t dark:border-slate-800 border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Starting At</span>
                      <span className="text-base font-black text-teal-600 dark:text-teal-300">
                        ₹{trail.starting_budget.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <button
                      onClick={() => onStartPlanning(trail.destination, trail.preset)}
                      className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 font-bold text-xs shadow-md shadow-teal-500/20 transition-all"
                    >
                      <span>Customize with AI</span>
                      <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* WHY MODERN TRAVELERS CHOOSE US */}
        <div id="why-us" className="space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              The WanderAI Difference
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Why Modern Travelers Switch To WanderAI
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              We pair generative intelligence with genuine local curator secrets to deliver complete travel freedom.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-3xl glass-card border dark:border-slate-800 border-slate-200 space-y-3 hover:border-teal-500/40 transition-all">
              <div className="w-12 h-12 rounded-2xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-500">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">100% Tailor-Made</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Zero cookie-cutter tourist buses. Every route, timing, and cafe recommendation matches your personal pace and interests.
              </p>
            </div>

            <div className="p-6 rounded-3xl glass-card border dark:border-slate-800 border-slate-200 space-y-3 hover:border-emerald-500/40 transition-all">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-500">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Curator Insider Access</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Find hidden temple alleys, quiet cliff sunset viewpoints, and authentic family-run trattorias away from typical crowds.
              </p>
            </div>

            <div className="p-6 rounded-3xl glass-card border dark:border-slate-800 border-slate-200 space-y-3 hover:border-cyan-500/40 transition-all">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-500">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">0% Hidden Markups</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Complete transparency in INR (₹). View per-day and per-person cost breakdowns across stay, dining, tickets, and transit passes.
              </p>
            </div>

            <div className="p-6 rounded-3xl glass-card border dark:border-slate-800 border-slate-200 space-y-3 hover:border-purple-500/40 transition-all">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-500">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">24/7 AI Concierge</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Chat with Kaira anytime while on your trip for spontaneous adjustments, weather updates, and local etiquette guidance.
              </p>
            </div>
          </div>
        </div>

        {/* REAL TRAVELER STORIES */}
        <div className="space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              Community Love
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Loved by 14,000+ Modern Explorers
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: "Aarav & Simran M.",
                role: "Couple Traveler",
                destination: "Ladakh & Spiti Road Trip",
                quote: "We were dreading coordinating permits, homestays, and passes. WanderAI structured our entire 6-day mountain route in literally 10 seconds. The acclimatization tips were lifesavers!",
                avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
              },
              {
                name: "Pooja Sharma",
                role: "Solo Backpacker",
                destination: "Kyoto & Tokyo, Japan",
                quote: "The single-day regeneration feature is pure genius. I wanted a slower tea-ceremony day in Kyoto, hit regenerate, and Kaira gave me the sweetest family-run teahouse. Unforgettable.",
                avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80"
              },
              {
                name: "Rohan Verma",
                role: "Group Organizer (5 Friends)",
                destination: "Barcelona & Costa Brava",
                quote: "Planning for 5 friends with different budgets and late-night tastes is usually impossible. The split-cost breakdown and neighborhood dining picks kept everyone completely happy.",
                avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
              }
            ].map((story, i) => (
              <div key={i} className="p-6 rounded-3xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 italic leading-relaxed">
                    "{story.quote}"
                  </p>
                </div>

                <div className="flex items-center space-x-3 pt-3 border-t dark:border-slate-800 border-slate-100">
                  <img
                    src={story.avatar}
                    alt={story.name}
                    className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                  />
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">{story.name}</div>
                    <div className="text-[10px] text-teal-600 dark:text-teal-400 font-semibold">{story.destination}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FREQUENTLY ASKED QUESTIONS */}
        <div id="faq" className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              Got Questions?
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={index}
                  className="rounded-2xl border dark:border-slate-800 border-slate-200 dark:bg-slate-900/80 bg-white overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full p-4 sm:p-5 flex items-center justify-between text-left focus:outline-none"
                  >
                    <span className="font-bold text-sm text-slate-900 dark:text-white">{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-teal-500 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t dark:border-slate-800/60 border-slate-100">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* CALL TO ACTION FOOTER BANNER */}
        <div className="rounded-3xl p-8 sm:p-12 relative overflow-hidden bg-gradient-to-r from-teal-900/60 via-slate-900 to-emerald-950/60 border border-teal-500/30 text-center space-y-5">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Ready to experience effortless, bespoke travel?
          </h2>
          <p className="text-slate-200 text-sm max-w-xl mx-auto leading-relaxed">
            Join thousands of travelers saving 15+ hours of trip planning with AI precision in INR (₹) and authentic local curator touch.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => onStartPlanning()}
              className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 font-bold text-sm shadow-xl shadow-teal-500/25 transition-all"
            >
              Start Planning For Free
            </button>
            <button
              onClick={() => onOpenConcierge()}
              className="px-6 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-teal-300 font-semibold text-sm border border-slate-700 transition-colors"
            >
              Ask AI Concierge
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
