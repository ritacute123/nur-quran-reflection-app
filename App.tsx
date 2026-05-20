import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = JSON.parse(typeof __firebase_config !== 'undefined' ? __firebase_config : '{}');
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const apiKey = ""; 

const LOCALES = {
  en: { title: 'NŪR', start: 'Start', moods: 'Moods', challenges: 'Challenges', selectLang: 'Language', prompt: 'Describe your challenge...', receive: 'Receive Guidance', back: 'Back', reflection: 'Reflection', action: 'Action', cat: ['Career', 'Relationships', 'Inner Peace', 'Purpose', 'Health', 'Faith'], moodLabels: ['Anxious', 'Grateful', 'Lost', 'Heartbroken', 'Hopeful', 'Tired'] },
  fr: { title: 'NŪR', start: 'Commencer', moods: 'Humeurs', challenges: 'Défis', selectLang: 'Langue', prompt: 'Décrivez votre défi...', receive: 'Recevoir des conseils', back: 'Retour', reflection: 'Réflexion', action: 'Action', cat: ['Carrière', 'Relations', 'Paix intérieure', 'But', 'Santé', 'Foi'], moodLabels: ['Anxieux', 'Reconnaissant', 'Perdu', 'Déchiré', 'Espoir', 'Fatigué'] },
  ar: { title: 'نور', start: 'ابدأ', moods: 'الحالة', challenges: 'التحديات', selectLang: 'اللغة', prompt: 'صف تحديك...', receive: 'احصل على إرشاد', back: 'عودة', reflection: 'تأمل', action: 'خطوة', cat: ['المهنة', 'العلاقات', 'السلام الداخلي', 'الهدف', 'الصحة', 'الإيمان'], moodLabels: ['قلق', 'ممتن', 'تائه', 'حزين', 'متفائل', 'مرهق'] },
  es: { title: 'NŪR', start: 'Empezar', moods: 'Ánimo', challenges: 'Desafíos', selectLang: 'Idioma', prompt: 'Describe tu desafío...', receive: 'Recibir guía', back: 'Atrás', reflection: 'Reflexión', action: 'Acción', cat: ['Carrera', 'Relaciones', 'Paz Interior', 'Propósito', 'Salud', 'Fe'], moodLabels: ['Ansioso', 'Agradecido', 'Perdido', 'Desconsolado', 'Esperanzado', 'Cansado'] },
  de: { title: 'NŪR', start: 'Starten', moods: 'Stimmung', challenges: 'Herausforderungen', selectLang: 'Sprache', prompt: 'Beschreibe deine Herausforderung...', receive: 'Führung erhalten', back: 'Zurück', reflection: 'Reflektion', action: 'Aktion', cat: ['Karriere', 'Beziehungen', 'Innerer Friede', 'Zweck', 'Gesundheit', 'Glaube'], moodLabels: ['Ängstlich', 'Dankbar', 'Verloren', 'Liebeskummer', 'Hoffnungsvoll', 'Müde'] },
  it: { title: 'NŪR', start: 'Inizia', moods: 'Umore', challenges: 'Sfide', selectLang: 'Lingua', prompt: 'Descrivi la tua sfida...', receive: 'Ricevi guida', back: 'Indietro', reflection: 'Riflessione', action: 'Azione', cat: ['Carriera', 'Relazioni', 'Pace Interiore', 'Scopo', 'Salute', 'Fede'], moodLabels: ['Ansioso', 'Grate', 'Perso', 'Spezzato', 'Speranzoso', 'Stanco'] },
  tr: { title: 'NŪR', start: 'Başla', moods: 'Ruh Hali', challenges: 'Zorluklar', selectLang: 'Dil', prompt: 'Zorluğunu tanımla...', receive: 'Rehberlik Al', back: 'Geri', reflection: 'Yansıma', action: 'Eylem', cat: ['Kariyer', 'İlişkiler', 'İç Huzur', 'Amaç', 'Sağlık', 'İnanç'], moodLabels: ['Endişeli', 'Minnettar', 'Kayıp', 'Kalbi Kırık', 'Umutlu', 'Yorgun'] },
  id: { title: 'NŪR', start: 'Mulai', moods: 'Suasana Hati', challenges: 'Tantangan', selectLang: 'Bahasa', prompt: 'Jelaskan tantanganmu...', receive: 'Terima Panduan', back: 'Kembali', reflection: 'Refleksi', action: 'Tindakan', cat: ['Karier', 'Hubungan', 'Kedamaian Batin', 'Tujuan', 'Kesehatan', 'Iman'], moodLabels: ['Cemas', 'Bersyukur', 'Hilang', 'Patah Hati', 'Berharap', 'Lelah'] },
  ur: { title: 'نور', start: 'شروع کریں', moods: 'مزاج', challenges: 'چیلنجز', selectLang: 'زبان', prompt: 'اپنے چیلنج کو بیان کریں...', receive: 'رہنمائی حاصل کریں', back: 'واپس', reflection: 'غور و فکر', action: 'عمل', cat: ['کیریئر', 'تعلقات', 'اندرونی سکون', 'مقصد', 'صحت', 'ایمان'], moodLabels: ['بے چین', 'شکر گزار', 'کھویا ہوا', 'دل شکستہ', 'پر امید', 'تھکا ہوا'] },
  fa: { title: 'نور', start: 'شروع', moods: 'حالت روحی', challenges: 'چالش‌ها', selectLang: 'زبان', prompt: 'چالش خود را توصیف کنید...', receive: 'دریافت راهنمایی', back: 'بازگشت', reflection: 'تامل', action: 'اقدام', cat: ['شغل', 'روابط', 'آرامش درونی', 'هدف', 'سلامت', 'ایمان'], moodLabels: ['مضطرب', 'شاکر', 'سردرگم', 'دلتنگ', 'امیدوار', 'خسته'] },
  bn: { title: 'নূর', start: 'শুরু', moods: 'মেজাজ', challenges: 'চ্যালেঞ্জসমূহ', selectLang: 'ভাষা', prompt: 'আপনার চ্যালেঞ্জ বর্ণনা করুন...', receive: 'দিকনির্দেশনা পান', back: 'ফিরে যান', reflection: 'প্রতিফলন', action: 'পদক্ষেপ', cat: ['পেশা', 'সম্পর্ক', 'আভ্যন্তরীণ শান্তি', 'উদ্দেশ্য', 'স্বাস্থ্য', 'বিশ্বাস'], moodLabels: ['উদ্বিগ্ন', 'কৃতজ্ঞ', 'হারানো', 'হৃদয়বিদারক', 'আশাবাদী', 'ক্লান্ত'] },
  ru: { title: 'NŪR', start: 'Начать', moods: 'Настроение', challenges: 'Трудности', selectLang: 'Язык', prompt: 'Опишите вашу проблему...', receive: 'Получить совет', back: 'Назад', reflection: 'Размышление', action: 'Действие', cat: ['Карьера', 'Отношения', 'Внутренний покой', 'Цель', 'Здоровье', 'Вера'], moodLabels: ['Тревога', 'Благодарность', 'Потерян', 'Разбит', 'Надежда', 'Усталость'] },
  zh: { title: 'NŪR', start: '开始', moods: '心情', challenges: '挑战', selectLang: '语言', prompt: '描述你的挑战...', receive: '获取指导', back: '返回', reflection: '反思', action: '行动', cat: ['职业', '人际关系', '内心平静', '目标', '健康', '信仰'], moodLabels: ['焦虑', '感激', '迷茫', '心碎', '充满希望', '疲惫'] },
  pt: { title: 'NŪR', start: 'Iniciar', moods: 'Humor', challenges: 'Desafios', selectLang: 'Idioma', prompt: 'Descreva seu desafio...', receive: 'Receber guia', back: 'Voltar', reflection: 'Reflexão', action: 'Ação', cat: ['Carreira', 'Relacionamentos', 'Paz Interior', 'Propósito', 'Saúde', 'Fé'], moodLabels: ['Ansioso', 'Grato', 'Perdido', 'Coração Partido', 'Esperançoso', 'Cansado'] },
  nl: { title: 'NŪR', start: 'Starten', moods: 'Stemming', challenges: 'Uitdagingen', selectLang: 'Taal', prompt: 'Beschrijf je uitdaging...', receive: 'Ontvang begeleiding', back: 'Terug', reflection: 'Reflectie', action: 'Actie', cat: ['Carrière', 'Relaties', 'Innerlijke Rust', 'Doel', 'Gezondheid', 'Geloof'], moodLabels: ['Angstig', 'Dankbaar', 'Verloren', 'Liefdesverdriet', 'Hoopvol', 'Moe'] },
  sw: { title: 'NŪR', start: 'Anza', moods: 'Hali', challenges: 'Changamoto', selectLang: 'Lugha', prompt: 'Eleza changamoto yako...', receive: 'Pokea Mwongozo', back: 'Nyuma', reflection: 'Tafakari', action: 'Hatua', cat: ['Kazi', 'Mahusiano', 'Amani ya Ndani', 'Lengo', 'Afya', 'Imani'], moodLabels: ['Wasiwasi', 'Mshukuru', 'Wapotevu', 'Wavunjika Moyo', 'Wenye Matumaini', 'Wachovu'] },
  hi: { title: 'नूर', start: 'शुरू', moods: 'मनोदशा', challenges: 'चुनौतियां', selectLang: 'भाषा', prompt: 'अपनी चुनौती का वर्णन करें...', receive: 'मार्गदर्शन प्राप्त करें', back: 'पीछे', reflection: 'चिंतन', action: 'कार्रवाई', cat: ['करियर', 'संबंध', 'आंतरिक शांति', 'उद्देश्य', 'स्वास्थ्य', 'विश्वास'], moodLabels: ['चिंतित', 'आभारी', 'खोया हुआ', 'दुखी', 'आशावादी', 'थका हुआ'] },
  ms: { title: 'NŪR', start: 'Mula', moods: 'Mood', challenges: 'Cabaran', selectLang: 'Bahasa', prompt: 'Terangkan cabaran anda...', receive: 'Terima Panduan', back: 'Kembali', reflection: 'Refleksi', action: 'Tindakan', cat: ['Kerjaya', 'Hubungan', 'Kedamaian Dalaman', 'Tujuan', 'Kesihatan', 'Iman'], moodLabels: ['Cemas', 'Bersyukur', 'Hilang', 'Patah Hati', 'Berharap', 'Letih'] },
  ja: { title: 'NŪR', start: '開始', moods: '気分', challenges: '挑戦', selectLang: '言語', prompt: '悩みを説明してください...', receive: 'ガイダンスを受ける', back: '戻る', reflection: '内省', action: 'アクション', cat: ['キャリア', '人間関係', '心の平安', '目的', '健康', '信仰'], moodLabels: ['不安', '感謝', '迷い', '失恋', '希望', '疲労'] },
  ko: { title: 'NŪR', start: '시작', moods: '기분', challenges: '도전', selectLang: '언어', prompt: '고민을 설명해주세요...', receive: '지침 받기', back: '뒤로', reflection: '성찰', action: '행동', cat: ['커리어', '인간관계', '내면의 평화', '목표', '건강', '신앙'], moodLabels: ['불안', '감사', '길을 잃음', '상심', '희망', '피곤'] }
};

