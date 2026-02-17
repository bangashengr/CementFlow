
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';

interface VeoAnimateViewProps {
  onBack: () => void;
}

const VeoAnimateView: React.FC<VeoAnimateViewProps> = ({ onBack }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [status, setStatus] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSelectedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!selectedImage) return;

    try {
      setIsGenerating(true);
      setStatus('Initializing Veo Engine...');
      
      const hasKey = await (window as any).aistudio.hasSelectedApiKey();
      if (!hasKey) {
        await (window as any).aistudio.openSelectKey();
      }

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const base64Data = selectedImage.split(',')[1];

      setStatus('Uploading Site Image...');
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: 'A cinematic time-lapse of a cement construction site being built',
        image: {
          imageBytes: base64Data,
          mimeType: 'image/png',
        },
        config: {
          numberOfVideos: 1,
          resolution: '1080p',
          aspectRatio: '16:9'
        }
      });

      setStatus('Animating Site Progress (may take a few minutes)...');
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        const blob = await videoResponse.blob();
        setVideoUrl(URL.createObjectURL(blob));
        setStatus('Animation Complete!');
      }
    } catch (error: any) {
      console.error(error);
      setStatus('Generation failed. Please check your API key.');
      if (error.message?.includes('not found')) {
        await (window as any).aistudio.openSelectKey();
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Project Site Animation</h1>
          <p className="text-slate-500">Transform site photos into cinematic progress videos.</p>
        </div>
        <button onClick={onBack} className="text-slate-500 font-bold hover:text-slate-900">← BACK</button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Upload Column */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border-2 border-dashed border-slate-300 p-8 flex flex-col items-center justify-center min-h-[300px] text-center">
            {selectedImage ? (
              <img src={selectedImage} className="w-full h-48 object-cover rounded-2xl mb-4 shadow-md" alt="Source" />
            ) : (
              <div className="mb-4 text-6xl">📸</div>
            )}
            <p className="text-slate-500 font-medium mb-4">Upload a clear photo of the construction site</p>
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleFileChange} 
              className="hidden" 
              id="site-upload" 
            />
            <label 
              htmlFor="site-upload" 
              className="px-6 py-3 bg-blue-100 text-blue-700 font-bold rounded-2xl cursor-pointer hover:bg-blue-200 transition-all"
            >
              {selectedImage ? 'Change Image' : 'Select Photo'}
            </label>
          </div>

          <button
            onClick={handleGenerate}
            disabled={!selectedImage || isGenerating}
            className={`
              w-full py-6 rounded-3xl font-black text-xl shadow-2xl transition-all uppercase tracking-widest
              ${!selectedImage || isGenerating ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95'}
            `}
          >
            {isGenerating ? 'GENERATING VIDEO...' : 'ANIMATE PROGRESS'}
          </button>
          
          {status && (
            <div className="p-4 bg-slate-900 text-white rounded-2xl flex items-center gap-3 animate-pulse">
              <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
              <span className="text-sm font-bold tracking-wider">{status}</span>
            </div>
          )}
        </div>

        {/* Preview Column */}
        <div className="bg-slate-900 rounded-3xl flex items-center justify-center min-h-[400px] shadow-2xl overflow-hidden relative border-4 border-slate-800">
          {videoUrl ? (
            <video src={videoUrl} controls autoPlay loop className="w-full h-full object-cover" />
          ) : (
            <div className="text-center p-12">
              <p className="text-slate-500 text-5xl mb-4">🎬</p>
              <p className="text-slate-400 font-bold">Video Preview will appear here</p>
              <p className="text-slate-600 text-sm mt-2">Veo typically takes 60-90 seconds to process.</p>
            </div>
          )}
          
          {isGenerating && (
            <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-center text-white">
              <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="font-black uppercase tracking-widest">Processing Frames</p>
            </div>
          )}
        </div>
      </div>

      <div className="p-6 bg-orange-50 rounded-2xl border border-orange-100 flex gap-4 items-start">
        <span className="text-2xl">💡</span>
        <div>
          <p className="font-bold text-orange-800">Pro Tip</p>
          <p className="text-sm text-orange-700">Ensure the site photo is taken in daylight and has a clear view of the foundation or structure for the best animation results.</p>
        </div>
      </div>
    </div>
  );
};

export default VeoAnimateView;
