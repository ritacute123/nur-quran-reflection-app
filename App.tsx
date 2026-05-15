import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  signInWithCustomToken, 
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  onSnapshot, 
  addDoc
} from 'firebase/firestore';
import { 
  Sparkles, 
  Heart, 
  History, 
  CloudRain, 
  Sun, 
  Moon, 
  ArrowLeft,
  Menu,
  Globe,
  Share2,
  ChevronLeft,
  Play,
  Pause,
  PlusCircle,
  Zap,
  Waves,
  Palette,
  Check,
  ZapOff,
  X,
  ChevronDown,
  ChevronUp,
  Target,
  Users,
  ShieldCheck,
  Stethoscope
} from 'lucide-react';

// --- Configuration & Initialization ---
const firebaseConfig = JSON.parse(__firebase_config);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'nur-insight-2026';
const apiKey = ""; // Gemini API Key

// --- Condensed Theme System ---
const THEMES = {
  deep: {
    name: 'عميق',
    primary: '#10B981', // Emerald
    bg: '#050505',
    card: '#0F0F0F',
    text: '#FFFFFF',
  },
  sand: {
    name: 'رملي',
    primary: '#D97706', // Amber
    bg: '#120D08',
    card: '#1C150E',
    text: '#FDE68A',
  },
  spirit: {
    name: 'روحاني',
    primary: '#8B5CF6', // Violet
    bg: '#09080F',
    card: '#13111C',
    text: '#DDD6FE',
  },
  pure: {
    name: 'نقي',
    primary: '#F8FAFC', // Slate White
    bg: '#0F172A',
    card: '#1E293B',
    text: '#F1F5F9',
  }
};

const MOODS = [
  { id: 'Anxious', icon: CloudRain, label: 'قلق' },
  { id: 'Grateful', icon: Sun, label: 'ممتن' },
  { id: 'Lost', icon: Globe, label: 'تائه' },
  { id: 'Heartbroken', icon: Heart, label: 'حزين' },
  { id: 'Hopeful', icon: Sparkles, label: 'متفائل' },
  { id: 'Tired', icon: Moon, label: 'مرهق' },
];

const SPIRITUAL_THEMES = [
  {
    id: 'spirit',
    label: "الجوهر الروحي",
    icon: ShieldCheck,
    items: ["الصبر", "التوكل", "الإخلاص", "الشكر", "التوبة", "التقوى", "اليقين"]
  },
  {
    id: 'life',
    label: "الحياة والنمو",
    icon: Target,
    items: ["الغاية والعمل", "النمو والتعلم", "القيادة", "صناعة القرار", "الرزق والمال"]
  },
  {
    id: 'social',
    label: "العلاقات والناس",
    icon: Users,
    items: ["الروابط العائلية", "الزواج", "الصداقة", "الوحدة", "العدالة الاجتماعية"]
  },
  {
    id: 'healing',
    label: "الشفاء والسكينة",
    icon: Stethoscope,
    items: ["الصحة النفسية", "الحزن والفقد", "المرض", "السكينة", "التسامح"]
  }
];

