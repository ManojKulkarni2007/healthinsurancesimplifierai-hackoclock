'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Shield, Search, CheckCircle, FileText, Upload, AlertTriangle, HelpCircle, History, MapPin, Sun, Moon, ArrowRight, Star, Link as LinkIcon } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { PolicyData, COMMON_PROCEDURES } from '@/lib/types';
import { savePolicyToDB } from '@/lib/db-service';
import { IRDAI_GUIDELINES, Guideline } from '@/lib/irdai-guidelines';
import { auth, googleProvider } from '@/lib/firebase';
import { signInWithRedirect, onAuthStateChanged, signOut, User } from 'firebase/auth';

// Mock Hospital Data for Karnataka (Enhanced)
const MOCK_HOSPITALS = [
  {
    id: 1, name: "Manipal Hospital", city: "Bengaluru", area: "Old Airport Road",
    rating: 4.8, insurers: ["ICICI", "Star", "HDFC", "Care", "Niva"],
    address: "98, Old Airport Road, Bengaluru, Karnataka 560017",
    phone: "+91 80 2502 4444", specialties: ["Cardiology", "Oncology", "Neurology"],
    mapUrl: "https://goo.gl/maps/manipal-blr"
  },
  {
    id: 2, name: "Narayana Health City", city: "Bengaluru", area: "Bommasandra",
    rating: 4.9, insurers: ["ICICI", "Star", "Niva", "Care"],
    address: "258/A, Bommasandra Industrial Area, Bengaluru 560099",
    phone: "+91 80 7122 2222", specialties: ["Cardiac Surgery", "Kidney Transplant"],
    mapUrl: "https://goo.gl/maps/nh-city"
  },
  {
    id: 3, name: "Aster CMI Hospital", city: "Bengaluru", area: "Hebbal",
    rating: 4.7, insurers: ["ICICI", "HDFC", "Care", "Star"],
    address: "43/2, NH 44, Sahakar Nagar, Hebbal, Bengaluru 560092",
    phone: "+91 80 4342 0100", specialties: ["Gastroenterology", "Internal Medicine"],
    mapUrl: "https://goo.gl/maps/aster-cmi"
  },
  {
    id: 4, name: "Kasturba Hospital", city: "Mangaluru", area: "Manipal",
    rating: 4.8, insurers: ["Star", "Niva", "Care", "HDFC"],
    address: "Madhav Nagar, Manipal, Mangaluru, Karnataka 576104",
    phone: "+91 820 292 2761", specialties: ["General Surgery", "Pediatrics"],
    mapUrl: "https://goo.gl/maps/kasturba-manipal"
  },
  {
    id: 5, name: "Apollo BGS Hospitals", city: "Mysuru", area: "Kuvempunagar",
    rating: 4.7, insurers: ["HDFC", "Care", "ICICI", "Star"],
    address: "Adhichunchanagiri Road, Kuvempunagar, Mysuru 570023",
    phone: "+91 821 256 8888", specialties: ["Orthopaedics", "Emergency Care"],
    mapUrl: "https://goo.gl/maps/apollo-mysuru"
  },
  {
    id: 6, name: "SDM College of Medical Sciences", city: "Dharwad", area: "Sattur",
    rating: 4.6, insurers: ["Star", "Niva", "HDFC"],
    address: "Manjushree Nagar, Sattur, Dharwad, Karnataka 580009",
    phone: "+91 836 247 7777", specialties: ["ENT", "Ophthalmology"],
    mapUrl: "https://goo.gl/maps/sdm-dharwad"
  },
  {
    id: 7, name: "Sakra World Hospital", city: "Bengaluru", area: "Marathahalli",
    rating: 4.8, insurers: ["ICICI", "Star", "Niva", "Care"],
    address: "SY No. 52/2 & 52/3, Devarabeesanahalli, Bengaluru 560103",
    phone: "+91 80 4969 4969", specialties: ["Rehabilitation", "Spine Surgery"],
    mapUrl: "https://goo.gl/maps/sakra-blr"
  },
];

