/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { 
  TrendingUp, 
  Users, 
  Briefcase, 
  MessageSquare, 
  Newspaper, 
  Cpu, 
  ShieldCheck, 
  Globe, 
  Zap,
  ArrowRight,
  LayoutGrid,
  Star,
  Activity,
  ChevronLeft,
  ChevronRight,
  Store,
  Camera,
  Scissors,
  ShoppingBag,
  PenTool,
  Award,
  Heart,
  Share2,
  Factory,
  Package,
  Mic,
  Send,
  Volume2,
  X,
  RotateCcw,
  Sparkles
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// --- Types ---
interface Business {
  id: number;
  name: string;
  category: string;
  location: string;
  growth: string;
  rating: number;
  image: string;
  type: 'category' | 'top' | 'best' | 'social' | 'local' | 'creative' | 'wellness' | 'tech' | 'manufacturing' | 'export';
}

interface AIAgent {
  id: number;
  name: string;
  role: string;
  description: string;
  icon: React.ReactNode;
  category: 'Wellness' | 'Support' | 'Legal' | 'Marketing' | 'Finance';
}

// --- Mock Data ---
const BAZAAR_BUSINESSES: Business[] = [
  // Local Heroes
  { id: 1, name: "Sharma Stationary", category: "Retail", location: "Delhi", growth: "+12%", rating: 4.8, image: "https://picsum.photos/seed/stationery/400/300", type: 'local' },
  { id: 2, name: "Gupta Grocery", category: "Daily Needs", location: "Mumbai", growth: "+15%", rating: 4.5, image: "https://picsum.photos/seed/grocery/400/300", type: 'local' },
  { id: 3, name: "Perfect Photo Lab", category: "Services", location: "Jaipur", growth: "+8%", rating: 4.9, image: "https://picsum.photos/seed/photo/400/300", type: 'local' },
  { id: 4, name: "Style Hair Saloon", category: "Wellness", location: "Pune", growth: "+22%", rating: 4.7, image: "https://picsum.photos/seed/hair/400/300", type: 'local' },
  { id: 21, name: "Raj Photo Studio", category: "Services", location: "Chandigarh", growth: "+10%", rating: 4.6, image: "https://picsum.photos/seed/studio/400/300", type: 'local' },
  { id: 22, name: "City Hardware", category: "Retail", location: "Bhopal", growth: "+14%", rating: 4.4, image: "https://picsum.photos/seed/hardware/400/300", type: 'local' },
  
  // Top Achieving
  { id: 5, name: "EcoFabric India", category: "Textiles", location: "Surat", growth: "+44%", rating: 4.6, image: "https://picsum.photos/seed/textile/400/300", type: 'top' },
  { id: 6, name: "AgroTech Solutions", category: "Agriculture", location: "Pune", growth: "+38%", rating: 4.8, image: "https://picsum.photos/seed/agro/400/300", type: 'top' },
  { id: 7, name: "Solaris MSME", category: "Energy", location: "Bangalore", growth: "+52%", rating: 4.9, image: "https://picsum.photos/seed/solar/400/300", type: 'top' },
  { id: 23, name: "BioFuel India", category: "Energy", location: "Hyderabad", growth: "+48%", rating: 4.7, image: "https://picsum.photos/seed/biofuel/400/300", type: 'top' },
  
  // Best in Industry
  { id: 8, name: "Precision Parts", category: "Manufacturing", location: "Chennai", growth: "+15%", rating: 5.0, image: "https://picsum.photos/seed/factory/400/300", type: 'best' },
  { id: 9, name: "Organic Bites", category: "Food Tech", location: "Indore", growth: "+28%", rating: 4.9, image: "https://picsum.photos/seed/food/400/300", type: 'best' },
  { id: 10, name: "Handicraft Hub", category: "Artisan", location: "Jaipur", growth: "+12%", rating: 4.8, image: "https://picsum.photos/seed/craft/400/300", type: 'best' },
  { id: 24, name: "Smart Logistics", category: "Logistics", location: "Nagpur", growth: "+32%", rating: 4.9, image: "https://picsum.photos/seed/truck/400/300", type: 'best' },
  { id: 25, name: "Cyber Shield", category: "Security", location: "Pune", growth: "+25%", rating: 4.8, image: "https://picsum.photos/seed/security/400/300", type: 'best' },

  // Social Connections
  { id: 11, name: "Community Kitchen", category: "Social", location: "Nagpur", growth: "+20%", rating: 4.7, image: "https://picsum.photos/seed/kitchen/400/300", type: 'social' },
  { id: 12, name: "Village Weavers", category: "Artisan", location: "Varanasi", growth: "+18%", rating: 4.9, image: "https://picsum.photos/seed/weave/400/300", type: 'social' },
  { id: 13, name: "Green Earth MSME", category: "Eco", location: "Kochi", growth: "+25%", rating: 4.8, image: "https://picsum.photos/seed/green/400/300", type: 'social' },
  { id: 18, name: "Women Empowerment Hub", category: "Social", location: "Patna", growth: "+15%", rating: 4.9, image: "https://picsum.photos/seed/women/400/300", type: 'social' },
  { id: 26, name: "Rural Connect", category: "Social", location: "Ranchi", growth: "+12%", rating: 4.6, image: "https://picsum.photos/seed/rural/400/300", type: 'social' },

  // Creative & Wellness
  { id: 14, name: "Perfect Photo Lab", category: "Services", location: "Jaipur", growth: "+8%", rating: 4.9, image: "https://picsum.photos/seed/photo/400/300", type: 'creative' },
  { id: 15, name: "Modern Tailors", category: "Fashion", location: "Lucknow", growth: "+14%", rating: 4.6, image: "https://picsum.photos/seed/tailor/400/300", type: 'creative' },
  { id: 19, name: "Artisan Pottery", category: "Art", location: "Kolkata", growth: "+10%", rating: 4.7, image: "https://picsum.photos/seed/pottery/400/300", type: 'creative' },
  { id: 27, name: "Digital Canvas", category: "Design", location: "Ahmedabad", growth: "+20%", rating: 4.8, image: "https://picsum.photos/seed/design/400/300", type: 'creative' },
  { id: 16, name: "Style Hair Saloon", category: "Wellness", location: "Pune", growth: "+22%", rating: 4.7, image: "https://picsum.photos/seed/hair/400/300", type: 'wellness' },
  { id: 17, name: "Zen Spa & Yoga", category: "Wellness", location: "Rishikesh", growth: "+30%", rating: 4.9, image: "https://picsum.photos/seed/yoga/400/300", type: 'wellness' },
  { id: 20, name: "Healthy Bites Cafe", category: "Wellness", location: "Chandigarh", growth: "+18%", rating: 4.5, image: "https://picsum.photos/seed/cafe/400/300", type: 'wellness' },
  { id: 28, name: "Mindful Living", category: "Wellness", location: "Goa", growth: "+24%", rating: 4.9, image: "https://picsum.photos/seed/mindful/400/300", type: 'wellness' },
  
  // Tech Innovators
  { id: 101, name: "Quantum Tech Solutions", category: "Software", location: "Bangalore", rating: 4.9, growth: "+25%", image: "https://picsum.photos/seed/tech1/400/300", type: "tech" },
  { id: 102, name: "Cyber Armor", category: "Security", location: "Hyderabad", rating: 4.8, growth: "+18%", image: "https://picsum.photos/seed/tech2/400/300", type: "tech" },
  { id: 103, name: "Cloud Nine Systems", category: "Infrastructure", location: "Pune", rating: 4.7, growth: "+12%", image: "https://picsum.photos/seed/tech3/400/300", type: "tech" },
  
  // Manufacturing
  { id: 104, name: "Precision Forge", category: "Manufacturing", location: "Chennai", rating: 4.6, growth: "+15%", image: "https://picsum.photos/seed/mfg1/400/300", type: "manufacturing" },
  { id: 105, name: "Steel Craft India", category: "Heavy Industry", location: "Jamshedpur", rating: 4.5, growth: "+10%", image: "https://picsum.photos/seed/mfg2/400/300", type: "manufacturing" },
  
  // Global Export
  { id: 106, name: "Global Trade Hub", category: "Export", location: "Mumbai", rating: 4.8, growth: "+22%", image: "https://picsum.photos/seed/export1/400/300", type: "export" },
  { id: 107, name: "Silk Route Exports", category: "Textiles", location: "Surat", rating: 4.7, growth: "+14%", image: "https://picsum.photos/seed/export2/400/300", type: "export" },
];

const AI_AGENTS: AIAgent[] = [
  { id: 1, name: "AI Sathi", role: "Stress Buster", description: "Mental wellness for entrepreneurs.", icon: <Activity className="w-5 h-5 text-rose-400" />, category: 'Wellness' },
  { id: 2, name: "Leela AI", role: "P.A.", description: "Your digital personal assistant.", icon: <Users className="w-5 h-5 text-cyan-400" />, category: 'Support' },
  { id: 3, name: "Vakeel GPT", role: "Legal", description: "MSME compliance & legal aid.", icon: <ShieldCheck className="w-5 h-5 text-amber-400" />, category: 'Legal' },
  { id: 4, name: "Hero AI", role: "Social Media", description: "Automated brand growth.", icon: <Globe className="w-5 h-5 text-indigo-400" />, category: 'Marketing' },
  { id: 5, name: "Bahi Khata AI", role: "Finance", description: "Automated accounting & GST.", icon: <Briefcase className="w-5 h-5 text-emerald-400" />, category: 'Finance' },
  { id: 6, name: "Support Bot", role: "Customer Care", description: "24/7 automated customer support.", icon: <MessageSquare className="w-5 h-5 text-blue-400" />, category: 'Support' },
];

const CLASSIFICATIONS = [
  { id: 'local', label: 'Local Heroes', icon: Store },
  { id: 'top', label: 'Top Achieving', icon: TrendingUp },
  { id: 'best', label: 'Best in Industry', icon: Award },
  { id: 'tech', label: 'Tech Innovators', icon: Cpu },
  { id: 'manufacturing', label: 'Manufacturing', icon: Factory },
  { id: 'export', label: 'Global Export', icon: Globe },
  { id: 'social', label: 'Social Connections', icon: Heart },
  { id: 'creative', label: 'Creative Studios', icon: Camera },
  { id: 'wellness', label: 'Health & Beauty', icon: Scissors },
  { id: 'favorites', label: 'My Favorites', icon: Star },
];

// --- Animated Counter Component ---
const AnimatedCounter = ({ value, duration = 2 }: { value: number; duration?: number }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    const totalFrames = duration * 60;
    let frame = 0;

    const timer = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      const currentCount = Math.floor(end * progress);
      
      if (frame === totalFrames) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(currentCount);
      }
    }, 1000 / 60);

    return () => clearInterval(timer);
  }, [value, duration]);

  return <span>{count.toLocaleString()}</span>;
};

