/**
 * ImageGenerator.tsx
 * Nanobanana Pro style - High Quality Unlimited Image Generation
 * Multiple models, styles, resolutions, download support
 */

import React, { useState, useRef, useCallback } from 'react';
import {
  Wand2, Download, RefreshCw, Sparkles, Image as ImageIcon,
  Copy, Check, X, ChevronDown, Maximize2, Share2, ZoomIn,
  Film, Camera, Palette, Layers, Settings, Play, Grid, List
} from 'lucide-react';

// ==========================================
// IMAGE MODELS - Multiple engines
// ==========================================
const IMAGE_MODELS = [
  { id: 'flux', name: 'FLUX Pro', description: 'Best quality, photorealistic', badge: 'BEST', color: 'teal' },
  { id: 'flux-realism', name: 'FLUX Realism', description: 'Ultra realistic photos', badge: 'REALISTIC', color: 'blue' },
  { id: 'flux-anime', name: 'FLUX Anime', description: 'Anime & illustration style', badge: 'ANIME', color: 'pink' },
  { id: 'flux-3d', name: 'FLUX 3D', description: '3D rendered images', badge: '3D', color: 'purple' },
  { id: 'turbo', name: 'FLUX Turbo', description: 'Fast generation', badge: 'FAST', color: 'yellow' },
  { id: 'gptimage', name: 'GPT Image', description: 'GPT-4 style images', badge: 'GPT', color: 'emerald' },
];

// ==========================================
// STYLE PRESETS - Nanobanana Pro style
// ==========================================
const STYLE_PRESETS = [
  { id: 'photorealistic', name: 'Photorealistic', prompt: 'ultra photorealistic, 8K resolution, professional photography, RAW photo, masterpiece, highly detailed, sharp focus, perfect lighting' },
  { id: 'cinematic', name: 'Cinematic', prompt: 'cinematic photography, movie scene, dramatic lighting, film grain, anamorphic lens, depth of field, Hollywood production quality, epic atmosphere' },
  { id: 'portrait', name: 'Portrait', prompt: 'professional portrait photography, Leica 85mm f/1.2, shallow depth of field, studio lighting, bokeh background, skin texture detail, award winning portrait' },
  { id: 'anime', name: 'Anime', prompt: 'anime art style, manga illustration, vibrant colors, Studio Ghibli quality, detailed linework, beautiful shading, Japanese animation' },
  { id: 'digital-art', name: 'Digital Art', prompt: 'digital art, concept art, artstation trending, highly detailed illustration, professional digital painting, vibrant colors, masterpiece' },
  { id: 'oil-painting', name: 'Oil Painting', prompt: 'oil painting on canvas, classical art style, rich textures, painterly brushstrokes, museum quality, fine art, dramatic lighting' },
  { id: '3d-render', name: '3D Render', prompt: 'Octane render, Cinema 4D, Blender 3D, ray tracing, subsurface scattering, volumetric lighting, photorealistic 3D render, ultra detailed' },
  { id: 'fantasy', name: 'Fantasy', prompt: 'epic fantasy art, magical atmosphere, intricate details, mystical lighting, fantasy world, vibrant magical colors, legendary quality artwork' },
  { id: 'cyberpunk', name: 'Cyberpunk', prompt: 'cyberpunk aesthetic, neon lights, rain-slicked streets, futuristic cityscape, cyan and magenta glow, Blade Runner atmosphere, high tech low life' },
  { id: 'minimalist', name: 'Minimalist', prompt: 'minimalist design, clean composition, simple elegant, white space, modern aesthetic, geometric shapes, refined artistic style' },
  { id: 'watercolor', name: 'Watercolor', prompt: 'watercolor painting, soft washes of color, artistic brushwork, paper texture, delicate details, impressionistic style, beautiful color blending' },
  { id: 'product', name: 'Product Photo', prompt: 'professional product photography, white studio background, perfect lighting, commercial quality, sharp details, advertising photography' },
];

