"use client";

import { useEffect, useState } from "react";
import {
  Copy,
  CheckCircle,
  Sparkles,
  RefreshCw,
  Save,
  ChevronDown,
  BookOpen,
  MessageSquare,
  TrendingUp,
} from "lucide-react";
import {
  getKnowledgeBase,
  getWriterVoice,
  savePost,
  KnowledgeBase,
  WriterVoice,
  PostStyle,
} from "@/lib/store";
import { generateRedditPost, generateMultiplePosts } from "@/lib/ai";

const POPULAR_SUBREDDITS = [
  "Entrepreneur",
  "SideProject",
  "startups",
  "indiehackers",
  "SaaS",
  "smallbusiness",
  "marketing",
  "growthhacking",
  "webdev",
  "technology",
];

const POST_STYLES: {
  value: PostStyle;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    value: "storytelling",
    label: "Storytelling",
    description: "Personal narrative that hooks readers",
    icon: BookOpen,
  },
  {
    value: "informational",
    label: "Informational",
    description: "Value-packed tips and insights",
    icon: MessageSquare,
  },
  {
    value: "salesy",
    label: "Salesy",
    description: "Product-forward with a clear pitch",
    icon: TrendingUp,
  },
];

interface PostResult {
  title: string;
  content: string;
  saved: boolean;
}

