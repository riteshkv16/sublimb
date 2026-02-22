import { KnowledgeBase, WriterVoice, PostStyle } from "./store";

interface GenerateOptions {
  kb: KnowledgeBase;
  voice: WriterVoice;
  topic: string;
  context: string;
  subreddit: string;
  style: PostStyle;
}

// ── Structural patterns extracted from example posts ──

function extractVoicePatterns(voice: WriterVoice): {
  openers: string[];
  transitions: string[];
  closers: string[];
  avgParagraphs: number;
} {
  const defaults = {
    openers: [] as string[],
    transitions: [] as string[],
    closers: [] as string[],
    avgParagraphs: 5,
  };

  if (!voice.examplePosts || voice.examplePosts.length === 0) return defaults;

  const openers: string[] = [];
  const transitions: string[] = [];
  const closers: string[] = [];
  let totalParagraphs = 0;

  for (const post of voice.examplePosts) {
    const paragraphs = post.split(/\n\n+/).filter((p) => p.trim());
    totalParagraphs += paragraphs.length;

    if (paragraphs.length > 0) {
      const firstSentence = paragraphs[0].split(/[.!?]/)[0]?.trim();
      if (firstSentence && firstSentence.length > 5) openers.push(firstSentence);
    }

    if (paragraphs.length > 1) {
      const mid = paragraphs[Math.floor(paragraphs.length / 2)];
      const firstSentence = mid.split(/[.!?]/)[0]?.trim();
      if (firstSentence && firstSentence.length > 5) transitions.push(firstSentence);
    }

    if (paragraphs.length > 0) {
      const last = paragraphs[paragraphs.length - 1];
      const lastTrimmed = last.trim();
      if (lastTrimmed.length > 5) closers.push(lastTrimmed);
    }
  }

  return {
    openers,
    transitions,
    closers,
    avgParagraphs: voice.examplePosts.length > 0
      ? Math.round(totalParagraphs / voice.examplePosts.length)
      : 5,
  };
}

