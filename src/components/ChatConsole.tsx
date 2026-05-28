/**
 * ChatConsole.tsx - PHASE 1 FIXED VERSION
 * Fixes:
 * 1. addMessage 'ai' role crash fix
 * 2. Voice AI role bug fix
 * 3. recognition variable ref fix
 * 4. Mode buttons nesting fix
 * 5. speak() function fix
 * 6. handleKeyDown fix
 * 7. White theme bot
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Send, Bot, User, Sparkles, Copy, Check, Paperclip, X,
  Video, Image as ImageIcon, FileText, ExternalLink, Pencil,
  Download, Plus, Compass, Music, Camera, Play, Pause,
  Volume2, Sliders, Mic
} from 'lucide-react';
import { ChatMessage } from '../types';
import chatBgImage from '../assets/images/chatbot_bg_1779328490606_1779371216975.png';
import mughalsAiLogo from '../assets/images/mughals_ai_logo_1779611529830.png';
import ChatHistory, {
  SavedChat,
  SavedMessage,
  getAllChats,
  saveChat,
  deleteChat,
  deleteAllChats,
  generateChatTitle,
  createNewChat
} from './ChatHistory';

interface FileAttachment {
  name: string;
  size: string;
  sizeBytes: number;
  type: string;
  data: string;
  duration?: string;
}

// ============================================================
// AMBIENT SYNTH PLAYER - White theme version
// ============================================================
function AmbientSynthPlayer({ title }: { title: string; key?: any }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [cutoff, setCutoff] = useState(350);
  const [progress, setProgress] = useState(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const osc2Ref = useRef<OscillatorNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const timerRef = useRef<any>(null);

  useEffect(() => { return () => { stopSynth(); }; }, []);
  useEffect(() => { if (gainRef.current) gainRef.current.gain.value = volume * 0.25; }, [volume]);
  useEffect(() => { if (filterRef.current) filterRef.current.frequency.value = cutoff; }, [cutoff]);

  const startSynth = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const osc1 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(55, ctx.currentTime);
      oscRef.current = osc1;
      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(82.41, ctx.currentTime);
      osc2Ref.current = osc2;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoff, ctx.currentTime);
      filter.Q.setValueAtTime(2.0, ctx.currentTime);
      filterRef.current = filter;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume * 0.25, ctx.currentTime);
      gainRef.current = gain;
      const lfo = ctx.createOscillator();
      lfo.frequency.setValueAtTime(0.18, ctx.currentTime);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(120, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      osc1.connect(filter); osc2.connect(filter);
      filter.connect(gain); gain.connect(ctx.destination);
      osc1.start(); osc2.start(); lfo.start();
      setIsPlaying(true);
      timerRef.current = setInterval(() => {
        setProgress(p => p >= 100 ? 0 : p + 0.8);
      }, 100);
    } catch (e) { console.error('Audio Context startup failed:', e); }
  };

  const stopSynth = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (oscRef.current) { try { oscRef.current.stop(); } catch (e) {} oscRef.current = null; }
    if (osc2Ref.current) { try { osc2Ref.current.stop(); } catch (e) {} osc2Ref.current = null; }
    if (audioCtxRef.current) { audioCtxRef.current.close().catch(() => {}); audioCtxRef.current = null; }
    setIsPlaying(false);
  };

  const bars = Array.from({ length: 18 });

  return (
    <div className="my-3 p-4 bg-white border border-zinc-200 rounded-2xl shadow-sm select-none text-left">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => isPlaying ? stopSynth() : startSynth()}
          className={`size-11 rounded-full flex items-center justify-center cursor-pointer transition-all ${isPlaying ? 'bg-zinc-850 text-white shadow-lg active:scale-95' : 'bg-gray-100 border border-gray-200 text-zinc-700 hover:bg-gray-50'}`}>
          {isPlaying ? <Pause className="size-5" /> : <Play className="size-5 ml-0.5" />}
        </button>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-black flex items-center gap-1.5">
            <Music className="size-3 animate-pulse text-zinc-500" /> AI Soundtrack
          </div>
          <div className="text-xs font-bold text-gray-800 truncate mt-0.5">{title || 'Ambient Suite'}</div>
          <div className="relative h-1 bg-gray-200 rounded-full overflow-hidden mt-2">
            <div className="absolute left-0 top-0 h-full bg-gradient-to-r from-zinc-700 to-zinc-400 transition-all duration-100" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>
      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-4">
        <div className="flex items-center gap-0.5 h-6 w-24">
          {bars.map((_, i) => (
            <div key={i} className="w-1 rounded-full transition-all duration-150"
              style={{ height: isPlaying ? `${Math.max(15, Math.abs(Math.sin((progress * 0.4) + i)) * 100)}%` : '15%',
                backgroundColor: isPlaying ? `rgba(63,63,70,${0.4 + i / 30})` : 'rgba(209,213,219,0.6)' }} />
          ))}
        </div>
        <div className="flex items-center gap-2 flex-1">
          <Sliders className="size-3 text-gray-400" />
          <input type="range" min="100" max="1500" value={cutoff}
            onChange={(e) => setCutoff(Number(e.target.value))}
            className="w-16 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-zinc-800" />
          <Volume2 className="size-3 text-gray-400" />
          <input type="range" min="0" max="1" step="0.05" value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-12 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-zinc-800" />
        </div>
      </div>
    </div>
  );
}

// ============================================================
// MAIN CHAT CONSOLE
// ============================================================
export default function ChatConsole() {
  const [messages, setMessages] = useState<ChatMessage[]>([{
    id: 'welcome',
    role: 'model',
    text: "Welcome to Mughal's AI Studio.",
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [attachment, setAttachment] = useState<FileAttachment | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editVal, setEditVal] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [thinkingEnabled, setThinkingEnabled] = useState(false);
  const [searchEnabled, setSearchEnabled] = useState(false);
  const [currentMode, setCurrentMode] = useState<string>('friendly');
  const [isRecording, setIsRecording] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [historyRefreshTrigger, setHistoryRefreshTrigger] = useState(0);

  // Load last active chat on first mount
  useEffect(() => {
    const list = getAllChats();
    if (list.length > 0) {
      const lastChat = list[0];
      setActiveChatId(lastChat.id);
      setMessages(lastChat.messages.map(m => ({
        id: m.id,
        role: m.role as 'user' | 'model',
        text: m.text,
        timestamp: m.timestamp
      })));
    } else {
      const nChat = createNewChat();
      setActiveChatId(nChat.id);
      setMessages([{
        id: 'welcome',
        role: 'model',
        text: "Welcome to Mughal's AI Studio.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }
  }, []);

  // Sync to localStorage on message updates
  useEffect(() => {
    if (!activeChatId) return;
    const cleanMsgs = messages.filter(m => m.id !== 'welcome');
    if (cleanMsgs.length === 0) return;

    const existing = getAllChats().find(c => c.id === activeChatId);
    
    // Check if the current messages are already identical to saved messages
    const isIdentical = existing && 
      existing.messages.length === messages.length &&
      existing.messages.every((m, idx) => m.id === messages[idx].id && m.text === messages[idx].text);

    if (isIdentical) return;

    const savedMsgs: SavedMessage[] = messages.map(m => ({
      id: m.id || `${m.role}-${Date.now()}`,
      role: m.role,
      text: m.text || "",
      timestamp: m.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }));

    let title = existing?.title;
    if (!title || title === 'New Chat') {
      title = generateChatTitle(savedMsgs);
    }

    const chatData: SavedChat = {
      id: activeChatId,
      title,
      messages: savedMsgs,
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messageCount: savedMsgs.length
    };

    saveChat(chatData);
    setHistoryRefreshTrigger(prev => prev + 1);
  }, [messages, activeChatId]);

  const handleSelectChat = (chat: SavedChat) => {
    setActiveChatId(chat.id);
    setMessages(chat.messages.map(m => ({
      id: m.id,
      role: m.role as 'user' | 'model',
      text: m.text,
      timestamp: m.timestamp
    })));
  };

  const handleNewChat = () => {
    const nChat = createNewChat();
    setActiveChatId(nChat.id);
    setMessages([{
      id: 'welcome',
      role: 'model',
      text: "Welcome to Mughal's AI Studio.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }]);
  };

  const handleDeleteChat = (chatId: string) => {
    if (activeChatId === chatId) {
      const remaining = getAllChats().filter(c => c.id !== chatId);
      if (remaining.length > 0) {
        handleSelectChat(remaining[0]);
      } else {
        handleNewChat();
      }
    } else {
      setHistoryRefreshTrigger(prev => prev + 1);
    }
  };

  // FIX #3 — recognition ab ref mein hai, let variable nahi
  const voiceRecognitionRef = useRef<any>(null);
  const [voiceAIActive, setVoiceAIActive] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<any>(null);
  const recordingDurationRef = useRef<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try { mediaRecorderRef.current.stop(); } catch (e) {}
      }
    };
  }, []);

  // FIX #5 — speak() corrected — text directly constructor mein
  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = 'en-US';
    speech.rate = 1;
    speech.pitch = 1;
    speech.volume = 1;
    window.speechSynthesis.speak(speech);
  };

  // SmartAI — expanded keyword responses
  const smartAI = async (message: string): Promise<string> => {
    const msg = message.toLowerCase().trim();
    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey') || msg.includes('salam'))
      return "👋 Hello bro! Main Mughal AI Studio hoon. Kya help chahiye?";
    if (msg.includes('coding') || msg.includes('programming') || msg.includes('code'))
      return "💻 Haan bro! Coding sikhao:\n\nHTML → CSS → JavaScript → React → Node.js";
    if (msg.includes('html'))
      return "🌐 HTML website structure ke liye:\n\n<html>\n<body>\n<h1>Hello World</h1>\n</body>\n</html>";
    if (msg.includes('css'))
      return "🎨 CSS design ke liye:\n\nbody { color: red; font-size: 16px; }";
    if (msg.includes('javascript') || msg.includes(' js '))
      return "⚡ JavaScript dynamic behavior ke liye:\n\nconsole.log('Hello World');";
    if (msg.includes('react'))
      return "⚛️ React modern UI library hai:\n\nconst App = () => <h1>Hello</h1>;";
    if (msg.includes('python'))
      return "🐍 Python versatile language hai:\n\nprint('Hello World')";
    if (msg.includes('name') || msg.includes('kaun') || msg.includes('who are you'))
      return "🤖 Main hoon Mughal AI Studio!\n\nBuilt by: Muhammad Zeshan\nPowered by: Arslan Mughal";
    if (msg.includes('thanks') || msg.includes('shukriya') || msg.includes('thank you'))
      return "😊 Khushi hui bro! Koi bhi sawaal poocho!";
    return `🤖 Samajh gaya bro! "${message}" ke baare mein aur detail dein taake better jawab doon.`;
  };

  // Sentiment detection helper
  const getClientSentimentEmojis = (text: string): string => {
    if (!text) return "";
    const lower = text.toLowerCase().trim();
    if (/\b(sad|parayshan|udaas|pareshan|pareshani|rona|ronay|hurt|cry|pain|ro raha|ro rahi|broken|alone|akela|tension|dil toot|depress|sadness|grief|grieved|bad|unhappy|disappoint|sorrow|rula|soch|beemar|sick|fever|sorry|apology)\b/.test(lower) || lower.includes("dil toot") || lower.includes("udaas") || lower.includes("parayshan") || lower.includes("pareshan") || lower.includes("udasi") || lower.includes("ronay") || lower.includes("tension")) {
      return "😢 😭 💔 🥺";
    }
    if (/\b(love|pyar|pyaar|mohabbat|dil|heart|kiss|sweet|like you|adore|lovely|beloved|friend|habibi|jaan|sweetheart)\b/.test(lower) || lower.includes("pyar") || lower.includes("pyaar") || lower.includes("dil")) {
      return "💖 ❤️ 😍 🥰";
    }
    if (/\b(happy|khush|smile|acha|achi|mazah|great|awesome|good|party|win|won|shabash|mubarak|excited|joy|glad|nice|superb|well done|haha|lol)\b/.test(lower) || lower.includes("mubarak") || lower.includes("khush") || lower.includes("shabash")) {
      return "😄 😊 🎉 🚀 ✨";
    }
    if (/\b(angry|gussa|hate|irritate|stupid|fight|pagal|bakwas|worst|mad|annoy|bloody|shut up|nonsense|fool|idiot)\b/.test(lower) || lower.includes("gussa") || lower.includes("pagal")) {
      return "😡 🤬 😠";
    }
    if (/\b(tired|sleep|thak|lazy|neend|sona|sleepy|chill|relaxed|rest|exhausted)\b/.test(lower) || lower.includes("neend") || lower.includes("thak")) {
      return "😴 💤 🥱";
    }
    if (/\b(wow|omg|shock|really|sach|amazing|incredible|unbelievable|magic|shocking)\b/.test(lower) || lower.includes("sach")) {
      return "😮 🤯 💥";
    }
    return "";
  };

  const appendSentiment = (text: string, userPrompt: string): string => {
    if (!text) return "";
    if (text.startsWith("✅") && text.endsWith("ACTIVATED")) return text;
    const sentiment = getClientSentimentEmojis(userPrompt);
    if (!sentiment) return text;
    const firstEmoji = sentiment.split(" ")[0];
    if (text.includes(firstEmoji)) return text;
    return `${sentiment}\n\n${text}`;
  };

  // FIX #1 — addMessage: 'ai' | 'user' | 'model' sab accept karta hai, internally 'model' map hoga
  const addMessage = (text: string, role: 'user' | 'model' | 'ai') => {
    const mappedRole: 'user' | 'model' = role === 'ai' ? 'model' : role;
    setMessages(prev => {
      let processedText = text;
      if (mappedRole === 'model') {
        const userMsgs = prev.filter(m => m.role === 'user');
        const lastUserText = userMsgs[userMsgs.length - 1]?.text || "";
        processedText = appendSentiment(text, lastUserText);
      }
      return [...prev, {
        id: `${mappedRole}-${Date.now()}-${Math.random()}`,
        role: mappedRole,
        text: processedText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }];
    });
  };

  // FIX #2 — startVoiceAI: 'ai' ki jagah 'model' use ho raha hai
  // FIX #3 — recognition ab voiceRecognitionRef mein store ho raha hai
  const startVoiceAI = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice AI Chrome mein kaam karta hai. Chrome use karein.');
      return;
    }
    if (voiceAIActive) {
      if (voiceRecognitionRef.current) voiceRecognitionRef.current.abort();
      window.speechSynthesis.cancel();
      setVoiceAIActive(false);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      // FIX #3: let recognition ki jagah ref use karo
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setVoiceAIActive(true);
        // FIX #2: 'ai' ki jagah 'model' pass karo
        addMessage('🎤 Listening... Bolo bro!', 'model');
      };

      recognition.onresult = async (event: any) => {
        const transcript = event.results[0][0].transcript;
        // FIX #2: user message correctly 'user' role ke saath
        addMessage(`🎤 ${transcript}`, 'user');
        setLoading(true);
        const reply = await smartAI(transcript);
        setLoading(false);
        // FIX #2: AI reply 'model' role ke saath — 'ai' nahi
        addMessage(reply, 'model');
        speak(reply);
      };

      recognition.onerror = (event: any) => {
        console.error('Voice recognition error:', event.error);
        addMessage('❌ Voice recognition failed. Dobara try karein.', 'model');
        setVoiceAIActive(false);
      };

      recognition.onend = () => {
        setVoiceAIActive(false);
      };

      // FIX #3: ref mein store karo
      voiceRecognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Voice AI start failed:', err);
      addMessage('❌ Voice AI start nahi ho saka.', 'model');
      setVoiceAIActive(false);
    }
  };

  const handleModeSelection = (mode: string) => {
    setCurrentMode(mode);
    setMessages(prev => [...prev, {
      id: `mode-${Date.now()}`,
      role: 'model',
      text: `✅ ${mode.toUpperCase()} MODE ACTIVATED`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }]);
  };

  const toggleRecording = async () => {
    setVoiceError(null);
    if (isRecording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try { mediaRecorderRef.current.stop(); } catch (e) {}
      }
      setIsRecording(false);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      return;
    }
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setVoiceError('Audio recording not supported.');
        setTimeout(() => setVoiceError(null), 4000);
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = (e) => { if (e.data?.size > 0) audioChunksRef.current.push(e.data); };
      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result as string;
          const totalSecs = recordingDurationRef.current;
          const duration = `${Math.floor(totalSecs / 60)}:${(totalSecs % 60).toString().padStart(2, '0')}`;
          setAttachment({
            name: `voice_note_${Date.now()}.webm`,
            size: `${(blob.size / 1024).toFixed(1)} KB`,
            sizeBytes: blob.size, type: 'audio/webm', data: base64, duration
          });
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
      };
      mediaRecorderRef.current = mediaRecorder;
      recordingDurationRef.current = 0;
      setRecordingSeconds(0);
      mediaRecorder.start(200);
      setIsRecording(true);
      timerIntervalRef.current = setInterval(() => {
        recordingDurationRef.current += 1;
        setRecordingSeconds(recordingDurationRef.current);
      }, 1000);
    } catch (err: any) {
      if (err?.name === 'NotAllowedError') setVoiceError('Mic permission denied.');
      else setVoiceError('Could not start recording.');
      setIsRecording(false);
      setTimeout(() => setVoiceError(null), 4000);
    }
  };

  const analyzeImage = async (file: File) => {
    addMessage(`🧠 Image analysis shuru: ${file.name}`, 'model');
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64 = reader.result as string;
        const response = await fetch('/api/analyze-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: base64, userPrompt: `Analyze this image: ${file.name}` })
        });
        const data = await response.json();
        if (data.success && data.result) addMessage(data.result, 'model');
        else addMessage(`❌ Image analysis failed: ${data.error || 'Unknown error'}`, 'model');
      } catch (err: any) {
        // Fallback to local Tesseract
        try {
          const Tesseract = (window as any).Tesseract;
          if (Tesseract) {
            const img = new Image();
            img.src = URL.createObjectURL(file);
            img.onload = async () => {
              const result = await Tesseract.recognize(img, 'eng');
              const text = result?.data?.text || 'No text detected.';
              addMessage(`✅ Image Analysis Complete\n\nExtracted Text:\n${text}`, 'model');
              URL.revokeObjectURL(img.src);
            };
          } else {
            addMessage(`✅ Image uploaded: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`, 'model');
          }
        } catch (e) {
          addMessage(`✅ Image uploaded: ${file.name}`, 'model');
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const analyzePDF = async (file: File) => {
    addMessage('📄 PDF analysis shuru ho raha hai...', 'model');
    const reader = new FileReader();
    reader.onload = async function () {
      try {
        const typedarray = new Uint8Array(this.result as ArrayBuffer);
        let fullText = '';
        const pdfjsLib = (window as any).pdfjsLib;
        if (pdfjsLib) {
          if (!pdfjsLib.GlobalWorkerOptions.workerSrc)
            pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
          const pdf = await pdfjsLib.getDocument(typedarray).promise;
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();
            fullText += content.items.map((item: any) => item.str).join(' ');
          }
        }
        addMessage(`🧠 PDF Complete\n\nExtracted:\n${fullText.slice(0, 500) || 'No text found.'}`, 'model');
      } catch (err: any) {
        addMessage(`📄 PDF: ${file.name}\nSize: ${(file.size / 1024).toFixed(1)} KB`, 'model');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      addMessage(`📁 Uploaded: ${file.name}`, 'user');
      if (file.type.startsWith('image/')) await analyzeImage(file);
      else if (file.type === 'application/pdf') await analyzePDF(file);
      else if (file.type.startsWith('video/')) addMessage(`🎥 Video: ${file.name} — Veo 3 studio mein bhejo processing ke liye.`, 'model');
      else addMessage(`📁 File ready: ${file.name}`, 'model');
    }
    const first = files[0];
    const sizeStr = first.size < 1048576 ? `${Math.round(first.size / 1024)} KB` : `${(first.size / 1048576).toFixed(1)} MB`;
    if (first.size <= 15 * 1024 * 1024) {
      const r = new FileReader();
      r.onload = (ev) => setAttachment({ name: first.name, size: sizeStr, sizeBytes: first.size, type: first.type || 'application/octet-stream', data: ev.target?.result as string });
      r.readAsDataURL(first);
    } else {
      setAttachment({ name: first.name, size: sizeStr, sizeBytes: first.size, type: first.type || 'application/octet-stream', data: '' });
    }
  };

  // FIX #6 — handleKeyDown properly typed for both input and textarea
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(e as any);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && !attachment) || loading) return;

    let displayPrompt = input;
    if (attachment && !input.trim()) {
      displayPrompt = attachment.type.includes('audio')
        ? 'Listen to this voice message and reply.'
        : `Analyze this file: ${attachment.name}`;
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: displayPrompt,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachment: attachment ? { name: attachment.name, size: attachment.size, type: attachment.type, data: attachment.data, duration: attachment.duration } : undefined
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    const activeAttachment = attachment;
    setAttachment(null);
    if (fileInputRef.current) fileInputRef.current.value = '';

    try {
      // URL detection
      const urlMatches = displayPrompt.match(/(https?:\/\/[^\s]+)/gi);
      if (urlMatches && (displayPrompt.toLowerCase().includes('analyze') || displayPrompt.toLowerCase().includes('website') || displayPrompt.toLowerCase().includes('link') || displayPrompt.trim() === urlMatches[0])) {
        addMessage(`🌐 Website crawl: ${urlMatches[0]}...`, 'model');
        const res = await fetch('/api/analyze-link', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: urlMatches[0] }) });
        const data = await res.json();
        const replyText = data.success ? data.result : `❌ Failed: ${data.error}`;
        const processedLinkText = appendSentiment(replyText, displayPrompt);
        setMessages(prev => [...prev, { id: `ai-link-${Date.now()}`, role: 'model', text: processedLinkText, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
        setLoading(false);
        return;
      }

      const messagesToSend = [...messages, userMsg].filter(m => m.id !== 'welcome');
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messagesToSend.map(({ role, text }) => ({ role, text })),
          thinkingEnabled, searchEnabled, currentMode,
          fileAttachment: activeAttachment ? { name: activeAttachment.name, size: activeAttachment.size, sizeBytes: activeAttachment.sizeBytes, type: activeAttachment.type, data: activeAttachment.data, duration: activeAttachment.duration } : undefined
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Server error');
      const processedChatText = appendSentiment(data.text, displayPrompt);
      setMessages(prev => [...prev, { id: `ai-${Date.now()}`, role: 'model', text: processedChatText, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    } catch (err: any) {
      setMessages(prev => [...prev, { id: `error-${Date.now()}`, role: 'model', text: `⚠️ Error: ${err.message || 'Server se connect nahi ho saka.'}`, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    } finally {
      setLoading(false);
    }
  };

  const startEditing = (id: string, text: string) => { setEditingId(id); setEditVal(text); };

  const handleSaveEdit = async (id: string) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, text: editVal } : m));
    setEditingId(null);
    const updated = messages.map(m => m.id === id ? { ...m, text: editVal } : m);
    const idx = updated.findIndex(m => m.id === id);
    if (idx === -1) return;
    const keep = updated.slice(0, idx + 1);
    setMessages(keep);
    setLoading(true);
    try {
      const response = await fetch('/api/chat', {
         method: 'POST', headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ messages: keep.filter(m => m.id !== 'welcome').map(({ role, text }) => ({ role, text })), thinkingEnabled, searchEnabled, currentMode })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      const processedEditText = appendSentiment(data.text, editVal);
      setMessages(prev => [...prev, { id: `ai-${Date.now()}`, role: 'model', text: processedEditText, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    } catch (err: any) {
      setMessages(prev => [...prev, { id: `err-${Date.now()}`, role: 'model', text: `⚠️ Edit failed: ${err.message}`, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    } finally { setLoading(false); }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const download16K = async (imageUrl: string, name: string) => {
    try {
      const res = await fetch(imageUrl);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `${name.replace(/[^a-z0-9]/gi, '_')}_mughal_ai.jpg`;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch { window.open(imageUrl, '_blank'); }
  };

  const formatText = (text: string) => {
    const cleanText = text.replace(/<details class=['"]c-thought[^'"]*['"]>[\s\S]*?<\/details>/g, '').trim();
    return cleanText.split('\n').map((line, i) => {
      const imgMatch = line.match(/!\[(.*?)\]\((.*?)\)/);
      if (imgMatch) {
        return (
          <div key={i} className="my-3 p-2 bg-gray-50 rounded-xl border border-gray-200 justify-start items-start">
            <a href={imgMatch[2]} target="_blank" rel="noopener noreferrer" className="block relative group overflow-hidden rounded-lg">
              <img src={imgMatch[2]} alt={imgMatch[1]} referrerPolicy="no-referrer"
                onError={(e) => { const t = e.target as HTMLImageElement; if (!t.src.includes('picsum')) t.src = `https://picsum.photos/800/450?sig=${Math.random()}`; }}
                className="w-full h-auto max-h-72 object-cover rounded-lg transition-transform group-hover:scale-[1.02]" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-mono gap-1">
                <span>Open</span><ExternalLink className="size-3" />
              </div>
            </a>
            <button type="button" onClick={() => download16K(imgMatch[2], imgMatch[1])}
              className="w-full mt-2 py-1.5 bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-bold text-[10px] tracking-widest uppercase rounded-lg flex items-center justify-center gap-1.5 cursor-pointer">
              <Download className="size-3" /><span>Download Image</span>
            </button>
          </div>
        );
      }
      const musicMatch = line.match(/\[Music \((.*?)\)\]/);
      if (musicMatch) return <AmbientSynthPlayer key={i} title={musicMatch[1]} />;
      if (line.startsWith('`') && line.endsWith('`') && line.length > 2)
        return <code key={i} className="block bg-gray-100 border border-gray-200 text-teal-700 font-mono text-xs p-2 rounded-md my-1 select-all">{line.replace(/`/g, '')}</code>;
      const isList = line.startsWith('- ') || line.startsWith('* ');
      const clean = isList ? line.substring(2) : line;
      const parts = clean.split(/\*\*([\s\S]*?)\*\*/g).map((p, pi) =>
        pi % 2 === 1 ? <strong key={pi} className="font-extrabold text-black font-['Agency_FB',_sans-serif]">{p}</strong> : p
      );
      if (isList) return <li key={i} className="ml-6 list-disc text-lg text-black font-bold py-1 leading-normal font-['Agency_FB',_sans-serif] tracking-wider">{parts}</li>;
      return <div key={i} className="py-0.5"><p className="text-lg text-black font-bold leading-normal whitespace-pre-wrap font-['Agency_FB',_sans-serif] tracking-wider min-h-[1.5rem] break-words">{parts}</p></div>;
    });
  };

  const modeList = [
    { id: 'friendly', name: 'Friendly', emoji: '😄' },
    { id: 'expert', name: 'Expert', emoji: '🧠' },
    { id: 'funny', name: 'Funny', emoji: '😂' },
    { id: 'hacker', name: 'Hacker', emoji: '💻' },
    { id: 'teacher', name: 'Teacher', emoji: '📚' },
  ];

  const menuItems = [
    { label: 'Add files & photos', sub: 'Images, PDFs, videos', icon: <Paperclip className="size-3.5" />, action: () => { fileInputRef.current?.click(); setShowMenu(false); } },
    { label: 'Create image', sub: 'Generate AI visuals', icon: <ImageIcon className="size-3.5" />, action: () => { setInput('create image: '); setShowMenu(false); } },
    { label: 'Create video', sub: 'Veo 3 video studio', icon: <Video className="size-3.5" />, action: () => { window.dispatchEvent(new CustomEvent('switch-tab', { detail: 'video' })); setShowMenu(false); } },
    { label: 'Create music', sub: 'AI soundtrack synthesis', icon: <Music className="size-3.5" />, action: () => { setInput('create music: '); setShowMenu(false); } },
    { label: 'Camera settings', sub: 'Director camera motions', icon: <Camera className="size-3.5" />, action: () => { window.dispatchEvent(new CustomEvent('switch-tab', { detail: 'video' })); setShowMenu(false); } },
    { label: 'Canvas editor', sub: 'Image edit panel', icon: <FileText className="size-3.5" />, action: () => { window.dispatchEvent(new CustomEvent('switch-tab', { detail: 'edit' })); setShowMenu(false); } },
  ];

  return (
    <div className="flex flex-row h-full rounded-xl overflow-hidden relative border border-gray-200 shadow-xl bg-white w-full">
      <ChatHistory
        currentChatId={activeChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
        refreshTrigger={historyRefreshTrigger}
      />
      
      <div className="flex-1 flex flex-col h-full relative overflow-hidden bg-white">
        {/* Background - very subtle */}
        <div className="absolute inset-0 z-0 opacity-[0.03] bg-cover bg-center pointer-events-none" style={{ backgroundImage: `url(${chatBgImage})` }} />
        <div className="absolute inset-0 bg-white/98 z-0 pointer-events-none" />

        <div className="relative z-10 flex flex-col h-full">

        {/* ====== HEADER ====== */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-white shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="size-10 rounded-xl overflow-hidden flex items-center justify-center border border-teal-500/50 bg-black shadow-lg">
              <img src={mughalsAiLogo} alt="Mughal's AI Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div>
              <h2 className="font-display font-bold text-sm flex items-center gap-2 uppercase tracking-wide text-gray-900">
                Mughal AI Studio
                <span className="text-[10px] text-white gaming-rgb-bg px-1.5 py-0.5 rounded font-mono font-bold">PRO</span>
              </h2>
              <p className="text-[11px] text-gray-400 font-mono tracking-wider">POWERED BY ARSLAN MUGHAL</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {voiceAIActive && (
              <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-purple-600 bg-purple-50 border border-purple-200 px-2.5 py-1 rounded-full animate-pulse">
                <span className="size-1.5 rounded-full bg-purple-500 animate-ping inline-block" />VOICE ON
              </div>
            )}
            <div className="flex items-center gap-1.5 text-xs text-gray-500 font-mono font-semibold">
              <span className="size-2 rounded-full bg-emerald-400 animate-pulse" />ONLINE
            </div>
          </div>
        </div>

        {/* ====== MESSAGES ====== */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-gray-50/30 relative chat-scroll-container">
          
          {/* Majestic Centered RGB Watermark Overlay */}
          {messages.filter(m => m.id !== 'welcome').length === 0 && (
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex flex-col items-center justify-center p-6 text-center select-none pointer-events-none z-0">
              <h1 className="gaming-rgb-text text-4xl sm:text-5xl md:text-6xl font-extrabold uppercase tracking-widest font-['Agency_FB',_sans-serif] animate-pulse drop-shadow-md select-none">
                Welcome to Mughal's AI Studio.
              </h1>
            </div>
          )}

          {messages.map((msg) => {
            const isWelcome = msg.id === 'welcome';
            const isUser = msg.role === 'user';
            
            // Bypass rendering the welcome bubble card to keep the page clean and only show our big watermark
            if (isWelcome) return null;

            return (
              <div key={msg.id} className={`flex gap-3 max-w-[88%] ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'} relative z-10`}>
                <div className={`mt-0.5 size-8 rounded-full overflow-hidden flex items-center justify-center shrink-0 shadow-md ${isUser ? 'bg-black text-white' : 'border border-teal-500 bg-black'}`}>
                  {isUser ? (
                    <User className="size-3.5" />
                  ) : (
                    <img src={mughalsAiLogo} alt="Mughal's AI" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  )}
                </div>
                <div className="flex flex-col gap-1">
                  <div className={`relative group select-text ${isUser ? 'bg-gray-100 border border-gray-200 shadow-sm rounded-2xl rounded-tr-sm px-4 py-3 text-black font-extrabold font-[\'Agency_FB\',_sans-serif] text-left overflow-visible' : 'bg-sky-50 border border-sky-200 shadow-sm rounded-2xl rounded-tl-sm px-4 py-3 text-black font-bold font-[\'Agency_FB\',_sans-serif] overflow-visible'}`}>
                    {editingId === msg.id ? (
                      <div className="flex flex-col gap-2 min-w-[240px]">
                        <textarea value={editVal} onChange={(e) => setEditVal(e.target.value)}
                          className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 text-base text-black font-bold font-['Agency_FB',_sans-serif] focus:outline-none focus:ring-1 focus:ring-purple-400 min-h-[60px]" />
                        <div className="flex gap-2 justify-end">
                          <button type="button" onClick={() => editingId && setEditingId(null)} className="px-2.5 py-1 text-[10px] bg-white border border-gray-200 text-gray-600 rounded-md font-mono cursor-pointer">Cancel</button>
                          <button type="button" onClick={() => handleSaveEdit(msg.id)} className="px-2.5 py-1 text-[10px] bg-purple-600 text-white rounded-md font-mono cursor-pointer font-bold flex items-center gap-1">Save <Sparkles className="size-3" /></button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {msg.text && <div className="space-y-1.5">{formatText(msg.text)}</div>}
                        {msg.attachment && (
                          <div className="mt-2.5 p-[2px] rounded-xl gaming-rgb-border overflow-hidden max-w-[260px]">
                            <div className="bg-white p-1 rounded-xl">
                              {msg.attachment.type.includes('image') ? (
                                <img src={msg.attachment.data} alt={msg.attachment.name} className="w-full max-h-48 object-cover rounded-lg" />
                              ) : msg.attachment.type.includes('audio') ? (
                                <div className="p-2 bg-gray-50 rounded-lg">
                                  <div className="flex items-center gap-2 mb-2">
                                    <Mic className="size-4 text-red-400 animate-pulse" />
                                    <span className="text-[10px] font-mono text-red-400 font-black">VOICE NOTE</span>
                                    <span className="text-[9px] text-gray-400 ml-auto font-mono">{msg.attachment.duration || '0:00'}</span>
                                  </div>
                                  <audio src={msg.attachment.data} controls className="w-full h-8 rounded-md" />
                                </div>
                              ) : (
                                <div className="flex items-center gap-2 px-2 py-1">
                                  <FileText className="size-4 text-purple-400" />
                                  <span className="text-[10px] font-mono text-gray-600 truncate max-w-[140px]">{msg.attachment.name}</span>
                                  <span className="text-[9px] text-gray-400 ml-auto">{msg.attachment.size}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                        {!isUser && (
                          <button onClick={() => copyToClipboard(msg.text, msg.id)}
                            className="absolute bottom-2 right-2 text-gray-400 hover:text-gray-700 opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-white rounded border border-gray-200 shadow-sm ml-2">
                            {copiedId === msg.id ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
                          </button>
                        )}
                        {isUser && (
                          <div className="absolute bottom-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                            <button type="button" onClick={() => copyToClipboard(msg.text, msg.id)} className="p-1.5 bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-700 cursor-pointer rounded shadow-sm">
                              {copiedId === msg.id ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
                            </button>
                            <button type="button" onClick={() => startEditing(msg.id, msg.text)} className="p-1.5 bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-700 cursor-pointer rounded shadow-sm">
                              <Pencil className="size-3" />
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                  <span className={`text-[10px] text-gray-400 font-mono px-1 ${isUser ? 'text-right' : 'text-left'}`}>{msg.timestamp}</span>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-3 mr-auto max-w-[85%] relative z-10">
              <div className="mt-0.5 size-8 rounded-full flex items-center justify-center shrink-0 gaming-rgb-bg text-white shadow-md">
                <Sparkles className="size-3.5 animate-spin" />
              </div>
              <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-white border border-gray-200 shadow-sm flex items-center gap-2">
                <span className="size-2 rounded-full bg-black animate-bounce shrink-0" style={{ animationDelay: '0ms' }} />
                <span className="size-2 rounded-full bg-black animate-bounce shrink-0" style={{ animationDelay: '150ms' }} />
                <span className="size-2 rounded-full bg-black animate-bounce shrink-0" style={{ animationDelay: '300ms' }} />
                <span className="text-lg text-black font-extrabold font-['Agency_FB',_sans-serif] tracking-widest uppercase ml-2 animate-pulse">PROCESSING...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* ====== ATTACHMENT PREVIEW ====== */}
        {attachment && (
          <div className="px-5 py-3 bg-white border-t border-gray-100 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gray-100 text-gray-600 rounded-lg border border-gray-200">
                {attachment.type.includes('video') ? <Video className="size-4" />
                  : attachment.type.includes('image') ? <ImageIcon className="size-4" />
                  : attachment.type.includes('audio') ? <Mic className="size-4 text-red-500" />
                  : <FileText className="size-4" />}
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-800 truncate max-w-[200px]">{attachment.name}</p>
                <p className="text-[10px] text-gray-400 font-mono">{attachment.size} • {attachment.type.split('/')[1]?.toUpperCase()}</p>
              </div>
            </div>
            <button type="button" onClick={() => { setAttachment(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
              className="p-1 px-2.5 bg-white border border-gray-200 hover:border-red-200 text-red-400 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer shadow-sm">
              <X className="size-3.5" /><span>Discard</span>
            </button>
          </div>
        )}

        {/* ====== INPUT TRAY ====== */}
        <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-100">

          {/* Status indicators */}
          {(thinkingEnabled || searchEnabled || isRecording || !!voiceError) && (
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              {thinkingEnabled && <div className="text-[9px] font-mono font-black text-purple-500 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200 flex items-center gap-1"><Sparkles className="size-2.5 animate-pulse" />THINKING</div>}
              {searchEnabled && <div className="text-[9px] font-mono font-black text-teal-500 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200 flex items-center gap-1"><Compass className="size-2.5 animate-pulse" />WEB SEARCH</div>}
              {isRecording && <div className="text-[9px] font-mono font-black text-red-500 bg-red-50 px-2 py-0.5 rounded-full border border-red-200 flex items-center gap-1.5 animate-pulse"><span className="size-1.5 rounded-full bg-red-500 animate-ping" />REC {Math.floor(recordingSeconds / 60)}:{(recordingSeconds % 60).toString().padStart(2, '0')}</div>}
              {voiceError && <div className="text-[9px] font-mono text-amber-500 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">{voiceError}</div>}
            </div>
          )}

          {/* Mode choice array */}
          <div className="flex flex-wrap gap-1.5 mb-3 items-center">
            <span className="text-[10px] font-mono text-gray-400 uppercase font-black flex items-center gap-1 mr-1">
              <Sparkles className="size-3 text-purple-400 animate-pulse" /> Mode:
            </span>
            {modeList.map(m => (
              <button key={m.id} type="button" onClick={() => handleModeSelection(m.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${currentMode === m.id ? 'bg-purple-100 border-purple-300 text-purple-800 font-bold shadow-sm scale-[1.02]' : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300 hover:text-gray-700 shadow-sm'}`}>
                <span>{m.emoji}</span><span>{m.name}</span>
                {currentMode === m.id && <span className="size-1.5 rounded-full bg-purple-500 animate-pulse" />}
              </button>
            ))}
          </div>

          {/* Input controls box */}
          <div className="flex items-center gap-2">
            <div className="relative shrink-0">
              <button type="button" onClick={() => setShowMenu(p => !p)}
                className={`p-3 rounded-xl border transition-all flex items-center justify-center cursor-pointer ${showMenu ? 'bg-purple-100 border-purple-300 text-purple-600 shadow-md' : 'bg-white hover:bg-gray-50 border-gray-200 text-gray-500 hover:text-purple-500 shadow-sm'}`}>
                <Plus className={`size-4.5 transition-transform duration-300 ${showMenu ? 'rotate-45' : ''}`} />
              </button>

              {showMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                  <div className="absolute bottom-full mb-3 left-0 w-64 bg-white border border-gray-200 shadow-2xl rounded-2xl p-2 z-50 flex flex-col gap-0.5">
                    <div className="px-3 py-2 border-b border-gray-100 flex items-center justify-between">
                      <span className="text-[10px] font-mono text-gray-400 uppercase font-black">AI Creator Hub</span>
                      <span className="text-[9px] bg-teal-50 text-teal-600 border border-teal-200 px-1.5 py-0.5 rounded font-mono">v1.0</span>
                    </div>
                    {menuItems.map((item, i) => (
                      <button key={i} type="button" onClick={item.action}
                        className="w-full text-left px-2.5 py-2 hover:bg-gray-50 text-xs text-gray-600 rounded-xl transition-all flex items-center gap-3 cursor-pointer group">
                        <div className="size-7 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 group-hover:text-purple-500 transition-colors">{item.icon}</div>
                        <div>
                          <div className="font-bold text-gray-800 text-xs">{item.label}</div>
                          <div className="text-[9px] text-gray-400">{item.sub}</div>
                        </div>
                      </button>
                    ))}
                    <div className="h-px bg-gray-100 my-1 mx-2" />
                    <div className="w-full text-left px-2.5 py-2 hover:bg-gray-50 text-xs text-gray-600 rounded-xl flex items-center justify-between cursor-pointer" onClick={() => setSearchEnabled(p => !p)}>
                      <div className="flex items-center gap-3">
                        <div className={`size-7 rounded-lg flex items-center justify-center border transition-colors ${searchEnabled ? 'border-teal-200 bg-teal-50 text-teal-500' : 'bg-gray-50 border-gray-100 text-gray-400'}`}><Compass className="size-3.5" /></div>
                        <div><div className="font-bold text-gray-800 text-xs">Web search {searchEnabled && <span className="size-1.5 rounded-full bg-teal-500 inline-block ml-1" />}</div><div className="text-[9px] text-gray-400">Live web data</div></div>
                      </div>
                      <div className="relative">
                        <div className={`w-8 h-4 rounded-full transition-colors ${searchEnabled ? 'bg-teal-400' : 'bg-gray-200'}`} />
                        <div className={`absolute top-0.5 size-3 rounded-full bg-white shadow transition-all ${searchEnabled ? 'right-0.5' : 'left-0.5'}`} />
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            <input type="file" ref={fileInputRef} onChange={handleFileChange} multiple accept=".png,.jpg,.jpeg,.pdf,.txt,.mp4,.mp3,.doc,.docx" className="hidden" />

            <textarea value={input} onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={attachment ? 'Type instructions for file...' : 'Ask Mughal AI Studio...'}
              rows={4}
              className="flex-1 bg-gray-50 border border-gray-200 text-black placeholder-gray-400 rounded-xl px-4 py-3 text-lg focus:outline-none focus:border-purple-300 focus:bg-white focus:shadow-sm transition-all font-bold font-['Agency_FB',_sans-serif] tracking-wider disabled:opacity-50 disabled:cursor-not-allowed resize-y min-h-[120px] max-h-[400px] overflow-y-auto custom-scrollbar"
              disabled={loading} />

            {/* Voice note recording */}
            <button type="button" onClick={toggleRecording} disabled={loading}
              className={`p-3.5 rounded-xl border transition-all flex items-center justify-center cursor-pointer ${isRecording ? 'bg-red-100 border-red-300 text-red-500 animate-pulse scale-[1.03] shadow-md' : 'bg-white hover:bg-gray-50 border-gray-200 text-gray-500 hover:text-red-400 shadow-sm'}`}
              title={isRecording ? 'Recording — click to stop' : 'Record voice note'}>
              <Mic className="size-4" />
            </button>

            {/* Voice AI */}
            <button type="button" onClick={startVoiceAI} disabled={loading}
              className={`px-4 py-3.5 rounded-xl border transition-all flex items-center gap-1.5 cursor-pointer font-bold text-xs select-none shadow-sm ${voiceAIActive ? 'gaming-rgb-bg border-transparent text-white animate-pulse scale-[1.03] shadow-lg' : 'bg-white hover:bg-purple-50 border-purple-200 text-purple-600 hover:scale-[1.02] active:scale-95'}`}
              title={voiceAIActive ? 'Voice AI active — click to stop' : 'Chat with Voice AI'}>
              <Sparkles className={`size-3 ${voiceAIActive ? 'animate-spin' : ''}`} />
              <span>Voice AI</span>
            </button>

            {/* Send */}
            <button type="submit" disabled={(!input.trim() && !attachment) || loading}
              className="relative shrink-0 gaming-rgb-bg disabled:bg-none disabled:bg-gray-200 font-bold text-white px-4 py-3.5 rounded-xl transition-transform flex items-center gap-1.5 text-xs shadow-lg cursor-pointer disabled:cursor-not-allowed hover:scale-[1.02] active:scale-95 disabled:text-gray-400">
              <span className="relative z-10">Send</span>
              <Send className="relative z-10 size-3" />
            </button>
          </div>
        </form>

      </div>
      </div>
    </div>
  );
}
