import { createClient } from "@/lib/supabase/client";

export interface Profile {
  name: string;
  email: string;
  founderType: "solopreneur" | "agency_owner" | "student" | "brand" | "other";
}

export interface KnowledgeBase {
  businessName: string;
  businessDescription: string;
  targetAudience: string;
  keyFeatures: string;
  uniqueSellingPoints: string;
}

export type PostStyle = "storytelling" | "informational" | "salesy";

export interface WriterVoice {
  tone: string;
  style: string;
  personality: string;
  examplePhrases: string;
  avoidPhrases: string;
  examplePosts: string[];
}

export interface GeneratedPost {
  id: string;
  title: string;
  content: string;
  subreddit: string;
  createdAt: string;
  status: "draft" | "copied" | "posted";
}

export const defaultProfile: Profile = {
  name: "",
  email: "",
  founderType: "solopreneur",
};

export const defaultKnowledgeBase: KnowledgeBase = {
  businessName: "",
  businessDescription: "",
  targetAudience: "",
  keyFeatures: "",
  uniqueSellingPoints: "",
};

export const defaultWriterVoice: WriterVoice = {
  tone: "Conversational and authentic — like talking to a friend who happens to be an expert",
  style: "Short paragraphs, direct sentences. Use analogies. Break complex ideas into digestible bites.",
  personality: "Helpful, slightly opinionated, grounded in real experience. Not salesy.",
  examplePhrases: "Here's what actually worked for me...\nHonestly, most people overcomplicate this.\nThe thing nobody tells you is...",
  avoidPhrases: "Buy now!\nGame-changer\nRevolutionary\n10x your results",
  examplePosts: [],
};

// ── Profile ──

export async function getProfile(): Promise<Profile> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return defaultProfile;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!data) return { ...defaultProfile, email: user.email || "" };

  return {
    name: data.name || "",
    email: data.email || user.email || "",
    founderType: data.founder_type || "solopreneur",
  };
}

export async function saveProfile(profile: Profile): Promise<void> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from("profiles").upsert(
    {
      user_id: user.id,
      name: profile.name,
      email: profile.email,
      founder_type: profile.founderType,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );
}

// ── Knowledge Base ──

export async function getKnowledgeBase(): Promise<KnowledgeBase> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return defaultKnowledgeBase;

  const { data } = await supabase
    .from("knowledge_bases")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!data) return defaultKnowledgeBase;

  return {
    businessName: data.business_name || "",
    businessDescription: data.business_description || "",
    targetAudience: data.target_audience || "",
    keyFeatures: data.key_features || "",
    uniqueSellingPoints: data.unique_selling_points || "",
  };
}

export async function saveKnowledgeBase(kb: KnowledgeBase): Promise<void> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from("knowledge_bases").upsert(
    {
      user_id: user.id,
      business_name: kb.businessName,
      business_description: kb.businessDescription,
      target_audience: kb.targetAudience,
      key_features: kb.keyFeatures,
      unique_selling_points: kb.uniqueSellingPoints,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );
}

// ── Writer Voice ──

export async function getWriterVoice(): Promise<WriterVoice> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return defaultWriterVoice;

  const { data } = await supabase
    .from("writer_voices")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!data) return defaultWriterVoice;

  return {
    tone: data.tone || defaultWriterVoice.tone,
    style: data.style || defaultWriterVoice.style,
    personality: data.personality || defaultWriterVoice.personality,
    examplePhrases: data.example_phrases || defaultWriterVoice.examplePhrases,
    avoidPhrases: data.avoid_phrases || defaultWriterVoice.avoidPhrases,
    examplePosts: data.example_posts || [],
  };
}

export async function saveWriterVoice(voice: WriterVoice): Promise<void> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from("writer_voices").upsert(
    {
      user_id: user.id,
      tone: voice.tone,
      style: voice.style,
      personality: voice.personality,
      example_phrases: voice.examplePhrases,
      avoid_phrases: voice.avoidPhrases,
      example_posts: voice.examplePosts,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );
}

// ── Generated Posts ──

export async function getPosts(): Promise<GeneratedPost[]> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from("generated_posts")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (!data) return [];

  return data.map((row) => ({
    id: row.id,
    title: row.title,
    content: row.content,
    subreddit: row.subreddit,
    createdAt: row.created_at,
    status: row.status,
  }));
}

export async function savePost(
  post: Omit<GeneratedPost, "id" | "createdAt">
): Promise<GeneratedPost | null> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("generated_posts")
    .insert({
      user_id: user.id,
      title: post.title,
      content: post.content,
      subreddit: post.subreddit,
      status: post.status,
    })
    .select()
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    title: data.title,
    content: data.content,
    subreddit: data.subreddit,
    createdAt: data.created_at,
    status: data.status,
  };
}

export async function updatePostStatus(
  id: string,
  status: GeneratedPost["status"]
): Promise<void> {
  const supabase = createClient();
  await supabase.from("generated_posts").update({ status }).eq("id", id);
}

export async function deletePost(id: string): Promise<void> {
  const supabase = createClient();
  await supabase.from("generated_posts").delete().eq("id", id);
}
