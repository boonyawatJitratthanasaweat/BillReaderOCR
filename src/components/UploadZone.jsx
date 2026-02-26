import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, Image as ImageIcon, ShieldCheck } from 'lucide-react';
import { cn } from '../lib/utils';

export function UploadZone({ onFileSelect }) {
    const [isDragging, setIsDragging] = useState(false);

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const files = Array.from(e.dataTransfer.files);
        if (files.length > 0) {
            onFileSelect(files);
        }
    };

    const handleFileInput = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 0) {
            onFileSelect(files);
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto">
            <motion.div
                layout
                onClick={() => document.getElementById('file-upload').click()}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={cn(
                    "relative group cursor-pointer overflow-hidden",
                    "bg-white/70 backdrop-blur-xl border-2 border-dashed rounded-[2.5rem] p-12",
                    "transition-all duration-500 ease-out",
                    isDragging
                        ? "border-violet-500 bg-violet-50/50 scale-[1.02] shadow-[0_20px_50px_rgba(139,92,246,0.15)]"
                        : "border-slate-200 hover:border-violet-400 hover:bg-white overflow-hidden shadow-xl shadow-slate-200/50"
                )}
            >
                {/* Background Glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div className="relative z-10 flex flex-col items-center justify-center space-y-6">
                    <motion.div
                        initial={{ y: 0 }}
                        animate={isDragging ? { y: -10 } : { y: 0 }}
                        className="p-6 bg-gradient-to-br from-violet-600 to-violet-700 rounded-3xl text-white shadow-xl shadow-violet-200 group-hover:scale-110 transition-transform duration-500"
                    >
                        <Upload className="w-10 h-10" />
                    </motion.div>

                    <div className="space-y-2 text-center">
                        <h3 className="text-3xl font-black text-slate-800 tracking-tight">
                            Drop your bill pages here
                        </h3>
                        <p className="text-slate-500 font-medium text-lg">
                            Select multiple photos for multi-page bills
                        </p>
                        <p className="text-slate-400 font-medium text-xs mt-1">
                            Support PNG, JPG, HEIC, and PDF up to 10MB per page
                        </p>
                    </div>

                    <div className="flex flex-wrap justify-center gap-3 pt-4">
                        <span className="flex items-center gap-1.5 px-4 py-2 bg-slate-100/80 rounded-full text-xs font-bold text-slate-600 border border-slate-200/50">
                            <ImageIcon className="w-3.5 h-3.5" /> High-Res
                        </span>
                        <span className="flex items-center gap-1.5 px-4 py-2 bg-slate-100/80 rounded-full text-xs font-bold text-slate-600 border border-slate-200/50">
                            <FileText className="w-3.5 h-3.5" /> Full Data
                        </span>
                        <span className="flex items-center gap-1.5 px-4 py-2 bg-emerald-50 rounded-full text-xs font-bold text-emerald-600 border border-emerald-100">
                            <ShieldCheck className="w-3.5 h-3.5" /> Secure AI
                        </span>
                    </div>
                </div>

                <input
                    id="file-upload"
                    type="file"
                    multiple
                    className="hidden"
                    accept="image/*,.pdf"
                    onChange={handleFileInput}
                />

                <AnimatePresence>
                    {isDragging && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-violet-600/10 backdrop-blur-sm flex items-center justify-center border-4 border-violet-500 rounded-[2.5rem]"
                        >
                            <motion.p
                                initial={{ scale: 0.5 }}
                                animate={{ scale: 1 }}
                                className="text-violet-600 font-black text-2xl uppercase tracking-widest"
                            >
                                Let it go! 🚀
                            </motion.p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
}