// ==========================================
// ASPECT RATIOS
// ==========================================
const ASPECT_RATIOS = [
  { id: '1:1', name: 'Square', w: 1024, h: 1024, icon: '⬜' },
  { id: '16:9', name: 'Landscape', w: 1280, h: 720, icon: '▬' },
  { id: '9:16', name: 'Portrait', w: 720, h: 1280, icon: '▮' },
  { id: '4:3', name: 'Classic', w: 1024, h: 768, icon: '▭' },
  { id: '3:2', name: 'Photo', w: 1200, h: 800, icon: '▬' },
  { id: '21:9', name: 'Ultrawide', w: 1344, h: 576, icon: '═' },
  { id: '2:3', name: 'Tall', w: 800, h: 1200, icon: '▯' },
];

// ==========================================
// PROMPT ENHANCER - Nanobanana Pro style
// ==========================================
function enhancePrompt(rawPrompt: string, style: string, extraQuality: string): string {
  const prompt = rawPrompt.trim();
  if (!prompt) return '';

  const selectedStyle = STYLE_PRESETS.find(s => s.id === style);
  const stylePrompt = selectedStyle ? selectedStyle.prompt : '';

  // Base quality enhancers
  const qualityBase = 'masterpiece, best quality, ultra detailed, highly detailed';

  // Smart scene detection for camera specs
  const lower = prompt.toLowerCase();
  let cameraSpec = '';

  if (lower.includes('person') || lower.includes('woman') || lower.includes('man') || lower.includes('girl') || lower.includes('boy') || lower.includes('face') || lower.includes('portrait') || lower.includes('larki') || lower.includes('larka') || lower.includes('aadmi') || lower.includes('aurat')) {
    cameraSpec = '[Leica Noctilux-M 50mm f/0.95, shallow depth of field, beautiful skin texture, studio quality lighting]';
  } else if (lower.includes('landscape') || lower.includes('mountain') || lower.includes('nature') || lower.includes('sky') || lower.includes('forest') || lower.includes('pahar') || lower.includes('jungle')) {
    cameraSpec = '[Hasselblad 24mm wide angle, f/8 sharpness, golden hour, epic atmosphere]';
  } else if (lower.includes('city') || lower.includes('urban') || lower.includes('street') || lower.includes('building') || lower.includes('architecture')) {
    cameraSpec = '[Sony A7R IV, 35mm Zeiss lens, architectural photography, perfect symmetry]';
  } else if (lower.includes('car') || lower.includes('vehicle') || lower.includes('bike') || lower.includes('motorcycle') || lower.includes('gari')) {
    cameraSpec = '[Automotive photography, tracking shot, chrome reflections, dramatic lighting, motion blur]';
  } else if (lower.includes('food') || lower.includes('khana') || lower.includes('cuisine')) {
    cameraSpec = '[Macro lens 100mm, studio lighting, food photography, shallow DOF, delicious presentation]';
  } else if (lower.includes('space') || lower.includes('galaxy') || lower.includes('nebula') || lower.includes('cosmos')) {
    cameraSpec = '[NASA Hubble quality, deep space photography, cosmic scale, ultra detailed stellar]';
  } else if (lower.includes('animal') || lower.includes('wildlife') || lower.includes('bird') || lower.includes('janwar')) {
    cameraSpec = '[Wildlife photography, telephoto 400mm, natural habitat, perfect timing, National Geographic quality]';
  }

  // Extra quality boosters
  const extraMap: Record<string, string> = {
    normal: '',
    high: ', 4K resolution, highly detailed textures, professional grade',
    ultra: ', 8K resolution, photorealistic textures, ray tracing, perfect details, award winning',
    maximum: ', 16K resolution, ultra photorealistic, subsurface scattering, volumetric lighting, professional studio, National Geographic quality, zero artifacts',
  };

  const qualityBoost = extraMap[extraQuality] || '';

  // Build final prompt
  let finalPrompt = '';
  if (cameraSpec) finalPrompt += `${cameraSpec} `;
  finalPrompt += prompt;
  if (stylePrompt) finalPrompt += `, ${stylePrompt}`;
  finalPrompt += `, ${qualityBase}${qualityBoost}`;

  return finalPrompt;
}