function pickRandom<T>(arr: T[], fallback: T): T {
  if (arr.length === 0) return fallback;
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildVoicePhrasePool(voice: WriterVoice): string[] {
  return voice.examplePhrases
    .split("\n")
    .map((p) => p.trim())
    .filter(Boolean);
}

function insertPhrase(phrases: string[]): string {
  if (phrases.length === 0) return "";
  return pickRandom(phrases, "");
}

// Short helpers to keep templates DRY
const biz = (kb: KnowledgeBase) => kb.businessName || "my project";
const aud = (kb: KnowledgeBase) => kb.targetAudience || "our users";
const feat = (kb: KnowledgeBase) => kb.keyFeatures || "the core problem we solve";
const usp = (kb: KnowledgeBase) => kb.uniqueSellingPoints || "doing one thing really well instead of everything poorly";
const desc = (kb: KnowledgeBase) => kb.businessDescription || "building a tool that solves a real problem for real people";

// ── Storytelling templates ──

function storytellingPost(opts: GenerateOptions, patterns: ReturnType<typeof extractVoicePatterns>, phrases: string[]): { title: string; content: string }[] {
  const { kb, context, topic } = opts;
  const t = topic || kb.businessName || "building something";

  const hasExamples = patterns.openers.length > 0;
  const openStyle = hasExamples
    ? pickRandom(patterns.openers, `I've been working on ${biz(kb)}`)
    : `I've been working on ${biz(kb)}`;

  const closerStyle = hasExamples
    ? pickRandom(patterns.closers, "Would love to hear what's working for others here.")
    : "Would love to hear what's working for others here. Drop a comment if you've dealt with something similar.";

  return [
    {
      title: `How ${t} completely changed the way I work`,
      content: buildContent([
        `${openStyle} for a while now, and I wanted to share something that might help others${kb.targetAudience ? ` — especially ${aud(kb)}` : ""}.`,

        `${context
          ? `It started when I noticed ${context.toLowerCase().replace(/^i /i, "I ")}. That was the spark that set everything in motion.`
          : `It started with a problem I couldn't ignore. I kept running into the same friction over and over, and nobody seemed to have a good answer for it.`}`,

        `I tried the obvious solutions first. Cobbled together spreadsheets, tested a few tools, asked around in forums. Nothing stuck. Everything was either too bloated, too expensive, or built for a completely different use case.`,

        `${topic ? `When it comes to ${topic}, h` : "H"}ere's what I eventually learned the hard way: the people who succeed at this aren't using some secret framework. They're just relentlessly focused on the basics.`,

        `So I started building ${biz(kb)} around that idea. ${desc(kb)}. The core of it focuses on ${feat(kb)} — nothing more, nothing less.`,

        `${insertPhrase(phrases)} Most solutions in this space overcomplicate things. They add seventeen features nobody asked for and call it innovation. We went the opposite direction.`,

        `What actually makes this different is ${usp(kb)}. I know every founder says "we're different," but the proof is in how ${aud(kb)} respond when they try it. The feedback has been overwhelmingly positive — not because it does everything, but because it does the right thing well.`,

        `Three months in, I can honestly say this has fundamentally changed how I approach the work. The systems I've built, the habits I've developed, the way I think about the problem — all of it traces back to this one decision to simplify ruthlessly.`,

        `If you're in a similar situation, my advice is simple: stop looking for the perfect tool and start building the simplest version of what you actually need. You can iterate later. You can't iterate on something that doesn't exist.`,

        closerStyle,
      ]),
    },
    {
      title: `The moment I realized ${t} was actually working`,
      content: buildContent([
        hasExamples
          ? `${pickRandom(patterns.openers, "Let me tell you about")} a turning point that changed everything.`
          : `Let me tell you about a turning point with ${biz(kb)} that changed everything.`,

        `For months, I was grinding away without much to show for it. ${context
          ? `The whole journey started because ${context.toLowerCase().replace(/^i /i, "I ")} — and for a long time it felt like I was shouting into the void.`
          : `Building in silence, shipping features, watching analytics that barely moved. You know the feeling.`}`,

        `I was talking to ${aud(kb)} constantly, trying to understand what they actually needed. And here's the thing nobody tells you — they didn't care about half the features I'd built. Not even a little. They cared about ${feat(kb)} and literally nothing else.`,

        `${insertPhrase(phrases)}`,

        `That realization hit hard. I'd spent weeks building things that looked impressive on a feature list but didn't move the needle for a single user. So I stripped everything back. Cut features I was proud of. Deleted code I'd spent late nights writing.`,

        `What was left? ${usp(kb)}. That's it. And that's when things started clicking.`,

        `Within weeks, ${aud(kb)} were telling other people about it. Not because I asked them to — because the product actually solved their problem. ${desc(kb)}, and when you get that right, word of mouth happens naturally.`,

        `The lesson I keep coming back to: your users will tell you exactly what to build if you're willing to throw away what they don't need. The hard part isn't building — it's letting go of the things you built that don't matter.`,

        `The results have been night and day since then. Sometimes less really is more. Actually, scratch that — less is almost always more.`,

        closerStyle,
      ]),
    },
    {
      title: `I almost quit ${t} — here's what changed`,
      content: buildContent([
        hasExamples
          ? `${pickRandom(patterns.openers, "Real talk")} — there was a point where I was ready to walk away from all of it.`
          : `Real talk — there was a point where I was ready to walk away from ${biz(kb)} entirely.`,

        `${context
          ? `The thing that was eating at me was ${context.toLowerCase().replace(/^i /i, "I ")}. It felt insurmountable. Every morning I'd open my laptop, stare at the screen, and wonder if any of this was worth it.`
          : `Nothing was clicking. Engagement was flat. Growth was nonexistent. Every morning I'd open my laptop, stare at the screen, and wonder if I was just wasting my time.`}`,

        `${aud(kb)} weren't engaging the way I expected. I kept thinking the problem was marketing, or positioning, or pricing. I tried changing all three. Multiple times. Still nothing.`,

        `Then something unexpected happened. I ${insertPhrase(phrases) || "took a step back and looked at the problem from a completely different angle"}. Instead of asking "what features do people want?" I started asking "what's the one thing that would make someone tell their friend about this?"`,

        `The answer was staring me in the face the whole time: ${feat(kb)}. That was it. That was the thing people cared about. Everything else was noise.`,

        `I rebuilt ${biz(kb)} around that single insight. ${desc(kb)} — but now with laser focus instead of trying to be everything to everyone.`,

        `The breakthrough wasn't a new feature or a viral moment. It was ${usp(kb)}. It was deciding to do less, better. And it was being honest with myself about what was working and what I was building just to feel productive.`,

        `Six months later, I can't imagine having quit. The thing that felt like a dead end turned out to be the setup for everything that came after. If you're in that dark place right now — where nothing seems to work and you're questioning everything — just know that sometimes the breakthrough is on the other side of the breakdown.`,

        `Keep building. But build with intent.`,

        closerStyle,
      ]),
    },
  ];
}