// --- Components ---

const Tooltip = ({ children, text }: { children: React.ReactNode; text: string; key?: string | number }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="relative flex items-center" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      {children}
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, y: 5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-zinc-800 text-white text-[10px] font-black uppercase tracking-widest rounded border border-zinc-700 whitespace-nowrap z-[100] pointer-events-none shadow-2xl"
          >
            {text}
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-zinc-800" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const NeoCard = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    transition={{ type: "spring", stiffness: 400, damping: 30 }}
    className={`bg-glass rounded-3xl p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)] hover:border-brand-blue/40 hover:shadow-brand-blue/10 transition-all duration-700 group relative overflow-hidden ${className}`}
  >
    {children}
  </motion.div>
);

const useTTS = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const speak = async (text: string) => {
    if (isSpeaking) {
      audioRef.current?.pause();
      setIsSpeaking(false);
      return;
    }
    
    setIsSpeaking(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Say clearly and professionally: ${text}` }] }],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        if (audioRef.current) {
          audioRef.current.pause();
        }
        const audio = new Audio(`data:audio/mp3;base64,${base64Audio}`);
        audioRef.current = audio;
        audio.onended = () => setIsSpeaking(false);
        await audio.play();
      } else {
        setIsSpeaking(false);
      }
    } catch (error) {
      console.error("TTS Error:", error);
      setIsSpeaking(false);
    }
  };

  return { speak, isSpeaking };
};

const SectionHeader = ({ title, icon: Icon, subtitle, tooltip }: { title: string; icon: any; subtitle?: string; tooltip?: string }) => (
  <div className="flex flex-col mb-8">
    <div className="flex items-center gap-4">
      <Tooltip text={tooltip || title}>
        <div className="p-3 bg-brand-blue/20 rounded-2xl shadow-[0_0_20px_rgba(0,102,255,0.3)] group-hover:scale-110 transition-transform duration-500">
          <Icon className="w-6 h-6 text-brand-cyan" />
        </div>
      </Tooltip>
      <div className="flex flex-col">
        <h2 className="text-2xl font-black tracking-tight text-white uppercase italic text-glow-blue font-display leading-none">{title}</h2>
        {subtitle && <p className="text-[10px] text-zinc-500 mt-1 font-mono uppercase tracking-[0.3em] font-bold">{subtitle}</p>}
      </div>
    </div>
  </div>
);

const BusinessCard: React.FC<{ 
  business: Business; 
  onClick: () => void;
  isFavorite: boolean;
  onToggleFavorite: (e: React.MouseEvent) => void;
}> = ({ business, onClick, isFavorite, onToggleFavorite }) => {
  const { speak, isSpeaking } = useTTS();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -12, scale: 1.02, rotateZ: 0.5 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      onClick={onClick}
      className="bg-zinc-950/80 border border-white/5 rounded-3xl overflow-hidden group hover:border-brand-blue/50 hover:shadow-[0_30px_60px_rgba(0,102,255,0.2)] transition-colors duration-500 shadow-2xl cursor-pointer relative backdrop-blur-md"
    >
      <div className="relative aspect-video overflow-hidden">
        <img 
          src={business.image} 
          alt={business.name} 
          className="w-full h-full object-cover group-hover:scale-110 group-hover:-translate-y-2 transition-transform duration-700 ease-out"
          referrerPolicy="no-referrer"
        />
        {/* Subtle background gradient shift on hover */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-blue/0 via-transparent to-brand-cyan/0 opacity-0 group-hover:opacity-100 group-hover:from-brand-blue/10 group-hover:to-brand-cyan/10 transition-all duration-700 pointer-events-none" />
        
        <div className="absolute top-4 left-4 z-10 flex gap-2">
          <Tooltip text={isFavorite ? "Remove from Favorites" : "Add to Favorites"}>
            <button
              onClick={onToggleFavorite}
              className={`p-2.5 rounded-2xl backdrop-blur-xl border transition-all ${
                isFavorite 
                ? 'bg-rose-500/20 border-rose-500 text-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.4)]' 
                : 'bg-black/50 border-white/10 text-white hover:bg-rose-500/20 hover:border-rose-500 hover:text-rose-500'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500' : ''}`} />
            </button>
          </Tooltip>
          <Tooltip text={isSpeaking ? "Stop Listening" : "Listen to Summary"}>
            <button
              onClick={(e) => { e.stopPropagation(); speak(`${business.name} is a ${business.category} business located in ${business.location}. It has a growth rate of ${business.growth} and a rating of ${business.rating} stars.`); }}
              className={`p-2.5 rounded-2xl backdrop-blur-xl border transition-all ${
                isSpeaking 
                ? 'bg-brand-cyan/20 border-brand-cyan text-brand-cyan shadow-[0_0_20px_rgba(0,255,255,0.4)]' 
                : 'bg-black/50 border-white/10 text-white hover:bg-brand-cyan/20 hover:border-brand-cyan hover:text-brand-cyan'
              }`}
            >
              <Volume2 className={`w-4 h-4 ${isSpeaking ? 'animate-pulse' : ''}`} />
            </button>
          </Tooltip>
        </div>
      <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-xl px-3 py-1.5 rounded-2xl border border-white/10 flex items-center gap-2">
        <Tooltip text="Growth Rate">
          <TrendingUp className="w-3.5 h-3.5 text-brand-cyan" />
        </Tooltip>
        <span className="text-[10px] font-black text-white tracking-widest">{business.growth}</span>
      </div>
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
        <p className="text-[10px] font-black text-brand-cyan uppercase tracking-[0.2em]">{business.category}</p>
      </div>
    </div>
    <div className="p-6">
      <div className="flex justify-between items-start mb-3">
        <h4 className="text-xl font-black text-white tracking-tight uppercase italic group-hover:text-brand-blue transition-colors pr-2 leading-tight font-display">
          {business.name}
        </h4>
        <Tooltip text={`Rating: ${business.rating}`}>
          <div className="flex items-center gap-1.5 shrink-0 bg-white/5 px-2.5 py-1.5 rounded-xl border border-white/10">
            <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span className="text-[10px] font-black text-zinc-300">{business.rating}</span>
          </div>
        </Tooltip>
      </div>
      <div className="text-xs text-zinc-400 font-bold mb-6 flex items-center gap-2 uppercase tracking-widest">
        <Tooltip text="Location">
          <Globe className="w-3.5 h-3.5 text-brand-blue" />
        </Tooltip>
        {business.location}, India
      </div>
      <button 
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        className="w-full py-3.5 bg-white/5 hover:bg-brand-blue text-white font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl transition-all border border-white/10 hover:border-brand-blue shadow-lg group/btn"
      >
        <span className="group-hover/btn:scale-110 transition-transform inline-block">VIEW PROFILE</span>
      </button>
    </div>
  </motion.div>
  );
};

// --- Modal Component ---
const BusinessModal = ({ business, onClose }: { business: Business; onClose: () => void }) => {
  const { speak, isSpeaking } = useTTS();
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-2xl"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-zinc-950 border border-white/10 w-full max-w-2xl rounded-[40px] overflow-hidden shadow-[0_30px_100px_rgba(0,0,0,1)] max-h-[90vh] overflow-y-auto relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-56 md:h-72">
          <img 
            src={business.image} 
            alt={business.name} 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute top-6 right-6 flex gap-3 z-20">
            <Tooltip text={isSpeaking ? "Stop Listening" : "Listen to Summary"}>
              <button 
                onClick={() => speak(`${business.name} is a ${business.category} business located in ${business.location}. It has a growth rate of ${business.growth} and a rating of ${business.rating} stars.`)}
                className={`p-3 rounded-2xl backdrop-blur-xl border transition-all ${
                  isSpeaking 
                  ? 'bg-brand-cyan/20 border-brand-cyan text-brand-cyan shadow-[0_0_20px_rgba(0,255,255,0.4)]' 
                  : 'bg-black/50 border-white/10 text-white hover:bg-brand-cyan/20 hover:border-brand-cyan hover:text-brand-cyan'
                }`}
              >
                <Volume2 className={`w-6 h-6 ${isSpeaking ? 'animate-pulse' : ''}`} />
              </button>
            </Tooltip>
            <button 
              onClick={onClose}
              className="p-3 bg-black/50 hover:bg-brand-blue text-white rounded-2xl backdrop-blur-xl transition-all border border-white/10"
            >
              <ChevronRight className="w-6 h-6 rotate-180" />
            </button>
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="px-4 py-1.5 bg-brand-blue text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-full shadow-[0_0_15px_rgba(0,102,255,0.4)]">
              {business.category}
            </span>
            <span className="px-4 py-1.5 bg-green-500/20 text-green-400 text-[10px] font-black uppercase tracking-[0.2em] rounded-full flex items-center gap-2 border border-green-500/20">
              <TrendingUp className="w-3.5 h-3.5" /> {business.growth} Growth
            </span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-white italic uppercase tracking-tighter font-display text-glow-blue leading-none">{business.name}</h2>
        </div>
      </div>
      
      <div className="p-6 md:p-10 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
        <div className="space-y-8">
          <div>
            <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em] mb-3">Business Overview</h4>
            <p className="text-sm text-zinc-300 leading-relaxed font-medium">
              A leading {business.category} establishment based in {business.location}, India. 
              Known for excellence and innovation in the MSME sector, leveraging digital tools to scale operations.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-5">
            <div className="flex-1 p-5 bg-white/5 rounded-3xl border border-white/10">
              <p className="text-[8px] font-black text-zinc-500 uppercase tracking-widest mb-2">Rating</p>
              <div className="flex items-center gap-2.5">
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                <span className="text-2xl font-black text-white">{business.rating} / 5.0</span>
              </div>
            </div>
            <div className="flex-1 p-5 bg-white/5 rounded-3xl border border-white/10">
              <p className="text-[8px] font-black text-zinc-500 uppercase tracking-widest mb-2">Location</p>
              <div className="flex items-center gap-2.5">
                <Globe className="w-5 h-5 text-brand-blue" />
                <span className="text-sm font-black text-white uppercase tracking-widest">{business.location}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="space-y-8">
          <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em] mb-4">AI Growth Insights</h4>
          <div className="space-y-4">
            {[
              { label: 'Digital Maturity', value: 'High' },
              { label: 'Market Potential', value: 'Excellent' },
              { label: 'AI Readiness', value: 'Ready' }
            ].map((stat, i) => (
              <div key={i} className="flex justify-between items-center p-4 bg-white/5 rounded-2xl border border-white/5">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{stat.label}</span>
                <span className="text-[10px] font-black text-brand-cyan uppercase tracking-widest">{stat.value}</span>
              </div>
            ))}
          </div>
          <button className="w-full py-5 bg-brand-blue text-white font-black text-xs rounded-[24px] hover:bg-brand-blue/80 transition-all uppercase tracking-[0.2em] shadow-[0_10px_30px_rgba(0,102,255,0.3)]">
            CONTACT BUSINESS
          </button>
        </div>
      </div>
    </motion.div>
  </motion.div>
  );
};