const LANGUAGES = [
  { code: 'ar', name: 'العربية' }, { code: 'en', name: 'English' }, { code: 'fr', name: 'Français' }, { code: 'es', name: 'Español' }, { code: 'de', name: 'Deutsch' },
  { code: 'it', name: 'Italiano' }, { code: 'tr', name: 'Türkçe' }, { code: 'id', name: 'Bahasa Indonesia' }, { code: 'ur', name: 'اردو' }, { code: 'fa', name: 'فارسی' },
  { code: 'bn', name: 'বাংলা' }, { code: 'ru', name: 'Русский' }, { code: 'zh', name: '中文' }, { code: 'pt', name: 'Português' }, { code: 'nl', name: 'Nederlands' },
  { code: 'sw', name: 'Kiswahili' }, { code: 'hi', name: 'हिन्दी' }, { code: 'ms', name: 'Bahasa Melayu' }, { code: 'ja', name: '日本語' }, { code: 'ko', name: '한국어' }
];

export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('landing');
  const [mood, setMood] = useState(null);
  const [challenge, setChallenge] = useState('');
  const [lang, setLang] = useState('en');
  const [aiResponse, setAiResponse] = useState(null);
  const [verse, setVerse] = useState(null); 
  const [loading, setLoading] = useState(false);

  const t = LOCALES[lang] || LOCALES.en;

  useEffect(() => {
    const initAuth = async () => {
      await signInAnonymously(auth);
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  // Fetch a specific Ayah based on the AI's recommendation
  const fetchSpecificAyah = async (ayahId) => {
    try {
      const res = await fetch(`https://api.alquran.cloud/v1/ayah/${ayahId}/editions/quran-simple,ar.alafasy`);
      const data = await res.json();
      
      const quranSimple = data.data.find(d => d.edition.identifier === 'quran-simple');
      const audioEdition = data.data.find(d => d.edition.identifier === 'ar.alafasy');
      
      setVerse({
        text: quranSimple.text,
        numberInSurah: quranSimple.numberInSurah,
        number: quranSimple.number, // Overall Ayah number
        audio: audioEdition.audio,
        surah: quranSimple.surah
      });
    } catch (e) { console.error("Error fetching Quran", e); }
  };

  const generateInsight = async () => {
    if (!mood || !challenge || !user) return;
    setLoading(true);

    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `User feels ${mood} about ${challenge}. Provide compassionate spiritual guidance and recommend a Quranic Ayah (number 1-6236) that is specifically relevant and comforting for this exact emotional state and challenge.` }] }],
          systemInstruction: { parts: [{ text: `Respond in language: ${lang}. Return ONLY raw JSON: {"Content": "...", "Reflection": "...", "Action": "...", "ayahId": 123}. Ensure the Ayah choice is thematic and highly relevant to the challenge.` }] },
          generationConfig: { responseMimeType: "application/json" }
        })
      });
      const data = await res.json();
      
      let responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
      responseText = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
      
      const parsedData = JSON.parse(responseText);
      setAiResponse(parsedData);
      
      // Fetch the recommended Ayah or fallback to a random one if ID is invalid
      const recommendedAyah = (parsedData.ayahId >= 1 && parsedData.ayahId <= 6236) ? parsedData.ayahId : Math.floor(Math.random() * 6236) + 1;
      await fetchSpecificAyah(recommendedAyah);
      
      setView('insight');
    } catch (e) { 
        console.error("Parsing error:", e);
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-black text-white p-6 font-sans" dir={lang === 'ar' || lang === 'ur' || lang === 'fa' ? 'rtl' : 'ltr'}>
      {view === 'landing' && (
        <div className="flex flex-col items-center justify-center min-h-screen space-y-8">
          <h1 className="text-7xl font-bold tracking-tighter">NŪR</h1>
          <button onClick={() => setView('dashboard')} className="bg-emerald-500 px-10 py-3 rounded-full text-black font-bold text-lg hover:scale-105 transition-transform">{t.start}</button>
        </div>
      )}

      {view === 'dashboard' && (
        <div className="max-w-md mx-auto space-y-8 pt-10">
          <select value={lang} onChange={(e) => setLang(e.target.value)} className="w-full bg-zinc-900 p-4 rounded-xl border border-zinc-800 text-sm">
            {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
          </select>
          
          <div>
            <h3 className="mb-4 font-semibold opacity-70">{t.moods}</h3>
            <div className="grid grid-cols-3 gap-3">
              {t.moodLabels.map((label, idx) => (
                <button key={idx} onClick={() => setMood(label)} className={`p-3 rounded-xl border text-xs ${mood === label ? 'bg-emerald-500 text-black border-emerald-400' : 'bg-zinc-900 border-zinc-800'}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-4 font-semibold opacity-70">{t.challenges}</h3>
            <select value={challenge} onChange={(e) => setChallenge(e.target.value)} className="w-full bg-zinc-900 p-4 rounded-xl border border-zinc-800">
              <option value="">{t.prompt}</option>
              {t.cat.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <button onClick={generateInsight} className="w-full bg-white text-black font-bold py-4 rounded-xl hover:bg-zinc-200 transition-colors">
            {loading ? '...' : t.receive}
          </button>
        </div>
      )}

      {view === 'insight' && aiResponse && (
        <div className="max-w-md mx-auto pt-10 space-y-8">
          {verse && (
            <div className="p-8 bg-zinc-900/40 border border-emerald-500/20 rounded-3xl flex flex-col items-center text-center">
              <p className="text-4xl text-white mb-6 font-serif leading-relaxed" dir="rtl">{verse.text}</p>
              <p className="text-sm text-emerald-500 mb-6 font-medium tracking-wide">
                {verse.surah.name} • {verse.surah.englishName} • {verse.numberInSurah} ({verse.number})
              </p>
              <audio controls className="w-full bg-emerald-500 rounded-full h-10 shadow-lg">
                <source src={verse.audio} type="audio/mpeg" />
              </audio>
            </div>
          )}

          <h2 className="text-xl font-bold leading-relaxed opacity-90">{aiResponse.Content}</h2>
          
          <div className="p-4 bg-zinc-900/50 rounded-xl">
            <p className="text-xs uppercase tracking-widest mb-2 opacity-50">{t.reflection}</p>
            <p className="opacity-90 leading-relaxed italic">{aiResponse.Reflection}</p>
          </div>
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
            <p className="text-xs uppercase tracking-widest mb-2 text-emerald-400">{t.action}</p>
            <p className="text-emerald-50 font-medium">{aiResponse.Action}</p>
          </div>
          <button onClick={() => setView('dashboard')} className="text-sm opacity-50 underline">{t.back}</button>
        </div>
      )}
    </div>
  );
}