// ── Informational templates ──

function informationalPost(opts: GenerateOptions, patterns: ReturnType<typeof extractVoicePatterns>, phrases: string[]): { title: string; content: string }[] {
  const { kb, context, topic } = opts;
  const t = topic || kb.businessName || "building a product";

  const hasExamples = patterns.openers.length > 0;
  const closerStyle = hasExamples
    ? pickRandom(patterns.closers, "What would you add to this?")
    : "Curious what others think. What's been your biggest learning?";

  return [
    {
      title: `${t} — lessons from building in the trenches`,
      content: buildContent([
        `After spending months heads-down${kb.businessName ? ` building ${biz(kb)}` : ""}, I wanted to share some honest takeaways${topic ? ` about ${topic}` : ""}. These aren't theoretical — they come from making every mistake in the book and slowly figuring out what actually works.`,

        `${context
          ? `This all came to a head recently when ${context.toLowerCase().replace(/^i /i, "I ")}. That experience crystallized a few things I'd been learning the hard way.`
          : `I've been through enough cycles of "build, launch, learn" to see the same patterns repeat. Sharing them here in case it saves someone else a few months of spinning their wheels.`}`,

        `**1. Start with the problem, not the solution**`,
        `${kb.targetAudience ? `Talking to ${aud(kb)} showed us` : "We discovered"} that most people don't need more features — they need fewer, better ones. We spent our first three months building things nobody asked for because we assumed we knew what was needed. We didn't. The moment we started with "what's actually painful right now?" instead of "what would be cool to build?" — everything shifted.`,

        `**2. ${kb.keyFeatures ? `${feat(kb)} matters more than you think` : "Focus beats feature creep every single time"}**`,
        `We stripped away everything that didn't directly serve the core use case. It felt scary. We worried users would think the product was too simple. Instead, they loved it. ${usp(kb)}. Turns out, simplicity is a feature most products forget to ship.`,

        `**3. Distribution is the product**`,
        `Nobody tells you this early enough: the best product in the world is worthless if nobody knows about it. We spent 60% of our time on distribution — writing content, engaging in communities, building relationships with ${aud(kb)}. ${insertPhrase(phrases)} That time investment paid off ten times over.`,

        `**4. Ship fast, iterate faster**`,
        `${desc(kb)}. But the first version looked nothing like what we have now. We launched embarrassingly early, got feedback, and kept improving. The best version of your product is the one people are actually using — not the one in your head.`,

        `**5. Your unfair advantage is caring more**`,
        `Most competitors treat their users like metrics. We treat ours like collaborators. Every piece of feedback becomes a conversation. Every bug report gets a personal response. That's not scalable, and I don't care. It's how you build something people genuinely love.`,

        `---`,

        closerStyle,
      ]),
    },
    {
      title: `5 things I wish I knew before ${t}`,
      content: buildContent([
        hasExamples
          ? `${pickRandom(patterns.openers, `I've been building ${biz(kb)}`)} and wanted to share some real talk${topic ? ` about ${topic}` : ""}:`
          : `I've been building ${biz(kb)} for a while now and wanted to share some real talk${topic ? ` about ${topic}` : ""}. ${context
            ? `This was especially clear when ${context.toLowerCase().replace(/^i /i, "I ")}.`
            : "These are the things I had to learn through painful experience."}`,

        `1. **Nobody cares about your product — they care about their problem.** ${kb.targetAudience ? `Once we reframed everything for ${aud(kb)}` : "Once we shifted our messaging"}, everything changed. We stopped talking about features and started talking about outcomes. Our landing page went from listing what the product does to describing what your life looks like after using it. Conversion doubled almost overnight.`,

        `2. **Your first version will be embarrassing — and that's fine.** Ship it anyway. ${insertPhrase(phrases)} I cringe looking at our V1 screenshots. The UI was rough, the onboarding was confusing, and we were missing half the features I thought were essential. But it was live. And live beats perfect every single time, because live gets you feedback and perfect gets you nothing.`,

        `3. **${kb.keyFeatures ? `${feat(kb)} is your moat` : "Find your one thing and go deep"}. Trying to do everything means doing nothing well.** We tried being a Swiss Army knife early on. Added feature after feature because competitors had them. Users got confused. Churn went up. The day we decided to be the absolute best at one thing was the day growth started compounding.`,

        `4. **Talk to users weekly — not monthly, not quarterly. Weekly.** Set up a recurring 15-minute call with 3-5 active users. You'll learn more in those calls than in months of analytics. The insights that shaped ${biz(kb)} into what it is today all came from those conversations, not from dashboards.`,

        `5. **${usp(kb)}.** Everyone has ideas. Very few actually build and ship. The gap between "I should build that" and "I shipped that" is where most people get stuck. Execution compounds. Ideas don't. ${desc(kb)} — and the reason it exists is because we actually shipped instead of planning forever.`,

        closerStyle,
      ]),
    },
    {
      title: `Anyone else struggling with ${t}? Here's what helped us`,
      content: buildContent([
        `Hey everyone,`,

        `I run ${biz(kb)} and ${topic ? `we recently went deep on ${topic}` : "we've been tackling a problem that I think a lot of people here deal with silently"}.`,

        `${context
          ? `It all started when ${context.toLowerCase().replace(/^i /i, "I ")}. I figured I couldn't be the only one dealing with this, so I wanted to break down what actually moved the needle for us.`
          : `I figured I couldn't be the only one stuck on this, so I wanted to share what actually helped — beyond the generic "just keep building" advice.`}`,

        `${kb.targetAudience ? `For those of you targeting ${aud(kb)}, h` : "H"}ere's what we found actually works:`,

        `**→ ${feat(kb)}**\nThis sounds obvious in hindsight, but we spent months overcomplicating it. The simplest version of the solution was the one that worked. We kept adding layers of complexity because we thought "more sophisticated = more valuable." Wrong. ${aud(kb)} wanted simple, fast, and reliable. That's it.`,

        `**→ Talking to people before building anything**\nBefore we wrote a single line of code for our latest iteration, we had 30+ conversations with potential users. Every assumption I had was at least partially wrong. That research saved us months of building the wrong thing.`,

        `**→ ${usp(kb)}**\nThis was the real difference-maker. Once we locked this in, everything downstream got easier — marketing, onboarding, retention. When your differentiation is clear, you stop competing on features and start competing on vision. ${insertPhrase(phrases)}`,

        `${desc(kb)}. We're still early and still learning, but the trajectory changed completely once we embraced these principles.`,

        `Has anyone else tried a similar approach? I'm genuinely curious what's worked or spectacularly failed for others here.`,
      ]),
    },
  ];
}

