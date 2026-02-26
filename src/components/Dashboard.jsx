import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BillViewer } from './BillViewer';
import { DataPanel } from './DataPanel';
import { ProcessingOverlay } from './ProcessingOverlay';
import { processBillImage, getBoundingBoxes, matchDataWithBoxes } from '../services/ocrService';
import { X, ChevronRight, LayoutPanelTop, Cpu, AlertCircle } from 'lucide-react';

export function Dashboard({ files, onReset }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [progress, setProgress] = useState(0);
    const [stage, setStage] = useState('Initializing AI Vision...');
    const [boundingBoxes, setBoundingBoxes] = useState([]);
    const [highlightedField, setHighlightedField] = useState(null);

    const isMounted = useRef(true);

    useEffect(() => {
        isMounted.current = true;
        return () => { isMounted.current = false; };
    }, []);

    const process = async (retryFiles = files) => {
        if (!retryFiles || retryFiles.length === 0) return;

        setLoading(true);
        setData(null);
        setError(null);
        setProgress(0);
        setStage('Initializing AI Vision...');
        setBoundingBoxes([]);

        try {
            // Process with Gemini (main extraction + native bounding boxes)
            const aiResult = await processBillImage(retryFiles, (p, s) => {
                if (isMounted.current) {
                    setProgress(p);
                    setStage(s);
                }
            });

            if (!isMounted.current) return;

            if (aiResult.error) {
                setError(aiResult.message);
            } else {
                // Match extracted data with native Gemini bounding boxes
                const { boxes } = matchDataWithBoxes(aiResult.final || aiResult.pass1, []);

                console.log('[Dashboard] Matched bounding boxes:', boxes);
                setBoundingBoxes(boxes);
                setData(aiResult);
            }
        } catch (err) {
            if (isMounted.current) {
                console.error('[Dashboard] Error:', err);
                setError(err.message || "An unexpected error occurred");
            }
        } finally {
            if (isMounted.current) {
                console.log('[Dashboard] Setting loading to false');
                setLoading(false);
            }
        }
    };

    useEffect(() => {
        process();
    }, [files]);

    return (
        <div className="h-screen w-full bg-slate-50 flex flex-col overflow-hidden relative">
            {/* Advanced Loading UI Overlay */}
            <AnimatePresence>
                {loading && !error && (
                    <ProcessingOverlay progress={progress} stage={stage} />
                )}
            </AnimatePresence>

            {/* Professional Header */}
            <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between z-20 shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 group cursor-pointer" onClick={onReset}>
                        <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-violet-200 group-hover:scale-110 transition-transform">
                            <LayoutPanelTop className="w-4 h-4" />
                        </div>
                        <span className="font-black text-xl tracking-tight text-slate-900">BR</span>
                    </div>

                    <div className="h-4 w-px bg-slate-200 mx-2" />

                    <nav className="flex items-center gap-2 text-sm">
                        <span className="text-slate-400 font-medium">Analyst</span>
                        <ChevronRight className="w-4 h-4 text-slate-300" />
                        <span className="text-slate-900 font-bold max-w-[200px] truncate">
                            {files.length === 1 ? files[0].name : `${files.length} pages uploaded`}
                        </span>
                    </nav>
                </div>

                <div className="flex items-center gap-6">
                    <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-violet-50 rounded-xl border border-violet-100 transition-all text-[10px] font-black text-violet-600 uppercase tracking-widest">
                        <Cpu className="w-3.5 h-3.5" />
                        Gemini 2.0 Flash Lite
                    </div>
                    <button
                        onClick={onReset}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 active:scale-95"
                    >
                        <X className="w-3.5 h-3.5" /> Close Session
                    </button>
                </div>
            </header>

            {/* Workspace Area */}
            <div className="flex-1 flex gap-0 min-h-0 bg-slate-100/50">
                {/* Left: Document Viewport */}
                <div className="w-[45%] h-full p-4 pr-2">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="w-full h-full bg-slate-900 rounded-[2rem] overflow-hidden border border-slate-800 shadow-2xl"
                    >
                        <BillViewer
                            files={files}
                            boundingBoxes={boundingBoxes}
                            highlightedField={highlightedField}
                        />
                    </motion.div>
                </div>

                {/* Right: Intelligence Panel */}
                <div className="flex-1 h-full p-4 pl-2 font-sans">
                    <AnimatePresence mode="wait">
                        {loading ? (
                            <motion.div
                                key="loader"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 1.05 }}
                                className="h-full bg-white rounded-[2rem] border border-slate-200 flex flex-col items-center justify-center p-12 text-center shadow-xl shadow-slate-200/50"
                            >
                                <div className="text-slate-300 font-black text-xs uppercase tracking-[0.2em] mb-4">
                                    Awaiting Data Stream
                                </div>
                                <div className="w-48 h-12 bg-slate-50 rounded-2xl border border-slate-100 animate-pulse" />
                            </motion.div>
                        ) : error ? (
                            <motion.div
                                key="error"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="h-full bg-white rounded-[2rem] border border-red-100 flex flex-col items-center justify-center p-12 text-center shadow-xl shadow-red-50"
                            >
                                <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mb-6">
                                    <AlertCircle className="w-8 h-8" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 mb-2 tracking-tight">Extraction Failed</h3>
                                <p className="text-slate-500 text-sm max-w-xs mx-auto mb-8 font-medium leading-relaxed">{error}</p>
                                <button
                                    onClick={() => process()}
                                    className="px-8 py-3 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg active:scale-95"
                                >
                                    Try Again
                                </button>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="content"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="h-full"
                            >
                                <DataPanel
                                    data={data}
                                    onFieldHover={setHighlightedField}
                                />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}