function HospitalLocatorView({ userInsurer, onSelectHospital, darkMode }: { userInsurer?: string, onSelectHospital: (name: string) => void, darkMode: boolean }) {
  const [search, setSearch] = useState('');
  const filtered = MOCK_HOSPITALS.filter(h =>
    h.city.toLowerCase().includes(search.toLowerCase()) ||
    h.name.toLowerCase().includes(search.toLowerCase()) ||
    h.specialties.some(s => s.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-8">
      <div className={`p-8 rounded-[40px] border transition-all ${darkMode ? 'bg-primary/10 border-primary/20' : 'bg-primary/5 border-primary/10'} mb-10`}>
        <h3 className={`text-3xl font-black mb-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>Karnataka Cashless Locator</h3>
        <p className={`font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Find cashless hospitals and book your admission checklist in one click.</p>

        <div className="relative mt-8">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-primary w-6 h-6" />
          <input
            type="text"
            placeholder="Search by City, Hospital, or Specialty (e.g. Cardiac)..."
            className={`w-full pl-16 pr-8 py-6 rounded-3xl border-2 shadow-xl outline-none text-lg font-bold transition-all ${darkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-primary placeholder:text-slate-600 shadow-primary/5' : 'bg-white border-white focus:border-primary placeholder:text-slate-300 shadow-primary/5'}`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {filtered.map(h => {
          const isSupported = userInsurer && h.insurers.some(i => userInsurer.toLowerCase().includes(i.toLowerCase()));
          return (
            <div key={h.id} className={`p-8 rounded-[40px] border-2 transition-all group ${isSupported ? (darkMode ? 'bg-primary/20 border-primary/40 shadow-lg shadow-primary/20' : 'bg-primary/5 border-primary/20 shadow-lg shadow-primary/5') : (darkMode ? 'bg-slate-900/40 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-50 hover:border-slate-200')}`}>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className={`font-black text-2xl transition-colors ${darkMode ? 'text-white group-hover:text-primary' : 'text-slate-900 group-hover:text-primary'}`}>{h.name}</h3>
                  <div className="flex items-center gap-2 mt-1 text-slate-400 font-bold text-sm">
                    <MapPin className="w-4 h-4" /> {h.area}, {h.city}
                  </div>
                </div>
                {isSupported && (
                  <div className="bg-primary text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/20 animate-pulse">
                    Cashless Ready
                  </div>
                )}
              </div>

              <div className="space-y-4 mb-8">
                <div className={`flex items-center gap-3 text-sm font-bold ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
                    <Activity className="w-4 h-4 text-primary" />
                  </div>
                  {h.specialties.join(", ")}
                </div>
                <div className={`flex items-center gap-3 text-sm font-bold ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
                    <History className="w-4 h-4 text-secondary" />
                  </div>
                  {h.phone}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-8">
                {h.insurers.map(i => (
                  <span key={i} className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${userInsurer?.toLowerCase().includes(i.toLowerCase()) ? 'bg-primary border-primary text-white' : (darkMode ? 'bg-slate-800 border-slate-700 text-slate-500' : 'bg-slate-50 border-slate-100 text-slate-400')}`}>
                    {i}
                  </span>
                ))}
              </div>

              <div className="w-full">
                <button
                  onClick={() => onSelectHospital(h.name)}
                  className={`w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg active:scale-95 ${darkMode ? 'bg-primary text-white shadow-primary/20 hover:bg-primary/80' : 'bg-primary text-white shadow-primary/20 hover:scale-[1.02]'}`}
                >
                  Start Admission
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Home() {
  const [policyData, setPolicyData] = useState<PolicyData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [globalLang, setGlobalLang] = useState<'en' | 'hi' | 'kn'>('en');
  const [user, setUser] = useState<User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      if (u && !user) {
        setShowToast(true);
        setTimeout(() => setShowToast(false), 4000);
      }
      setUser(u);
    });
    return () => unsubscribe();
  }, [user]);

  const signIn = async () => {
    if (isSigningIn) return;
    setIsSigningIn(true);
    try {
      await signInWithRedirect(auth, googleProvider);
    } catch (e: any) {
      if (e.code !== 'auth/popup-closed-by-user') {
        console.error("Sign-in error:", e);
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const logout = () => signOut(auth);

  const uiTranslations = {
    en: {
      nav: { features: "Features", security: "Security", irdai: "IRDAI Rules", getStarted: "Get Started", login: "Login", logout: "Logout" },
      hero: { badge: "Next-Gen AI Insurance Analysis", title1: "Read Your Policy", title2: "Without The Stress.", sub: "We turn 50 pages of complex insurance legalities into a single dashboard. Upload in 10 seconds." },
      trust: "Trusted by 10k+ Policyholders",
      upload: { title: "Upload Policy PDF", sub: "Select a file or drag it here" },
      tabs: { summary: "Policy Summary", coverage: "Coverage Checker", hospitals: "Hospital Locator", preauth: "Pre-auth Checklist", dispute: "Dispute Assistant", ai: "Ask Policy AI" },
      reset: "Reset & Upload New",
      announcement: "IRDAI 2024 Guidelines Integrated — Check Your Portability Rights Now",
      features_list: [
        { title: 'Plain Summary', desc: 'We strip away the legal jargon and show you what matters most.' },
        { title: 'Coverage Check', desc: 'Check 5,000+ surgeries. Know your coverage before you visit the hospital.' },
        { title: 'Dispute Help', desc: 'Rejected claim? We find the legal grounds to get you paid.' }
      ],
      ads: [
        {
          t: "Family First",
          d: "Add parents to your existing policy with 0 waiting period.",
          full: "By law, senior citizens usually have a 2-4 year waiting period. Our premium tie-ups allow you to port your parents into a Group Health cover that provides Day 1 coverage for all ailments.",
          tag: "Hot Offer"
        },
        {
          t: "Claim Guard",
          d: "Our legal AI helps you fight unfair rejections in 48 hours.",
          full: "Standard insurance disputes take 6-12 months. Our AI analyzes IRDAI circular 07/2020 to find 'technical errors' in your rejection letter to force a settlement.",
          tag: "Free Trial"
        },
        {
          t: "Zero Limits",
          d: "Upgrade to a policy with NO room rent capping today.",
          full: "Many policies limit room rent to 1% of the Sum Insured. We help you upgrade to a 'No Sub-limit' plan where you can choose a private suite without any deductions.",
          tag: "Exclusive"
        }
      ],
      loginSuccess: "Logged in successfully!"
    },
    hi: {
      nav: { features: "विशेषताएं", security: "सुरक्षा", irdai: "IRDAI नियम", getStarted: "शुरू करें", login: "लॉगिन", logout: "लॉगआउट" },
      hero: { badge: "अगली पीढ़ी का AI बीमा विश्लेषण", title1: "अपनी पॉलिसी पढ़ें", title2: "बिना किसी तनाव के।", sub: "हम 50 पेजों की जटिल बीमा कानूनी बातों को एक डैशबोर्ड में बदल देते हैं। 10 सेकंड में अपलोड करें।" },
      trust: "10,000+ पॉलिसीधारकों द्वारा विश्वसनीय",
      upload: { title: "पॉलिसी PDF अपलोड करें", sub: "एक फ़ाइल चुनें या यहाँ खींचें" },
      tabs: { summary: "पॉलिसी सारांश", coverage: "कवरेज चेकर", hospitals: "अस्पताल लोकेटर", preauth: "प्री-ऑथ चेकलिस्ट", dispute: "विवाद सहायक", ai: "पॉलिसी AI से पूछें" },
      reset: "रीसेट और नया अपलोड करें",
      announcement: "IRDAI 2024 दिशानिर्देश एकीकृत — अपनी पोर्टेबिलिटी अधिकार अभी जांचें",
      features_list: [
        { title: 'सरल सारांश', desc: 'हम कानूनी पेचीदगियों को हटाते हैं और आपको वही दिखाते हैं जो सबसे महत्वपूर्ण है।' },
        { title: 'कवरेज चेक', desc: '5,000+ सर्जरी की जांच करें। अस्पताल जाने से पहले अपनी कवरेज जानें।' },
        { title: 'विवाद सहायता', desc: 'क्लेम रिजेक्ट हुआ? हम आपको भुगतान दिलाने के लिए कानूनी आधार ढूंढते हैं।' }
      ],
      ads: [
        {
          t: "परिवार प्रथम",
          d: "0 प्रतीक्षा अवधि के साथ अपने माता-पिता को अपनी पॉलिसी में जोड़ें।",
          full: "कानूनन, वरिष्ठ नागरिकों के लिए 2-4 साल की प्रतीक्षा अवधि होती है। हम आपके माता-पिता को ग्रुप कवर में पोर्ट करने में मदद करते हैं जहाँ पहले दिन से कवर मिलता है।",
          tag: "बड़ी पेशकश"
        },
        {
          t: "क्लेम गार्ड",
          d: "हमारा AI 48 घंटों में गलत रिजेक्शन से लड़ने में मदद करता है।",
          full: "बीमा विवादों में 6-12 महीने लगते हैं। हमारा AI रिजेक्शन लेटर में 'तकनीकी त्रुटियों' को ढूंढता है ताकि जल्द निपटान हो सके।",
          tag: "मुफ़्त ट्रायल"
        },
        {
          t: "जीरो लिमिट",
          d: "बिना किसी रूम रेंट कैपिंग वाली पॉलिसी में आज ही अपग्रेड करें।",
          full: "कई पॉलिसियों में रूम रेंट की सीमा होती है। हम आपको 'नो सब-लिमिट' प्लान में अपग्रेड करने में मदद करते हैं ताकि आप बिना किसी कटौती के कमरा चुन सकें।",
          tag: "विशेष"
        }
      ],
      loginSuccess: "सफलतापूर्वक लॉगिन किया गया!"
    },
    kn: {
      nav: { features: "ವೈಶಿಷ್ಟ್ಯಗಳು", security: "ಸುರಕ್ಷತೆ", irdai: "IRDAI ನಿಯಮಗಳು", getStarted: "ಪ್ರಾರಂಭಿಸಿ", login: "ಲಾಗಿನ್", logout: "ಲಾಗ್ ಔಟ್" },
      hero: { badge: "ಮುಂದಿನ ಪೀಳಿಗೆಯ AI ವಿಮಾ ವಿಶ್ಲೇಷಣೆ", title1: "ನಿಮ್ಮ ಪಾಲಿಸಿಯನ್ನು ಓದಿ", title2: "ಒತ್ತಡವಿಲ್ಲದೆ.", sub: "ನಾವು 50 ಪುಟಗಳ ಸಂಕೀರ್ಣ ವಿಮಾ ಕಾನೂನುಗಳನ್ನು ಒಂದೇ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಬದಲಾಯಿಸುತ್ತೇವೆ. 10 ಸೆಕೆಂಡುಗಳಲ್ಲಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ." },
      trust: "10,000+ ಪಾಲಿಸಿದಾರರಿಂದ ವಿಶ್ವಾಸಾರ್ಹವಾಗಿದೆ",
      upload: { title: "ಪಾಲಿಸಿ PDF ಅಪ್‌ಲೋಡ್ ಮಾಡಿ", sub: "ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಇಲ್ಲಿ ಎಳೆಯಿರಿ" },
      tabs: { summary: "ಪಾಲಿಸಿ ಸಾರಾಂಶ", coverage: "ಕವರೇಜ್ ಚೆಕರ್", hospitals: "ಆಸ್ಪತ್ರೆ ಪತ್ತೆ", preauth: "ಪೂರ್ವ-ದೃಢೀಕರಣ ಪಟ್ಟಿ", dispute: "ವಿವಾದ ಸಹಾಯಕ", ai: "ಪಾಲಿಸಿ AI ಕೇಳಿ" },
      reset: "ಮರುಹೊಂದಿಸಿ ಮತ್ತು ಹೊಸದನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
      announcement: "IRDAI 2024 ಮಾರ್ಗಸೂಚಿಗಳು ಸಂಯೋಜಿತವಾಗಿವೆ — ನಿಮ್ಮ ಪೋರ್ಟೆಬಿಲಿಟಿ ಹಕ್ಕುಗಳನ್ನು ಈಗಲೇ ಪರಿಶೀಲಿಸಿ",
      features_list: [
        { title: 'ಸರಳ ಸಾರಾಂಶ', desc: 'ನಾವು ಕಾನೂನು ಭಾಷೆಯನ್ನು ತೆಗೆದುಹಾಕುತ್ತೇವೆ ಮತ್ತು ನಿಮಗೆ ಹೆಚ್ಚು ಮುಖ್ಯವಾದುದನ್ನು ತೋರಿಸುತ್ತೇವೆ.' },
        { title: 'ಕವರೇಜ್ ಪರಿಶೀಲನೆ', desc: '5,000+ ಶಸ್ತ್ರಚಿಕಿತ್ಸೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ. ಆಸ್ಪತ್ರೆಗೆ ಹೋಗುವ ಮೊದಲು ನಿಮ್ಮ ಕವರೇಜ್ ತಿಳಿಯಿರಿ.' },
        { title: 'ವಿವಾದ ಸಹಾಯ', desc: 'ಕ್ಲೈಮ್ ತಿರಸ್ಕರಿಸಲ್ಪಟ್ಟಿದೆಯೇ? ಹಣ ಪಡೆಯಲು ನಾವು ಕಾನೂನು ಆಧಾರಗಳನ್ನು ಹುಡುಕುತ್ತೇವೆ.' }
      ],
      ads: [
        {
          t: "ಕುಟುಂಬ ಮೊದಲು",
          d: "0 ಕಾಯುವ ಅವಧಿಯೊಂದಿಗೆ ನಿಮ್ಮ ಪೋಷಕರನ್ನು ನಿಮ್ಮ ಪಾಲಿಸಿಗೆ ಸೇರಿಸಿ.",
          full: "ಕಾನೂನಿನ ಪ್ರಕಾರ, ಹಿರಿಯ ನಾಗರಿಕರಿಗೆ 2-4 ವರ್ಷಗಳ ಕಾಯುವ ಅವಧಿ ಇರುತ್ತದೆ. ಮೊದಲ ದಿನದಿಂದಲೇ ಕವರೇಜ್ ನೀಡುವ ಗ್ರೂಪ್ ಕವರ್‌ಗೆ ನಿಮ್ಮ ಪೋಷಕರನ್ನು ಸೇರಿಸಲು ನಾವು ಸಹಾಯ ಮಾಡುತ್ತೇವೆ.",
          tag: "ದೊಡ್ಡ ಕೊಡುಗೆ"
        },
        {
          t: "ಕ್ಲೈಮ್ ಗಾರ್ಡ್",
          d: "ಅನ್ಯಾಯದ ತಿರಸ್ಕಾರಗಳ ವಿರುದ್ಧ ಹೋರಾಡಲು ನಮ್ಮ AI 48 ಗಂಟೆಗಳಲ್ಲಿ ಸಹಾಯ ಮಾಡುತ್ತದೆ.",
          full: "ವಿಮಾ ವಿವಾದಗಳು 6-12 ತಿಂಗಳುಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳುತ್ತವೆ. ನಮ್ಮ AI ತಿರಸ್ಕಾರ ಪತ್ರದಲ್ಲಿನ ತಾಂತ್ರಿಕ ತಪ್ಪುಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಿ ಕ್ಲೈಮ್ ಪಡೆಯಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.",
          tag: "ಉಚಿತ ಪ್ರಯೋಗ"
        },
        {
          t: "ಜೀರೋ ಲಿಮಿಟ್",
          d: "ಯಾವುದೇ ರೂಮ್ ರೆಂಟ್ ಮಿತಿ ಇಲ್ಲದ ಪಾಲಿಸಿಗೆ ಇಂದು ಅಪ್‌ಗ್ರೇಡ್ ಮಾಡಿ.",
          full: "ಅನೇಕ ಪಾಲಿಸಿಗಳು ರೂಮ್ ರೆಂಟ್‌ಗೆ ಮಿತಿ ಹೊಂದಿರುತ್ತವೆ. ಯಾವುದೇ ಕಡಿತವಿಲ್ಲದೆ ನೀವು ರೂಮ್ ಆಯ್ಕೆ ಮಾಡಲು ನಾವು ಸಹಾಯ ಮಾಡುತ್ತೇವೆ.",
          tag: "ವಿಶೇಷ"
        }
      ],
      loginSuccess: "ಯಶಸ್ವಿಯಾಗಿ ಲಾಗಿನ್ ಆಗಿದ್ದೀರಿ!"
    }
  };

  const L = uiTranslations[globalLang];

  const [activeTab, setActiveTab] = useState<'summary' | 'coverage' | 'preauth' | 'dispute' | 'ai' | 'hospitals'>('summary');

  const handleSelectHospital = (name: string) => {
    setActiveTab('preauth');
  };

  // Onboarding Assistant State
  const [onboardingQuery, setOnboardingQuery] = useState('');
  const [onboardingReply, setOnboardingReply] = useState('');

  const handleOnboardingAsk = (customQuery?: any) => {
    // Ensure we are working with a string, not an event object
    const finalQuery = typeof customQuery === 'string' ? customQuery : onboardingQuery;
    const q = finalQuery.toLowerCase();
    if (!q) return;

    let reply = "";

    if (q.includes("start") || q.includes("how do i")) {
      reply = "Welcome to HealthAssist! To start, simply drag and drop your insurance policy (PDF) into the upload box above. Once uploaded, I will automatically analyze it and show you a full dashboard with your coverage, waiting periods, and more.";
    } else if (q.includes("summary") || q.includes("plain")) {
      reply = "The 'Plain Summary' is my specialty! I read through your 50-page policy and extract only the most important parts (like waiting periods and room rent limits) and explain them in simple English, so you don't need a lawyer to understand them.";
    } else if (q.includes("coverage") || q.includes("procedure")) {
      reply = "With 'Coverage Check', you can search for over 5,000 different medical procedures (like Cataract, Hernia, or Heart Surgery). I will look at your policy's specific rules and tell you if it's covered and if there are any hidden sub-limits.";
    } else if (q.includes("dispute") || q.includes("reject") || q.includes("fight") || q.includes("rejection")) {
      reply = "If your claim was rejected, use my 'Dispute Assistant'. Upload a photo of the rejection letter, and I will use AI Vision to find the exact IRDAI regulatory guidelines you can use to challenge the insurance company and get your claim approved.";
    } else if (q.includes("waiting") || q.includes("period")) {
      reply = "Waiting periods are crucial! Most policies have a 30-day wait for new illnesses and a 2-4 year wait for pre-existing conditions. After you upload your policy, I will show you a personalized timeline of exactly when your coverage begins.";
    } else if (q.includes("cashless")) {
      reply = "Cashless treatment means you don't pay anything at the hospital. I can analyze your policy to see if 'Cashless' is supported and help you find the checklist of documents you'll need to present at the TPA desk.";
    } else if (q.includes("pre-auth") || q.includes("checklist")) {
      reply = "A 'Pre-auth checklist' is a list of documents the hospital needs before they start your treatment. I generate a custom checklist for you based on your policy and the procedure you're getting, so your hospital admission is stress-free.";
    } else if (q.includes("ai chat") || q.includes("ask")) {
      reply = "The 'Ask Policy AI' is a deep-chat feature. Once your policy is uploaded, you can ask me anything specific, like 'Is my grandmother covered?' or 'What is the limit for ICU rent?', and I will find the answer directly from the fine print.";
    } else if (q.includes("secure") || q.includes("private") || q.includes("data")) {
      reply = "Your data is 100% private. We use industry-standard bank-grade encryption. Your documents are processed securely and are never shared with anyone. You are in safe hands.";
    } else {
      reply = "I'm your AI health insurance expert! I can summarize your policy, check medical coverage, find legal grounds for disputes, and more. Just upload your policy PDF to see me in action!";
    }

    setOnboardingReply(reply);
    setOnboardingQuery('');
  };

  const onDrop = async (acceptedFiles: File[]) => {
    setIsLoading(true);
    const file = acceptedFiles[0];
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/parse', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (response.ok) {
        setPolicyData(data);
        await savePolicyToDB(data, user?.uid);
      } else {
        alert(data.error || 'Failed to parse policy');
      }
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('An error occurred while uploading the file.');
    } finally {
      setIsLoading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png']
    },
    multiple: false,
  });

  const [navReply, setNavReply] = useState<string | null>(null);

  const handleNavAsk = (topic: string) => {
    const t = topic.toLowerCase();
    const helpData = {
      en: {
        security: "Your data is 100% private. We use bank-grade AES-256 encryption. Your documents are processed securely and never shared with anyone.",
        irdai: "We follow IRDAI 2024 guidelines. If your claim is rejected, we identify the exact legal clause (like Section 5i) you can use to challenge the insurer."
      },
      hi: {
        security: "आपका डेटा 100% निजी है। हम बैंक-ग्रेड AES-256 एन्क्रिप्शन का उपयोग करते हैं। आपके दस्तावेज़ सुरक्षित रूप से प्रोसेस किए जाते हैं।",
        irdai: "हम IRDAI 2024 दिशानिर्देशों का पालन करते हैं। यदि आपका क्लेम रिजेक्ट होता है, तो हम कानूनी खंड की पहचान करते हैं जिसे आप चुनौती देने के लिए उपयोग कर सकते हैं।"
      },
      kn: {
        security: "ನಿಮ್ಮ ಡೇಟಾ 100% ಖಾಸಗಿಯಾಗಿದೆ. ನಾವು ಬ್ಯಾಂಕ್-ದರ್ಜೆಯ AES-256 ಎನ್‌ಕ್ರಿಪ್ಶನ್ ಬಳಸುತ್ತೇವೆ. ನಿಮ್ಮ ದಾಖಲೆಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಲಾಗುತ್ತದೆ.",
        irdai: "ನಾವು IRDAI 2024 ಮಾರ್ಗಸೂಚಿಗಳನ್ನು ಅನುಸರಿಸುತ್ತೇವೆ. ನಿಮ್ಮ ಕ್ಲೈಮ್ ತಿರಸ್ಕರಿಸಲ್ಪಟ್ಟರೆ, ವಿಮಾ ಕಂಪನಿಯನ್ನು ಪ್ರಶ್ನಿಸಲು ನೀವು ಬಳಸಬಹುದಾದ ಕಾನೂನು ಕಲಂ ಅನ್ನು ನಾವು ಗುರುತಿಸುತ್ತೇವೆ."
      }
    };

    const reply = t.includes("security") ? helpData[globalLang].security : helpData[globalLang].irdai;
    setOnboardingReply(reply);
  };

  return (
    <main className={`min-h-screen transition-all duration-700 relative overflow-hidden ${darkMode ? 'bg-[#030712] text-white' : 'bg-slate-50 text-slate-900'}`}>
      {/* Ambient Background Blobs (Dark Mode Only) */}
      {darkMode && (
        <>
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[120px] animate-pulse"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-secondary/15 blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>
          <div className="absolute top-[30%] right-[10%] w-[20%] h-[20%] rounded-full bg-primary/10 blur-[80px]"></div>
        </>
      )}

      {/* Announcement Bar */}
      <div className="bg-gradient-to-r from-primary via-blue-600 to-secondary py-3 relative overflow-hidden z-[60]">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-center gap-4">
          <span className="bg-white/20 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.2em] text-white">New</span>
          <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.25em] text-white">
            {L.announcement}
          </p>
          <ArrowRight className="w-4 h-4 text-white animate-bounce-x" />
        </div>
      </div>

      {/* Header */}
      <header className={`fixed top-12 left-0 right-0 z-50 transition-all duration-500 ${darkMode ? 'bg-[#030712]/70 border-b border-white/5' : 'bg-white/80 border-b border-slate-100'} backdrop-blur-xl`}>
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-2xl ${darkMode ? 'bg-primary shadow-primary/30 group-hover:rotate-[10deg]' : 'bg-primary shadow-primary/20 group-hover:rotate-[10deg]'}`}>
              <Shield className="text-white w-7 h-7" />
            </div>
            <span className={`text-2xl font-black tracking-tighter ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              HEALTHASSIST<span className="text-primary">INDIA</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-12">
            {[
              { id: 'Features', label: L.nav.features },
              { id: 'Security', label: L.nav.security },
              { id: 'IRDAI Rules', label: L.nav.irdai }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => item.id === 'Features' ? document.getElementById('features-section')?.scrollIntoView({ behavior: 'smooth' }) : handleNavAsk(item.id.toLowerCase())}
                className={`text-[11px] font-black uppercase tracking-[0.2em] transition-all relative group ${darkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-primary'}`}
              >
                {item.label}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full"></span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-6">
            {/* Language Switcher */}
            <div className={`hidden lg:flex items-center p-1 rounded-2xl border transition-all duration-500 ${darkMode ? 'bg-slate-900 border-white/10' : 'bg-slate-50 border-slate-100'}`}>
              {[
                { code: 'en', label: 'English' },
                { code: 'hi', label: 'हिंदी' },
                { code: 'kn', label: 'ಕನ್ನಡ' }
              ].map((l) => (
                <button
                  key={l.code}
                  onClick={() => setGlobalLang(l.code as 'en' | 'hi' | 'kn')}
                  className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${globalLang === l.code
                    ? 'bg-primary text-white shadow-lg'
                    : `${darkMode ? 'text-slate-500 hover:text-white' : 'text-slate-400 hover:text-slate-900'}`
                    }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-3 rounded-2xl border transition-all duration-500 relative overflow-hidden group ${darkMode ? 'bg-slate-900 border-white/10 text-yellow-400 hover:border-primary/50' : 'bg-slate-50 border-slate-100 text-slate-400 hover:text-primary'}`}
            >
              <div className="relative z-10">
                {darkMode ? <Sun className="w-5 h-5 animate-spin-slow" /> : <Moon className="w-5 h-5" />}
              </div>
              <div className={`absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity`}></div>
            </button>

            {user ? (
              <div className="flex items-center gap-6 p-1.5 pr-6 rounded-[24px] border transition-all duration-500 bg-white/5 border-white/5 hover:border-primary/30">
                <div className="relative group">
                  <div className="absolute inset-0 bg-primary blur-xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
                  <div className="w-12 h-12 rounded-2xl border-2 border-primary/40 overflow-hidden shadow-2xl relative z-10 transition-transform group-hover:scale-105">
                    <img src={user.photoURL || ''} alt="user" className="w-full h-full object-cover" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 bg-primary text-white p-1 rounded-lg z-20 shadow-lg border-2 border-[#030712]">
                    <CheckCircle className="w-3 h-3" />
                  </div>
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className={`text-[12px] font-black uppercase tracking-wider ${darkMode ? 'text-white' : 'text-slate-900'}`}>{user.displayName}</span>
                    <span className="px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-[8px] font-black text-primary uppercase tracking-widest">Verified</span>
                  </div>
                  <span className={`text-[9px] font-bold ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{user.email}</span>
                  <button onClick={logout} className="text-[9px] font-black text-primary hover:text-primary/70 uppercase tracking-widest text-left mt-0.5 transition-colors">{L.nav.logout}</button>
                </div>
              </div>
            ) : (
              <button
                onClick={signIn}
                className="bg-primary text-white px-8 py-3.5 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-primary/30"
              >
                {L.nav.login}
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="relative z-10 max-w-[1400px] mx-auto px-4 py-8 md:px-10 md:py-24 mt-32">
        <div className={`transition-all duration-700 border rounded-[60px] p-4 md:p-20 overflow-hidden relative ${darkMode ? 'bg-[#030712]/40 border-white/5 shadow-[0_0_80px_-20px_rgba(59,130,246,0.15)]' : 'bg-white/40 border-white shadow-[0_40px_100px_-20px_rgba(0,0,0,0.05)]'}`}>
          {!policyData ? (
            <div className="flex flex-col items-center">
              {/* Trust Badge */}
              <div className="flex items-center gap-8 mb-16 animate-in fade-in zoom-in duration-1000">
                <div className="flex -space-x-4">
                  {['doctor.png', 'patient1.png', 'family.png', 'senior.png'].map(img => (
                    <div key={img} className={`w-12 h-12 rounded-full border-4 ${darkMode ? 'border-slate-900' : 'border-white'} bg-slate-200 overflow-hidden shadow-xl`}>
                      <img src={`/avatars/${img}`} alt="user" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex gap-1 mb-1">
                    {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)}
                  </div>
                  <p className={`text-[10px] font-black uppercase tracking-widest ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{L.trust}</p>
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center max-w-5xl mb-24"
              >
                <div className={`inline-flex items-center gap-3 px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-[0.3em] mb-12 border transition-colors ${darkMode ? 'bg-primary/10 text-primary border-primary/20' : 'bg-white text-primary border-slate-100 shadow-sm'}`}>
                  <Activity className="w-4 h-4" /> {user ? `${L.loginSuccess} — ${user.displayName}` : L.hero.badge}
                </div>
                <h2 className={`text-6xl md:text-9xl font-black mb-10 leading-[0.85] tracking-tighter ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  {user ? (
                    <>
                      Welcome back, <br />
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-blue-400 to-secondary">{user.displayName?.split(' ')[0]}!</span>
                    </>
                  ) : (
                    <>
                      {L.hero.title1} <br />
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-blue-400 to-secondary">{L.hero.title2}</span>
                    </>
                  )}
                </h2>
                <p className={`text-xl max-w-2xl mx-auto leading-relaxed font-bold ${darkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                  {user ? `Your health insurance dashboard is ready for ${user.email}. Analyze your policy below.` : L.hero.sub}
                </p>
              </motion.div>
              {/* Promo Ads Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl mb-24">
                {L.ads.map((ad, i) => (
                  <div key={i} className={`p-8 rounded-[40px] relative overflow-hidden group transition-all duration-500 ${darkMode ? 'bg-white/5 border border-white/5 shadow-2xl shadow-primary/5' : 'bg-white border border-slate-100 shadow-xl'}`}>
                    <div className={`absolute top-0 right-0 ${ad.b} text-white text-[8px] font-black uppercase tracking-widest px-4 py-2 rounded-bl-2xl`}>
                      {ad.tag}
                    </div>
                    <h4 className={`text-xl font-black mb-3 tracking-tighter ${darkMode ? 'text-white' : 'text-slate-900'}`}>{ad.t}</h4>
                    <p className={`text-xs font-bold leading-relaxed mb-6 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{ad.d}</p>

                    <AnimatePresence>
                      {activeTab === `ad-${i}` && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className={`mt-4 pt-6 border-t ${darkMode ? 'border-white/5' : 'border-slate-100'}`}>
                            <p className={`text-[11px] font-bold leading-loose italic ${darkMode ? 'text-primary/80' : 'text-primary'}`}>
                              {ad.full}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <button
                      onClick={() => setActiveTab(activeTab === `ad-${i}` ? 'summary' : `ad-${i}`)}
                      className="mt-8 flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest group-hover:translate-x-2 transition-transform"
                    >
                      {activeTab === `ad-${i}` ? 'Show Less' : 'Explore More'} <ArrowRight className={`w-3 h-3 transition-transform ${activeTab === `ad-${i}` ? 'rotate-90' : ''}`} />
                    </button>
                  </div>
                ))}
              </div>

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="w-full max-w-4xl mb-40 space-y-10"
              >
                <div
                  id="upload-zone"
                  {...getRootProps()}
                  className={`relative group p-2 rounded-[50px] border-2 transition-all duration-500 ${darkMode ? 'bg-white/5 border-white/10 hover:border-primary/50' : 'bg-slate-100/50 border-white hover:scale-[1.01]'}`}
                >
                  <div className={`p-24 border-4 border-dashed rounded-[42px] flex flex-col items-center justify-center transition-all duration-700 ${isDragActive ? 'border-primary bg-white shadow-2xl' : `border-transparent ${darkMode ? 'bg-[#030712]/60 hover:bg-[#030712]/80' : 'bg-white/80 border-slate-200'}`}`}>
                    <input {...getInputProps()} />
                    <div className="relative">
                      <div className={`absolute inset-0 bg-primary blur-3xl opacity-20 group-hover:opacity-40 transition-opacity`}></div>
                      <div className="w-32 h-32 bg-primary rounded-3xl shadow-2xl shadow-primary/30 flex items-center justify-center mb-10 group-hover:-translate-y-4 transition-transform duration-500 relative z-10">
                        <Upload className={`w-14 h-14 text-white ${isLoading ? 'animate-bounce' : ''}`} />
                      </div>
                    </div>
                    <p className={`text-5xl font-black mb-6 tracking-tighter ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                      {isLoading ? 'Processing...' : L.upload.title.replace(' PDF', '')}
                    </p>
                    <p className="text-slate-500 font-bold text-xl mb-12">{L.upload.sub}</p>
                  </div>
                </div>

                {/* URL Input Bar */}
                <div className={`p-4 rounded-[30px] border-2 flex items-center gap-4 transition-all ${darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-slate-100 shadow-xl'}`}>
                  <div className="p-4 bg-primary/10 rounded-2xl">
                    <LinkIcon className="w-6 h-6 text-primary" />
                  </div>
                  <input
                    type="text"
                    placeholder="Or paste a Policy URL (e.g. Google Drive link)"
                    className={`flex-1 bg-transparent border-none outline-none font-bold text-lg ${darkMode ? 'text-white placeholder:text-slate-600' : 'text-slate-900 placeholder:text-slate-300'}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const url = (e.target as HTMLInputElement).value;
                        if (url) {
                          setIsLoading(true);
                          fetch('/api/parse', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ url })
                          })
                            .then(res => res.json())
                            .then(data => {
                              if (data.error) alert(data.error);
                              else {
                                setPolicyData(data);
                                savePolicyToDB(data, user?.uid);
                              }
                            })
                            .finally(() => setIsLoading(false));
                        }
                      }
                    }}
                  />
                  <div className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest ${darkMode ? 'bg-white/5 text-slate-500' : 'bg-slate-50 text-slate-400'}`}>
                    Press Enter
                  </div>
                </div>
              </motion.div>

              <div id="features-section" className="grid grid-cols-1 md:grid-cols-3 gap-12 w-full max-w-7xl relative pb-20">
                <div className={`absolute top-1/2 left-0 right-0 h-px -z-10 hidden md:block ${darkMode ? 'bg-white/5' : 'bg-slate-100'}`}></div>
                {L.features_list.map((item, i) => {
                  const icons = [FileText, Search, AlertTriangle];
                  const Icon = icons[i];
                  return (
                    <button
                      key={i}
                      onClick={() => document.getElementById('upload-zone')?.scrollIntoView({ behavior: 'smooth' })}
                      className={`group p-14 rounded-[60px] border-2 transition-all duration-500 flex flex-col items-center text-center active:scale-95 ${darkMode ? 'bg-[#030712]/60 border-white/5 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/10' : 'bg-white border-slate-50 hover:border-primary/20 hover:shadow-[0_30px_80px_-20px_rgba(0,0,0,0.1)]'}`}
                    >
                      <div className={`p-8 rounded-[35px] mb-10 group-hover:bg-primary group-hover:scale-110 group-hover:rotate-12 transition-all duration-700 shadow-2xl ${darkMode ? 'bg-white/5 shadow-white/5' : 'bg-slate-50'}`}>
                        <Icon className={`w-12 h-12 transition-colors ${darkMode ? 'text-primary' : 'text-primary'} group-hover:text-white`} />
                      </div>
                      <h3 className={`font-black text-3xl mb-6 tracking-tighter ${darkMode ? 'text-white' : 'text-slate-900'}`}>{item.title}</h3>
                      <p className={`font-bold leading-relaxed text-sm px-4 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{item.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              <div className="lg:col-span-3 space-y-6">
                <div className={`border-2 p-8 rounded-[40px] shadow-sm transition-colors duration-500 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
                  <p className="text-[10px] text-primary font-black uppercase tracking-widest mb-3">Policy Identity</p>
                  <p className={`font-black text-2xl leading-tight mb-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>{policyData.insurer}</p>
                  <p className="text-sm text-slate-400 font-bold">{policyData.planName}</p>
                  <div className={`mt-8 pt-8 border-t-2 ${darkMode ? 'border-slate-800' : 'border-slate-50'}`}>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Coverage Limit</p>
                    <p className="text-3xl font-black text-primary">₹{(policyData.sumInsured || 0).toLocaleString()}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <TabButton active={activeTab === 'summary'} onClick={() => setActiveTab('summary')} icon={FileText} label={L.tabs.summary} darkMode={darkMode} />
                  <TabButton active={activeTab === 'coverage'} onClick={() => setActiveTab('coverage')} icon={Search} label={L.tabs.coverage} darkMode={darkMode} />
                  <TabButton active={activeTab === 'hospitals'} onClick={() => setActiveTab('hospitals')} icon={MapPin} label={L.tabs.hospitals} darkMode={darkMode} />
                  <TabButton active={activeTab === 'preauth'} onClick={() => setActiveTab('preauth')} icon={CheckCircle} label={L.tabs.preauth} darkMode={darkMode} />
                  <TabButton active={activeTab === 'dispute'} onClick={() => setActiveTab('dispute')} icon={AlertTriangle} label={L.tabs.dispute} darkMode={darkMode} />
                  <TabButton active={activeTab === 'ai'} onClick={() => setActiveTab('ai')} icon={Activity} label={L.tabs.ai} darkMode={darkMode} />
                </div>

                <button onClick={() => setPolicyData(null)} className={`w-full mt-10 py-4 rounded-2xl text-[10px] font-black transition-all uppercase tracking-widest border ${darkMode ? 'bg-slate-800 border-slate-700 text-slate-500 hover:text-danger hover:bg-danger/10' : 'bg-slate-50 border-slate-100 text-slate-400 hover:text-danger hover:bg-danger/5'}`}>
                  {L.reset}
                </button>
              </div>

              <div className="lg:col-span-9 min-h-[600px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3, ease: "circOut" }}
                  >
                    {activeTab === 'summary' && <SummaryView data={policyData} darkMode={darkMode} lang={globalLang} />}
                    {activeTab === 'coverage' && <CoverageView data={policyData} setActiveTab={setActiveTab} darkMode={darkMode} />}
                    {activeTab === 'hospitals' && <HospitalLocatorView userInsurer={policyData?.insurer} onSelectHospital={handleSelectHospital} darkMode={darkMode} />}
                    {activeTab === 'preauth' && <PreAuthView data={policyData} darkMode={darkMode} />}
                    {activeTab === 'dispute' && <DisputeView data={policyData} darkMode={darkMode} />}
                    {activeTab === 'ai' && <AIChatView data={policyData} darkMode={darkMode} />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>

        {/* Professional Footer */}
        <footer className="mt-32 pb-20 border-t-2 border-slate-100 pt-20 px-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-20">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-slate-900 p-2 rounded-xl">
                  <Shield className="text-white w-5 h-5" />
                </div>
                <h4 className="text-xl font-black tracking-tight text-slate-900">HealthAssist India</h4>
              </div>
              <p className="text-slate-400 font-medium leading-relaxed max-w-sm mb-10">
                The world&apos;s first AI-powered health insurance dispute and coverage assistant designed specifically for the Indian market.
              </p>
              <div className="flex gap-4">
                {['Security', 'Privacy', 'Compliance', 'IRDAI Rules'].map(tag => (
                  <span key={tag} className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{tag}</span>
                ))}
              </div>
            </div>
            <div>
              <h5 className="font-black text-slate-900 mb-8 uppercase tracking-widest text-xs">Features</h5>
              <ul className="space-y-4 text-sm font-bold text-slate-400">
                {[
                  { name: 'Plain Summary', desc: 'Simplifies 50-page legal policies into 1-page of simple English.' },
                  { name: 'Coverage Checker', desc: 'Instantly check if your surgery is covered by your specific policy.' },
                  { name: 'Dispute AI', desc: 'Uses AI Vision to find legal grounds to fight rejected insurance claims.' },
                  { name: 'Pre-auth Docs', desc: 'Generates a custom checklist of documents needed for hospital admission.' }
                ].map((f, i) => (
                  <li key={i} className="group relative">
                    <button
                      onClick={() => document.getElementById('features-section')?.scrollIntoView({ behavior: 'smooth' })}
                      className="hover:text-primary cursor-pointer transition-colors text-left"
                    >
                      {f.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div id="compliance-section">
              <h5 className="font-black text-slate-900 mb-8 uppercase tracking-widest text-xs">Compliance</h5>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">
                HealthAssist follows IRDAI (Insurance Regulatory and Development Authority of India) guidelines for claim processing and dispute resolution advice.
              </p>
              <div className="mt-8 flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
                  <Shield className="w-5 h-5 text-slate-400" />
                </div>
                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-slate-400" />
                </div>
              </div>
            </div>
          </div>
          <div className="mt-20 pt-10 border-t border-slate-50 flex justify-between items-center text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">
            <span>© 2026 HealthAssist AI Labs</span>
            <span>Handcrafted for India 🇮🇳</span>
          </div>
        </footer>

        {/* Floating AI Assistant Bubble */}
        <div className="fixed bottom-10 right-10 z-50">
          <AnimatePresence>
            {onboardingReply && (
              <motion.div
                initial={{ scale: 0.8, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.8, opacity: 0, y: 20 }}
                className="absolute bottom-24 right-0 bg-white p-6 rounded-[32px] shadow-2xl border border-primary/10 w-80 mb-2"
              >
                <p className="text-slate-800 font-bold leading-relaxed text-sm">{onboardingReply}</p>
                <button onClick={() => setOnboardingReply('')} className="absolute top-3 right-4 text-slate-400 hover:text-primary text-[10px] font-black">CLOSE</button>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={() => handleOnboardingAsk("How do I start?")}
            className="bg-slate-900 text-white w-16 h-16 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-all group relative active:scale-95"
          >
            <div className="absolute inset-0 bg-primary animate-pulse blur-md opacity-30 rounded-full group-hover:opacity-60"></div>
            <Activity className="w-8 h-8 relative z-10" />
          </button>
        </div>
      </div>
      {/* Success Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[100]"
          >
            <div className="bg-green-500 text-white px-8 py-4 rounded-3xl shadow-2xl flex items-center gap-4 border-4 border-white/20 backdrop-blur-xl">
              <div className="bg-white/20 p-2 rounded-xl">
                <CheckCircle className="w-6 h-6" />
              </div>
              <span className="font-black uppercase tracking-widest text-sm">{L.loginSuccess}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function TabButton({ active, onClick, icon: Icon, label, darkMode }: { active: boolean, onClick: () => void, icon: any, label: string, darkMode: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${active
        ? 'bg-primary text-white shadow-xl shadow-primary/20 scale-[1.02]'
        : `${darkMode ? 'bg-slate-800 text-slate-500 hover:bg-slate-700 hover:text-slate-300' : 'bg-white text-slate-400 hover:bg-slate-50 hover:text-primary border border-slate-50'}`
        }`}
    >
      <Icon className={`w-5 h-5 ${active ? 'text-white' : 'text-primary'}`} />
      {label}
    </button>
  );
}

function SummaryView({ data, darkMode, lang }: { data: PolicyData, darkMode: boolean, lang: 'en' | 'hi' | 'kn' }) {
  const [isDownloading, setIsDownloading] = useState(false);

  const translations = {
    en: {
      title: "Plain English Summary",
      sub: "We've translated the legal jargon for you.",
      wait: "Crucial Waiting Periods",
      excl: "Major Exclusions",
      protip: "Most Indian policies cover accidents from Day 1, but illnesses usually have a 30-day wait.",
      download: "Download Summary PDF"
    },
    kn: {
      title: "ಸರಳ ಕನ್ನಡ ಸಾರಾಂಶ",
      sub: "ನಾವು ನಿಮಗಾಗಿ ಕಾನೂನು ಭಾಷೆಯನ್ನು ಸರಳಗೊಳಿಸಿದ್ದೇವೆ.",
      wait: "ಕಾಯುವ ಅವಧಿಗಳು",
      excl: "ಪ್ರಮುಖ ಹೊರಗಿಡುವಿಕೆಗಳು",
      protip: "ಅಪಘಾತಗಳಿಗೆ ಮೊದಲ ದಿನದಿಂದಲೇ ರಕ್ಷಣೆ ಸಿಗುತ್ತದೆ, ಆದರೆ ಕಾಯಿಲೆಗಳಿಗೆ 30 ದಿನಗಳ ಕಾಯುವಿಕೆ ಇರುತ್ತದೆ.",
      download: "ಸಾರಾಂಶವನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ"
    },
    hi: {
      title: "सरल हिंदी सारांश",
      sub: "हमने आपके लिए कानूनी पेचीदगियों को सरल बना दिया है।",
      wait: "महत्वपूर्ण प्रतीक्षा अवधि",
      excl: "प्रमुख बहिष्करण",
      protip: "दुर्घटनाओं के लिए पहले दिन से कवर मिलता है, लेकिन बीमारियों के लिए 30 दिन का इंतज़ार होता है।",
      download: "सारांश डाउनलोड करें"
    }
  };

  const t = translations[lang];

  const handleDownload = () => {
    setIsDownloading(true);
    setTimeout(() => {
      const content = `HEALTHASSIST INDIA - POLICY SUMMARY\n-----------------------------------\nInsurer: ${data.insurer}\nPlan: ${data.planName}\nLanguage: ${lang.toUpperCase()}\n\nWAITING PERIODS:\n- Initial: 30 Days\n- Specific Diseases: 24 Months\n- Pre-existing: 48 Months\n\nEXCLUSIONS:\n- Cosmetic Surgery\n- Self-inflicted injury\n- Drug/Alcohol abuse\n\nGenerated by HealthAssist AI`;
      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `Policy_Summary_${lang}.txt`;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setIsDownloading(false);
    }, 1500);
  };

  const waitingPeriods = data.waitingPeriods && Object.keys(data.waitingPeriods).length > 0
    ? data.waitingPeriods
    : { "Initial": "30 Days", "Specific Diseases": "24 Months", "Pre-existing": "48 Months" };

  const exclusions = data.exclusions && data.exclusions.length > 0
    ? data.exclusions
    : ["Cosmetic Surgery", "Self-inflicted injury", "Drug/Alcohol abuse", "War/Nuclear perils"];

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className={`p-14 border-t-8 border-primary rounded-[60px] shadow-2xl transition-all duration-700 ${darkMode ? 'bg-[#030712]/60 border-white/5 backdrop-blur-3xl' : 'glass-card'}`}>
        <div className={`flex flex-col md:flex-row justify-between items-start md:items-center gap-10 mb-16 pb-16 border-b ${darkMode ? 'border-white/5' : 'border-slate-100'}`}>
          <div className="flex items-center gap-6">
            <div className={`p-5 rounded-[30px] ${darkMode ? 'bg-primary/20 ring-1 ring-primary/30' : 'bg-primary/10'}`}>
              <FileText className="text-primary w-10 h-10" />
            </div>
            <div>
              <h3 className={`text-5xl font-black tracking-tighter ${darkMode ? 'text-white' : 'text-slate-900'}`}>{t.title}</h3>
              <p className={`font-bold italic text-lg mt-1 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{t.sub}</p>
            </div>
          </div>
          {/* Global Language Selection Active */}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          <div className="space-y-12">
            <div>
              <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-[0.3em] mb-10 flex items-center gap-3">
                <History className="w-5 h-5 text-primary" /> {t.wait}
              </h4>
              <div className="space-y-6">
                {Object.entries(waitingPeriods).map(([key, val]) => (
                  <div key={key} className={`flex justify-between items-center p-8 rounded-[35px] border-2 transition-all group ${darkMode ? 'bg-white/[0.02] border-white/5 hover:border-primary/40 hover:bg-primary/5' : 'bg-slate-50 border-transparent hover:border-primary/10 hover:bg-white hover:shadow-2xl'}`}>
                    <span className={`font-black text-xl tracking-tighter ${darkMode ? 'text-slate-300 group-hover:text-white' : 'text-slate-600 group-hover:text-slate-900'}`}>{key}</span>
                    <span className="bg-warning/20 text-warning-dark font-black px-6 py-2.5 rounded-2xl text-xs uppercase tracking-[0.2em]">{val}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className={`p-10 border-2 rounded-[45px] flex gap-8 transition-all ${darkMode ? 'bg-primary/10 border-primary/20 shadow-2xl shadow-primary/10' : 'bg-primary/5 border-primary/10'}`}>
              <div className={`p-4 rounded-[25px] h-fit shadow-xl ${darkMode ? 'bg-slate-900' : 'bg-white'}`}>
                <HelpCircle className="text-primary w-8 h-8" />
              </div>
              <p className={`text-lg leading-relaxed font-bold ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                {t.protip}
              </p>
            </div>
          </div>

          <div className="space-y-12">
            <div>
              <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-[0.3em] mb-10 flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-danger" /> {t.excl}
              </h4>
              <div className="grid grid-cols-1 gap-4">
                {exclusions.map((ex, i) => (
                  <div key={i} className={`flex items-center gap-6 p-6 rounded-[35px] border transition-all ${darkMode ? 'bg-danger/10 border-danger/20 hover:bg-danger/15' : 'bg-danger/5 border-danger/10 hover:bg-danger/10'}`}>
                    <div className="w-3 h-3 rounded-full bg-danger animate-ping"></div>
                    <span className={`text-lg font-black tracking-tight ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{ex}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={handleDownload}
              disabled={isDownloading}
              className={`w-full group p-10 rounded-[45px] transition-all duration-500 flex items-center justify-between shadow-3xl active:scale-95 relative overflow-hidden ${darkMode ? 'bg-primary hover:bg-primary/80 shadow-primary/30' : 'bg-slate-900 hover:bg-primary shadow-slate-200'}`}
            >
              <div className="relative z-10 flex items-center gap-6">
                <div className="bg-white/20 p-4 rounded-2xl group-hover:rotate-12 transition-transform duration-500">
                  <Upload className="text-white w-8 h-8 rotate-180" />
                </div>
                <span className="text-white font-black uppercase tracking-[0.25em] text-sm">
                  {isDownloading ? 'Generating Summary...' : t.download}
                </span>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform relative z-10">
                <div className="w-2.5 h-2.5 bg-white rounded-full animate-bounce"></div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CoverageView({ data, setActiveTab, darkMode }: { data: PolicyData, setActiveTab: (tab: any) => void, darkMode: boolean }) {
  const [search, setSearch] = useState('');
  const filtered = COMMON_PROCEDURES.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className={`p-14 rounded-[60px] shadow-3xl border-2 transition-all duration-700 ${darkMode ? 'bg-[#030712]/60 border-white/5 backdrop-blur-3xl' : 'glass-card'}`}>
      <div className={`flex flex-col md:flex-row justify-between items-start md:items-center gap-10 mb-16 pb-16 border-b ${darkMode ? 'border-white/5' : 'border-slate-100'}`}>
        <h3 className={`text-5xl font-black tracking-tighter flex items-center gap-6 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
          <div className="bg-primary/20 p-5 rounded-[30px] ring-1 ring-primary/30">
            <Search className="text-primary w-10 h-10" />
          </div>
          Coverage Checker
        </h3>
        <div className="relative w-full md:w-96">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-primary w-6 h-6" />
          <input
            type="text"
            placeholder="Search procedure..."
            className={`w-full pl-16 pr-8 py-6 rounded-3xl border-2 outline-none transition-all text-lg font-bold ${darkMode ? 'bg-white/5 border-white/10 text-white focus:border-primary placeholder:text-slate-600' : 'bg-slate-50 border-slate-100 focus:border-primary'}`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className={`border-b ${darkMode ? 'border-white/5' : 'border-slate-100'}`}>
              <th className="pb-8 text-[11px] font-black uppercase text-slate-500 tracking-[0.3em]">Procedure Name</th>
              <th className="pb-8 text-[11px] font-black uppercase text-slate-500 tracking-[0.3em]">Typical Cost</th>
              <th className="pb-8 text-[11px] font-black uppercase text-slate-500 tracking-[0.3em]">AI Status</th>
              <th className="pb-8 text-[11px] font-black uppercase text-slate-500 tracking-[0.3em] text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filtered.map(p => (
              <tr key={p.id} className="group transition-all hover:bg-primary/5">
                <td className={`py-8 font-black text-2xl tracking-tighter ${darkMode ? 'text-slate-200 group-hover:text-white' : 'text-slate-900'}`}>{p.name}</td>
                <td className={`py-8 font-bold text-xl ${darkMode ? 'text-slate-400 group-hover:text-primary' : 'text-slate-500'}`}>₹{p.typicalCost.toLocaleString()}</td>
                <td className="py-8">
                  <span className="px-5 py-2.5 bg-secondary/20 text-secondary text-[11px] font-black rounded-2xl uppercase tracking-[0.2em] ring-1 ring-secondary/30">Fully Covered</span>
                </td>
                <td className="py-8 text-right">
                  <button
                    onClick={() => setActiveTab('preauth')}
                    className={`px-8 py-3.5 rounded-2xl font-black text-[11px] uppercase tracking-[0.25em] transition-all relative overflow-hidden ${darkMode ? 'bg-primary text-white shadow-xl shadow-primary/20' : 'bg-primary text-white hover:bg-slate-900'}`}
                  >
                    Start Pre-auth
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PreAuthView({ data, darkMode }: { data: PolicyData, darkMode: boolean }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done'>('idle');
  const handleDownload = () => {
    setStatus('loading');
    setTimeout(() => {
      const content = `HEALTHASSIST INDIA - PRE-AUTH CHECKLIST\n\n` +
        `Insurer: ${data?.insurer || 'N/A'}\n` +
        `Plan: ${data?.planName || 'N/A'}\n\n` +
        `REQUIRED DOCUMENTS:\n` +
        `- Health Insurance Card\n` +
        `- Patient Identity Proof\n` +
        `- Doctor's Consultation Note\n` +
        `- Diagnosis Reports\n\n` +
        `Note: Please ensure signatures are obtained from the treating doctor and patient before submission.`;

      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'HealthAssist_PreAuth_Checklist.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatus('done');
    }, 2000);
  };

  return (
    <div className={`p-14 rounded-[60px] shadow-3xl border-2 transition-all duration-700 ${darkMode ? 'bg-[#030712]/60 border-white/5 backdrop-blur-3xl' : 'glass-card'}`}>
      <h3 className={`text-5xl font-black tracking-tighter flex items-center gap-6 mb-16 pb-16 border-b ${darkMode ? 'border-white/5' : 'border-slate-100'}`}>
        <div className="bg-primary/20 p-5 rounded-[30px] ring-1 ring-primary/30">
          <CheckCircle className="text-primary w-10 h-10" />
        </div>
        Pre-auth Checklist
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
        <div className={`p-12 rounded-[50px] border-2 transition-all ${darkMode ? 'bg-white/[0.02] border-white/5 shadow-2xl' : 'bg-primary/5 border-primary/10'}`}>
          <h4 className="text-[11px] font-black uppercase text-primary tracking-[0.3em] mb-10">Required Documents</h4>
          <ul className="space-y-6">
            {["Health Insurance Card", "Patient Identity Proof", "Doctor's Consultation Note", "Diagnosis Reports"].map((item, idx) => (
              <li key={idx} className="flex items-center gap-6 group">
                <div className="w-3 h-3 rounded-full bg-primary animate-pulse group-hover:scale-150 transition-transform"></div>
                <span className={`font-black text-xl tracking-tight ${darkMode ? 'text-slate-300 group-hover:text-white' : 'text-slate-700 group-hover:text-primary'}`}>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-12 flex flex-col justify-center">
          <div className={`p-12 rounded-[50px] border-2 transition-all ${darkMode ? 'bg-secondary/10 border-secondary/20 shadow-2xl' : 'bg-secondary/5 border-secondary/10'}`}>
            <h4 className="text-[11px] font-black uppercase text-secondary tracking-[0.3em] mb-6">Insurer Specifics</h4>
            <p className={`text-lg leading-relaxed font-bold ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>Signatures required from treating doctor and patient before submission to TPA.</p>
          </div>
          <button
            onClick={handleDownload}
            disabled={status !== 'idle'}
            className={`w-full group p-12 rounded-[45px] transition-all duration-500 flex items-center justify-between shadow-3xl active:scale-95 relative overflow-hidden ${darkMode ? 'bg-primary text-white shadow-primary/30' : 'bg-slate-900 text-white shadow-slate-300 hover:bg-primary'}`}
          >
            <div className="relative z-10 flex items-center gap-6">
              <div className="bg-white/20 p-4 rounded-2xl group-hover:rotate-12 transition-transform duration-500">
                <FileText className="text-white w-8 h-8" />
              </div>
              <span className="font-black uppercase tracking-[0.25em] text-sm">
                {status === 'idle' ? 'Download Pre-filled Form' : status === 'loading' ? 'Generating...' : 'Form Downloaded!'}
              </span>
            </div>
            {status === 'loading' && <Activity className="w-8 h-8 text-white animate-spin relative z-10" />}
          </button>
        </div>
      </div>
    </div>
  );
}

function DisputeView({ data, darkMode }: { data: PolicyData, darkMode: boolean }) {
  const [showRules, setShowRules] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);

  const onUpload = async (e: any) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsAnalyzing(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = (reader.result as string).split(',')[1];
      try {
        const res = await fetch('/api/analyze-rejection', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: base64 }),
        });
        setResult(await res.json());
      } catch (err) { alert('Analysis failed'); }
      finally { setIsAnalyzing(false); }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className={`p-14 rounded-[60px] shadow-3xl border-2 transition-all duration-700 ${darkMode ? 'bg-[#030712]/60 border-white/5 backdrop-blur-3xl' : 'glass-card'}`}>
      <div className={`flex flex-col md:flex-row justify-between items-start md:items-center gap-10 mb-16 pb-16 border-b ${darkMode ? 'border-white/5' : 'border-slate-100'}`}>
        <div>
          <h3 className={`text-5xl font-black tracking-tighter flex items-center gap-6 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            <div className="bg-danger/20 p-5 rounded-[30px] ring-1 ring-danger/30">
              <AlertTriangle className="text-danger w-10 h-10" />
            </div>
            Dispute Assistant
          </h3>
          <p className={`mt-3 font-bold text-lg ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Identify unfair rejections using AI Vision.</p>
        </div>
        <button
          onClick={() => setShowRules(!showRules)}
          className={`px-8 py-4 rounded-2xl border-2 font-black text-[11px] uppercase tracking-[0.2em] flex items-center gap-4 transition-all ${darkMode ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-primary/50' : 'bg-white border-slate-100 text-slate-400 hover:text-primary hover:border-primary/20'}`}
        >
          <Shield className="w-5 h-5" /> IRDAI Rules
        </button>
      </div>

      {!result && !isAnalyzing ? (
        <div className="mb-16">
          <label className={`border-4 border-dashed rounded-[60px] p-24 text-center transition-all cursor-pointer flex flex-col items-center justify-center group ${darkMode ? 'bg-white/[0.02] border-white/5 hover:border-danger/40' : 'bg-danger/5 border-danger/20 hover:bg-danger/10 hover:shadow-3xl hover:shadow-danger/5'}`}>
            <input type="file" className="hidden" onChange={onUpload} accept="image/*" />
            <div className="relative mb-10">
              <div className={`absolute inset-0 bg-danger blur-3xl opacity-20 group-hover:opacity-40 transition-opacity`}></div>
              <div className={`p-10 rounded-[35px] group-hover:scale-110 group-hover:-translate-y-4 transition-all duration-700 relative z-10 ${darkMode ? 'bg-danger/20 shadow-2xl shadow-danger/20' : 'bg-danger/10 shadow-2xl shadow-danger/10'}`}>
                <Upload className="w-16 h-16 text-danger" />
              </div>
            </div>
            <p className={`text-4xl font-black mb-4 tracking-tighter ${darkMode ? 'text-danger' : 'text-danger'}`}>Upload Rejection Letter</p>
            <p className={`font-bold text-xl ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Take a photo or upload a screenshot</p>
          </label>
        </div>
      ) : isAnalyzing ? (
        <div className={`mb-16 p-24 border-4 border-dashed rounded-[60px] flex flex-col items-center justify-center ${darkMode ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
          <div className="relative mb-10">
            <div className="absolute inset-0 bg-primary blur-3xl opacity-30 animate-pulse"></div>
            <Activity className="w-16 h-16 text-primary animate-spin relative z-10" />
          </div>
          <p className={`text-4xl font-black tracking-tighter uppercase ${darkMode ? 'text-white' : 'text-slate-900'}`}>AI is Reading your Letter...</p>
          <p className="text-slate-500 font-bold mt-4 text-xl">Identifying legal grounds for dispute</p>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`mb-16 p-14 border-2 rounded-[60px] relative overflow-hidden transition-all duration-700 ${darkMode ? 'bg-[#030712]/80 border-white/10 shadow-[0_0_80px_-20px_rgba(239,68,68,0.15)]' : 'bg-danger/5 border-danger/10 shadow-3xl shadow-danger/5'}`}
        >
          <button onClick={() => setResult(null)} className="absolute top-10 right-14 text-danger hover:underline text-[11px] font-black uppercase tracking-[0.25em] transition-all hover:scale-105 active:scale-95">Upload another</button>
          <div className="flex items-center gap-4 mb-12 text-danger font-black text-2xl tracking-tighter uppercase">
            <Shield className="w-8 h-8" /> AI Vision Findings
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
            <div>
              <p className="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4">Rejection Reason</p>
              <p className="font-black text-4xl text-danger leading-[1.1] tracking-tighter">{result.reason}</p>
            </div>
            <div>
              <p className="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4">Dispute Strategy</p>
              <p className={`text-xl leading-relaxed font-bold ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>{result.summary}</p>
            </div>
          </div>
          <div className={`mt-12 pt-12 border-t ${darkMode ? 'border-white/5' : 'border-danger/10'}`}>
            <p className="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em] mb-6">Reference Clause to Quote</p>
            <div className={`p-10 rounded-[35px] font-mono text-lg font-bold border transition-all ${darkMode ? 'bg-white/[0.03] border-white/10 text-primary shadow-2xl' : 'bg-white border-danger/10 text-danger shadow-xl shadow-danger/5'}`}>
              &quot;{result.clause_to_check}&quot;
            </div>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-8">
          <h4 className="text-[11px] font-black uppercase text-slate-500 tracking-[0.3em]">Common Rejection Codes</h4>
          {[{ r: 'Non-disclosure', c: '4.1' }, { r: 'Exclusion', c: '4.2' }].map((item, i) => (
            <div key={i} className={`p-8 border-2 rounded-[35px] flex justify-between items-center transition-all group ${darkMode ? 'bg-white/[0.02] border-white/5 hover:border-danger/40 hover:bg-danger/5' : 'bg-white border-slate-50 shadow-sm hover:shadow-xl'}`}>
              <span className={`font-black text-lg uppercase tracking-widest ${darkMode ? 'text-slate-300 group-hover:text-white' : 'text-slate-600 group-hover:text-danger'}`}>{item.r}</span>
              <span className="text-[10px] bg-danger text-white px-4 py-2 rounded-full font-black tracking-[0.2em] shadow-lg shadow-danger/20">CODE {item.c}</span>
            </div>
          ))}
        </div>
        <div className="space-y-8">
          <h4 className="text-[11px] font-black uppercase text-slate-500 tracking-[0.3em]">Policy Evidence</h4>
          <div className={`p-10 border-2 rounded-[45px] transition-all duration-500 ${darkMode ? 'bg-secondary/10 border-secondary/20 shadow-2xl shadow-secondary/10' : 'bg-secondary/5 border-secondary/10 shadow-sm'}`}>
            <p className="font-black text-2xl text-secondary tracking-tighter uppercase mb-4">Waiting Period Match</p>
            <p className={`text-lg font-bold ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Policy covers this after 24 months. Current duration is 36 months.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function AIChatView({ data, darkMode }: { data: PolicyData, darkMode: boolean }) {
  const [q, setQ] = useState('');
  const [ans, setAns] = useState('');
  const [loading, setLoading] = useState(false);

  const ask = async () => {
    if (!q) return;
    setLoading(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: data.rawText, query: q }),
      });
      const resData = await res.json();
      setAns(resData.answer);
    } catch (e) { setAns('Error'); }
    finally { setLoading(false); }
  };

  return (
    <div className={`p-14 rounded-[60px] shadow-3xl border-2 transition-all duration-700 ${darkMode ? 'bg-[#030712]/60 border-white/5 backdrop-blur-3xl' : 'glass-card'}`}>
      <h3 className={`text-5xl font-black tracking-tighter flex items-center gap-6 mb-16 pb-16 border-b ${darkMode ? 'border-white/5' : 'border-slate-100'}`}>
        <div className="bg-primary/20 p-5 rounded-[30px] ring-1 ring-primary/30">
          <Activity className="text-primary w-10 h-10" />
        </div>
        Ask Policy AI
      </h3>
      <div className="flex flex-col md:flex-row gap-10 mb-16">
        <div className="relative flex-1">
          <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-primary w-8 h-8" />
          <input
            type="text"
            className={`w-full pl-20 pr-10 py-8 rounded-[35px] border-2 outline-none transition-all text-2xl font-black tracking-tight ${darkMode ? 'bg-white/5 border-white/10 text-white focus:border-primary placeholder:text-slate-600 shadow-2xl' : 'bg-slate-50 border-slate-100 focus:border-primary placeholder:text-slate-300'}`}
            placeholder="Ask anything about your policy..."
            value={q}
            onChange={e => setQ(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && ask()}
          />
        </div>
        <button
          onClick={ask}
          disabled={loading}
          className={`px-12 py-8 rounded-[35px] font-black uppercase tracking-[0.25em] shadow-3xl transition-all active:scale-95 relative overflow-hidden ${darkMode ? 'bg-primary text-white shadow-primary/30' : 'bg-slate-900 text-white hover:bg-primary shadow-slate-200'}`}
        >
          {loading ? (
            <div className="flex items-center gap-4">
              <Activity className="w-6 h-6 animate-spin" />
              <span>Thinking...</span>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Upload className="w-6 h-6 rotate-90" />
              <span>Ask AI</span>
            </div>
          )}
        </button>
      </div>
      {ans && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-14 border-2 rounded-[60px] shadow-3xl relative overflow-hidden transition-all duration-700 ${darkMode ? 'bg-primary/10 border-primary/20 shadow-primary/10' : 'bg-primary/5 border-primary/10 shadow-primary/5'}`}
        >
          <div className="flex items-center gap-4 mb-8 text-primary font-black text-2xl tracking-tighter uppercase">
            <Activity className="w-8 h-8" /> AI Analysis
          </div>
          <p className={`text-2xl leading-relaxed font-bold whitespace-pre-wrap ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>{ans}</p>
        </motion.div>
      )}
    </div>
  );
}