// ==========================================
// IMAGE URL BUILDER - Multiple sources
// ==========================================
function buildImageUrl(enhancedPrompt: string, model: string, width: number, height: number, seed?: number): string {
  const encodedPrompt = encodeURIComponent(enhancedPrompt);
  const randomSeed = seed || Math.floor(Math.random() * 999999) + 1;

  const modelMap: Record<string, string> = {
    'flux': 'flux',
    'flux-realism': 'flux-realism',
    'flux-anime': 'flux-anime',
    'flux-3d': 'flux-3d',
    'turbo': 'turbo',
    'gptimage': 'flux', // fallback to flux
  };

  const pollinationsModel = modelMap[model] || 'flux';

  return `https://image.pollinations.ai/prompt/${encodedPrompt}?model=${pollinationsModel}&width=${width}&height=${height}&seed=${randomSeed}&enhance=true&nologo=true&nofeed=true`;
}

// ==========================================
// GENERATED IMAGE CARD
// ==========================================
interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  enhancedPrompt: string;
  model: string;
  style: string;
  width: number;
  height: number;
  seed: number;
  createdAt: string;
}

interface ImageCardProps {
  key?: React.Key;
  image: GeneratedImage;
  onDownload: (img: GeneratedImage, quality: string) => void;
  onRegenerate: (img: GeneratedImage) => void;
  onFullscreen: (img: GeneratedImage) => void;
  onCopyPrompt: (prompt: string) => void;
  copiedId: string | null;
}

