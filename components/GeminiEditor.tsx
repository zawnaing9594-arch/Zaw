import React, { useState, useRef } from 'react';
import { Sparkles, Upload, Save, X, Loader2 } from 'lucide-react';
import { editImageWithGemini } from '../services/geminiService';

interface GeminiEditorProps {
  onSave: (imgUrl: string) => void;
  onCancel: () => void;
}

export const GeminiEditor: React.FC<GeminiEditorProps> = ({ onSave, onCancel }) => {
  const [image, setImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!image || !prompt) return;

    setIsProcessing(true);
    try {
      const editedImage = await editImageWithGemini(image, prompt);
      setImage(editedImage);
    } catch (error) {
      console.error("Failed to edit image:", error);
      alert("Failed to edit image. Please try a different prompt or image.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-brand-gray rounded-xl overflow-hidden shadow-2xl border border-white/10 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-white/10 flex justify-between items-center bg-brand-dark">
          <div className="flex items-center gap-2">
            <Sparkles className="text-brand-accent" size={20} />
            <h2 className="text-white font-bold">AI Poster Editor (Gemini 2.5)</h2>
          </div>
          <button onClick={onCancel} className="text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Image Preview Area */}
          <div className="aspect-[2/3] max-h-[400px] bg-black/50 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-700 relative overflow-hidden group mx-auto w-full max-w-xs">
            {image ? (
              <img src={image} alt="Preview" className="w-full h-full object-contain" />
            ) : (
              <div className="text-center p-6">
                <Upload className="mx-auto text-gray-500 mb-2" size={32} />
                <p className="text-gray-500 text-sm">Upload a base poster or image</p>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 px-4 py-2 bg-brand-accent text-brand-dark font-bold rounded-full text-sm hover:bg-white transition"
                >
                  Select Image
                </button>
              </div>
            )}
            
            {image && !isProcessing && (
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                 <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-white/10 backdrop-blur text-white rounded-full text-sm hover:bg-white/20"
                >
                  Change
                </button>
              </div>
            )}

            {isProcessing && (
              <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-10">
                <Loader2 className="animate-spin text-brand-accent mb-2" size={40} />
                <p className="text-brand-accent text-sm font-medium animate-pulse">Gemini is thinking...</p>
              </div>
            )}
          </div>
          
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />

          {/* Controls */}
          <div className="space-y-4">
             <div>
               <label className="block text-xs font-medium text-gray-400 mb-1 uppercase tracking-wider">
                 AI Instruction
               </label>
               <div className="flex gap-2">
                 <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., 'Add a cyberpunk neon effect', 'Make it horror style'"
                    className="flex-1 bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-brand-accent transition"
                 />
                 <button
                    onClick={handleGenerate}
                    disabled={!image || !prompt || isProcessing}
                    className="bg-brand-accent disabled:opacity-50 disabled:cursor-not-allowed text-brand-dark font-bold px-6 py-2 rounded-lg hover:bg-white transition flex items-center gap-2"
                 >
                   <Sparkles size={18} />
                   <span>Magic</span>
                 </button>
               </div>
             </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/10 bg-brand-dark flex justify-end gap-3">
          <button 
            onClick={onCancel}
            className="px-4 py-2 text-gray-400 hover:text-white transition"
          >
            Cancel
          </button>
          <button 
            onClick={() => image && onSave(image)}
            disabled={!image}
            className="px-6 py-2 bg-brand-gold text-brand-dark font-bold rounded-lg hover:bg-white transition disabled:opacity-50 flex items-center gap-2"
          >
            <Save size={18} />
            Use as Poster
          </button>
        </div>
      </div>
    </div>
  );
};