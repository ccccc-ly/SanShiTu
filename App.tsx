import React, { useState } from 'react';
import { Sparkles, Wand2, Layout, FileDown, ArrowRight } from 'lucide-react';
import { ImageUpload } from './components/ImageUpload';
import { ResultCard } from './components/ResultCard';
import { generateCharacterView } from './services/geminiService';
import { ViewType } from './types';

interface ViewState {
  url: string;
  loading: boolean;
  error?: string;
}

const App: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');
  
  const [sideView, setSideView] = useState<ViewState>({ url: '', loading: false });
  const [backView, setBackView] = useState<ViewState>({ url: '', loading: false });

  const handleImageUpload = (base64: string, type: string) => {
    setSelectedImage(base64 || null);
    setMimeType(type);
    setSideView({ url: '', loading: false, error: undefined });
    setBackView({ url: '', loading: false, error: undefined });
  };

  const generateView = async (view: ViewType) => {
    if (!selectedImage) return;

    const setView = view === 'Side' ? setSideView : setBackView;
    
    setView(prev => ({ ...prev, loading: true, error: undefined }));

    try {
      const resultUrl = await generateCharacterView(selectedImage, mimeType, view);
      setView({ url: resultUrl, loading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Generation failed";
      setView({ url: '', loading: false, error: errorMessage });
    }
  };

  const handleGenerateAll = async () => {
    if (!selectedImage) return;
    
    generateView('Side');
    generateView('Back');
  };

  const handleDownloadSheet = async () => {
    if (!selectedImage || !sideView.url || !backView.url) return;

    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const loadImage = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });

      // Load all images
      const [imgFront, imgSide, imgBack] = await Promise.all([
        loadImage(selectedImage),
        loadImage(sideView.url),
        loadImage(backView.url)
      ]);

      // We normalize all images to the same height for the sheet
      const targetHeight = 1500; // High resolution
      const padding = 50; // Spacing
      
      const scaleFront = targetHeight / imgFront.height;
      const scaleSide = targetHeight / imgSide.height;
      const scaleBack = targetHeight / imgBack.height;

      const wFront = imgFront.width * scaleFront;
      const wSide = imgSide.width * scaleSide;
      const wBack = imgBack.width * scaleBack;

      const totalWidth = wFront + wSide + wBack + (padding * 4);
      canvas.width = totalWidth;
      canvas.height = targetHeight + (padding * 2);

      // Draw Background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Images
      let currentX = padding;
      
      ctx.drawImage(imgFront, currentX, padding, wFront, targetHeight);
      currentX += wFront + padding;
      
      ctx.drawImage(imgSide, currentX, padding, wSide, targetHeight);
      currentX += wSide + padding;
      
      ctx.drawImage(imgBack, currentX, padding, wBack, targetHeight);

      // Download
      const link = document.createElement('a');
      link.download = 'character_turnaround_sheet.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error("Failed to create sheet:", error);
    }
  };

  const isGenerating = sideView.loading || backView.loading;
  const isComplete = selectedImage && sideView.url && backView.url;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-12 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-600 rounded-lg shadow-sm">
              <Layout className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Character Turnaround Generator</h1>
            </div>
          </div>
          <div className="flex items-center space-x-4">
             {isComplete && (
              <button
                onClick={handleDownloadSheet}
                className="hidden sm:flex items-center space-x-2 px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
              >
                <FileDown className="w-4 h-4" />
                <span>Download Sheet</span>
              </button>
            )}
            <div className="flex items-center space-x-2 text-sm text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">
              <Sparkles className="w-4 h-4 text-blue-500" />
              <span>Gemini 2.5 Flash</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Controls / Toolbar */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
             <h2 className="text-lg font-semibold text-gray-800">Design Workspace</h2>
             <p className="text-sm text-gray-500">Upload a front view to generate the complete character sheet.</p>
          </div>
          
          <button
            onClick={handleGenerateAll}
            disabled={!selectedImage || isGenerating}
            className={`px-6 py-3 rounded-xl flex items-center justify-center space-x-2 text-white font-medium transition-all duration-200 shadow-md
              ${!selectedImage 
                ? 'bg-gray-300 cursor-not-allowed' 
                : isGenerating 
                  ? 'bg-blue-400 cursor-wait' 
                  : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg transform hover:-translate-y-0.5'
              }`}
          >
            {isGenerating ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Generating Views...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-5 h-5" />
                <span>Generate Turnaround</span>
              </>
            )}
          </button>
        </div>

        {/* Main Grid - 3 Columns for Sheet Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Column 1: Front View (Input) */}
          <div className="flex flex-col space-y-3">
            <h3 className="font-medium text-gray-700 flex items-center space-x-2">
              <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">1</span>
              <span>Front View (Reference)</span>
            </h3>
            <ImageUpload 
              selectedImage={selectedImage} 
              onImageUpload={handleImageUpload} 
            />
          </div>

          {/* Column 2: Side View (Output) */}
          <div className="flex flex-col space-y-3">
            <h3 className="font-medium text-gray-700 flex items-center space-x-2">
              <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xs font-bold">2</span>
              <span>Side View</span>
            </h3>
             <ResultCard
                title="Side View"
                viewType="Side"
                imageUrl={sideView.url}
                isLoading={sideView.loading}
                error={sideView.error}
                onRetry={() => generateView('Side')}
              />
          </div>

          {/* Column 3: Back View (Output) */}
          <div className="flex flex-col space-y-3">
            <h3 className="font-medium text-gray-700 flex items-center space-x-2">
               <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">3</span>
              <span>Back View</span>
            </h3>
            <ResultCard
                title="Back View"
                viewType="Back"
                imageUrl={backView.url}
                isLoading={backView.loading}
                error={backView.error}
                onRetry={() => generateView('Back')}
              />
          </div>

        </div>

        {/* Mobile Download Button (Visible only on small screens if complete) */}
        {isComplete && (
          <div className="mt-8 sm:hidden">
            <button
              onClick={handleDownloadSheet}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gray-900 text-white font-medium rounded-xl shadow-lg"
            >
              <FileDown className="w-5 h-5" />
              <span>Download Full Sheet</span>
            </button>
          </div>
        )}

        {/* Instructions */}
        <div className="mt-12 bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">How to use</h3>
          <div className="flex flex-col md:flex-row gap-6 text-sm text-gray-600">
            <div className="flex-1 flex items-start space-x-3">
              <div className="mt-1 p-1 bg-blue-50 rounded text-blue-600">
                <ArrowRight className="w-4 h-4" />
              </div>
              <div>
                <strong className="block text-gray-900">Upload Reference</strong>
                Start with a clean, front-facing full body image of your character. White backgrounds work best.
              </div>
            </div>
            <div className="flex-1 flex items-start space-x-3">
              <div className="mt-1 p-1 bg-blue-50 rounded text-blue-600">
                <ArrowRight className="w-4 h-4" />
              </div>
              <div>
                <strong className="block text-gray-900">Generate Views</strong>
                Click "Generate Turnaround" to create the side and back profiles while maintaining consistent proportions.
              </div>
            </div>
            <div className="flex-1 flex items-start space-x-3">
              <div className="mt-1 p-1 bg-blue-50 rounded text-blue-600">
                <ArrowRight className="w-4 h-4" />
              </div>
              <div>
                <strong className="block text-gray-900">Download Sheet</strong>
                Once all views are generated, use the "Download Sheet" button to save a unified PNG image.
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;