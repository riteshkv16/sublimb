"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  Mic,
  Save,
  CheckCircle,
  RotateCcw,
  Plus,
  Trash2,
  FileText,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  getKnowledgeBase,
  saveKnowledgeBase,
  getWriterVoice,
  saveWriterVoice,
  defaultWriterVoice,
  KnowledgeBase,
  WriterVoice,
} from "@/lib/store";

type Tab = "business" | "voice";

export default function KnowledgePage() {
  const [tab, setTab] = useState<Tab>("business");
  const [kb, setKb] = useState<KnowledgeBase>({
    businessName: "",
    businessDescription: "",
    targetAudience: "",
    keyFeatures: "",
    uniqueSellingPoints: "",
  });
  const [voice, setVoice] = useState<WriterVoice>({
    ...defaultWriterVoice,
    examplePosts: [],
  });
  const [saved, setSaved] = useState(false);
  const [newPost, setNewPost] = useState("");
  const [expandedPost, setExpandedPost] = useState<number | null>(null);
  const [dataLoaded, setDataLoaded] = useState(false);

  useEffect(() => {
    async function load() {
      const [kbData, voiceData] = await Promise.all([
        getKnowledgeBase(),
        getWriterVoice(),
      ]);
      setKb(kbData);
      setVoice({ ...voiceData, examplePosts: voiceData.examplePosts || [] });
      setDataLoaded(true);
    }
    load();
  }, []);

  const handleSaveBusiness = async () => {
    await saveKnowledgeBase(kb);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleSaveVoice = async () => {
    await saveWriterVoice(voice);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleResetVoice = async () => {
    const reset = { ...defaultWriterVoice, examplePosts: [] as string[] };
    setVoice(reset);
    await saveWriterVoice(reset);
  };

  const handleAddExamplePost = async () => {
    if (!newPost.trim()) return;
    const updated = {
      ...voice,
      examplePosts: [...voice.examplePosts, newPost.trim()],
    };
    setVoice(updated);
    await saveWriterVoice(updated);
    setNewPost("");
  };

  const handleRemoveExamplePost = async (index: number) => {
    const updated = {
      ...voice,
      examplePosts: voice.examplePosts.filter((_, i) => i !== index),
    };
    setVoice(updated);
    await saveWriterVoice(updated);
    if (expandedPost === index) setExpandedPost(null);
  };

  if (!dataLoaded) {
    return (
      <div className="p-6 md:p-10 max-w-4xl mx-auto animate-fade-in">
        <div className="mb-10">
          <div className="h-8 w-52 bg-surface-2 rounded animate-pulse mb-2" />
          <div className="h-4 w-80 bg-surface-2 rounded animate-pulse" />
        </div>
        <div className="bg-surface border border-border rounded-xl p-6 h-96 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto animate-fade-in">
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          Knowledge Base
        </h1>
        <p className="text-muted-foreground">
          Teach the AI about your business and writing style
        </p>
      </div>

      <div className="flex gap-1 bg-surface border border-border rounded-xl p-1 mb-8 max-w-sm">
        <button
          onClick={() => setTab("business")}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            tab === "business"
              ? "bg-primary text-white"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <BookOpen className="w-4 h-4" />
          Business
        </button>
        <button
          onClick={() => setTab("voice")}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            tab === "voice"
              ? "bg-primary text-white"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Mic className="w-4 h-4" />
          Writer Voice
        </button>
      </div>

      {tab === "business" && (
        <div className="bg-surface border border-border rounded-xl p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Business / Product Name</label>
            <input type="text" value={kb.businessName} onChange={(e) => setKb({ ...kb, businessName: e.target.value })} placeholder="e.g., Sublimb" className="w-full px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-muted text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Business Description</label>
            <textarea value={kb.businessDescription} onChange={(e) => setKb({ ...kb, businessDescription: e.target.value })} placeholder="What does your business do? What problem does it solve?" rows={3} className="w-full px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-muted text-sm resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Target Audience</label>
            <textarea value={kb.targetAudience} onChange={(e) => setKb({ ...kb, targetAudience: e.target.value })} placeholder="Who are you trying to reach?" rows={2} className="w-full px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-muted text-sm resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Key Features / Value Props</label>
            <textarea value={kb.keyFeatures} onChange={(e) => setKb({ ...kb, keyFeatures: e.target.value })} placeholder="What are the main features or benefits?" rows={3} className="w-full px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-muted text-sm resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Unique Selling Points</label>
            <textarea value={kb.uniqueSellingPoints} onChange={(e) => setKb({ ...kb, uniqueSellingPoints: e.target.value })} placeholder="What makes you different from competitors?" rows={3} className="w-full px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-muted text-sm resize-none" />
          </div>
          <button onClick={handleSaveBusiness} className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-white font-medium text-sm hover:bg-primary-hover transition-colors">
            {saved ? (<><CheckCircle className="w-4 h-4" />Saved!</>) : (<><Save className="w-4 h-4" />Save Knowledge Base</>)}
          </button>
        </div>
      )}

      {tab === "voice" && (
        <div className="space-y-6">
          <div className="bg-surface border border-border rounded-xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Customize how the AI writes. These defaults are tuned for authentic Reddit engagement.</p>
              <button onClick={handleResetVoice} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-surface-2 border border-border transition-colors shrink-0 ml-4">
                <RotateCcw className="w-3 h-3" />Reset Defaults
              </button>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Tone</label>
              <textarea value={voice.tone} onChange={(e) => setVoice({ ...voice, tone: e.target.value })} placeholder="Describe the tone of voice..." rows={2} className="w-full px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-muted text-sm resize-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Writing Style</label>
              <textarea value={voice.style} onChange={(e) => setVoice({ ...voice, style: e.target.value })} placeholder="Describe the writing style..." rows={2} className="w-full px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-muted text-sm resize-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Personality</label>
              <textarea value={voice.personality} onChange={(e) => setVoice({ ...voice, personality: e.target.value })} placeholder="Describe the personality..." rows={2} className="w-full px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-muted text-sm resize-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Example Phrases (one per line)</label>
              <textarea value={voice.examplePhrases} onChange={(e) => setVoice({ ...voice, examplePhrases: e.target.value })} placeholder="Phrases you like to use..." rows={4} className="w-full px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-muted text-sm resize-none font-mono text-xs" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Avoid These Phrases (one per line)</label>
              <textarea value={voice.avoidPhrases} onChange={(e) => setVoice({ ...voice, avoidPhrases: e.target.value })} placeholder="Phrases to avoid..." rows={4} className="w-full px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-muted text-sm resize-none font-mono text-xs" />
            </div>
            <button onClick={handleSaveVoice} className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-white font-medium text-sm hover:bg-primary-hover transition-colors">
              {saved ? (<><CheckCircle className="w-4 h-4" />Saved!</>) : (<><Save className="w-4 h-4" />Save Writer Voice</>)}
            </button>
          </div>

          <div className="bg-surface border border-border rounded-xl p-6 space-y-5">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <FileText className="w-4 h-4 text-primary" />
                <h3 className="text-base font-semibold">Example Reddit Posts</h3>
              </div>
              <p className="text-sm text-muted-foreground">Paste viral or high-performing Reddit posts you want the AI to model.</p>
            </div>

            {voice.examplePosts.length > 0 && (
              <div className="space-y-3">
                {voice.examplePosts.map((post, idx) => {
                  const isExpanded = expandedPost === idx;
                  const preview = post.length > 150 ? post.slice(0, 150) + "..." : post;
                  return (
                    <div key={idx} className="border border-border rounded-lg bg-background overflow-hidden">
                      <div className="flex items-start justify-between gap-3 p-4">
                        <button onClick={() => setExpandedPost(isExpanded ? null : idx)} className="flex-1 text-left">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">Post {idx + 1}</span>
                            <span className="text-xs text-muted">{post.split(/\s+/).length} words</span>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed">{isExpanded ? null : preview}</p>
                        </button>
                        <div className="flex items-center gap-1 shrink-0">
                          <button onClick={() => setExpandedPost(isExpanded ? null : idx)} className="p-1.5 rounded-lg hover:bg-surface-2 text-muted-foreground hover:text-foreground transition-colors">
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                          <button onClick={() => handleRemoveExamplePost(idx)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-400 transition-colors" title="Remove">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      {isExpanded && (
                        <div className="px-4 pb-4">
                          <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap border-l-2 border-primary/30 pl-4 max-h-64 overflow-y-auto">{post}</div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">Paste a Reddit Post</label>
              <textarea value={newPost} onChange={(e) => setNewPost(e.target.value)} placeholder="Paste the full text of a Reddit post you want the AI to learn from." rows={6} className="w-full px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-muted text-sm resize-none" />
              <div className="flex items-center justify-between mt-3">
                <span className="text-xs text-muted">{voice.examplePosts.length} example{voice.examplePosts.length !== 1 ? "s" : ""} saved</span>
                <button onClick={handleAddExamplePost} disabled={!newPost.trim()} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white font-medium text-sm hover:bg-primary-hover transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                  <Plus className="w-4 h-4" />Add Example Post
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
