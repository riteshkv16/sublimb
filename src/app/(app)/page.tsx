"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  PenTool,
  Copy,
  CheckCircle,
  Trash2,
  TrendingUp,
  FileText,
  Clock,
  ArrowRight,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  getPosts,
  updatePostStatus,
  deletePost,
  GeneratedPost,
} from "@/lib/store";

function getPostsByWeek(posts: GeneratedPost[]) {
  const weeks: Record<string, number> = {};
  const now = new Date();

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    weeks[key] = 0;
  }

  for (const post of posts) {
    const d = new Date(post.createdAt);
    const key = d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    if (key in weeks) weeks[key]++;
  }

  return Object.entries(weeks).map(([name, posts]) => ({ name, posts }));
}

export default function Dashboard() {
  const [posts, setPosts] = useState<GeneratedPost[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadPosts = useCallback(async () => {
    const data = await getPosts();
    setPosts(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handleCopy = async (post: GeneratedPost) => {
    const text = `**${post.title}**\n\n${post.content}`;
    await navigator.clipboard.writeText(text);
    await updatePostStatus(post.id, "copied");
    setCopiedId(post.id);
    await loadPosts();
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (id: string) => {
    await deletePost(id);
    await loadPosts();
  };

  const chartData = getPostsByWeek(posts);
  const totalPosts = posts.length;
  const copiedPosts = posts.filter(
    (p) => p.status === "copied" || p.status === "posted"
  ).length;
  const recentPosts = posts.slice(0, 5);

  if (loading) {
    return (
      <div className="p-6 md:p-10 max-w-6xl mx-auto animate-fade-in">
        <div className="mb-10">
          <div className="h-8 w-48 bg-surface-2 rounded animate-pulse mb-2" />
          <div className="h-4 w-72 bg-surface-2 rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-surface border border-border rounded-xl p-5 h-28 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto animate-fade-in">
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your Reddit marketing activity
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <div className="bg-surface border border-border rounded-xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <FileText className="w-4 h-4 text-primary" />
            </div>
            <span className="text-sm text-muted-foreground font-medium">
              Total Posts
            </span>
          </div>
          <p className="text-3xl font-bold">{totalPosts}</p>
        </div>

        <div className="bg-surface border border-border rounded-xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Copy className="w-4 h-4 text-primary" />
            </div>
            <span className="text-sm text-muted-foreground font-medium">
              Copied Posts
            </span>
          </div>
          <p className="text-3xl font-bold">{copiedPosts}</p>
        </div>

        <div className="bg-surface border border-border rounded-xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <TrendingUp className="w-4 h-4 text-primary" />
            </div>
            <span className="text-sm text-muted-foreground font-medium">
              This Week
            </span>
          </div>
          <p className="text-3xl font-bold">
            {
              posts.filter((p) => {
                const d = new Date(p.createdAt);
                const week = new Date();
                week.setDate(week.getDate() - 7);
                return d > week;
              }).length
            }
          </p>
        </div>
      </div>

      <div className="bg-surface border border-border rounded-xl p-6 mb-10">
        <h2 className="text-lg font-semibold mb-4">
          Post Activity (Last 7 Days)
        </h2>
        {totalPosts === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <TrendingUp className="w-10 h-10 mb-3 text-muted" />
            <p className="text-sm">
              No posts yet. Generate your first post to see analytics.
            </p>
            <Link
              href="/writer"
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-hover transition-colors"
            >
              <PenTool className="w-4 h-4" />
              Write Your First Post
            </Link>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
              <XAxis
                dataKey="name"
                stroke="#737373"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#737373"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  background: "#1e1e1e",
                  border: "1px solid #2a2a2a",
                  borderRadius: "8px",
                  fontSize: "13px",
                  color: "#f5f5f5",
                }}
              />
              <Bar
                dataKey="posts"
                fill="#dc2626"
                radius={[4, 4, 0, 0]}
                maxBarSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="bg-surface border border-border rounded-xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold">Recent Posts</h2>
          {posts.length > 0 && (
            <Link
              href="/writer"
              className="text-sm text-primary hover:text-primary-hover font-medium inline-flex items-center gap-1 transition-colors"
            >
              New Post <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {recentPosts.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            <Clock className="w-10 h-10 mx-auto mb-3 text-muted" />
            <p className="text-sm">No posts generated yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentPosts.map((post) => (
              <div
                key={post.id}
                className="group flex items-start justify-between gap-4 p-4 rounded-lg border border-border hover:border-border-hover transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                      r/{post.subreddit}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        post.status === "copied"
                          ? "bg-green-500/10 text-green-400"
                          : post.status === "posted"
                          ? "bg-blue-500/10 text-blue-400"
                          : "bg-surface-2 text-muted-foreground"
                      }`}
                    >
                      {post.status}
                    </span>
                  </div>
                  <h3 className="font-medium text-sm truncate">{post.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(post.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleCopy(post)}
                    className="p-2 rounded-lg hover:bg-surface-2 text-muted-foreground hover:text-foreground transition-colors"
                    title="Copy to clipboard"
                  >
                    {copiedId === post.id ? (
                      <CheckCircle className="w-4 h-4 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    onClick={() => handleDelete(post.id)}
                    className="p-2 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-400 transition-colors"
                    title="Delete post"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