// ── Salesy templates ──

function salesyPost(opts: GenerateOptions, patterns: ReturnType<typeof extractVoicePatterns>, phrases: string[]): { title: string; content: string }[] {
  const { kb, context, topic } = opts;
  const t = topic || kb.businessName || "our tool";

  const hasExamples = patterns.openers.length > 0;
  const closerStyle = hasExamples
    ? pickRandom(patterns.closers, "DM me or check the link in my profile if you want to try it.")
    : "If this sounds useful, feel free to DM me or check the link in my profile.";

  return [
    {
      title: `We built ${t} to solve a problem nobody else was fixing`,
      content: buildContent([
        hasExamples
          ? `${pickRandom(patterns.openers, "Quick backstory on why we built this")}:`
          : `Quick backstory on why we built this:`,

        `${kb.targetAudience ? `We kept hearing from ${aud(kb)}` : "We kept hearing the same complaint from founders"} — existing tools are overcomplicated, overpriced, or just don't work for their specific use case. ${context
          ? `We saw this firsthand when ${context.toLowerCase().replace(/^i /i, "I ")} — and realized the gap in the market was bigger than we thought.`
          : `And it wasn't a niche complaint. Everywhere we looked — Reddit, Twitter, Slack communities — people were saying the same thing.`}`,

        `So we decided to do something about it. We built ${biz(kb)} from the ground up with one guiding principle: solve the actual problem, not the problem we wished existed. ${desc(kb)}.`,

        `**What it does:**`,
        `${feat(kb)}. We deliberately left out the bloat that makes most tools in this space feel like you need a PhD to use them. Every feature we ship has to pass one test: "Does this directly help ${aud(kb)} get the result they came for?" If the answer is no, it doesn't ship.`,

        `**Why it's different:**`,
        `${usp(kb)}. ${insertPhrase(phrases)} We're not trying to replace your entire workflow. We're trying to be the one tool you actually enjoy opening because it does exactly what you need, fast, without the learning curve.`,

        `**Where we are now:**`,
        `We're still early — actively shipping improvements every week and obsessively responsive to feedback. The core is solid, the roadmap is user-driven, and we're building this in public because we believe the best products are shaped by the people who use them.`,

        `We're not asking you to commit to anything. Just try it, poke around, and tell us what you think. Honest feedback — even harsh feedback — is more valuable to us than polite silence.`,

        closerStyle,
      ]),
    },
    {
      title: `Launching ${t} today — built this for ${kb.targetAudience || "people like us"}`,
      content: buildContent([
        `Hey r/${opts.subreddit},`,

        `After months of building, talking to users, and iterating on feedback, we're finally launching ${biz(kb)}. ${context
          ? `The whole idea came from ${context.toLowerCase().replace(/^i /i, "I ")} — and we've been heads-down ever since turning that frustration into something useful.`
          : `This has been a labor of love and I wanted to share it with this community first because you've been a constant source of insight and inspiration.`}`,

        `**The problem we're solving:**`,
        `${kb.targetAudience ? `${aud(kb)} have` : "Most people in this space have"} been stuck with tools that are either too complex, too expensive, or built for enterprise teams with dedicated ops people. If you're a solo founder, a small team, or just someone who wants to get things done without wrestling with software — you've felt this pain.`,

        `**What we built:**`,
        `${desc(kb)}. The key features center around ${feat(kb)}. We built this for people who value their time and want a tool that respects it.`,

        `**What makes us different:**`,
        `${usp(kb)}. We didn't start with a feature list and work backwards. We started with the experience we wanted ${aud(kb)} to have and built only what was necessary to deliver it. ${insertPhrase(phrases)}`,

        `**What we're asking for:**`,
        `Honest feedback. We're not looking for validation — we're looking for the rough edges we can't see. What's confusing? What's missing? What would make this a no-brainer for you? Every piece of feedback shapes what we build next.`,

        `Would love honest feedback. What would make this a must-have for you?`,

        closerStyle,
      ]),
    },
    {
      title: `${kb.targetAudience || "Founders"}: we made ${t} because we needed it ourselves`,
      content: buildContent([
        `I'm a ${kb.targetAudience ? `founder building for ${aud(kb)}` : "builder"} and I got tired of paying hundreds a month for tools that did too much and none of it well. ${context
          ? `The breaking point was when ${context.toLowerCase().replace(/^i /i, "I ")}. That's when I decided to build exactly what I needed instead of settling for what existed.`
          : `The breaking point was watching my team spend more time learning tools than doing the work. Something was fundamentally broken.`}`,

        `So I built ${biz(kb)}. Not because the world needed another SaaS product — but because ${aud(kb)} deserved something that actually worked the way they think.`,

        `${desc(kb)}. Here's what we focused on:`,

        `**→ ${feat(kb)}**\nThis is the core. Everything else is in service of making this as fast, intuitive, and reliable as possible. No feature bloat. No "enterprise tier" gatekeeping. Just the tool, doing the job.`,

        `**→ ${usp(kb)}**\nThis isn't marketing speak. It's the actual architectural decision we made on day one: build for the individual, not the org chart. Every interaction is designed for someone who's doing the work themselves, not delegating to a team of five.`,

        `${insertPhrase(phrases)}`,

        `We've been using this internally for months and it's completely changed how we work. The feedback from early users has been incredible — not "this is nice" but "I've been looking for something like this for years."`,

        `It's free to try and I genuinely want feedback. Not the polite kind — the "this is broken" and "I wish it did X" kind. That's the feedback that makes products great.`,

        `What would you want to see in a tool like this? Drop a comment or DM me — I read and respond to everything.`,

        closerStyle,
      ]),
    },
  ];
}

