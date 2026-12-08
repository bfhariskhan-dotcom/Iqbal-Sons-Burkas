import React, { useState } from 'react';
import { X, Download, ZoomIn, ZoomOut } from 'lucide-react';

interface LightboxModalProps {
  isOpen: boolean;
  imageUrl: string;
  onClose: () => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  isOpen,
  imageUrl,
  onClose
}) => {
  const [isZoomed, setIsZoomed] = useState<boolean>(false);

  if (!isOpen || !imageUrl) return null;

  return (
    <div 
      className="fixed inset-0 z-50 bg-[#111111]/95 flex flex-col items-center justify-center p-4 select-none"
      onClick={onClose}
    >
      {/* Lightbox Controls */}
      <div 
        className="absolute top-4 right-4 flex items-center gap-3 z-50"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => setIsZoomed(!isZoomed)}
          className="w-11 h-11 rounded-full bg-[#C59B41] text-[#111111] hover:bg-white flex items-center justify-center shadow-lg transition-all cursor-pointer"
          title={isZoomed ? "Zoom out" : "Zoom in"}
        >
          {isZoomed ? <ZoomOut className="w-5 h-5" /> : <ZoomIn className="w-5 h-5" />}
        </button>

        <a
          href={imageUrl}
          download="iqbal-sons-burka-design.jpg"
          target="_blank"
          rel="noopener noreferrer"
          className="w-11 h-11 rounded-full bg-[#C59B41] text-[#111111] hover:bg-white flex items-center justify-center shadow-lg transition-all cursor-pointer"
          title="Download original high-res image"
        >
          <Download className="w-5 h-5" />
        </a>

        <button
          onClick={onClose}
          className="w-11 h-11 rounded-full bg-white/20 text-white hover:bg-white hover:text-[#111111] flex items-center justify-center shadow-lg transition-all cursor-pointer"
          title="Close Lightbox"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Lightbox Image */}
      <div 
        className="w-full h-full flex items-center justify-center overflow-auto p-4 cursor-pointer"
        onClick={(e) => {
          e.stopPropagation();
          setIsZoomed(!isZoomed);
        }}
      >
        <img
          src={imageUrl}
          alt="Product High Resolution Zoom"
          className={`max-w-[95vw] max-h-[85vh] object-contain rounded-xl shadow-2xl transition-transform duration-300 ${
            isZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
          }`}
        />
      </div>

      <div className="absolute bottom-4 text-center text-white/60 text-xs tracking-widest uppercase pointer-events-none">
        Click image to toggle zoom • Press ESC or Close
      </div>
    </div>
  );
};
