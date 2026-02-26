import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, ChevronDown, Search } from 'lucide-react';
import { fetchModels } from '../services/ocrService';
import { cn } from '../lib/utils';

export const RECOMMENDED_MODELS = [
    { id: 'google/gemini-2.0-flash-exp:free', name: 'Gemini 2.0 Flash Exp', provider: 'Google', color: 'text-violet-500', vision: true },
    { id: 'qwen/qwen-2-vl-7b-instruct:free', name: 'Qwen 2 VL', provider: 'Alibaba', color: 'text-purple-500', vision: true },
    { id: 'allenai/molmo-2-8b:free', name: 'Molmo 2 8B', provider: 'AllenAI', color: 'text-orange-500', vision: true },
    { id: 'google/gemini-2.0-flash-lite-preview-02-05:free', name: 'Gemini 2.0 Lite', provider: 'Google', color: 'text-blue-500', vision: true },
    { id: 'meta-llama/llama-3.2-11b-vision-instruct:free', name: 'Llama 3.2 Vision', provider: 'Meta', color: 'text-emerald-500', vision: true },
];

export function ModelSelector({ selectedModel, onModelChange, className }) {
    const [showModelDropdown, setShowModelDropdown] = useState(false);
    const [allModels, setAllModels] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const getModels = async () => {
            const models = await fetchModels();
            const freeModels = models.filter(m => m.id.includes(':free'));
            setAllModels(freeModels);
        };
        getModels();
    }, []);

    const activeModel = RECOMMENDED_MODELS.find(m => m.id === selectedModel) ||
        allModels.find(m => m.id === selectedModel) ||
        RECOMMENDED_MODELS[0];

    const filteredModels = searchQuery.trim() === ''
        ? []
        : allModels.filter(m =>
            m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            m.id.toLowerCase().includes(searchQuery.toLowerCase())
        ).slice(0, 10);

    return (
        <div className={cn("relative inline-block", className)}>
            <button
                onClick={() => setShowModelDropdown(!showModelDropdown)}
                className="flex items-center gap-3 px-5 py-3 bg-white hover:bg-slate-50 rounded-2xl border border-slate-200 transition-all text-sm font-bold text-slate-700 shadow-sm group min-w-[240px]"
            >
                <div className={cn("w-2 h-2 rounded-full animate-pulse", activeModel.color?.replace('text-', 'bg-') || "bg-slate-400")} />
                <Cpu className={cn("w-4 h-4 transition-colors", activeModel.color || "text-slate-400")} />
                <span className="uppercase tracking-tight flex-1 text-left">{activeModel.name}</span>
                <ChevronDown className={cn("w-4 h-4 text-slate-400 transition-transform", showModelDropdown && "rotate-180")} />
            </button>

            <AnimatePresence>
                {showModelDropdown && (
                    <>
                        <div className="fixed inset-0 z-[60]" onClick={() => setShowModelDropdown(false)} />
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute bottom-full md:bottom-auto md:top-full left-0 md:right-0 mt-2 w-80 bg-white rounded-[2rem] border border-slate-200 shadow-2xl z-[70] overflow-hidden flex flex-col max-h-[400px]"
                        >
                            <div className="p-4 border-b border-slate-50">
                                <div className="px-1 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                                    Intelligence Engine
                                </div>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input
                                        autoFocus
                                        type="text"
                                        placeholder="Search for free models..."
                                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-10 pr-4 text-xs font-semibold focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        onClick={(e) => e.stopPropagation()}
                                    />
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
                                {searchQuery.trim() === '' ? (
                                    <>
                                        <div className="px-3 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                                            Recommended for Vision
                                        </div>
                                        {RECOMMENDED_MODELS.map((m) => (
                                            <button
                                                key={m.id}
                                                onClick={() => {
                                                    onModelChange(m.id);
                                                    setShowModelDropdown(false);
                                                }}
                                                className={cn(
                                                    "w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition-all",
                                                    selectedModel === m.id
                                                        ? "bg-violet-50 text-violet-600 shadow-sm shadow-violet-100"
                                                        : "text-slate-600 hover:bg-slate-50"
                                                )}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className={cn("w-2 h-2 rounded-full", m.color.replace('text-', 'bg-'))} />
                                                    {m.name}
                                                </div>
                                                <span className="text-[10px] opacity-40 uppercase tracking-tighter bg-slate-100 px-2 py-0.5 rounded-full">{m.provider}</span>
                                            </button>
                                        ))}
                                    </>
                                ) : (
                                    <>
                                        <div className="px-3 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                                            All Free Models
                                        </div>
                                        {filteredModels.length > 0 ? (
                                            filteredModels.map((m) => (
                                                <button
                                                    key={m.id}
                                                    onClick={() => {
                                                        onModelChange(m.id);
                                                        setShowModelDropdown(false);
                                                        setSearchQuery('');
                                                    }}
                                                    className={cn(
                                                        "w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition-all text-left",
                                                        selectedModel === m.id
                                                            ? "bg-violet-50 text-violet-600"
                                                            : "text-slate-600 hover:bg-slate-50"
                                                    )}
                                                >
                                                    <div className="flex flex-col min-w-0">
                                                        <span className="truncate">{m.name}</span>
                                                        <span className="text-[9px] opacity-40 truncate">{m.id}</span>
                                                    </div>
                                                </button>
                                            ))
                                        ) : (
                                            <div className="px-3 py-12 text-center text-slate-400 text-[11px] font-medium leading-relaxed">
                                                No results for "{searchQuery}"<br />
                                                <span className="text-[9px] opacity-60">(Only free models are shown)</span>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}