function ImageCard({ image, onDownload, onRegenerate, onFullscreen, onCopyPrompt, copiedId }: ImageCardProps) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [showDownload, setShowDownload] = useState(false);

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden group hover:border-zinc-700 transition-all">
      {/* Image Preview */}
      <div className="relative bg-zinc-950 aspect-square overflow-hidden cursor-pointer" onClick={() => onFullscreen(image)}>
        {!loaded && !error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <div className="size-10 rounded-full border-2 border-teal-500/30 border-t-teal-500 animate-spin" />
            <p className="text-[10px] text-zinc-600 font-mono animate-pulse">Generating...</p>
          </div>
        )}
        {error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-zinc-950">
            <ImageIcon className="size-8 text-zinc-700" />
            <p className="text-[10px] text-zinc-600">Generation failed</p>
            <button onClick={() => onRegenerate(image)} className="text-[10px] text-teal-400 hover:underline cursor-pointer">Try again</button>
          </div>
        ) : (
          <img
            src={image.url}
            alt={image.prompt}
            className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-[1.03] ${loaded ? 'opacity-100' : 'opacity-0'}`}
            onLoad={() => setLoaded(true)}
            onError={() => setError(true)}
            referrerPolicy="no-referrer"
          />
        )}

        {/* Hover Overlay */}
        {loaded && (
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
            <button onClick={(e) => { e.stopPropagation(); onFullscreen(image); }}
              className="size-10 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer backdrop-blur-sm"
              title="Fullscreen">
              <Maximize2 className="size-4" />
            </button>
            <button onClick={(e) => { e.stopPropagation(); onRegenerate(image); }}
              className="size-10 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer backdrop-blur-sm"
              title="Regenerate">
              <RefreshCw className="size-4" />
            </button>
          </div>
        )}

        {/* Model Badge */}
        <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-sm border border-white/10 rounded-md px-1.5 py-0.5 text-[9px] font-mono text-zinc-300">
          {image.model.toUpperCase()}
        </div>
      </div>

      {/* Info & Actions */}
      <div className="p-3 space-y-2.5">
        <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed font-sans">"{image.prompt}"</p>

        <div className="flex items-center gap-1.5 text-[9px] font-mono text-zinc-650">
          <span>{image.width}×{image.height}</span>
          <span>•</span>
          <span>{image.style}</span>
          <span>•</span>
          <span>#{image.seed}</span>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-1.5">
          {/* Download */}
          <div className="relative flex-1">
            <button
              onClick={() => setShowDownload(!showDownload)}
              className="w-full flex items-center justify-center gap-1.5 py-2 bg-teal-500 hover:bg-teal-400 text-zinc-950 font-bold text-[10px] rounded-xl transition-all cursor-pointer"
            >
              <Download className="size-3" />
              <span>Download</span>
              <ChevronDown className={`size-3 transition-transform ${showDownload ? 'rotate-180' : ''}`} />
            </button>
            {showDownload && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowDownload(false)} />
                <div className="absolute bottom-full mb-1 left-0 right-0 bg-zinc-900 border border-zinc-700 rounded-xl p-1.5 z-50 space-y-0.5">
                  {[
                    { label: 'HD (1024px)', quality: 'hd' },
                    { label: '2K Quality', quality: '2k' },
                    { label: '4K Ultra HD', quality: '4k' },
                    { label: 'Original', quality: 'original' },
                  ].map(opt => (
                    <button
                      key={opt.quality}
                      onClick={() => { onDownload(image, opt.quality); setShowDownload(false); }}
                      className="w-full text-left px-2.5 py-1.5 text-[10px] text-zinc-300 hover:bg-zinc-800 hover:text-white rounded-lg transition-all cursor-pointer font-mono"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Copy Prompt */}
          <button
            onClick={() => onCopyPrompt(image.enhancedPrompt)}
            className="size-8 flex items-center justify-center bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-xl transition-all cursor-pointer"
            title="Copy enhanced prompt"
          >
            {copiedId === image.id ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5 text-zinc-400" />}
          </button>

          {/* Regenerate */}
          <button
            onClick={() => onRegenerate(image)}
            className="size-8 flex items-center justify-center bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-xl transition-all cursor-pointer"
            title="Regenerate with new seed"
          >
            <RefreshCw className="size-3.5 text-zinc-400" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// FULLSCREEN VIEWER
// ==========================================
function FullscreenViewer({ image, onClose, onDownload }: { image: GeneratedImage; onClose: () => void; onDownload: (img: GeneratedImage, quality: string) => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex flex-col" onClick={onClose}>
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-900" onClick={e => e.stopPropagation()}>
        <div>
          <p className="text-xs font-mono text-zinc-350">{image.width}×{image.height} • {image.model}</p>
          <p className="text-[10px] text-zinc-650 mt-0.5 max-w-xl truncate">"{image.prompt}"</p>
        </div>
        <div className="flex items-center gap-2">
          {['HD', '2K', '4K'].map(q => (
            <button key={q} onClick={() => onDownload(image, q.toLowerCase())}
              className="px-3 py-1.5 bg-teal-500 hover:bg-teal-400 text-zinc-950 font-bold text-[10px] rounded-lg cursor-pointer flex items-center gap-1">
              <Download className="size-3" />
              {q}
            </button>
          ))}
          <button onClick={onClose} className="size-8 flex items-center justify-center bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg cursor-pointer text-zinc-400 hover:text-white transition-all">
            <X className="size-4" />
          </button>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center p-4 overflow-auto" onClick={e => e.stopPropagation()}>
        <img
          src={image.url}
          alt={image.prompt}
          className="max-w-full max-h-full object-contain rounded-xl shadow-2xl"
          referrerPolicy="no-referrer"
        />
      </div>
    </div>
  );
}

// ==========================================
// MAIN COMPONENT
// ==========================================
export default function ImageGenerator() {
  const [prompt, setPrompt] = useState('');
  const [selectedModel, setSelectedModel] = useState('flux');
  const [selectedStyle, setSelectedStyle] = useState('photorealistic');
  const [selectedRatio, setSelectedRatio] = useState('1:1');
  const [quality, setQuality] = useState('ultra');
  const [batchCount, setBatchCount] = useState(1);
  const [generating, setGenerating] = useState(false);
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [fullscreenImage, setFullscreenImage] = useState<GeneratedImage | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [negativePrompt, setNegativePrompt] = useState('blurry, low quality, distorted, ugly, bad anatomy, watermark, text, signature, nsfw');

  const getRatio = () => ASPECT_RATIOS.find(r => r.id === selectedRatio) || ASPECT_RATIOS[0];

  const generateImages = async () => {
    if (!prompt.trim()) return;
    setGenerating(true);

    const ratio = getRatio();
    const enhanced = enhancePrompt(prompt, selectedStyle, quality);

    // Generate batch
    const newImages: GeneratedImage[] = [];
    for (let i = 0; i < batchCount; i++) {
      const seed = Math.floor(Math.random() * 999999) + 1;
      const url = buildImageUrl(enhanced, selectedModel, ratio.w, ratio.h, seed);
      newImages.push({
        id: `img_${Date.now()}_${i}`,
        url,
        prompt: prompt.trim(),
        enhancedPrompt: enhanced,
        model: selectedModel,
        style: selectedStyle,
        width: ratio.w,
        height: ratio.h,
        seed,
        createdAt: new Date().toISOString(),
      });
    }

    setImages(prev => [...newImages, ...prev]);
    setGenerating(false);
  };

  const handleDownload = async (image: GeneratedImage, qual: string) => {
    const qualityMap: Record<string, { w: number; h: number }> = {
      hd: { w: 1024, h: 1024 },
      '2k': { w: 2048, h: 2048 },
      '4k': { w: 4096, h: 4096 },
      original: { w: image.width, h: image.height },
    };
    const dims = qualityMap[qual] || qualityMap.hd;
    const ratio = getRatio();
    const aspectW = image.width / image.height;
    const finalH = Math.round(dims.w / aspectW);

    const downloadUrl = buildImageUrl(image.enhancedPrompt, image.model, dims.w, finalH, image.seed);

    try {
      const response = await fetch(downloadUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `mughal_ai_${qual}_${image.seed}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(downloadUrl, '_blank');
    }
  };

  const handleRegenerate = (image: GeneratedImage) => {
    const seed = Math.floor(Math.random() * 999999) + 1;
    const newUrl = buildImageUrl(image.enhancedPrompt, image.model, image.width, image.height, seed);
    const newImage: GeneratedImage = { ...image, id: `img_${Date.now()}`, url: newUrl, seed };
    setImages(prev => [newImage, ...prev]);
  };

  const handleCopyPrompt = (promptText: string) => {
    navigator.clipboard.writeText(promptText);
    setCopiedId('prompt_' + Date.now());
    setTimeout(() => setCopiedId(null), 2000);
  };

  const QUICK_PROMPTS = [
    'Sunset over mountain lake, reflection, golden hour',
    'Cyberpunk city at night, neon lights, rain',
    'Beautiful woman portrait, natural light',
    'Futuristic spaceship in nebula',
    'Ancient dragon in fantasy landscape',
    'Luxury sports car on empty road',
    'Magical forest with glowing mushrooms',
    'Professional food photography, gourmet dish',
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 bg-teal-500/10 border border-teal-500/20 px-4 py-2 rounded-full text-teal-400 text-xs font-mono mb-3">
            <Sparkles className="size-3 animate-pulse" />
            <span>Nanobanana Pro Style — Unlimited Free Generation</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wide">
            AI Image Generator
          </h1>
          <p className="text-zinc-500 text-sm mt-1">High quality images, multiple styles, unlimited downloads</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* LEFT: Controls */}
          <div className="lg:col-span-4 space-y-4">

            {/* Prompt Input */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
              <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                <Wand2 className="size-3" /> Prompt
              </label>
              <textarea
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && e.ctrlKey) generateImages(); }}
                placeholder="Describe your image... (Ctrl+Enter to generate)"
                rows={4}
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-650 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-teal-500 transition-colors resize-none font-sans"
              />

              {/* Quick prompts */}
              <div className="space-y-1.5">
                <p className="text-[9px] font-mono text-zinc-600 uppercase">Quick prompts:</p>
                <div className="flex flex-wrap gap-1">
                  {QUICK_PROMPTS.slice(0, 4).map((qp, i) => (
                    <button key={i} onClick={() => setPrompt(qp)}
                      className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-md text-[9px] text-zinc-400 hover:text-zinc-200 transition-all cursor-pointer font-mono truncate max-w-[140px]">
                      {qp.split(',')[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Negative Prompt */}
              <div>
                <label className="text-[9px] font-mono text-zinc-600 uppercase">Negative prompt:</label>
                <input
                  type="text"
                  value={negativePrompt}
                  onChange={e => setNegativePrompt(e.target.value)}
                  className="w-full mt-1 bg-zinc-950 border border-zinc-800 text-zinc-500 placeholder-zinc-700 rounded-lg px-3 py-2 text-[10px] focus:outline-none focus:border-zinc-600 font-mono"
                />
              </div>
            </div>

            {/* Style Presets */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
              <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                <Palette className="size-3" /> Style
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {STYLE_PRESETS.map(style => (
                  <button key={style.id} onClick={() => setSelectedStyle(style.id)}
                    className={`px-2 py-2 rounded-xl text-[10px] font-semibold border transition-all cursor-pointer text-center ${selectedStyle === style.id ? 'bg-teal-500/20 border-teal-500/50 text-teal-300' : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300'}`}>
                    {style.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Model Selection */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
              <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="size-3" /> Model
              </label>
              <div className="space-y-1.5">
                {IMAGE_MODELS.map(model => {
                  const colorMap: Record<string, string> = {
                    teal: 'border-teal-500/50 bg-teal-500/10 text-teal-300',
                    blue: 'border-blue-500/50 bg-blue-500/10 text-blue-300',
                    pink: 'border-pink-500/50 bg-pink-500/10 text-pink-300',
                    purple: 'border-purple-500/50 bg-purple-500/10 text-purple-300',
                    yellow: 'border-yellow-500/50 bg-yellow-500/10 text-yellow-300',
                    emerald: 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300',
                  };
                  const isSelected = selectedModel === model.id;
                  return (
                    <button key={model.id} onClick={() => setSelectedModel(model.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all cursor-pointer text-left ${isSelected ? colorMap[model.color] : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'}`}>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold ${isSelected ? '' : 'text-zinc-300'}`}>{model.name}</span>
                          <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded border ${isSelected ? 'border-current opacity-70' : 'border-zinc-700 text-zinc-505'}`}>{model.badge}</span>
                        </div>
                        <span className={`text-[10px] ${isSelected ? 'opacity-70' : 'text-zinc-600'}`}>{model.description}</span>
                      </div>
                      {isSelected && <div className="size-2 rounded-full bg-current" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Aspect Ratio & Quality */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Camera className="size-3" /> Aspect Ratio
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {ASPECT_RATIOS.map(ratio => (
                    <button key={ratio.id} onClick={() => setSelectedRatio(ratio.id)}
                      className={`py-2 px-1 rounded-xl text-center border transition-all cursor-pointer ${selectedRatio === ratio.id ? 'bg-teal-500/20 border-teal-500/50 text-teal-300' : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-600'}`}>
                      <div className="text-base mb-0.5">{ratio.icon}</div>
                      <div className="text-[8px] font-mono">{ratio.id}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quality */}
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Quality</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { id: 'normal', label: 'Normal' },
                    { id: 'high', label: 'High' },
                    { id: 'ultra', label: 'Ultra' },
                    { id: 'maximum', label: 'MAX' },
                  ].map(q => (
                    <button key={q.id} onClick={() => setQuality(q.id)}
                      className={`py-2 rounded-xl text-[10px] font-bold border transition-all cursor-pointer ${quality === q.id ? 'bg-purple-500/20 border-purple-500/50 text-purple-300' : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-600'}`}>
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Batch Count */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Batch Size</label>
                  <span className="text-xs font-bold text-zinc-300 font-mono">{batchCount} image{batchCount > 1 ? 's' : ''}</span>
                </div>
                <div className="flex gap-1.5">
                  {[1, 2, 4, 6].map(n => (
                    <button key={n} onClick={() => setBatchCount(n)}
                      className={`flex-1 py-2 rounded-xl text-[10px] font-bold border transition-all cursor-pointer ${batchCount === n ? 'bg-zinc-700 border-zinc-600 text-white' : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-600'}`}>
                      {n}×
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Generate Button */}
            <button
              onClick={generateImages}
              disabled={!prompt.trim() || generating}
              className="w-full py-4 bg-teal-500 disabled:bg-zinc-805 disabled:text-zinc-600 text-zinc-950 font-black text-sm rounded-2xl transition-all hover:scale-[1.01] active:scale-95 tracking-wider shadow-xl cursor-pointer disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {generating ? (
                <>
                  <div className="size-4 border-2 border-zinc-950/35 border-t-zinc-950 rounded-full animate-spin" />
                  <span>Generating {batchCount} image{batchCount > 1 ? 's' : ''}...</span>
                </>
              ) : (
                <>
                  <Sparkles className="size-4" />
                  <span>Generate {batchCount > 1 ? `${batchCount} Images` : 'Image'}</span>
                </>
              )}
            </button>
          </div>

          {/* RIGHT: Gallery */}
          <div className="lg:col-span-8 space-y-4">
            {/* Gallery header */}
            {images.length > 0 && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-zinc-300">{images.length} images generated</span>
                  <span className="text-[10px] font-mono text-zinc-600 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded-md">unlimited</span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-lg border transition-all cursor-pointer ${viewMode === 'grid' ? 'border-zinc-600 bg-zinc-800 text-white' : 'border-zinc-800 text-zinc-400'}`}><Grid className="size-3.5" /></button>
                  <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-lg border transition-all cursor-pointer ${viewMode === 'list' ? 'border-zinc-600 bg-zinc-800 text-white' : 'border-zinc-800 text-zinc-400'}`}><List className="size-3.5" /></button>
                  <button onClick={() => setImages([])} className="px-2.5 py-1.5 border border-zinc-800 text-zinc-500 hover:text-red-400 hover:border-red-800 rounded-lg text-[10px] font-mono transition-all cursor-pointer flex items-center gap-1">
                    <X className="size-3" /> Clear all
                  </button>
                </div>
              </div>
            )}

            {/* Image Grid */}
            {images.length === 0 ? (
              <div className="bg-zinc-900/50 border border-dashed border-zinc-800 rounded-2xl p-16 text-center">
                <div className="size-16 mx-auto mb-4 rounded-2xl bg-zinc-800/60 flex items-center justify-center">
                  <ImageIcon className="size-7 text-zinc-600" />
                </div>
                <p className="text-zinc-500 font-semibold">Koi image nahi generate hui abhi</p>
                <p className="text-zinc-650 text-xs mt-1">Prompt likho aur Generate karein</p>

                {/* Sample prompts */}
                <div className="mt-6 flex flex-wrap gap-2 justify-center">
                  {QUICK_PROMPTS.map((qp, i) => (
                    <button key={i} onClick={() => setPrompt(qp)}
                      className="px-3 py-1.5 bg-zinc-800/60 hover:bg-zinc-800 border border-zinc-700 rounded-xl text-[10px] text-zinc-400 hover:text-zinc-200 transition-all cursor-pointer">
                      {qp.split(',')[0]}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'}`}>
                {images.map(img => (
                  <ImageCard
                    key={img.id}
                    image={img}
                    onDownload={handleDownload}
                    onRegenerate={handleRegenerate}
                    onFullscreen={setFullscreenImage}
                    onCopyPrompt={handleCopyPrompt}
                    copiedId={copiedId}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Viewer */}
      {fullscreenImage && (
        <FullscreenViewer
          image={fullscreenImage}
          onClose={() => setFullscreenImage(null)}
          onDownload={handleDownload}
        />
      )}
    </div>
  );
}
