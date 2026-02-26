import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scan, ZoomIn, ZoomOut, RotateCw, Info, ChevronLeft, ChevronRight, FileStack, Eye, EyeOff } from 'lucide-react';
import heic2any from 'heic2any';
import { cn } from '../lib/utils';
import { BoundingBoxViewer } from './BoundingBoxViewer';

export function BillViewer({ files, boundingBoxes = [], highlightedField = null, onFieldClick = null }) {
    const [imageUrls, setImageUrls] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [zoom, setZoom] = useState(1);
    const [rotation, setRotation] = useState(0);
    const [activeIndex, setActiveIndex] = useState(0);
    const [showBoxes, setShowBoxes] = useState(true);
    const viewportRef = useRef(null);

    useEffect(() => {
        setImageUrls([]);
        setError(null);
        setZoom(1);
        setRotation(0);
        setActiveIndex(0);

        if (!files || files.length === 0) return;

        const loadImages = async () => {
            setLoading(true);
            try {
                const urls = await Promise.all(
                    files.map(async (file) => {
                        let imageFile = file;
                        if (file.type === 'image/heic' || file.name.toLowerCase().endsWith('.heic')) {
                            const convertedBlob = await heic2any({
                                blob: file,
                                toType: 'image/jpeg',
                                quality: 0.8
                            });
                            imageFile = convertedBlob;
                        }
                        return URL.createObjectURL(imageFile);
                    })
                );
                setImageUrls(urls);
                setLoading(false);
            } catch (err) {
                console.error('Error loading images:', err);
                setError(err.message);
                setLoading(false);
            }
        };

        loadImages();

        return () => {
            imageUrls.forEach(url => URL.revokeObjectURL(url));
        };
    }, [files]);

    const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.25, 3));
    const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.25, 0.5));
    const handleRotate = () => setRotation(prev => (prev + 90) % 360);

    return (
        <div className="h-full flex flex-col bg-[#0f1115] relative group/viewer">
            {/* Analysis Header */}
            <div className="h-14 bg-white/5 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-6 z-20">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-violet-500/10 rounded-lg text-violet-400">
                        <FileStack className="w-4 h-4" />
                    </div>
                    <div>
                        <div className="text-[10px] font-black text-white/30 uppercase tracking-widest leading-none mb-1">
                            {files.length > 1 ? `Page ${activeIndex + 1} of ${files.length}` : 'Source Document'}
                        </div>
                        <div className="text-xs font-bold text-white/90 truncate max-w-[150px] leading-none">
                            {files[activeIndex]?.name}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/5">
                    <button
                        onClick={handleZoomOut}
                        className="p-2 hover:bg-white/10 rounded-lg text-white/50 hover:text-white transition-all active:scale-90"
                        title="Zoom Out"
                    >
                        <ZoomOut className="w-4 h-4" />
                    </button>
                    <div className="px-2 text-[10px] font-bold text-white/40 tabular-nums">
                        {Math.round(zoom * 100)}%
                    </div>
                    <button
                        onClick={handleZoomIn}
                        className="p-2 hover:bg-white/10 rounded-lg text-white/50 hover:text-white transition-all active:scale-90"
                        title="Zoom In"
                    >
                        <ZoomIn className="w-4 h-4" />
                    </button>
                    <div className="w-px h-4 bg-white/10 mx-1" />
                    <button
                        onClick={handleRotate}
                        className="p-2 hover:bg-white/10 rounded-lg text-white/50 hover:text-white transition-all active:scale-90"
                        title="Rotate"
                    >
                        <RotateCw className="w-4 h-4" />
                    </button>
                    <div className="w-px h-4 bg-white/10 mx-1" />
                    <button
                        onClick={() => setShowBoxes(prev => !prev)}
                        className={cn(
                            "p-2 hover:bg-white/10 rounded-lg transition-all active:scale-90",
                            showBoxes ? "text-violet-400" : "text-white/50 hover:text-white"
                        )}
                        title={showBoxes ? "Hide Bounding Boxes" : "Show Bounding Boxes"}
                    >
                        {showBoxes ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                </div>
            </div>

            {/* Viewport */}
            <div ref={viewportRef} className="flex-1 relative overflow-hidden flex items-center justify-center bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px]">
                <AnimatePresence mode="wait">
                    {loading ? (
                        <motion.div
                            key="loader"
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="flex flex-col items-center gap-4 text-white/20"
                        >
                            <LoaderCircle className="w-10 h-10 animate-spin" />
                            <div className="text-[10px] font-bold uppercase tracking-widest">Processing Images...</div>
                        </motion.div>
                    ) : error ? (
                        <motion.div
                            key="error"
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                            className="text-center space-y-4 max-w-xs"
                        >
                            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 mx-auto">
                                <Info className="w-8 h-8" />
                            </div>
                            <div className="text-red-400 font-bold">Document Rendering Failed</div>
                            <div className="text-white/40 text-xs">{error}</div>
                        </motion.div>
                    ) : imageUrls.length > 0 && (
                        <div className="relative w-full h-full flex items-center justify-center p-8 select-none">
                            {files[activeIndex]?.type === 'application/pdf' || files[activeIndex]?.name.toLowerCase().endsWith('.pdf') ? (
                                <motion.div
                                    key={activeIndex}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="w-full h-full bg-white rounded-xl overflow-hidden shadow-2xl"
                                >
                                    <iframe
                                        src={`${imageUrls[activeIndex]}#toolbar=0&navpanes=0&scrollbar=0`}
                                        className="w-full h-full border-none"
                                        title="PDF Viewer"
                                    />
                                </motion.div>
                            ) : (
                                <motion.div
                                    key={activeIndex}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: zoom, rotate: rotation }}
                                    transition={{ duration: 0.3 }}
                                    drag={zoom !== 1}
                                    dragElastic={0.1}
                                    dragMomentum={true}
                                    whileTap={{ cursor: "grabbing" }}
                                    className="relative inline-block cursor-grab z-10"
                                >
                                    {/* Image + Bounding Box Container */}
                                    <div className="relative inline-block">
                                        <img
                                            src={imageUrls[activeIndex]}
                                            alt={`Page ${activeIndex + 1}`}
                                            draggable="false"
                                            className="max-w-none shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/5 pointer-events-none block"
                                            style={{ maxHeight: 'calc(100vh - 200px)' }}
                                        />

                                        {/* Bounding Box Overlay */}
                                        <BoundingBoxViewer
                                            imageUrl={imageUrls[activeIndex]}
                                            boundingBoxes={boundingBoxes}
                                            highlightedField={highlightedField}
                                            showBoxes={showBoxes}
                                            zoom={zoom}
                                            rotation={rotation}
                                        />
                                    </div>

                                    {/* Scanning Effect Overlay */}
                                    <div className="absolute inset-0 pointer-events-none overflow-hidden">
                                        <motion.div
                                            animate={{ top: ['0%', '100%', '0%'] }}
                                            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                                            className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-violet-500/50 to-transparent blur-sm z-30"
                                        />
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    )}
                </AnimatePresence>

                {/* Page Navigation Controls */}
                {imageUrls.length > 1 && (
                    <>
                        <button
                            onClick={() => setActiveIndex(prev => Math.max(0, prev - 1))}
                            className={cn(
                                "absolute left-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white/50 hover:text-white transition-all backdrop-blur-md z-30",
                                activeIndex === 0 && "opacity-20 cursor-not-allowed"
                            )}
                            disabled={activeIndex === 0}
                        >
                            <ChevronLeft className="w-6 h-6" />
                        </button>
                        <button
                            onClick={() => setActiveIndex(prev => Math.min(imageUrls.length - 1, prev + 1))}
                            className={cn(
                                "absolute right-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white/50 hover:text-white transition-all backdrop-blur-md z-30",
                                activeIndex === imageUrls.length - 1 && "opacity-20 cursor-not-allowed"
                            )}
                            disabled={activeIndex === imageUrls.length - 1}
                        >
                            <ChevronRight className="w-6 h-6" />
                        </button>

                        {/* Thumbnail indicator strip */}
                        <div className="absolute bottom-14 left-1/2 -translate-x-1/2 flex gap-2 p-2 bg-black/40 backdrop-blur rounded-2xl border border-white/5 z-30 opacity-0 group-hover/viewer:opacity-100 transition-opacity">
                            {imageUrls.map((_, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setActiveIndex(idx)}
                                    className={cn(
                                        "w-2 h-2 rounded-full transition-all",
                                        activeIndex === idx ? "bg-violet-500 w-6" : "bg-white/20 hover:bg-white/40"
                                    )}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>

            {/* Footer Status */}
            <div className="h-10 bg-black/40 backdrop-blur border-t border-white/5 flex items-center justify-between px-6 text-[10px] font-bold uppercase tracking-widest text-white/30">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 text-emerald-500">
                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                        {imageUrls.length} Pages Loaded
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Scan className="w-3 h-3" />
                    Multi-Page Inspection
                </div>
            </div>
        </div>
    );
}

function LoaderCircle(props) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
    )
}