export default function WriterPage() {
  const [kb, setKb] = useState<KnowledgeBase | null>(null);
  const [voice, setVoice] = useState<WriterVoice | null>(null);
  const [topic, setTopic] = useState("");
  const [context, setContext] = useState("");
  const [subreddit, setSubreddit] = useState("Entrepreneur");
  const [style, setStyle] = useState<PostStyle>("storytelling");
  const [results, setResults] = useState<PostResult[]>([]);
  const [generating, setGenerating] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [showSubreddits, setShowSubreddits] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);

  useEffect(() => {
    async function load() {
      const [kbData, voiceData] = await Promise.all([
        getKnowledgeBase(),
        getWriterVoice(),
      ]);
      setKb(kbData);
      setVoice(voiceData);
      setDataLoaded(true);
    }
    load();
  }, []);

  const handleGenerate = () => {
    if (!kb || !voice) return;
    setGenerating(true);
    setResults([]);

    setTimeout(() => {
      const posts = generateMultiplePosts(
        kb,
        voice,
        topic,
        context,
        subreddit,
        style,
        3
      );
      setResults(posts.map((p) => ({ ...p, saved: false })));
      setGenerating(false);
    }, 1200);
  };

  const handleRegenerate = (idx: number) => {
    if (!kb || !voice) return;
    const post = generateRedditPost(kb, voice, topic, context, subreddit, style);
    setResults((prev) => {
      const next = [...prev];
      next[idx] = { ...post, saved: false };
      return next;
    });
  };

  const handleCopy = async (idx: number) => {
    const post = results[idx];
    const text = `${post.title}\n\n${post.content}`;
    await navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const handleSave = async (idx: number) => {
    const post = results[idx];
    await savePost({
      title: post.title,
      content: post.content,
      subreddit,
      status: "draft",
    });
    setResults((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], saved: true };
      return next;
    });
  };

  const kbReady = kb && kb.businessName;
  const voiceHasExamples =
    voice && voice.examplePosts && voice.examplePosts.length > 0;

  if (!dataLoaded) {
    return (
      <div className="p-6 md:p-10 max-w-5xl mx-auto animate-fade-in">
        <div className="mb-10">
          <div className="h-8 w-40 bg-surface-2 rounded animate-pulse mb-2" />
          <div className="h-4 w-80 bg-surface-2 rounded animate-pulse" />
        </div>
        <div className="bg-surface border border-border rounded-xl p-6 h-64 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto animate-fade-in">
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight mb-2">AI Writer</h1>
        <p className="text-muted-foreground">
          Generate authentic Reddit posts powered by your knowledge base
          {voiceHasExamples && (
            <span className="text-primary">
              {" "}
              &middot; Modeling from {voice.examplePosts.length} example post
              {voice.examplePosts.length !== 1 ? "s" : ""}
            </span>
          )}
        </p>
      </div>

      <div className="bg-surface border border-border rounded-xl p-6 mb-8">
        <div className="mb-6">
          <label className="block text-sm font-medium mb-3 text-muted-foreground">
            Post Style
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {POST_STYLES.map((s) => {
              const isActive = style === s.value;
              return (
                <button
                  key={s.value}
                  onClick={() => setStyle(s.value)}
                  className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all ${
                    isActive
                      ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                      : "border-border hover:border-border-hover hover:bg-surface-hover"
                  }`}
                >
                  <s.icon
                    className={`w-5 h-5 mt-0.5 shrink-0 ${
                      isActive ? "text-primary" : "text-muted"
                    }`}
                  />
                  <div>
                    <span
                      className={`text-sm font-medium block ${
                        isActive ? "text-primary" : "text-foreground"
                      }`}
                    >
                      {s.label}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {s.description}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium mb-2 text-muted-foreground">
              Topic / Focus
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., building in public, cold outreach, MVP launch"
              className="w-full px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-muted text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-muted-foreground">
              Target Subreddit
            </label>
            <div className="relative">
              <button
                onClick={() => setShowSubreddits(!showSubreddits)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-background border border-border text-foreground text-sm"
              >
                <span>r/{subreddit}</span>
                <ChevronDown className="w-4 h-4 text-muted" />
              </button>
              {showSubreddits && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-surface-2 border border-border rounded-lg shadow-xl z-20 max-h-48 overflow-y-auto">
                  {POPULAR_SUBREDDITS.map((sub) => (
                    <button
                      key={sub}
                      onClick={() => {
                        setSubreddit(sub);
                        setShowSubreddits(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 text-sm hover:bg-surface-hover transition-colors ${
                        sub === subreddit ? "text-primary" : "text-foreground"
                      }`}
                    >
                      r/{sub}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium mb-2 text-muted-foreground">
            Additional Context
          </label>
          <textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="Give more details about what this post should cover. E.g., 'We just hit 1k users and I want to share the growth tactics that worked. Focus on organic Reddit strategies and how we got our first 100 users.'"
            rows={3}
            className="w-full px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-muted text-sm resize-none"
          />
          <p className="text-xs text-muted mt-2">
            The more context you provide, the more tailored your posts will be
          </p>
        </div>

        {!kbReady && (
          <div className="mb-4 p-3 rounded-lg bg-primary/5 border border-primary/20 text-sm text-muted-foreground">
            <span className="text-primary font-medium">Tip:</span> Set up your{" "}
            <a href="/knowledge" className="text-primary underline">
              Knowledge Base
            </a>{" "}
            first for more personalized posts.
          </div>
        )}

        {!voiceHasExamples && (
          <div className="mb-4 p-3 rounded-lg bg-surface-2 border border-border text-sm text-muted-foreground">
            <span className="text-foreground font-medium">Pro tip:</span> Add{" "}
            <a href="/knowledge" className="text-primary underline">
              example Reddit posts
            </a>{" "}
            to your Writer Voice so the AI can model your style.
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={generating}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-white font-medium text-sm hover:bg-primary-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed animate-pulse-glow"
        >
          {generating ? (
            <>
              <Sparkles className="w-4 h-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Generate Posts
            </>
          )}
        </button>
      </div>

      {results.length > 0 && (
        <div className="space-y-6">
          <h2 className="text-lg font-semibold">
            Generated Posts ({results.length})
          </h2>

          {results.map((post, idx) => (
            <div
              key={idx}
              className="bg-surface border border-border rounded-xl p-6 animate-fade-in"
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                    r/{subreddit}
                  </span>
                  <span className="text-xs font-medium text-muted-foreground bg-surface-2 px-2 py-0.5 rounded-full capitalize">
                    {style}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleRegenerate(idx)}
                    className="p-2 rounded-lg hover:bg-surface-2 text-muted-foreground hover:text-foreground transition-colors"
                    title="Regenerate"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleCopy(idx)}
                    className="p-2 rounded-lg hover:bg-surface-2 text-muted-foreground hover:text-foreground transition-colors"
                    title="Copy"
                  >
                    {copiedIdx === idx ? (
                      <CheckCircle className="w-4 h-4 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    onClick={() => handleSave(idx)}
                    disabled={post.saved}
                    className={`p-2 rounded-lg transition-colors ${
                      post.saved
                        ? "text-green-400"
                        : "hover:bg-surface-2 text-muted-foreground hover:text-foreground"
                    }`}
                    title={post.saved ? "Saved" : "Save to dashboard"}
                  >
                    {post.saved ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <h3 className="text-lg font-semibold mb-3">{post.title}</h3>
              <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap border-l-2 border-primary/30 pl-4">
                {post.content}
              </div>
            </div>
          ))}
        </div>
      )}

      {generating && (
        <div className="space-y-6">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="bg-surface border border-border rounded-xl p-6 animate-pulse"
            >
              <div className="h-4 bg-surface-2 rounded w-20 mb-4" />
              <div className="h-6 bg-surface-2 rounded w-3/4 mb-4" />
              <div className="space-y-2">
                <div className="h-3 bg-surface-2 rounded w-full" />
                <div className="h-3 bg-surface-2 rounded w-5/6" />
                <div className="h-3 bg-surface-2 rounded w-4/6" />
                <div className="h-3 bg-surface-2 rounded w-full" />
                <div className="h-3 bg-surface-2 rounded w-3/4" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
