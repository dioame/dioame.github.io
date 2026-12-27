/**
 * The story. One entry per stage of construction, in the order the building goes up.
 * The 3D side of each stage lives in model.ts, keyed by position in this list.
 *
 * `callouts` are drawing-style annotations pinned to a point on the model (x, y, z).
 */
export type Row = { label: string; skills: readonly string[] };
export type Link = { title: string; note: string; href: string };
/** Shown as a logo tile that opens the store page. */
export type App = { title: string; icon: string; href: string };
export type Callout = { text: string; at: readonly [number, number, number] };

export type Stage = {
  id: string;
  /** Short construction name, used by the level gauge. */
  name: string;
  heading: string;
  body: string;
  rows?: readonly Row[];
  apps?: readonly App[];
  links?: readonly Link[];
  callouts?: readonly Callout[];
};

const PLAY = "https://play.google.com/store/apps/details?id=";
const CATALOGUE = "https://apps.rendovations.com/creators/dioame-jade-rendon";

export const stages: readonly Stage[] = [
  {
    id: "plans",
    name: "Plans",
    heading: "I build software from the ground up.",
    body: "I'm Dioame Jade, a full-stack developer, game developer and video creator in the Philippines. Scroll to put up a building. Every stage is a part of the work I can do for you.",
  },
  {
    id: "groundwork",
    name: "Groundwork",
    heading: "First, know who you're hiring.",
    body: "I've been building web and mobile systems since 2018. I develop systems for government and private organizations, and I take on projects for clients.",
  },
  {
    id: "foundation",
    name: "Foundation",
    heading: "A foundation that holds your data.",
    body: "Nobody sees this part, and everything rests on it. I start with a sound database and a documented API, so the product can grow without being rebuilt.",
    rows: [
      { label: "Databases", skills: ["MySQL", "Complex Queries", "NoSQL", "Firebase", "Supabase"] },
      { label: "APIs", skills: ["API-Based Systems", "API Integration", "Third-party APIs"] },
    ],
    callouts: [
      { text: "MySQL", at: [3.75, -0.5, 2.25] },
      { text: "Firebase", at: [3.75, -0.5, -0.75] },
      { text: "Supabase", at: [0.75, -0.5, 2.25] },
      { text: "API layer", at: [2.6, 0.1, 1.2] },
    ],
  },
  {
    id: "frame",
    name: "Frame",
    heading: "A frame made of proven code.",
    body: "The structure that carries every feature. I use established languages and frameworks, so another developer can read it and you're never locked in to me.",
    rows: [
      { label: "Languages", skills: ["HTML", "JavaScript", "PHP", "Node.js", "Python"] },
      { label: "Frameworks", skills: ["Laravel", "React.js", "Vue.js", "Django"] },
    ],
    links: [
      { title: "WamPOS", note: "Offline grocery point of sale", href: "https://wampos.vercel.app/login" },
      { title: "FundTracker Pro", note: "Personal finance tracking", href: "https://myfundtracker-lime.vercel.app/" },
    ],
    callouts: [
      { text: "React.js", at: [0.75, 9.45, 2.25] },
      { text: "Laravel", at: [0.75, 6.3, 2.25] },
      { text: "Node.js", at: [3.75, 4.2, 2.25] },
      { text: "Python", at: [3.75, 2.1, 0.75] },
      { text: "PHP", at: [3.75, 0.7, 2.25] },
    ],
  },
  {
    id: "services",
    name: "Services",
    heading: "Plumbing you won't have to think about.",
    body: "Releases, servers and hosting run through the core of the building. I automate deployment and keep cloud costs in view, so shipping an update stays routine.",
    rows: [
      { label: "CI/CD", skills: ["Jenkins", "GitLab Runners", "Gitflow", "Docker"] },
      { label: "Servers", skills: ["Nginx", "Caddy Server", "Linux", "AWS Linux"] },
      { label: "Cloud", skills: ["EC2", "RDS", "AWS Integration"] },
    ],
    callouts: [
      { text: "AWS", at: [-0.6, 10.9, 0.1] },
      { text: "Docker", at: [0.2, 7.9, 1.85] },
      { text: "CI/CD pipeline", at: [0.45, 5.2, 1.85] },
      { text: "Nginx", at: [3.2, 3, 1.85] },
    ],
  },
  {
    id: "entrance",
    name: "Entrance",
    heading: "Doors that open for the right people.",
    body: "Sign-in, permissions and payments sit at the front door. Your users get in with one account, their money moves safely, and everyone else stays outside.",
    rows: [
      { label: "Sign-in", skills: ["Laravel Passport", "Laravel Sanctum", "JWT", "SSO Systems"] },
      { label: "Payments", skills: ["PayMongo", "Stripe", "AltPayNet"] },
      { label: "Real-time", skills: ["Laravel Reverb", "WebSockets"] },
    ],
    links: [
      { title: "WamiSSO showcase", note: "Single sign-on product, on video", href: "https://www.youtube.com/watch?v=J2_OQA63ezU" },
    ],
    callouts: [
      { text: "Payments", at: [2.25, 0.75, 3.05] },
      { text: "Single sign-on", at: [0.72, 1.45, 3.4] },
      { text: "Access tokens", at: [0.62, 0.42, 3.55] },
    ],
  },
  {
    id: "facade",
    name: "Facade",
    heading: "The part your users touch.",
    body: "This is what people see, so it has to feel right on the phone in their hand. I've released field and employee apps on Google Play that teams use in their daily work.",
    rows: [
      { label: "Mobile", skills: ["FlutterFlow", "API Integration", "Offline Maps", "Geotagging"] },
      { label: "Web", skills: ["React.js", "Vue.js", "Frontend Skills"] },
    ],
    apps: [
      { title: "WorkSPACE", icon: "workspace", href: `${PLAY}gov.dswdcaraga.dswdworkspace` },
      { title: "FAITH Mobile", icon: "faith", href: `${PLAY}gov.dswdfocrg.faithmobile` },
      { title: "PAID Mobile", icon: "paid", href: `${PLAY}gov.dswdfocrg.paid` },
    ],
    callouts: [
      { text: "Interface", at: [0.8, 9, 1.5] },
      { text: "Mobile apps", at: [3.8, 3.6, 1.5] },
      { text: "Web apps", at: [3.8, 1.6, 0] },
    ],
  },
  {
    id: "lights",
    name: "Lights",
    heading: "Smart where it saves you work.",
    body: "Once the building stands, AI switches it on. I develop with AI agents, MCP tools and agent skills, and I review everything that ships. I keep up with the frontier models, so each task goes to the one that suits it.",
    rows: [
      { label: "In your product", skills: ["OpenAI API", "Google Gemini", "Amazon Bedrock"] },
      { label: "Agentic work", skills: ["Agentic Development", "MCP Integration", "Agent Skills", "Frontier Model Selection", "Prompt Engineering"] },
      { label: "Tools", skills: ["Claude", "Cursor", "Codex", "Devin", "GitHub Copilot"] },
    ],
    apps: [{ title: "Kaagap-AI Lokal", icon: "kaagap", href: `${PLAY}gov.dswdcaraga.kaagapailokal` }],
    callouts: [
      { text: "AI agents", at: [0.8, 9, 1.5] },
      { text: "MCP tools", at: [0.8, 6.8, 0] },
      { text: "Agent skills", at: [3.8, 3.6, 1.5] },
      { text: "Model choice", at: [3.8, 1.6, 0] },
    ],
  },
  {
    id: "terrace",
    name: "Terrace",
    heading: "A floor made for play.",
    body: "I design and release my own games: a card battler, a 3D survival game and a home builder. This terrace is the five-lane arena from Heroes of Wami.",
    rows: [
      { label: "Gameplay", skills: ["Game Design", "Card Battler Mechanics", "Cross-Platform Gameplay"] },
      { label: "Graphics", skills: ["WebGL", "Canvas / HTML5 Games"] },
      { label: "3D pipeline", skills: ["Unity", "Blender", "Auto-Rigging"] },
      { label: "AI agents", skills: ["Devin for game development"] },
    ],
    apps: [
      { title: "Heroes of Wami", icon: "heroes-of-wami", href: `${PLAY}com.rendovations.heroesofwami` },
      { title: "Karaga Z", icon: "karaga-z", href: `${PLAY}com.karagaz.game` },
      { title: "Jam Builder", icon: "jambuilder", href: `${PLAY}com.rendovations.jambuilder` },
    ],
    links: [
      { title: "Heroes of Wami on the web", note: "No install needed", href: "https://wami-heroes.rendovations.com/" },
      { title: "wam3dgen", note: "Open source, 2D image to Unity model", href: "https://github.com/dioame/wam3dgen" },
    ],
    callouts: [
      { text: "Five elements", at: [3.43, 4.95, -1.75] },
      { text: "Five lanes", at: [3.3, 4.42, 0.4] },
    ],
  },
  {
    id: "screen",
    name: "Screen",
    heading: "A sign people stop to watch.",
    body: "Good work still has to be noticed. I edit trailers, product showcases and AI-made stories that show people what you built and why it matters.",
    rows: [
      { label: "Production", skills: ["AI Video Editing", "AI Video Generation"] },
      { label: "Formats", skills: ["Game Trailers", "Product Showcases", "Visual Storytelling"] },
    ],
    links: [
      { title: "Heroes of Wami trailer", note: "YouTube", href: "https://www.youtube.com/watch?v=_4fZ-thdHJA" },
      { title: "All AI videos", note: "WamiVids", href: "https://wamivids.rendovations.com/creator/5/wammycoder" },
    ],
  },
  {
    id: "track-record",
    name: "Sign-off",
    heading: "Signed off by years of real use.",
    body: "The crane comes down and the building goes to work. These are the places that have relied on mine.",
    links: [
      { title: "App catalogue on AppsRecord", note: "Apps I've shipped, with live pages", href: CATALOGUE },
    ],
  },
  {
    id: "contact",
    name: "Handover",
    heading: "Now let's build yours.",
    body: "Tell me what you need in a few sentences. I typically reply within one business day.",
  },
];

/** Stages from this index on are set at night, with light text. */
export const NIGHT_FROM = 7;