// ── Helpers ──

function buildContent(parts: (string | null)[]): string {
  return parts
    .filter((p): p is string => p !== null && p.trim() !== "")
    .join("\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function applyVoice(content: string, voice: WriterVoice): string {
  let result = content;

  if (voice.avoidPhrases) {
    const phrases = voice.avoidPhrases.split("\n").filter(Boolean);
    for (const phrase of phrases) {
      const escaped = phrase.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (escaped) {
        result = result.replace(new RegExp(escaped, "gi"), "");
      }
    }
  }

  return result.replace(/\n{3,}/g, "\n\n").trim();
}

// ── Public API ──

export function generateRedditPost(
  kb: KnowledgeBase,
  voice: WriterVoice,
  topic: string,
  context: string,
  subreddit: string,
  style: PostStyle
): { title: string; content: string } {
  const patterns = extractVoicePatterns(voice);
  const phrases = buildVoicePhrasePool(voice);
  const opts: GenerateOptions = { kb, voice, topic, context, subreddit, style };

  let pool: { title: string; content: string }[];
  switch (style) {
    case "storytelling":
      pool = storytellingPost(opts, patterns, phrases);
      break;
    case "informational":
      pool = informationalPost(opts, patterns, phrases);
      break;
    case "salesy":
      pool = salesyPost(opts, patterns, phrases);
      break;
  }

  const pick = pool[Math.floor(Math.random() * pool.length)];
  return { title: pick.title, content: applyVoice(pick.content, voice) };
}

export function generateMultiplePosts(
  kb: KnowledgeBase,
  voice: WriterVoice,
  topic: string,
  context: string,
  subreddit: string,
  style: PostStyle,
  count: number = 3
): { title: string; content: string }[] {
  const patterns = extractVoicePatterns(voice);
  const phrases = buildVoicePhrasePool(voice);
  const opts: GenerateOptions = { kb, voice, topic, context, subreddit, style };

  let pool: { title: string; content: string }[];
  switch (style) {
    case "storytelling":
      pool = storytellingPost(opts, patterns, phrases);
      break;
    case "informational":
      pool = informationalPost(opts, patterns, phrases);
      break;
    case "salesy":
      pool = salesyPost(opts, patterns, phrases);
      break;
  }

  const result: { title: string; content: string }[] = [];
  const usedIndices = new Set<number>();

  for (let i = 0; i < Math.min(count, pool.length); i++) {
    let idx: number;
    do {
      idx = Math.floor(Math.random() * pool.length);
    } while (usedIndices.has(idx) && usedIndices.size < pool.length);
    usedIndices.add(idx);

    result.push({
      title: pool[idx].title,
      content: applyVoice(pool[idx].content, voice),
    });
  }

  return result;
}
