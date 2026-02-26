import React, { useState } from 'react';
import { UploadZone } from './components/UploadZone';
import { Dashboard } from './components/Dashboard';
import { motion, AnimatePresence } from 'framer-motion';

function App() {
  const [files, setFiles] = useState(null);

  const handleFileSelect = (selectedFiles) => {
    setFiles(selectedFiles);
  };

  const handleReset = () => {
    setFiles(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-violet-100 selection:text-violet-900 overflow-x-hidden">
      {/* Decorative Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-violet-200/30 blur-[120px] rounded-full" />
        <div className="absolute top-[20%] -right-[5%] w-[30%] h-[40%] bg-blue-200/20 blur-[100px] rounded-full" />
      </div>

      <main className="relative z-10 min-h-screen flex flex-col">
        <AnimatePresence mode="wait">
          {!files ? (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="flex-1 flex flex-col items-center justify-center p-6"
            >
              <div className="w-full max-w-4xl text-center space-y-12">
                <div className="space-y-4">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.2, type: "spring" }}
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-100 text-violet-700 text-xs font-bold uppercase tracking-wider mb-2 border border-violet-200"
                  >
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500"></span>
                    </span>
                    Next-Gen AI OCR
                  </motion.div>

                  <h1 className="text-6xl md:text-8xl font-black text-slate-900 tracking-tight leading-[0.9]">
                    Bill<span className="text-violet-600">Reader</span>
                  </h1>

                  <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto font-medium leading-relaxed">
                    Transform messy receipts into <span className="text-slate-800 font-semibold underline decoration-violet-300 underline-offset-4">perfectly structured data</span> using advanced dual-pass AI verification.
                  </p>
                </div>

                <div className="flex flex-col items-center gap-6">
                  <div className="relative group w-full max-w-xl">
                    <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 to-blue-600 rounded-[2.5rem] blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
                    <UploadZone onFileSelect={handleFileSelect} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left pt-12">
                  <FeatureCard title="Extreme Precision" desc="Optimized for Thai & Global bills with advanced dual-pass Gemini 2.0 processing." icon="✨" />
                  <FeatureCard title="Interactive Fields" desc="Drag, swap, and edit data fields easily to ensure 100% accuracy in your records." icon="🔍" />
                  <FeatureCard title="Smart Extraction" desc="Automatically handles Tax IDs, utility usage periods, and multi-currency conversion." icon="📊" />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1"
            >
              <Dashboard files={files} onReset={handleReset} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function FeatureCard({ title, desc, icon }) {
  return (
    <div className="p-6 rounded-3xl bg-white/50 backdrop-blur-sm border border-slate-200/60 shadow-sm hover:shadow-md transition-all hover:-translate-y-1">
      <div className="text-2xl mb-3">{icon}</div>
      <h3 className="text-slate-900 font-bold mb-1">{title}</h3>
      <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
    </div>
  );
}

export default App;