// --- Helper: PCM to WAV ---
const pcmToWav = (base64Pcm, sampleRate = 24000) => {
  const binaryString = window.atob(base64Pcm);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const wavHeader = new ArrayBuffer(44);
  const view = new DataView(wavHeader);
  view.setUint32(0, 0x52494646, false);
  view.setUint32(4, 36 + len, true);
  view.setUint32(8, 0x57415645, false);
  view.setUint32(12, 0x666d7420, false);
  view.setUint16(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  view.setUint32(36, 0x64617461, false);
  view.setUint32(40, len, true);
  const blob = new Blob([wavHeader, bytes], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
};

const SacredGeometry = () => (
  <div className="absolute inset-0 pointer-events-none opacity-[0.03] overflow-hidden">
    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <pattern id="pattern-geometry" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
        <circle cx="40" cy="40" r="35" fill="none" stroke="currentColor" strokeWidth="0.5"/>
        <path d="M40 5 L75 40 L40 75 L5 40 Z" fill="none" stroke="currentColor" strokeWidth="0.5"/>
        <path d="M0 40 H80 M40 0 V80" stroke="currentColor" strokeWidth="0.2"/>
      </pattern>
      <rect width="100%" height="100%" fill="url(#pattern-geometry)" />
    </svg>
  </div>
);

export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('landing'); 
  const [loading, setLoading] = useState(true);
  const [mood, setMood] = useState(null);
  const [challenge, setChallenge] = useState('');
  const [expandedGroup, setExpandedGroup] = useState('spirit');
  const [isManualInput, setIsManualInput] = useState(false);
  const [aiResponse, setAiResponse] = useState(null);
  const [reflections, setReflections] = useState([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState('deep');
  const [error, setError] = useState(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const audioRef = useRef(null);

  const theme = THEMES[currentTheme];

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) { console.error(err); }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
      if (u && view === 'landing') setView('dashboard');
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const reflectionsCol = collection(db, 'artifacts', appId, 'users', user.uid, 'reflections');
    const unsubscribe = onSnapshot(reflectionsCol, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setReflections(data.sort((a, b) => b.timestamp - a.timestamp));
    }, (err) => console.error(err));
    return () => unsubscribe();
  }, [user, appId]);

  const generateAudio = async (arabic) => {
    setIsAudioLoading(true);
    setAudioUrl(null);
    setIsPlaying(false);
    
    let retries = 0;
    const maxRetries = 5;
    
    const attempt = async () => {
      try {
        const script = `قاريء: ${arabic}\n\nموجه: هذا التوجيه من نور لقلبك.`;

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: script }] }],
            generationConfig: { 
              responseModalities: ["AUDIO"],
              speechConfig: { 
                voiceConfig: { 
                  multiSpeakerVoiceConfig: {
                    speakerVoiceConfigs: [
                      { speaker: "قاريء", voiceConfig: { prebuiltVoiceConfig: { voiceName: "Puck" } } },
                      { speaker: "موجه", voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } } }
                    ]
                  }
                } 
              }
            }
          })
        });

        if (!response.ok) throw new Error("TTS Failure");
        const result = await response.json();
        const pcmData = result.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (pcmData) setAudioUrl(pcmToWav(pcmData));
      } catch (err) {
        if (retries < maxRetries) {
          retries++;
          setTimeout(attempt, Math.pow(2, retries) * 1000);
        }
      } finally {
        setIsAudioLoading(false);
      }
    };
    attempt();
  };

  const generateInsight = async () => {
    if (!mood || !challenge || !user) return;
    setLoading(true);
    setError(null);
    setAiResponse(null);
    setView('insight');

    const systemPrompt = `You are "NŪR", a divine guidance engine.
    User Context: Feels ${mood} about "${challenge}".
    Output ONLY valid JSON in Arabic: 
    { 
      "Arabic": "الآية الكريمة بالتشكيل الكامل والواضح", 
      "Reflection": "تأمل روحي عميق باللغة العربية الفصحى", 
      "Action": "خطوة عملية واحدة ملموسة", 
      "Surah": "اسم السورة ورقم الآية" 
    }`;

    let retries = 0;
    const attempt = async () => {
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `توجيه لحالة ${mood} بخصوص موضوع ${challenge}` }] }],
            systemInstruction: { parts: [{ text: systemPrompt }] },
            generationConfig: { responseMimeType: "application/json" }
          })
        });
        const data = await res.json();
        const content = JSON.parse(data.candidates?.[0]?.content?.parts?.[0]?.text || "{}");
        if (!content.Arabic) throw new Error("Parsing error");
        setAiResponse(content);
        generateAudio(content.Arabic);
        await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'reflections'), {
          ...content, mood, challenge, timestamp: Date.now()
        });
        setLoading(false);
      } catch (err) {
        if (retries < 5) {
          retries++;
          setTimeout(attempt, Math.pow(2, retries) * 1000);
        } else {
          setError("عذراً، حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.");
          setLoading(false);
        }
      }
    };
    attempt();
  };

  const togglePlayback = () => {
    if (audioRef.current) {
      if (isPlaying) audioRef.current.pause();
      else audioRef.current.play().catch(console.error);
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div 
      className="min-h-screen font-sans relative overflow-x-hidden transition-colors duration-1000 pb-20 text-right rtl selection:bg-white/10"
      style={{ backgroundColor: theme.bg, color: theme.text, direction: 'rtl' }}
    >
      <SacredGeometry />
      
      {/* Dynamic Background Aura */}
      <div 
        className="fixed top-0 left-1/2 -translate-x-1/2 w-[140vw] h-[70vh] blur-[150px] pointer-events-none opacity-40 transition-all duration-1000" 
        style={{ 
          backgroundImage: `radial-gradient(circle at center, ${theme.primary}40 0%, ${theme.primary}05 60%, transparent 100%)`
        }}
      />

      {/* Persistent Nav */}
      <nav 
        className="sticky top-0 z-50 backdrop-blur-3xl transition-all duration-500"
        style={{ backgroundColor: `${theme.bg}B3`, borderBottom: `1px solid ${theme.text}0D` }}
      >
        <div className="max-w-2xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4 cursor-pointer group" onClick={() => setView('dashboard')}>
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center transition-all group-hover:rotate-12"
              style={{ backgroundColor: theme.text, color: theme.bg }}
            >
              <Zap size={20} fill="currentColor" />
            </div>
            <h1 className="font-black text-2xl tracking-tighter" style={{ color: theme.text }}>نور</h1>
          </div>
          <div className="flex items-center gap-1">
            <button 
              onClick={() => setView('history')} 
              className={`p-3 rounded-xl transition-all ${view === 'history' ? 'opacity-100' : 'opacity-40 hover:opacity-100'}`}
              style={{ backgroundColor: view === 'history' ? `${theme.text}10` : 'transparent' }}
            >
              <History size={20} />
            </button>
            <button onClick={() => setIsMenuOpen(true)} className="p-3 rounded-xl opacity-40 hover:opacity-100 transition-all">
              <Menu size={22} />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-2xl mx-auto px-6 py-12 relative z-10">
        {view === 'landing' && (
          <div className="py-24 space-y-12 animate-in fade-in zoom-in-95 duration-1000">
            <div className="space-y-6">
              <div 
                className="inline-block px-4 py-1.5 rounded-full text-[11px] font-black tracking-widest uppercase"
                style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}
              >
                محرك الاتصال بالوحي
              </div>
              <h2 className="text-8xl font-black leading-[0.85] tracking-tighter">
                استقبل <br/>
                <span style={{ color: theme.primary }}>سكينتك.</span>
              </h2>
              <p className="text-xl font-medium max-w-sm leading-relaxed opacity-60">
                مساحة هادئة للتدبر في آيات الكتاب الحكيم بما يلامس حاجتك الروحية الآن.
              </p>
            </div>
            <button 
              onClick={() => setView('dashboard')}
              className="group px-12 py-6 rounded-2xl font-black text-xl shadow-2xl hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-5"
              style={{ backgroundColor: theme.text, color: theme.bg }}
            >
              ابدأ الآن <ArrowLeft size={24} strokeWidth={3} className="group-hover:-translate-x-2 transition-transform" />
            </button>
          </div>
        )}

        {view === 'dashboard' && (
          <div className="space-y-16 animate-in slide-in-from-bottom-12 duration-700">
            <div className="space-y-3">
              <h3 className="text-5xl font-black tracking-tight">بماذا تشعر الآن؟</h3>
              <p className="font-black text-[10px] uppercase tracking-[0.4em] opacity-30">اختر حالتك الوجدانية</p>
            </div>

            {/* Mood Selection Row */}
            <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
              {MOODS.map(m => (
                <button 
                  key={m.id}
                  onClick={() => { setMood(m.id); }}
                  className={`flex items-center gap-3 px-6 py-4 rounded-2xl transition-all border shrink-0 ${
                    mood === m.id ? 'scale-100 shadow-xl' : 'opacity-40 hover:opacity-100'
                  }`}
                  style={{ 
                    backgroundColor: mood === m.id ? theme.text : theme.card,
                    color: mood === m.id ? theme.bg : theme.text,
                    borderColor: mood === m.id ? theme.text : 'transparent'
                  }}
                >
                  <m.icon size={18} style={{ color: mood === m.id ? theme.bg : theme.primary }} />
                  <span className="font-black text-sm whitespace-nowrap">{m.label}</span>
                </button>
              ))}
            </div>

            {mood && (
              <div className="space-y-6 animate-in fade-in slide-in-from-top-6">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black uppercase tracking-widest opacity-40">اختر موضوعاً للتدبر</h4>
                </div>

                <div className="space-y-3">
                  {SPIRITUAL_THEMES.map((group) => (
                    <div 
                      key={group.id} 
                      className="rounded-3xl overflow-hidden transition-all duration-300"
                      style={{ backgroundColor: theme.card }}
                    >
                      <button 
                        onClick={() => setExpandedGroup(expandedGroup === group.id ? null : group.id)}
                        className="w-full px-8 py-7 flex items-center justify-between hover:bg-white/[0.02] transition-colors"
                      >
                        <div className="flex items-center gap-5">
                          <div className="p-3 rounded-2xl bg-white/[0.03]" style={{ color: theme.primary }}>
                            <group.icon size={22} />
                          </div>
                          <span className="text-xl font-black">{group.label}</span>
                        </div>
                        {expandedGroup === group.id ? <ChevronUp size={20} className="opacity-30" /> : <ChevronDown size={20} className="opacity-30" />}
                      </button>

                      {expandedGroup === group.id && (
                        <div className="px-8 pb-8 flex flex-wrap gap-2 animate-in slide-in-from-top-2 duration-300">
                          {group.items.map(t => (
                            <button
                              key={t}
                              onClick={() => { setChallenge(t); setIsManualInput(false); }}
                              className={`px-5 py-3 rounded-2xl text-sm font-bold transition-all border ${
                                challenge === t && !isManualInput ? '' : 'bg-white/[0.02] opacity-40 hover:opacity-100'
                              }`}
                              style={{ 
                                backgroundColor: challenge === t && !isManualInput ? theme.primary : '',
                                color: challenge === t && !isManualInput ? theme.bg : theme.text,
                                borderColor: challenge === t && !isManualInput ? theme.primary : 'transparent'
                              }}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Manual Entry Option */}
                  <button 
                    onClick={() => { setChallenge(''); setIsManualInput(true); setExpandedGroup(null); }}
                    className={`w-full px-8 py-7 rounded-3xl border-2 border-dashed flex items-center gap-5 transition-all ${isManualInput ? 'opacity-100' : 'opacity-30 hover:opacity-100'}`}
                    style={{ borderColor: `${theme.text}20` }}
                  >
                    <div className="p-3 rounded-2xl bg-white/[0.03]">
                      <PlusCircle size={22} />
                    </div>
                    <span className="text-xl font-black">إضافة موضوع يدوي</span>
                  </button>
                </div>

                {isManualInput && (
                  <div className="animate-in slide-in-from-top-4 pt-4">
                    <input 
                      type="text"
                      value={challenge}
                      onChange={(e) => setChallenge(e.target.value)}
                      placeholder="صف ما تشعر به بكلماتك..."
                      className="w-full border-b p-8 text-2xl font-bold outline-none transition-all text-right"
                      style={{ backgroundColor: 'transparent', borderColor: theme.primary, color: theme.text }}
                      autoFocus
                    />
                  </div>
                )}

                {challenge && (
                  <button 
                    onClick={generateInsight}
                    className="w-full py-7 rounded-3xl font-black text-2xl shadow-2xl hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-4 mt-12 group"
                    style={{ backgroundColor: theme.primary, color: theme.bg }}
                  >
                    تنزيل السكينة <Zap size={24} fill="currentColor" className="group-hover:rotate-12 transition-transform" />
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {view === 'insight' && (
          <div className="space-y-8 pb-32">
            {loading ? (
              <div className="py-48 flex flex-col items-center justify-center space-y-10">
                <div className="relative">
                  <div className="w-28 h-28 border-[1px] rounded-full opacity-5" style={{ borderColor: theme.text }} />
                  <div 
                    className="absolute inset-0 w-28 h-28 border-t-[2px] rounded-full animate-spin" 
                    style={{ borderColor: theme.primary }}
                  />
                  <Waves size={36} className="absolute inset-0 m-auto animate-pulse" style={{ color: theme.primary }} />
                </div>
                <div className="text-center space-y-3">
                  <p className="text-3xl font-black tracking-tight">نستحضر النور</p>
                  <p className="font-black uppercase text-[11px] tracking-[0.4em] opacity-40">جارٍ تحليل الوجدان بالقرآن</p>
                </div>
              </div>
            ) : error ? (
              <div className="py-40 text-center space-y-8">
                <ZapOff size={60} className="mx-auto opacity-10" />
                <p className="text-xl font-bold opacity-50">{error}</p>
                <button 
                  onClick={() => setView('dashboard')} 
                  className="px-10 py-4 rounded-2xl font-black"
                  style={{ backgroundColor: theme.text, color: theme.bg }}
                >إعادة المحاولة</button>
              </div>
            ) : (
              <div className="animate-in fade-in zoom-in-95 duration-1000 space-y-10">
                <div 
                  className="rounded-[3rem] p-8 sm:p-14 shadow-2xl relative overflow-hidden"
                  style={{ backgroundColor: theme.card }}
                >
                  <SacredGeometry />
                  <div className="flex justify-between items-center mb-16 relative z-10">
                    <span 
                      className="px-5 py-2 rounded-xl font-black text-[13px]"
                      style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}
                    >
                      {aiResponse?.Surah}
                    </span>
                    <div className="text-[11px] font-black uppercase tracking-widest opacity-30">
                      بصيرة لـ {challenge}
                    </div>
                  </div>

                  <div className="space-y-16 text-center relative z-10">
                    <div className="verse-container mx-auto max-w-lg">
                      <h4 className="verse-text dir-rtl">
                        {aiResponse?.Arabic}
                      </h4>
                    </div>

                    <div className="flex justify-center">
                       <button 
                        onClick={togglePlayback}
                        disabled={!audioUrl || isAudioLoading}
                        className={`w-24 h-24 rounded-full flex items-center justify-center transition-all shadow-2xl disabled:opacity-20`}
                        style={{ 
                          backgroundColor: isPlaying ? theme.text : theme.primary,
                          color: theme.bg,
                          boxShadow: isPlaying ? 'none' : `0 20px 50px ${theme.primary}30`
                        }}
                       >
                         {isAudioLoading ? (
                           <div className="w-10 h-10 border-[4px] rounded-full animate-spin" style={{ borderColor: `${theme.bg}20`, borderTopColor: theme.bg }} />
                         ) : isPlaying ? (
                           <Pause fill="currentColor" size={40} />
                         ) : (
                           <Play fill="currentColor" size={40} className="mr-1" />
                         )}
                       </button>
                    </div>
                  </div>

                  <div className="mt-20 pt-12 border-t space-y-12 relative z-10" style={{ borderColor: `${theme.text}0D` }}>
                    <div className="space-y-4 text-right">
                       <h5 className="font-black text-xs opacity-30 uppercase tracking-[0.2em]">بصيرة التأمل</h5>
                       <p className="text-2xl sm:text-3xl font-black leading-snug">
                         {aiResponse?.Reflection}
                       </p>
                    </div>
                    <div className="space-y-4 text-right">
                       <h5 className="font-black text-xs opacity-30 uppercase tracking-[0.2em]">خطوة لقلبك</h5>
                       <p className="text-lg sm:text-xl font-bold opacity-70">
                         {aiResponse?.Action}
                       </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={() => setView('dashboard')}
                    className="flex-1 py-6 rounded-3xl font-black text-xl hover:brightness-110 transition-all"
                    style={{ backgroundColor: theme.card, color: theme.text }}
                  >
                    إنهاء الجلسة
                  </button>
                  <button 
                    className="w-20 h-20 rounded-3xl flex items-center justify-center hover:scale-[1.05] transition-all shrink-0"
                    style={{ backgroundColor: theme.text, color: theme.bg }}
                  >
                    <Share2 size={28} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {view === 'history' && (
          <div className="space-y-12 animate-in fade-in duration-500">
             <div className="flex justify-between items-end">
                <h3 className="text-5xl font-black tracking-tighter">رحلتك</h3>
                <p className="font-black text-xs uppercase opacity-40 tracking-widest">{reflections.length} إشراق</p>
             </div>
             <div className="grid grid-cols-1 gap-4">
                {reflections.map(ref => (
                  <div 
                    key={ref.id} 
                    className="p-8 rounded-3xl border border-transparent hover:border-white/10 transition-all group flex items-center gap-6 cursor-pointer"
                    style={{ backgroundColor: theme.card }}
                  >
                    <div 
                      className="w-16 h-16 rounded-2xl flex items-center justify-center transition-all group-hover:bg-opacity-30"
                      style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}
                    >
                      <Play size={24} fill="currentColor" />
                    </div>
                    <div className="flex-1 min-w-0 text-right">
                      <p className="text-2xl font-black truncate">{ref.Surah}</p>
                      <div className="flex items-center gap-3 justify-end">
                        <span className="text-[11px] font-black opacity-30">{ref.mood}</span>
                        <div className="w-1 h-1 rounded-full opacity-20" style={{ backgroundColor: theme.text }} />
                        <span className="text-[11px] font-bold opacity-30 truncate">{ref.challenge}</span>
                      </div>
                    </div>
                    <ChevronLeft size={24} className="opacity-10 group-hover:opacity-40 transition-opacity" />
                  </div>
                ))}
                {reflections.length === 0 && (
                  <div className="py-32 text-center opacity-20 font-bold text-xl">لا يوجد تاريخ مسجل بعد.</div>
                )}
             </div>
          </div>
        )}
      </main>

      <audio ref={audioRef} src={audioUrl} onEnded={() => setIsPlaying(false)} className="hidden" />

      {/* Settings Modal */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-0">
          <div className="absolute inset-0 bg-black/95 backdrop-blur-xl animate-in fade-in duration-500" onClick={() => setIsMenuOpen(false)} />
          
          <div className="relative w-full max-w-xl animate-in zoom-in-95 duration-500">
            <div className="flex items-center justify-between mb-16 px-4">
              <h4 className="text-4xl font-black tracking-tighter">إعدادات النور</h4>
              <button 
                onClick={() => setIsMenuOpen(false)}
                className="w-14 h-14 rounded-2xl flex items-center justify-center bg-white/5 hover:bg-white/10 transition-all"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-16">
              <div className="space-y-6 px-4 text-right">
                <div className="flex items-center gap-3 justify-end opacity-30">
                  <span className="text-[11px] font-black uppercase tracking-[0.3em]">الجو العام</span>
                  <Palette size={16} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {Object.entries(THEMES).map(([key, t]) => (
                    <button
                      key={key}
                      onClick={() => setCurrentTheme(key)}
                      className={`p-6 rounded-[2rem] border-2 transition-all flex flex-col gap-4 relative overflow-hidden group ${
                        currentTheme === key ? 'scale-100' : 'opacity-40 hover:opacity-100 hover:scale-[1.02]'
                      }`}
                      style={{ 
                        backgroundColor: t.bg, 
                        borderColor: currentTheme === key ? t.primary : 'transparent' 
                      }}
                    >
                      <div className="flex justify-between items-center relative z-10">
                        <div className="w-5 h-5 rounded-lg" style={{ backgroundColor: t.primary }} />
                        {currentTheme === key && <Check size={18} style={{ color: t.primary }} />}
                      </div>
                      <span className="text-lg font-black relative z-10" style={{ color: t.text }}>{t.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 px-4">
                <button 
                  onClick={() => { setView('history'); setIsMenuOpen(false); }}
                  className="w-full text-right p-8 rounded-3xl font-black text-xl flex justify-between items-center transition-all bg-white/5 hover:bg-white/10"
                >
                  <ChevronLeft size={24} className="opacity-40" />
                  <span>سجل الجلسات</span>
                </button>
                
                <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/5 text-right">
                  <p className="text-[10px] font-black uppercase opacity-30 mb-2 tracking-[0.2em]">هوية المتدبر</p>
                  <p className="text-[12px] font-mono break-all opacity-60 leading-relaxed tracking-wider">{user?.uid}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Noto+Sans+Arabic:wght@100;400;700;900&display=swap');
        
        .dir-rtl { direction: rtl; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        
        .verse-text {
          font-family: 'Amiri', serif;
          font-size: clamp(2.5rem, 5vw, 4.5rem);
          line-height: 2.2;
          font-weight: 400;
          word-spacing: 0.15em;
          padding: 1rem 0;
          text-rendering: optimizeLegibility;
        }

        body { 
          font-family: 'Noto Sans Arabic', sans-serif; 
          direction: rtl; 
          -webkit-font-smoothing: antialiased;
        }
        
        ::placeholder { color: currentColor; opacity: 0.1; }
        .rtl { direction: rtl; }
        
        * { transition-property: background-color, border-color, color, fill, stroke, transform, opacity; transition-duration: 400ms; }
      `}</style>
    </div>
  );
}
