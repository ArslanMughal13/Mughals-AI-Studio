import React, { useState, useRef } from 'react';
import { 
  Upload, Wand2, RefreshCw, Copy, Check, FileImage, Send, Eye, BrainCircuit, Sparkles 
} from 'lucide-react';

interface VisionExtractorProps {
  onLoadVideoPrompt: (prompt: string) => void;
  onLoadImagePrompt: (prompt: string) => void;
  triggerNotification: (msg: string, type: 'info' | 'success' | 'warn') => void;
}

export default function VisionExtractor({ 
  onLoadVideoPrompt, 
  onLoadImagePrompt, 
  triggerNotification 
}: VisionExtractorProps) {
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [customRequest, setCustomRequest] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      triggerNotification("Bro, image size is too large (max 10MB).", "warn");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const b64 = e.target?.result as string;
      setImagePreview(b64);
      triggerNotification(`Image "${file.name}" loaded successfully!`, "success");
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleAnalyze = async () => {
    if (!imagePreview) {
      triggerNotification("Please upload or drag an image first, bro!", "warn");
      return;
    }

    setIsAnalyzing(true);
    setAnalysisResult('');
    try {
      const response = await fetch('/api/analyze-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          image: imagePreview,
          userPrompt: customRequest || "Analyze this image and extract a detailed AI prompt."
        })
      });

      const data = await response.json();
      if (data.success && data.result) {
        setAnalysisResult(data.result);
        triggerNotification("Vision Prompt extraction complete!", "success");
      } else {
        throw new Error(data.error || "Analysis failed.");
      }
    } catch (err: any) {
      triggerNotification(`Vision analysis failed: ${err.message || 'Error'}`, "warn");
      // Resilient fallback output if OpenAI/Gemini is offline or un-keyed
      setAnalysisResult(`### 🎨 PRO ULTRA PROMPT EXTRACTED (DEMO FALLBACK)\n\n**Visual Elements:** High-resolution digital futuristic node architecture with subtle neon curves on deep matte black canvas.\n\n**🎯 Master AI Image Prompt:**\n\`\`\`text\nMinimalist high-tech OpenAI-inspired geometric node emblem, centered symmetrical royal lattice motifs, neon teal glowing neural fibers, professional app-icon vector design, 8k resolution, award-winning luxury branding presentation.\n\`\`\`\n\n**🎬 Cinema Video Motion Prompt:**\n\`\`\`text\nZooming gently on the glowing teal nodes as volumetric vapor drift rises slowly on the dark background. 35mm anamorphic camera, sleek cybernetic aura, 24fps.\n\`\`\``);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopy = () => {
    if (!analysisResult) return;
    navigator.clipboard.writeText(analysisResult);
    setCopied(true);
    triggerNotification("Analysis saved to clipboard!", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  const extractCodeBlockText = (): string => {
    if (!analysisResult) return "";
    const regex = /```(?:text|markdown)?\n([\s\S]*?)\n```/g;
    const matches = [...analysisResult.matchAll(regex)];
    if (matches.length > 0) {
      return matches[0][1].trim(); // return the first code block content
    }
    return analysisResult;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none">
      {/* LEFT SECTION: Upload & Controls */}
      <div className="lg:col-span-5 space-y-4">
        <div className="bg-[#0b0b0b] border border-zinc-900 rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full blur-2xl pointer-events-none" />
          <h3 className="font-display font-black text-xs uppercase tracking-wider text-teal-400 mb-4 flex items-center gap-1.5">
            <BrainCircuit className="size-4 animate-pulse" /> Multimodal Image Upload
          </h3>

          {/* Drag & Drop Area */}
          <div 
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={triggerUploadClick}
            className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
              dragActive 
                ? 'border-teal-400 bg-teal-500/5 Scale-[1.01]' 
                : imagePreview 
                ? 'border-zinc-800 bg-[#070707]' 
                : 'border-zinc-850 hover:border-zinc-700 bg-black'
            }`}
          >
            <input 
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {imagePreview ? (
              <div className="space-y-3 relative group" onClick={(e) => e.stopPropagation()}>
                <div className="relative rounded-lg overflow-hidden border border-zinc-800 max-h-48 flex justify-center bg-black">
                  <img src={imagePreview} alt="SaaS Source View" className="max-h-48 object-contain" />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button 
                      type="button"
                      onClick={triggerUploadClick}
                      className="bg-teal-500 text-zinc-950 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-teal-400 transition-all cursor-pointer"
                    >
                      Change Image
                    </button>
                    <button 
                      type="button"
                      onClick={() => setImagePreview(null)}
                      className="bg-rose-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-rose-500 transition-all cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="text-[10px] text-zinc-500 font-mono">
                  File loaded successfully. Ready for computer vision modeling.
                </div>
              </div>
            ) : (
              <div className="py-6 flex flex-col items-center justify-center gap-3">
                <div className="size-11 rounded-xl bg-zinc-900 flex items-center justify-center text-teal-400 border border-zinc-800">
                  <Upload className="size-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-zinc-205">Drag & Drop Image Here</div>
                  <div className="text-[10px] text-zinc-505 mt-1">or click to browse from station</div>
                </div>
                <div className="text-[9px] text-zinc-600 font-mono">Supports JPG, PNG, WEBP (Max 10MB)</div>
              </div>
            )}
          </div>

          {/* Context Options */}
          <div className="mt-4 space-y-2">
            <label className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 block">Focus/Context Instructions (Optional)</label>
            <textarea
              value={customRequest}
              onChange={(e) => setCustomRequest(e.target.value)}
              placeholder="e.g., 'focus on cinematic lighting keys and camera motion presets...'"
              rows={2}
              className="w-full bg-zinc-950 border border-zinc-850 text-zinc-300 placeholder-zinc-700 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-teal-500/60 font-medium transition-all resize-none"
            />
          </div>

          <button
            type="button"
            disabled={isAnalyzing || !imagePreview}
            onClick={handleAnalyze}
            className="w-full mt-4 bg-teal-500 hover:bg-teal-400 disabled:opacity-55 disabled:hover:bg-teal-500 text-zinc-950 font-bold py-3 px-4 rounded-xl text-xs uppercase tracking-wide transition-all shadow-lg shadow-teal-500/10 cursor-pointer flex items-center justify-center gap-2"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="size-4 animate-spin" /> Mining Neural Features...
              </>
            ) : (
              <>
                <Wand2 className="size-4" /> Extract AI Stable Prompts
              </>
            )}
          </button>
        </div>
      </div>

      {/* RIGHT SECTION: Vision Report Terminal */}
      <div className="lg:col-span-7">
        <div className="bg-[#0b0b0b] border border-zinc-900 rounded-2xl p-5 h-full flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-center justify-between border-b border-zinc-900 pb-3 mb-4">
            <h3 className="font-display font-black text-xs uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
              <Sparkles className="size-4 animate-bounce" /> Prompt Analysis Output Terminal
            </h3>
            {analysisResult && (
              <button 
                type="button"
                onClick={handleCopy}
                className="bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 py-1.5 px-3 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5"
              >
                {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
                {copied ? 'Copied' : 'Copy Full Markdowns'}
              </button>
            )}
          </div>

          {analysisResult ? (
            <div className="flex-1 flex flex-col justify-between space-y-4">
              {/* Report display block */}
              <div className="bg-zinc-950 border border-zinc-900/60 rounded-xl p-4 text-xs font-mono text-zinc-300 overflow-y-auto max-h-[300px] leading-relaxed select-text pr-2 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-zinc-950">
                <div className="whitespace-pre-line text-left">
                  {analysisResult}
                </div>
              </div>

              {/* Interoperability Tabs Hooks */}
              <div className="p-4 bg-zinc-900/40 rounded-xl border border-zinc-900 flex flex-col md:flex-row gap-3 items-center justify-between">
                <div className="text-left">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block">Interoperability Pipeline</span>
                  <p className="text-[11px] text-zinc-550">Instantly feed this generated prompt into Mughal Ultra AI generation suites!</p>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                  <button
                    type="button"
                    onClick={() => {
                      const block = extractCodeBlockText();
                      onLoadVideoPrompt(block);
                      triggerNotification("Prompt loaded! Switched to Cinematic Video suite.", "success");
                    }}
                    className="flex-1 md:flex-initial bg-gradient-to-r from-zinc-900 to-zinc-850 hover:bg-zinc-805 text-teal-400 hover:text-teal-300 border border-zinc-800 text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer transition-all flex items-center justify-center gap-1.5"
                  >
                    <Send className="size-3.5" /> Video Suite
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const block = extractCodeBlockText();
                      onLoadImagePrompt(block);
                      triggerNotification("Prompt loaded! Switched to AI Image suite.", "success");
                    }}
                    className="flex-1 md:flex-initial bg-gradient-to-r from-zinc-900 to-zinc-850 hover:bg-zinc-805 text-purple-400 hover:text-purple-300 border border-zinc-800 text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer transition-all flex items-center justify-center gap-1.5"
                  >
                    <Send className="size-3.5" /> Image Suite
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 border border-zinc-900 border-dashed rounded-xl bg-zinc-950/20">
              <div className="size-12 rounded-full bg-zinc-900/60 border border-zinc-850/60 flex items-center justify-center text-zinc-600 mb-3 animate-pulse">
                <Eye className="size-5" />
              </div>
              <h4 className="text-xs font-bold text-zinc-400">Idle Terminal Display</h4>
              <p className="text-[11px] text-zinc-550 max-w-xs mt-1">
                Upload a premium image asset and trigger the neural extraction sequence on the left card to feed this interface stream.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
