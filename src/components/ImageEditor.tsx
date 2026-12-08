import React, { useState, useRef } from "react";
import { Image, Wand2, Loader2, Upload } from "lucide-react";
import { editPlayerAvatar } from "../services/gemini";
import { motion } from "motion/react";

export const ImageEditor: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = async () => {
    if (!image || !prompt) return;
    setIsProcessing(true);
    const editedImage = await editPlayerAvatar(image, prompt);
    if (editedImage) {
      setResult(editedImage);
    }
    setIsProcessing(false);
  };

  return (
    <div className="card p-6">
      <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-slate-900">
        <Image className="w-6 h-6 text-slate-400" />
        Avatar Studio
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="aspect-square rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center cursor-pointer hover:border-slate-900/20 hover:bg-slate-50 transition-all overflow-hidden relative group"
          >
            {image ? (
              <>
                <img src={image} alt="Original" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <Upload className="w-8 h-8 text-white" />
                </div>
              </>
            ) : (
              <>
                <Upload className="w-10 h-10 text-slate-200 mb-2" />
                <p className="text-slate-400 text-sm">Upload photo</p>
              </>
            )}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/*"
            />
          </div>

          <div className="space-y-2">
            <label className="text-slate-500 text-xs font-bold uppercase tracking-wider">Edit Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., 'Add a professional carrom background'"
              className="input-field w-full min-h-[100px] resize-none"
            />
          </div>

          <button
            onClick={handleEdit}
            disabled={!image || !prompt || isProcessing}
            className="btn-primary w-full py-3"
          >
            {isProcessing ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Wand2 className="w-5 h-5" />
            )}
            {isProcessing ? "Processing..." : "Generate AI Avatar"}
          </button>
        </div>

        <div className="flex flex-col items-center justify-center">
          <div className="w-full aspect-square rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden relative">
            {result ? (
              <motion.img
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                src={result}
                alt="Result"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="text-center p-8">
                <Wand2 className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                <p className="text-slate-400 text-sm">AI-enhanced result will appear here</p>
              </div>
            )}
          </div>
          {result && (
            <button
              onClick={() => {
                const link = document.createElement("a");
                link.href = result;
                link.download = "avatar.png";
                link.click();
              }}
              className="mt-4 text-slate-900 hover:underline text-sm font-semibold flex items-center gap-1"
            >
              Download Result
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
