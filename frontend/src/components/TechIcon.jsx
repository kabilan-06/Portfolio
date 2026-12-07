import {
  Bot,
  Braces,
  Code2,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  Globe,
  Layers,
  Leaf,
  Palette,
  Server,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';

const ICON_MAP = {
  Java: { Icon: Code2, color: 'text-orange-600', bg: 'bg-orange-50' },
  Python: { Icon: Terminal, color: 'text-blue-600', bg: 'bg-blue-50' },
  JavaScript: { Icon: Braces, color: 'text-amber-600', bg: 'bg-amber-50' },
  'C++': { Icon: Cpu, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  'React.js': { Icon: Layers, color: 'text-sky-600', bg: 'bg-sky-50' },
  'Tailwind CSS': { Icon: Palette, color: 'text-cyan-600', bg: 'bg-cyan-50' },
  CSS: { Icon: FileCode2, color: 'text-blue-500', bg: 'bg-blue-50' },
  HTML: { Icon: Globe, color: 'text-orange-500', bg: 'bg-orange-50' },
  'Spring Boot': { Icon: Leaf, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  FastAPI: { Icon: Zap, color: 'text-teal-600', bg: 'bg-teal-50' },
  PostgreSQL: { Icon: Database, color: 'text-sky-700', bg: 'bg-sky-50' },
  MySQL: { Icon: Server, color: 'text-blue-700', bg: 'bg-blue-50' },
  Supabase: { Icon: Database, color: 'text-emerald-700', bg: 'bg-emerald-50' },
  'Hugging Face': { Icon: Bot, color: 'text-amber-600', bg: 'bg-amber-50' },
  mBERT: { Icon: Sparkles, color: 'text-violet-600', bg: 'bg-violet-50' },
  'Sentence-Transformers': { Icon: Sparkles, color: 'text-purple-600', bg: 'bg-purple-50' },
  Git: { Icon: GitBranch, color: 'text-rose-600', bg: 'bg-rose-50' },
  'VS Code': { Icon: Code2, color: 'text-sky-600', bg: 'bg-sky-50' },
};

export default function TechIcon({ name, className = 'h-3.5 w-3.5' }) {
  const entry = ICON_MAP[name] || { Icon: Code2, color: 'text-[#0D4F4B]', bg: 'bg-emerald-50' };
  const { Icon, color, bg } = entry;
  return (
    <span className={`inline-flex items-center justify-center rounded-md p-1 ${bg} ${color} transition-transform duration-200 group-hover/chip:scale-110`}>
      <Icon className={className} />
    </span>
  );
}