// --- ChatBot Component ---
const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'model', text: string }[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { speak, isSpeaking } = useTTS();

  const MAX_CHARS = 500;

  const SUGGESTED_PROMPTS = [
    "How to list my business?",
    "Top AI agents for marketing",
    "MSME growth tips for 2026",
    "Find tech innovators in Pune"
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async (textOverride?: string) => {
    const messageText = textOverride || input;
    if (!messageText.trim() || isLoading) return;
    
    const userMsg = { role: 'user' as const, text: messageText };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: [...messages, userMsg].map(m => ({ role: m.role, parts: [{ text: m.text }] })),
        config: {
          systemInstruction: "You are 'Bazaar AI', a premium intelligent assistant for MSME AI Bazaar. You help Indian small businesses scale using AI. Your tone is sophisticated, high-tech, yet helpful and encouraging. Use technical terms accurately but explain them simply. You are the digital brain of the MSME ecosystem. Always respond in a way that feels premium and expert.",
        }
      });
      
      const modelText = response.text || "I'm sorry, I couldn't process that.";
      setMessages(prev => [...prev, { role: 'model', text: modelText }]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { role: 'model', text: "Error connecting to AI. Please try again later." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const getAutoSuggestions = () => {
    const historyText = messages.map(m => m.text).join(' ').toLowerCase();
    const dynamicSuggestions = [];
    
    if (historyText.includes('marketing')) dynamicSuggestions.push("AI marketing strategy for SMEs");
    if (historyText.includes(' Pune')) dynamicSuggestions.push("Pune tech networking events");
    if (historyText.includes('scale')) dynamicSuggestions.push("Funding for scaling MSMEs");
    
    const allSuggestions = [...new Set([...SUGGESTED_PROMPTS, ...dynamicSuggestions])];
    
    if (input.length < 2) return [];
    const lowerInput = input.toLowerCase();
    return allSuggestions.filter(p => p.toLowerCase().includes(lowerInput)).slice(0, 3);
  };

  const suggestions = getAutoSuggestions();

  return (
    <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20, transformOrigin: 'bottom right' }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="mb-4 w-[calc(100vw-2rem)] sm:w-80 md:w-[450px] h-[650px] max-h-[85vh] bg-zinc-950/95 backdrop-blur-3xl border border-white/10 rounded-[40px] shadow-[0_40px_100px_rgba(0,0,0,1)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-8 border-b border-white/5 flex justify-between items-center bg-gradient-to-r from-brand-blue/20 to-transparent relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-blue/10 blur-3xl rounded-full" />
              <div className="flex items-center gap-5 relative z-10">
                <div className="relative">
                  <div className="w-14 h-14 bg-brand-blue rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(0,102,255,0.6)] group">
                    <Cpu className="text-white w-8 h-8 group-hover:rotate-180 transition-transform duration-700" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-4 border-zinc-950 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-lg font-black uppercase tracking-widest text-white italic leading-none">Bazaar AI</h4>
                  <p className="text-[10px] font-black text-brand-cyan uppercase tracking-[0.3em] mt-2 opacity-80">Neural Assistant Core</p>
                </div>
              </div>
              <div className="flex items-center gap-3 relative z-10">
                <Tooltip text={isVoiceMode ? "Switch to Text" : "Switch to Voice"}>
                  <button 
                    onClick={() => setIsVoiceMode(!isVoiceMode)}
                    className={`p-3 rounded-2xl transition-all border ${isVoiceMode ? 'bg-brand-blue text-white border-brand-blue shadow-[0_0_15px_rgba(0,102,255,0.4)]' : 'bg-white/5 text-zinc-400 border-white/10 hover:border-white/30'}`}
                  >
                    {isVoiceMode ? <MessageSquare className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </button>
                </Tooltip>
                <button onClick={() => setIsOpen(false)} className="p-3 rounded-2xl bg-white/5 text-zinc-400 border border-white/10 hover:border-white/30 transition-all">
                  <ChevronRight className="w-6 h-6 rotate-90" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth bg-grid-white">
              {messages.length === 0 && !isVoiceMode && (
                <div className="text-center mt-12 px-6">
                  <div className="w-24 h-24 bg-brand-blue/10 rounded-[32px] flex items-center justify-center mx-auto mb-10 border border-brand-blue/20 relative group">
                    <div className="absolute inset-0 bg-brand-blue/20 blur-3xl rounded-full animate-pulse-glow" />
                    <MessageSquare className="w-12 h-12 text-brand-blue relative z-10 group-hover:scale-110 transition-transform" />
                  </div>
                  <h5 className="text-xl font-black text-white uppercase italic mb-4 tracking-tight text-glow-blue">System Online</h5>
                  <p className="text-xs text-zinc-500 uppercase tracking-[0.2em] font-bold leading-relaxed mb-10 opacity-60">
                    How can I help your MSME scale today?
                  </p>
                  
                  <div className="grid grid-cols-1 gap-3">
                    {SUGGESTED_PROMPTS.map((prompt, i) => (
                      <button
                        key={i}
                        onClick={() => handleSend(prompt)}
                        className="p-4 text-left text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] bg-white/5 border border-white/5 rounded-2xl hover:bg-brand-blue/10 hover:border-brand-blue/40 hover:text-white transition-all group"
                      >
                        <span className="group-hover:translate-x-2 transition-transform inline-block">{prompt}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {isVoiceMode ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-10">
                  <div className="relative">
                    <div className="w-40 h-40 rounded-full bg-brand-blue/10 flex items-center justify-center relative z-10 border border-brand-blue/20">
                      <div className="absolute inset-0 bg-brand-blue/20 blur-[60px] rounded-full animate-pulse-glow" />
                      <motion.div 
                        animate={{ 
                          scale: [1, 1.3, 1],
                          opacity: [0.5, 1, 0.5]
                        }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="w-24 h-24 bg-brand-blue/30 rounded-full flex items-center justify-center"
                      >
                        <Mic className="w-12 h-12 text-white" />
                      </motion.div>
                    </div>
                    {/* Visualizer Rings */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      {[1, 2, 3].map((i) => (
                        <motion.div
                          key={i}
                          animate={{ scale: [1, 2], opacity: [0.5, 0] }}
                          transition={{ duration: 3, repeat: Infinity, delay: i * 1 }}
                          className="absolute w-40 h-40 border border-brand-blue/30 rounded-full"
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <h5 className="text-2xl font-black text-white uppercase italic tracking-tight text-glow-blue">Listening...</h5>
                    <p className="text-xs text-brand-cyan font-black uppercase tracking-[0.4em] mt-4 opacity-70">Voice Input Active</p>
                  </div>
                  <button 
                    onClick={() => setIsVoiceMode(false)}
                    className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black text-zinc-400 uppercase tracking-widest hover:bg-white/10 hover:text-white transition-all"
                  >
                    Cancel Voice Mode
                  </button>
                </div>
              ) : (
                <div className="space-y-8">
                  <AnimatePresence initial={false}>
                    {messages.map((msg, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20, scale: 0.9, filter: 'blur(10px)' }}
                        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                        transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-[85%] p-5 rounded-3xl text-sm font-medium leading-relaxed shadow-2xl overflow-hidden ${
                          msg.role === 'user' 
                          ? 'bg-brand-blue text-white rounded-br-none glow-orb border border-white/10' 
                          : 'bg-white/5 backdrop-blur-md text-zinc-200 border border-white/10 rounded-bl-none'
                        }`}>
                          <div className="markdown-body prose prose-invert prose-sm max-w-none">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                              {msg.text}
                            </ReactMarkdown>
                          </div>
                          {msg.role === 'model' && (
                            <button 
                              onClick={() => speak(msg.text)}
                              className={`mt-4 p-2 rounded-xl bg-white/5 hover:bg-brand-cyan/20 text-zinc-500 hover:text-brand-cyan transition-all border border-white/5 flex items-center gap-2 uppercase text-[8px] font-black tracking-widest ${isSpeaking ? 'animate-pulse text-brand-cyan border-brand-cyan/30' : ''}`}
                            >
                              <Volume2 className="w-3 h-3" /> {isSpeaking ? 'Speaking...' : 'Listen'}
                            </button>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}

              {isLoading && !isVoiceMode && (
                <div className="flex justify-start">
                  <div className="bg-white/5 backdrop-blur-md p-5 rounded-3xl rounded-bl-none border border-white/10 flex gap-1.5 items-center">
                    {[0, 1, 2].map((i) => (
                      <motion.div 
                        key={i}
                        animate={{ 
                          y: [0, -8, 0],
                          opacity: [0.4, 1, 0.4],
                          scale: [1, 1.2, 1]
                        }} 
                        transition={{ 
                          repeat: Infinity, 
                          duration: 0.8, 
                          delay: i * 0.15,
                          ease: "easeInOut"
                        }} 
                        className={`w-2 h-2 rounded-full ${i === 1 ? 'bg-brand-cyan' : 'bg-brand-blue'}`} 
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            {!isVoiceMode && (
              <div className="p-8 border-t border-white/5 bg-zinc-950 relative">
                {/* Auto-suggestions */}
                <AnimatePresence>
                  {suggestions.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute bottom-full left-0 w-full p-4 bg-zinc-900/90 backdrop-blur-xl border-t border-white/5 flex flex-wrap gap-2 z-20"
                    >
                      {suggestions.map((s, i) => (
                        <button
                          key={i}
                          onClick={() => handleSend(s)}
                          className="px-3 py-1.5 bg-brand-blue/10 border border-brand-blue/30 rounded-full text-[10px] font-black text-brand-cyan uppercase tracking-widest hover:bg-brand-blue/20 transition-all flex items-center gap-2"
                        >
                          <Sparkles className="w-3 h-3" />
                          {s}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex flex-col gap-3">
                  <div className="relative flex items-center gap-3">
                    <div className="flex-1 relative group">
                      <input
                        type="text"
                        value={input}
                        maxLength={MAX_CHARS}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Ask Bazaar AI..."
                        className="w-full bg-white/5 border border-white/10 rounded-2xl pl-6 pr-12 py-4 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-brand-blue/50 focus:ring-1 focus:ring-brand-blue/50 transition-all font-medium"
                      />
                      {input && (
                        <button 
                          onClick={() => setInput('')}
                          className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-white transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <button
                      onClick={() => handleSend()}
                      disabled={!input.trim() || isLoading}
                      className="p-4 bg-brand-blue text-white rounded-2xl hover:bg-brand-blue/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_0_20px_rgba(0,102,255,0.4)] group"
                    >
                      <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    </button>
                  </div>
                  
                  <div className="flex justify-between items-center px-2">
                    <div className="flex gap-4">
                      <button 
                        onClick={() => setMessages([])}
                        className="text-[10px] font-black text-zinc-600 hover:text-zinc-400 uppercase tracking-widest flex items-center gap-1.5 transition-colors"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Reset Chat
                      </button>
                    </div>
                    <span className={`text-[10px] font-mono tracking-widest ${input.length > MAX_CHARS * 0.8 ? 'text-brand-cyan' : 'text-zinc-600'}`}>
                      {input.length}/{MAX_CHARS}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 bg-brand-blue rounded-2xl flex items-center justify-center shadow-[0_0_40px_rgba(0,102,255,0.4)] text-white group relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <MessageSquare className="w-7 h-7 relative z-10" />
      </motion.button>
    </div>
  );
};

const AIAgentCard = ({ agent, onShare }: { agent: AIAgent; onShare: () => void }) => {
  const { speak, isSpeaking } = useTTS();
  
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ x: 5, backgroundColor: 'rgba(255,255,255,0.05)' }}
      className="p-4 bg-zinc-800/40 rounded-2xl border border-zinc-800/50 hover:border-indigo-500/40 transition-all group cursor-pointer h-[120px] flex flex-col justify-center"
    >
      <div className="flex items-center justify-between gap-4 mb-2">
        <div className="flex items-center gap-4 min-w-0">
          <Tooltip text={agent.category}>
            <div className="p-2.5 bg-zinc-900 rounded-xl group-hover:scale-110 group-hover:bg-indigo-500/10 transition-all border border-zinc-800 shrink-0">
              {agent.icon}
            </div>
          </Tooltip>
          <div className="min-w-0">
            <h4 className="text-sm font-black text-white uppercase italic tracking-tight truncate">{agent.name}</h4>
            <p className="text-[9px] text-indigo-400 font-black uppercase tracking-widest truncate">{agent.role}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Tooltip text={isSpeaking ? "Stop Listening" : "Listen to Agent Bio"}>
            <button 
              onClick={(e) => { e.stopPropagation(); speak(`${agent.name}, ${agent.role}. ${agent.description}`); }}
              className={`p-2 rounded-lg transition-all border ${isSpeaking ? 'bg-indigo-500 text-white border-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.4)]' : 'bg-zinc-900/50 text-zinc-500 border-zinc-800 hover:border-indigo-500 hover:text-indigo-400'}`}
            >
              <Volume2 className={`w-3.5 h-3.5 ${isSpeaking ? 'animate-pulse' : ''}`} />
            </button>
          </Tooltip>
          <Tooltip text="Share Agent Profile">
            <button 
              onClick={(e) => { e.stopPropagation(); onShare(); }}
              className="p-2 rounded-lg bg-zinc-900/50 hover:bg-indigo-500 hover:text-white text-zinc-500 transition-all border border-zinc-800"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
          </Tooltip>
        </div>
      </div>
      <p className="text-[10px] text-zinc-400 font-medium leading-relaxed line-clamp-2">{agent.description}</p>
    </motion.div>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState('local');
  const [visibleBusinesses, setVisibleBusinesses] = useState<Business[]>([]);
  const [selectedBusiness, setSelectedBusiness] = useState<Business | null>(null);
  const [agentCategory, setAgentCategory] = useState<'All' | AIAgent['category']>('All');
  const [favorites, setFavorites] = useState<number[]>(() => {
    const saved = localStorage.getItem('msme_favorites');
    return saved ? JSON.parse(saved) : [];
  });
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    localStorage.setItem('msme_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const filteredAgents = agentCategory === 'All' 
    ? AI_AGENTS 
    : AI_AGENTS.filter(a => a.category === agentCategory);

  useEffect(() => {
    let filtered;
    if (activeTab === 'favorites') {
      filtered = BAZAAR_BUSINESSES.filter(b => favorites.includes(b.id));
    } else {
      filtered = BAZAAR_BUSINESSES.filter(b => b.type === activeTab);
    }
    setVisibleBusinesses(filtered);
    setSlideIndex(0); // Reset slide on tab change
  }, [activeTab, favorites]);

  // Auto-sliding logic for Bazaar
  useEffect(() => {
    if (visibleBusinesses.length <= 3) return;
    const interval = setInterval(() => {
      setSlideIndex(prev => (prev + 1) % Math.ceil(visibleBusinesses.length / 3));
    }, 5000);
    return () => clearInterval(interval);
  }, [visibleBusinesses]);

  const toggleFavorite = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(fid => fid !== id) : [...prev, id]
    );
  };

  const handleShareAgent = (agent: AIAgent) => {
    const shareData = {
      title: `${agent.name} - ${agent.role}`,
      text: `Check out ${agent.name}, an AI Agent for MSMEs: ${agent.description}`,
      url: window.location.href,
    };

    if (navigator.share) {
      navigator.share(shareData).catch(console.error);
    } else {
      // Fallback: Copy to clipboard
      navigator.clipboard.writeText(`${shareData.title}\n${shareData.text}\n${shareData.url}`)
        .then(() => alert('Agent profile link copied to clipboard!'))
        .catch(console.error);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-300 font-sans selection:bg-cyan-500/30 bg-grid-white relative overflow-hidden">
      {/* Background Animation */}
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-purple-500/5 animate-slow-pan pointer-events-none" />
      
      {/* Scanline Effect */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] pointer-events-none z-50 opacity-20" />
      
      {/* Top Vision Banner */}
      <div className="bg-gradient-to-r from-cyan-600 to-blue-700 py-2 overflow-hidden shadow-[0_4px_20px_rgba(6,182,212,0.3)] relative z-10">
        <motion.div 
          animate={{ x: [1000, -1000] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="whitespace-nowrap flex gap-12 text-white font-black text-sm uppercase tracking-[0.2em]"
        >
          <span>Revolutionizing MSME Growth with AI</span>
          <span>The Future of Indian Business is Here</span>
          <span>Empowering MSMEs with Digital Intelligence</span>
          <span>Revolutionizing MSME Growth with AI</span>
          <span>The Future of Indian Business is Here</span>
        </motion.div>
      </div>

      <header className="max-w-7xl mx-auto px-6 py-6 md:py-10 flex flex-col md:flex-row justify-between items-center gap-6 border-b border-white/5 relative z-10">
        <div className="flex items-center gap-6 text-center md:text-left flex-col md:flex-row">
          <Tooltip text="AI Core Engine">
            <motion.div 
              whileHover={{ rotate: 180, scale: 1.1 }}
              transition={{ duration: 0.8, ease: "anticipate" }}
              className="w-14 h-14 md:w-16 md:h-16 bg-brand-blue rounded-[24px] flex items-center justify-center shadow-[0_0_40px_rgba(0,102,255,0.6)] shrink-0 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <Cpu className="text-white w-8 h-8 md:w-9 md:h-9 relative z-10" />
            </motion.div>
          </Tooltip>
          <div>
            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tighter italic leading-none font-display text-glow-blue">AI-BASED BUSINESS DIRECTORY</h1>
            <p className="text-[10px] md:text-xs text-brand-cyan font-mono uppercase tracking-[0.4em] mt-3 font-bold opacity-80">MSME Growth Accelerator • India</p>
          </div>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <Tooltip text="Register your business in the AI Bazaar">
            <button className="flex-1 md:flex-none px-10 py-4 bg-white text-black font-black text-xs rounded-2xl hover:bg-brand-cyan hover:shadow-[0_0_30px_rgba(0,209,255,0.5)] transition-all flex items-center justify-center gap-3 uppercase tracking-[0.2em]">
              LIST YOUR BUSINESS <ArrowRight className="w-5 h-5" />
            </button>
          </Tooltip>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10 relative">
        {/* Background Glowing Orbs */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-brand-blue/5 blur-[120px] rounded-full pointer-events-none animate-pulse-glow" />
        <div className="absolute bottom-1/4 right-0 w-[400px] h-[400px] bg-brand-cyan/5 blur-[100px] rounded-full pointer-events-none animate-pulse-glow" style={{ animationDelay: '2s' }} />
        
        {/* LEFT COLUMN: Blogs & Articles */}
        <div className="lg:col-span-3 space-y-10">
          <NeoCard className="relative overflow-hidden group/hub">
            {/* Interactive Data Particles */}
            <div className="absolute inset-0 pointer-events-none opacity-20">
              {[1, 2, 3, 4, 5].map((i) => (
                <motion.div
                  key={i}
                  animate={{ 
                    y: [0, -100, 0],
                    x: [0, Math.random() * 50 - 25, 0],
                    opacity: [0, 1, 0]
                  }}
                  transition={{ 
                    duration: 5 + Math.random() * 5, 
                    repeat: Infinity, 
                    delay: i * 2 
                  }}
                  className="absolute w-1 h-1 bg-brand-cyan rounded-full"
                  style={{ 
                    left: `${Math.random() * 100}%`, 
                    top: `${Math.random() * 100}%` 
                  }}
                />
              ))}
            </div>

            <SectionHeader title="Knowledge Hub" icon={Newspaper} subtitle="Blogs & Articles" tooltip="Insights and guides" />
            <div className="space-y-6 relative z-10">
              {[1, 2].map((i) => (
                <motion.div 
                  key={i} 
                  whileHover={{ x: 5 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  className="group cursor-pointer"
                >
                  <div className="h-36 bg-zinc-800 rounded-xl mb-3 overflow-hidden border border-zinc-700/50 relative">
                    <img 
                      src={`https://picsum.photos/seed/blog${i}/400/200`} 
                      alt="Blog" 
                      className="w-full h-full object-cover group-hover:scale-110 group-hover:-translate-y-2 transition-transform duration-700 ease-out"
                      referrerPolicy="no-referrer"
                    />
                    {/* Scanning Line Effect */}
                    <motion.div 
                      animate={{ top: ['0%', '100%', '0%'] }}
                      transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                      className="absolute left-0 right-0 h-[1px] bg-brand-cyan/50 shadow-[0_0_10px_rgba(0,209,255,0.5)] z-20"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  </div>
                  <h3 className="text-sm font-black text-white group-hover:text-brand-cyan transition-colors leading-tight uppercase italic">How AI is transforming rural manufacturing in India.</h3>
                  <div className="flex justify-between items-center mt-2">
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Read 5 min</p>
                    <p className="text-[10px] text-brand-blue font-bold uppercase tracking-widest">Mar 2026</p>
                  </div>
                </motion.div>
              ))}
            </div>
            
            {/* Interactive Neural Node */}
            <Tooltip text="Live Neural Network Synchronization Status">
              <div className="mt-8 pt-6 border-t border-white/5 flex items-center gap-4 group/node cursor-help relative">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-brand-blue/10 border border-brand-blue/30 flex items-center justify-center group-hover/node:border-brand-cyan transition-colors">
                    <Activity className="w-5 h-5 text-brand-blue group-hover/node:text-brand-cyan group-hover/node:scale-125 transition-transform" />
                  </div>
                  <motion.div 
                    animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute inset-0 bg-brand-blue/20 rounded-full"
                  />
                </div>
                <div>
                  <p className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">Neural Sync</p>
                  <div className="flex items-center gap-2">
                    <p className="text-[10px] font-black text-white uppercase tracking-widest">98.4% Accuracy</p>
                    <motion.div 
                      animate={{ opacity: [0, 1, 0] }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="w-1.5 h-1.5 bg-green-500 rounded-full"
                    />
                  </div>
                </div>
                
                {/* Hover Data Detail */}
                <div className="absolute bottom-full left-0 mb-4 p-3 bg-zinc-900 border border-white/10 rounded-xl opacity-0 group-hover/node:opacity-100 transition-opacity pointer-events-none z-50 min-w-[120px] shadow-2xl">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[8px] font-black uppercase tracking-widest">
                      <span className="text-zinc-500">Latency</span>
                      <span className="text-brand-cyan">12ms</span>
                    </div>
                    <div className="flex justify-between text-[8px] font-black uppercase tracking-widest">
                      <span className="text-zinc-500">Uptime</span>
                      <span className="text-brand-cyan">99.9%</span>
                    </div>
                  </div>
                </div>
              </div>
            </Tooltip>
          </NeoCard>
        </div>

        {/* CENTER COLUMN: AI Bazaar Multi-Card */}
        <div className="lg:col-span-6 space-y-10">
          <div className="relative overflow-hidden rounded-[40px] bg-glass p-10 min-h-[750px] flex flex-col shadow-[0_30px_80px_rgba(0,0,0,0.6)]">
            {/* Decorative Glow */}
            <div className="absolute -top-24 -left-24 w-80 h-80 bg-brand-blue/10 blur-[120px] rounded-full pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-brand-cyan/10 blur-[120px] rounded-full pointer-events-none" />
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
              <SectionHeader title="AI Bazaar" icon={LayoutGrid} subtitle="Digital Marketplace" tooltip="Explore MSME partners" />
              <div className="flex gap-2">
                <Tooltip text="Previous Page">
                  <button 
                    onClick={() => setSlideIndex(prev => Math.max(0, prev - 1))}
                    className="p-3 rounded-2xl bg-white/5 hover:bg-brand-blue hover:text-white transition-all border border-white/5 hover:border-brand-blue/50"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                </Tooltip>
                <Tooltip text="Next Page">
                  <button 
                    onClick={() => setSlideIndex(prev => (prev + 1) % Math.ceil(visibleBusinesses.length / 3))}
                    className="p-3 rounded-2xl bg-white/5 hover:bg-brand-blue hover:text-white transition-all border border-white/5 hover:border-brand-blue/50"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </Tooltip>
              </div>
            </div>

            {/* Classification Tabs */}
            <div className="flex flex-wrap gap-2 mb-10">
              {CLASSIFICATIONS.map((tab) => (
                <Tooltip key={tab.id} text={tab.label}>
                  <button
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                      activeTab === tab.id 
                      ? 'bg-brand-blue text-white border-brand-blue shadow-[0_0_20px_rgba(0,102,255,0.4)]' 
                      : 'bg-white/5 text-zinc-500 border-white/5 hover:border-white/20'
                    }`}
                  >
                    <tab.icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                </Tooltip>
              ))}
            </div>

            <div className="flex-1 relative overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div 
                  key={`${activeTab}-${slideIndex}`}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.5, ease: "circOut" }}
                  className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"
                >
                  {visibleBusinesses.slice(slideIndex * 3, (slideIndex * 3) + 3).map((business) => (
                    <BusinessCard 
                      key={business.id} 
                      business={business} 
                      onClick={() => setSelectedBusiness(business)}
                      isFavorite={favorites.includes(business.id)}
                      onToggleFavorite={(e) => toggleFavorite(e, business.id)}
                    />
                  ))}
                </motion.div>
              </AnimatePresence>
              
              {visibleBusinesses.length === 0 && (
                <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-zinc-500 space-y-4">
                  {activeTab === 'favorites' ? <Star className="w-16 h-16 opacity-20" /> : <Store className="w-16 h-16 opacity-20" />}
                  <p className="font-mono uppercase tracking-widest text-xs text-center px-6">
                    {activeTab === 'favorites' ? 'You haven\'t added any favorites yet.' : 'No businesses listed in this category yet.'}
                  </p>
                </div>
              )}
            </div>

            {/* Thumbnail Navigation */}
            {visibleBusinesses.length > 3 && (
              <div className="flex justify-center gap-3 mt-8">
                {Array.from({ length: Math.ceil(visibleBusinesses.length / 3) }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setSlideIndex(i)}
                    className={`h-1.5 rounded-full transition-all duration-500 ${slideIndex === i ? 'bg-brand-blue w-10 shadow-[0_0_10px_rgba(0,102,255,0.5)]' : 'bg-white/10 w-4 hover:bg-white/20'}`}
                  />
                ))}
              </div>
            )}

            <div className="mt-12 pt-8 border-t border-white/5 flex justify-between items-center">
              <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.3em]">Showing {Math.min(visibleBusinesses.length, (slideIndex * 3) + 3)} of {visibleBusinesses.length} results</p>
              <button className="text-[10px] font-black text-brand-cyan hover:text-white transition-colors uppercase tracking-[0.3em] flex items-center gap-3 group/all">
                EXPLORE ALL <ArrowRight className="w-4 h-4 group-hover/all:translate-x-2 transition-transform" />
              </button>
            </div>
          </div>

          {/* Moved Live Feed Section Below AI Bazaar */}
          <NeoCard className="relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-brand-blue/5 blur-[100px] rounded-full pointer-events-none" />
            <SectionHeader title="Live Feed" icon={Activity} subtitle="Real-time Updates" tooltip="Live market activity" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-6 overflow-hidden h-[220px] relative">
                <motion.div
                  animate={{ y: [0, -100, -200, 0] }}
                  transition={{ 
                    duration: 15, 
                    repeat: Infinity, 
                    ease: "linear",
                    times: [0, 0.33, 0.66, 1]
                  }}
                  className="space-y-6"
                >
                  {[
                    { platform: 'LinkedIn', time: '2m ago', color: 'border-brand-blue', text: 'New MSME policy updates announced for 2026.' },
                    { platform: 'Facebook', time: '15m ago', color: 'border-indigo-500', text: 'AgroTech Solutions raised Series A funding.' },
                    { platform: 'LinkedIn', time: '1h ago', color: 'border-brand-blue', text: 'Join our webinar on AI for small businesses.' },
                    { platform: 'Twitter', time: '3h ago', color: 'border-brand-cyan', text: 'Solaris MSME reaches 500+ installations.' },
                    { platform: 'LinkedIn', time: '5h ago', color: 'border-brand-blue', text: 'New digital grants available for rural startups.' },
                    { platform: 'Facebook', time: '8h ago', color: 'border-indigo-500', text: 'Precision Parts wins National Innovation Award.' }
                  ].map((feed, i) => (
                    <div key={i} className={`border-l-2 ${feed.color} pl-5 py-2 hover:bg-white/5 transition-all rounded-r-2xl group/feed`}>
                      <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.2em] group-hover/feed:text-brand-cyan transition-colors">{feed.platform} • {feed.time}</p>
                      <p className="text-sm text-zinc-100 font-bold mt-1 leading-snug">{feed.text}</p>
                    </div>
                  ))}
                </motion.div>
                <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-zinc-950 to-transparent pointer-events-none" />
              </div>
              <div className="flex flex-col justify-center space-y-6">
                <p className="text-xs text-zinc-400 leading-relaxed font-bold uppercase tracking-widest opacity-60">
                  Stay updated with the latest trends and announcements in the Indian MSME ecosystem. Our live feed aggregates data from major social platforms and government portals.
                </p>
                <div className="flex flex-wrap gap-6">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                    <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Active Stream</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 bg-brand-blue rounded-full shadow-[0_0_10px_rgba(0,102,255,0.5)]" />
                    <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Verified Sources</span>
                  </div>
                </div>
              </div>
            </div>
          </NeoCard>

          {/* New Section: Marketplace Categories based on screenshot(5) */}
          <div className="space-y-8">
            <SectionHeader 
              title="Marketplace Categories" 
              icon={LayoutGrid} 
              subtitle="Explore by Industry" 
              tooltip="Browse businesses by specialized sectors" 
            />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-5">
              {CLASSIFICATIONS.map((cat) => (
                <motion.div
                  key={cat.id}
                  whileHover={{ y: -8, scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveTab(cat.id as any)}
                  className={`p-6 rounded-[32px] border transition-all cursor-pointer flex flex-col items-center justify-center gap-4 text-center group relative overflow-hidden backdrop-blur-md ${
                    activeTab === cat.id 
                    ? 'bg-brand-blue/10 border-brand-blue shadow-[0_0_30px_rgba(0,102,255,0.2)]' 
                    : 'bg-white/5 border-white/5 hover:border-brand-blue/30'
                  }`}
                >
                  <div className={`p-4 rounded-2xl transition-all duration-500 ${
                    activeTab === cat.id 
                    ? 'bg-brand-blue text-white shadow-[0_0_20px_rgba(0,102,255,0.5)]' 
                    : 'bg-white/5 text-zinc-500 group-hover:bg-brand-blue/20 group-hover:text-brand-cyan'
                  }`}>
                    <cat.icon className="w-6 h-6" />
                  </div>
                  <span className={`text-[10px] font-black uppercase tracking-[0.2em] transition-colors ${
                    activeTab === cat.id ? 'text-white' : 'text-zinc-500 group-hover:text-zinc-300'
                  }`}>
                    {cat.label}
                  </span>
                  
                  {/* Subtle hover glow */}
                  <div className="absolute inset-0 bg-gradient-to-br from-brand-blue/0 to-transparent group-hover:from-brand-blue/10 transition-all duration-700" />
                </motion.div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <NeoCard className="bg-gradient-to-br from-indigo-900/30 to-transparent border-indigo-500/20">
              <div className="flex items-center gap-3 mb-4">
                <Tooltip text="Top 100 Performers">
                  <div className="p-2 bg-indigo-500/20 rounded-lg">
                    <Star className="w-5 h-5 text-indigo-400" />
                  </div>
                </Tooltip>
                <h4 className="text-white font-black italic uppercase tracking-tight">Top 100 Businesses</h4>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">Curated list of high-performing MSMEs leveraging AI to scale operations across India.</p>
              <Tooltip text="View the complete list">
                <button className="mt-6 text-[10px] font-black text-indigo-400 flex items-center gap-2 hover:translate-x-1 transition-transform uppercase tracking-widest">
                  VIEW FULL LIST <ArrowRight className="w-3 h-3" />
                </button>
              </Tooltip>
            </NeoCard>
            <NeoCard className="bg-gradient-to-br from-emerald-900/30 to-transparent border-emerald-500/20">
              <div className="flex items-center gap-3 mb-4">
                <Tooltip text="Industry Excellence">
                  <div className="p-2 bg-emerald-500/20 rounded-lg">
                    <Award className="w-5 h-5 text-emerald-400" />
                  </div>
                </Tooltip>
                <h4 className="text-white font-black italic uppercase tracking-tight">Best in Industry</h4>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">Recognizing excellence in innovation, sustainability, and digital adoption in MSME sectors.</p>
              <Tooltip text="Explore award winners">
                <button className="mt-6 text-[10px] font-black text-emerald-400 flex items-center gap-2 hover:translate-x-1 transition-transform uppercase tracking-widest">
                  EXPLORE AWARDS <ArrowRight className="w-3 h-3" />
                </button>
              </Tooltip>
            </NeoCard>
          </div>
        </div>

        {/* RIGHT COLUMN: Stats & Agent Marketplace */}
        <div className="lg:col-span-3 space-y-10">
          <NeoCard className="relative overflow-hidden border-cyan-500/20">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 blur-3xl rounded-full -mr-16 -mt-16" />
            <SectionHeader title="Live Stats" icon={TrendingUp} subtitle="Market Performance" tooltip="Real-time growth metrics" />
            <div className="space-y-8">
              <div>
                <p className="text-[10px] text-zinc-400 uppercase font-black tracking-widest mb-2">Total Listed Businesses</p>
                <div className="flex items-baseline gap-3">
                  <span className="text-5xl font-black text-white italic tracking-tighter text-glow-cyan font-display">
                    <AnimatedCounter value={14282} />
                  </span>
                  <Tooltip text="Percentage increase from last month">
                    <motion.span 
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="text-xs text-green-400 font-black px-2 py-0.5 bg-green-500/10 rounded-full cursor-help"
                    >
                      +12.4%
                    </motion.span>
                  </Tooltip>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <p className="text-[10px] text-zinc-400 uppercase font-black tracking-widest">Growth Index</p>
                  <Tooltip text="Overall ecosystem health score">
                    <motion.span 
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="text-[10px] font-black text-cyan-400 cursor-help"
                    >
                      78%
                    </motion.span>
                  </Tooltip>
                </div>
                <div className="h-2.5 bg-zinc-800 rounded-full overflow-hidden border border-zinc-700/50">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '78%' }}
                    transition={{ duration: 2, ease: "circOut" }}
                    className="h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 shadow-[0_0_15px_rgba(6,182,212,0.5)]"
                  />
                </div>
              </div>
              <Tooltip text="Current market sentiment">
                <motion.div 
                  animate={{ borderColor: ['rgba(63,63,70,0.5)', 'rgba(6,182,212,0.5)', 'rgba(63,63,70,0.5)'] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="flex justify-between items-center p-4 bg-zinc-800/40 rounded-2xl border border-zinc-700/50 cursor-help"
                >
                  <span className="text-xs font-black text-white uppercase tracking-widest">Market Trend</span>
                  <span className="px-3 py-1 bg-green-500/20 text-green-400 text-[10px] font-black rounded-full uppercase tracking-tighter shadow-[0_0_10px_rgba(34,197,94,0.2)]">BULLISH</span>
                </motion.div>
              </Tooltip>
            </div>
          </NeoCard>

          <NeoCard className="border-indigo-500/20 relative overflow-hidden">
            <motion.div 
              animate={{ 
                y: [0, -20, 0],
                opacity: [0.1, 0.2, 0.1]
              }}
              transition={{ duration: 10, repeat: Infinity }}
              className="absolute inset-0 bg-gradient-to-b from-indigo-500/10 to-transparent pointer-events-none"
            />
            
            <SectionHeader title="AI Agents" icon={Zap} subtitle="Agent Marketplace" tooltip="Deploy digital assistants" />
            
            {/* Agent Category Filters */}
            <div className="flex flex-wrap gap-2 mb-6">
              {['All', 'Wellness', 'Marketing', 'Finance', 'Legal', 'Support'].map((cat) => (
                <Tooltip key={cat} text={`Filter by ${cat}`}>
                  <button
                    onClick={() => setAgentCategory(cat as any)}
                    className={`px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all border ${
                      agentCategory === cat 
                      ? 'bg-indigo-500 text-white border-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.3)]' 
                      : 'bg-zinc-800/50 text-zinc-500 border-zinc-700 hover:border-zinc-600'
                    }`}
                  >
                    {cat}
                  </button>
                </Tooltip>
              ))}
            </div>

            <div className="space-y-4 min-h-[400px]">
              <AnimatePresence mode="popLayout">
                {filteredAgents.map((agent) => (
                  <AIAgentCard 
                    key={agent.id} 
                    agent={agent} 
                    onShare={() => handleShareAgent(agent)} 
                  />
                ))}
              </AnimatePresence>
              
              {filteredAgents.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-zinc-600 py-12">
                  <Zap className="w-12 h-12 opacity-10 mb-4" />
                  <p className="text-[10px] uppercase font-black tracking-widest">No agents in this category</p>
                </div>
              )}
            </div>
            
            <button className="w-full mt-8 py-4 border-2 border-dashed border-zinc-800 rounded-2xl text-[10px] font-black text-zinc-500 hover:border-cyan-500/50 hover:text-cyan-400 transition-all uppercase tracking-[0.2em]">
              BROWSE ALL AGENTS
            </button>
          </NeoCard>

          <NeoCard className="bg-gradient-to-br from-brand-blue to-brand-cyan text-white border-none shadow-[0_20px_60px_rgba(0,102,255,0.4)] relative overflow-hidden group">
            <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md">
                  <MessageSquare className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-3xl font-black italic tracking-tight leading-none uppercase">NEED HELP?</h3>
              </div>
              <p className="text-sm font-bold opacity-90 mb-8 leading-tight max-w-[80%]">Talk to our AI consultant to find the right tools for your MSME growth.</p>
              <button className="w-full py-5 bg-black text-white font-black text-xs rounded-[24px] hover:bg-zinc-900 transition-all uppercase tracking-[0.2em] shadow-2xl flex items-center justify-center gap-3 group/btn">
                START CONSULTATION <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-2 transition-transform" />
              </button>
            </div>
          </NeoCard>
        </div>

      </main>

      <footer className="max-w-7xl mx-auto px-6 py-16 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-10">
        <div className="flex flex-col gap-6 items-center md:items-start">
          <div className="flex items-center gap-4 opacity-40">
            <Tooltip text="System Core">
              <Cpu className="w-7 h-7" />
            </Tooltip>
            <span className="text-xs font-black tracking-[0.3em] uppercase">© 2026 MSME AI BAZAAR • DIGITAL INDIA</span>
          </div>
          <Tooltip text="Launch your MSME journey">
            <motion.button 
              whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(0,102,255,0.4)' }}
              whileTap={{ scale: 0.95 }}
              className="px-10 py-4 bg-brand-blue text-white font-black text-sm rounded-2xl uppercase tracking-[0.2em] shadow-2xl flex items-center gap-3 group"
            >
              GET STARTED NOW <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </Tooltip>
        </div>
        <div className="flex flex-col items-center md:items-end gap-6">
          <div className="flex gap-10 text-[10px] font-black uppercase tracking-[0.2em]">
            <Tooltip text="Read our privacy terms"><a href="#" className="text-zinc-500 hover:text-brand-cyan transition-colors">Privacy Policy</a></Tooltip>
            <Tooltip text="Read our service terms"><a href="#" className="text-zinc-500 hover:text-brand-cyan transition-colors">Terms of Service</a></Tooltip>
            <Tooltip text="Get help from our team"><a href="#" className="text-zinc-500 hover:text-brand-cyan transition-colors">Contact Support</a></Tooltip>
          </div>
          <Tooltip text="Send us a message">
            <button className="px-8 py-3 bg-brand-blue/10 border border-brand-blue/30 hover:bg-brand-blue hover:text-white hover:border-brand-blue text-brand-cyan text-[10px] font-black uppercase tracking-[0.2em] rounded-full transition-all shadow-[0_0_20px_rgba(0,102,255,0.2)] hover:shadow-[0_0_30px_rgba(0,102,255,0.4)]">
              CONTACT US
            </button>
          </Tooltip>
        </div>
      </footer>
      <ChatBot />
      <AnimatePresence>
        {selectedBusiness && (
          <BusinessModal 
            business={selectedBusiness} 
            onClose={() => setSelectedBusiness(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
