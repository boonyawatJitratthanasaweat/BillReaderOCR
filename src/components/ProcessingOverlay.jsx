import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, Sparkles, Scan, FileJson, CheckCircle2, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';

const STAGES = {
    'Initializing AI Vision...': { icon: Cpu, color: 'text-blue-500', spin: true },
    'Preparing document pages...': { icon: Scan, color: 'text-violet-500', spin: true },
    'AI is scanning for fields & coordinates...': { icon: Sparkles, color: 'text-amber-500', spin: true },
    'Extracting & Structuring Data...': { icon: Sparkles, color: 'text-emerald-500', spin: true },
    'Finalizing results...': { icon: FileJson, color: 'text-indigo-500', spin: true },
    'Success': { icon: CheckCircle2, color: 'text-emerald-500', spin: false }
};

export function ProcessingOverlay({ progress, stage }) {
    const StageIcon = STAGES[stage]?.icon || Loader2;
    const stageColor = STAGES[stage]?.color || 'text-violet-500';

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-6"
        >
            <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-200/50">
                <div className="p-10 space-y-10">
                    {/* Header Icon Animation */}
                    <div className="relative flex items-center justify-center h-48">
                        {/* Ambient Glow */}
                        <div className="absolute inset-0 bg-violet-500/5 blur-[100px] rounded-full scale-150 animate-pulse" />

                        {/* High-Tech Spinning Rings */}
                        {(STAGES[stage]?.spin ?? true) && (
                            <div className="absolute inset-0 flex items-center justify-center">
                                {/* Outer Slow Ring */}
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                                    className="absolute w-40 h-40 border border-dashed border-violet-500/20 rounded-full"
                                />
                                {/* Inner Fast Arc */}
                                <svg className="w-48 h-48 animate-spin [animation-duration:2s] absolute" viewBox="0 0 100 100">
                                    <defs>
                                        <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                            <stop offset="0%" stopColor="rgb(139, 92, 246)" stopOpacity="0" />
                                            <stop offset="50%" stopColor="rgb(139, 92, 246)" stopOpacity="1" />
                                            <stop offset="100%" stopColor="rgb(168, 85, 247)" stopOpacity="1" />
                                        </linearGradient>
                                    </defs>
                                    <path
                                        d="M 50,5 A 45,45 0 0 1 95,50"
                                        fill="none"
                                        stroke="url(#ringGradient)"
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                        className="drop-shadow-[0_0_8px_rgba(139,92,246,0.5)]"
                                    />
                                    <circle
                                        cx="50"
                                        cy="50"
                                        r="45"
                                        fill="none"
                                        stroke="rgba(139, 92, 246, 0.05)"
                                        strokeWidth="1"
                                    />
                                </svg>
                            </div>
                        )}

                        <motion.div
                            key={stage}
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className={cn("relative p-8 bg-white rounded-[2rem] border border-slate-100 shadow-2xl z-10", stageColor)}
                        >
                            <StageIcon className="w-12 h-12" />
                        </motion.div>
                    </div>

                    {/* Stage & Progress Text */}
                    <div className="text-center space-y-3">
                        <AnimatePresence mode="wait">
                            <motion.h3
                                key={stage}
                                initial={{ y: 10, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: -10, opacity: 0 }}
                                className="text-xl font-black text-slate-800 tracking-tight"
                            >
                                {stage}
                            </motion.h3>
                        </AnimatePresence>
                        <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">
                            AI Engine Node: 02-Delta
                        </p>
                    </div>

                    {/* Progress Bar Container */}
                    <div className="space-y-4">
                        <div className="relative h-3 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/30">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                                transition={{ duration: 0.5, ease: "easeOut" }}
                                className="absolute inset-y-0 left-0 bg-gradient-to-r from-violet-600 via-violet-500 to-indigo-600 rounded-full shadow-[0_0_15px_rgba(139,92,246,0.3)]"
                            />
                        </div>
                        <div className="flex justify-between items-center px-1">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                Processing Stream
                            </span>
                            <span className="text-sm font-black text-violet-600 tabular-nums">
                                {Math.round(progress)}%
                            </span>
                        </div>
                    </div>

                    {/* Footer Hint */}
                    <div className="pt-4 border-t border-slate-50 flex items-center justify-center gap-3">
                        <div className="flex -space-x-2">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="w-6 h-6 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-400">
                                    {i}
                                </div>
                            ))}
                        </div>
                        <p className="text-[10px] font-bold text-slate-400 italic">
                            Analyzing complex structures takes a few seconds...
                        </p>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
