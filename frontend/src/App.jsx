import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  FolderGit2,
  Github,
  GraduationCap,
  Layers,
  Linkedin,
  Mail,
  Phone,
  Send,
  Server,
  X,
} from 'lucide-react';
import TechIcon from './components/TechIcon';
import { FALLBACK_PORTFOLIO } from './data/fallbackPortfolio';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const ROLES = [
  'Java & Spring Boot Developer',
  'React.js Frontend Developer',
  'Full-Stack Developer',
];

const SKILL_GROUPS = [
  {
    title: 'Languages',
    icon: Code2,
    items: ['Java', 'Python', 'JavaScript', 'C++'],
  },
  {
    title: 'Frontend',
    icon: Layers,
    items: ['React.js', 'Tailwind CSS', 'CSS', 'HTML'],
  },
  {
    title: 'Backend & Databases',
    icon: Server,
    items: ['Spring Boot', 'FastAPI', 'PostgreSQL', 'MySQL', 'Supabase'],
  },
  {
    title: 'AI / ML & Tools',
    icon: Cpu,
    items: ['Hugging Face', 'mBERT', 'Sentence-Transformers', 'Git', 'VS Code'],
  },
];

const FILTER_TABS = ['All', 'Full-Stack & AI', 'Live Demos'];

function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal-base ${visible ? 'reveal-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

export default function App() {
  const [portfolio, setPortfolio] = useState(FALLBACK_PORTFOLIO);
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedSkill, setSelectedSkill] = useState(null);

  // Typewriter
  const [roleIdx, setRoleIdx] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // Contact form
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitState, setSubmitState] = useState({ loading: false, success: null, error: null });

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE}/api/portfolio`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (!cancelled && data?.profile) {
          setPortfolio(data);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const currentRole = ROLES[roleIdx];
    const speed = isDeleting ? 42 : 80;
    const timer = setTimeout(() => {
      if (!isDeleting && typedText === currentRole) {
        setTimeout(() => setIsDeleting(true), 1200);
      } else if (isDeleting && typedText === '') {
        setIsDeleting(false);
        setRoleIdx((prev) => (prev + 1) % ROLES.length);
      } else {
        setTypedText(
          isDeleting
            ? currentRole.slice(0, typedText.length - 1)
            : currentRole.slice(0, typedText.length + 1)
        );
      }
    }, speed);
    return () => clearTimeout(timer);
  }, [typedText, isDeleting, roleIdx]);

  const filteredProjects = useMemo(() => {
    return portfolio.projects.filter((project) => {
      const matchesTab =
        activeFilter === 'All' ||
        (activeFilter === 'Live Demos' && Boolean(project.liveUrl)) ||
        (activeFilter === 'Full-Stack & AI' &&
          (project.category === 'Full-Stack & AI' || project.category === 'Full-Stack'));

      if (!matchesTab) return false;
      if (!selectedSkill) return true;

      const needle = selectedSkill.toLowerCase();
      return (
        project.techStack.some((t) => t.toLowerCase().includes(needle)) ||
        project.primaryLanguage.toLowerCase().includes(needle)
      );
    });
  }, [portfolio.projects, activeFilter, selectedSkill]);

  const handleSkillClick = (skill) => {
    if (selectedSkill === skill) {
      setSelectedSkill(null);
      return;
    }
    setSelectedSkill(skill);
    setActiveFilter('All');
    const el = document.getElementById('projects');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSubmitState({ loading: true, success: null, error: null });

    const isLocalhost =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

    if (!API_BASE && !isLocalhost) {
      const subject = encodeURIComponent(formData.subject || `Portfolio Message from ${formData.name}`);
      const body = encodeURIComponent(
        `Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`
      );
      window.location.href = `mailto:${portfolio.profile.email}?subject=${subject}&body=${body}`;
      setSubmitState({
        loading: false,
        success: `Opening your email app to send this message to ${portfolio.profile.email}.`,
        error: null,
      });
      setFormData({ name: '', email: '', subject: '', message: '' });
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await res.json() : null;
      if (!res.ok) {
        throw new Error(data?.message || 'Unable to send message right now.');
      }
      setSubmitState({
        loading: false,
        success: data?.message || 'Thank you! Your message has been received.',
        error: null,
      });
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setSubmitState({
        loading: false,
        success: null,
        error:
          err.message === 'Failed to fetch'
            ? `Could not reach the server right now — please email ${portfolio.profile.email} directly.`
            : err.message,
      });
    }
  };

  const { profile, education, experience } = portfolio;

  return (
    <div className="min-h-screen bg-white text-[#0B1F3A]">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="#home" className="font-semibold text-base tracking-tight text-[#0B1F3A] hover:text-[#0D4F4B] transition-colors">
            Kabilan S
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#about" className="hover:text-[#0D4F4B] transition-colors">About</a>
            <a href="#skills" className="hover:text-[#0D4F4B] transition-colors">Skills</a>
            <a href="#projects" className="hover:text-[#0D4F4B] transition-colors">Projects</a>
            <a href="#journey" className="hover:text-[#0D4F4B] transition-colors">Experience</a>
            <a href="#contact" className="hover:text-[#0D4F4B] transition-colors">Contact</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:border-[#0D4F4B] hover:text-[#0D4F4B] hover:-translate-y-0.5 transition-all"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:border-[#0D4F4B] hover:text-[#0D4F4B] hover:-translate-y-0.5 transition-all"
            >
              <Linkedin className="h-4 w-4" />
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section id="home" className="bg-dot-grid border-b border-slate-100">
        <div className="mx-auto max-w-6xl px-6 py-16 md:py-24 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-sm font-medium text-[#0D4F4B]">
              B.E. Computer Science &amp; Design · Class of 2027
            </p>

            <div>
              <h1 className="editorial text-4xl sm:text-5xl lg:text-6xl text-[#0B1F3A] leading-[1.1]">
                Hi, I&apos;m{' '}
                <span className="text-[#0D4F4B] underline decoration-emerald-300 decoration-4 underline-offset-4">
                  Kabilan S
                </span>
              </h1>
              <p className="mt-4 text-lg sm:text-xl font-medium text-slate-700 min-h-[1.8rem]">
                {typedText}
                <span className="inline-block w-0.5 h-5 bg-[#0D4F4B] ml-1 animate-pulse align-middle" />
              </p>
            </div>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
              {profile.tagline}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#projects"
                className="group inline-flex items-center gap-2 rounded-xl bg-[#0D4F4B] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#093b38] hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] transition-all"
              >
                View Projects
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] hover:border-[#0D4F4B] hover:-translate-y-0.5 hover:shadow-sm active:scale-[0.98] transition-all"
              >
                Contact Me
              </a>
              <a
                href={profile.leetcodeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-amber-400 hover:bg-amber-50/40 hover:-translate-y-0.5 active:scale-[0.98] transition-all"
              >
                <Code2 className="h-4 w-4 text-amber-600" />
                LeetCode ({profile.leetcodeSolved})
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 space-y-5">
              <div className="flex items-center gap-4">
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  className="h-16 w-16 rounded-2xl object-cover border border-slate-200"
                />
                <div>
                  <h2 className="font-bold text-lg text-[#0B1F3A]">{profile.name}</h2>
                  <p className="text-xs text-slate-500">
                    Sri Krishna College of Engineering &amp; Technology
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100 text-center">
                <div className="rounded-xl bg-[#F7F9FC] p-3 hover:bg-emerald-50/60 transition-colors">
                  <div className="text-lg font-bold text-[#0B1F3A]">{profile.leetcodeSolved}</div>
                  <div className="text-[11px] text-slate-500">LeetCode</div>
                </div>
                <div className="rounded-xl bg-[#F7F9FC] p-3 hover:bg-emerald-50/60 transition-colors">
                  <div className="text-lg font-bold text-[#0B1F3A]">7.8</div>
                  <div className="text-[11px] text-slate-500">CGPA / 10</div>
                </div>
                <div className="rounded-xl bg-[#F7F9FC] p-3 hover:bg-emerald-50/60 transition-colors">
                  <div className="text-lg font-bold text-[#0B1F3A]">{portfolio.projects.length}</div>
                  <div className="text-[11px] text-slate-500">Projects</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Me — Personal Intro + Professional Summary */}
      <section id="about" className="bg-white py-16 px-6 border-b border-slate-100">
        <Reveal className="mx-auto max-w-5xl rounded-2xl border border-slate-200 bg-[#F7F9FC] p-8 sm:p-10 flex flex-col md:flex-row items-start gap-8">
          <img
            src={profile.avatarUrl}
            alt={profile.name}
            className="h-24 w-24 rounded-2xl object-cover border-2 border-white shadow-sm shrink-0"
          />
          <div className="space-y-4">
            <h2 className="section-title text-3xl text-[#0B1F3A]">About Me</h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              I&apos;m <span className="font-semibold text-[#0B1F3A]">Kabilan S</span>, a Computer Science and Design
              undergraduate at Sri Krishna College of Engineering and Technology (graduating 2027). I enjoy turning
              real-world ideas into clean, working software—whether that means designing intuitive React interfaces,
              structuring reliable backend APIs, or sharpening my problem-solving skills with 200+ challenges on LeetCode.
            </p>
            <div className="pt-3 border-t border-slate-200/80">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0D4F4B] mb-1.5">
                Professional Summary
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">
                {profile.summary}
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Skills — Interactive Tech Chips with Brand Icons */}
      <section id="skills" className="bg-[#F7F9FC] py-20 px-6">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="section-title text-3xl sm:text-4xl text-[#0B1F3A]">Skills</h2>
              <p className="mt-1 text-sm text-slate-500">
                Click any skill below to filter matching projects.
              </p>
            </div>
          </Reveal>

          <div className="grid gap-5 md:grid-cols-2">
            {SKILL_GROUPS.map((group, idx) => {
              const GroupIcon = group.icon;
              return (
                <Reveal key={group.title} delay={idx * 70}>
                  <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 hover:border-[#0D4F4B]/40 hover:shadow-md transition-all duration-300">
                    <div className="flex items-center gap-2.5 mb-4">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 border border-emerald-200 text-[#0D4F4B]">
                        <GroupIcon className="h-4 w-4" />
                      </span>
                      <h3 className="font-semibold text-[#0B1F3A]">{group.title}</h3>
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      {group.items.map((item) => {
                        const isSelected = selectedSkill === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => handleSkillClick(item)}
                            className={`group/chip inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm active:scale-[0.97] ${
                              isSelected
                                ? 'border-[#0D4F4B] bg-[#0D4F4B] text-white shadow-sm'
                                : 'border-slate-200 bg-[#F7F9FC] text-slate-700 hover:border-[#0D4F4B]/50 hover:bg-white'
                            }`}
                          >
                            <TechIcon name={item} />
                            <span>{item}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Projects */}
      <section id="projects" className="bg-white py-20 px-6 border-t border-slate-100">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="section-title text-3xl sm:text-4xl text-[#0B1F3A]">Projects</h2>
              <p className="mt-1 text-sm text-slate-500">
                Full-stack, AI/ML, and web projects from my work and GitHub.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {selectedSkill && (
                <button
                  type="button"
                  onClick={() => setSelectedSkill(null)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-medium text-[#0D4F4B] hover:bg-emerald-100 cursor-pointer transition-colors"
                >
                  Skill: {selectedSkill}
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveFilter(tab)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all duration-200 cursor-pointer hover:-translate-y-0.5 active:scale-[0.97] ${
                    activeFilter === tab
                      ? 'bg-[#0D4F4B] text-white shadow-sm'
                      : 'bg-[#F7F9FC] border border-slate-200 text-slate-600 hover:border-[#0D4F4B]/40'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-[#F7F9FC] p-10 text-center space-y-3">
              <p className="text-sm text-slate-600">
                No projects match <span className="font-semibold">{selectedSkill}</span> under this filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedSkill(null);
                  setActiveFilter('All');
                }}
                className="rounded-lg bg-[#0D4F4B] px-4 py-2 text-xs font-semibold text-white cursor-pointer hover:bg-[#093b38] transition-colors"
              >
                Show All Projects
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {filteredProjects.map((project, idx) => (
                <Reveal key={project.id} delay={idx * 60}>
                  <article className="h-full flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 hover:border-[#0D4F4B]/40 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <FolderGit2 className="h-4 w-4 text-[#0D4F4B]" />
                        <span className="text-xs font-medium text-slate-500">{project.primaryLanguage}</span>
                      </div>

                      <h3 className="text-xl font-bold text-[#0B1F3A]">{project.title}</h3>
                      <p className="mt-2 text-sm text-slate-600 leading-relaxed">{project.description}</p>

                      {project.highlights?.length > 0 && (
                        <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
                          {project.highlights.slice(0, 2).map((hl, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                              <span className="leading-relaxed">{hl}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 space-y-4">
                      <div className="flex flex-wrap gap-1.5">
                        {project.techStack.map((tech) => (
                          <span
                            key={tech}
                            className="inline-flex items-center gap-1.5 rounded-md bg-[#F7F9FC] border border-slate-200 px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                          >
                            <TechIcon name={tech} className="h-3 w-3" />
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-3 text-xs font-semibold">
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F7F9FC] px-3 py-1.5 text-[#0B1F3A] hover:border-[#0D4F4B] hover:bg-white hover:-translate-y-0.5 transition-all"
                        >
                          <Github className="h-3.5 w-3.5" />
                          Source Code
                        </a>
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D4F4B] px-3 py-1.5 text-white hover:bg-[#093b38] hover:-translate-y-0.5 transition-all"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Live Demo
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Experience & Education */}
      <section id="journey" className="bg-[#F7F9FC] py-20 px-6 border-t border-slate-200/60">
        <div className="mx-auto max-w-6xl grid gap-10 lg:grid-cols-2">
          <Reveal>
            <h2 className="section-title text-3xl text-[#0B1F3A] mb-6 flex items-center gap-2.5">
              <Award className="h-6 w-6 text-[#0D4F4B]" />
              Experience
            </h2>

            <div className="space-y-4">
              {experience.map((exp, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 hover:border-[#0D4F4B]/40 hover:shadow-md transition-all duration-300"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-[#0B1F3A]">{exp.organization}</h3>
                      <p className="text-xs font-medium text-[#0D4F4B]">{exp.title}</p>
                    </div>
                    <span className="rounded-full bg-[#F7F9FC] border border-slate-200 px-3 py-1 text-xs text-slate-600">
                      {exp.period}
                    </span>
                  </div>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600">
                    {exp.highlights.map((hl, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={100}>
            <h2 className="section-title text-3xl text-[#0B1F3A] mb-6 flex items-center gap-2.5">
              <GraduationCap className="h-6 w-6 text-[#0D4F4B]" />
              Education
            </h2>

            <div className="space-y-4">
              {education.map((edu, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 bg-white p-6 space-y-1.5 hover:border-[#0D4F4B]/40 hover:shadow-md transition-all duration-300"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="font-bold text-[#0B1F3A]">{edu.institution}</h3>
                    <span className="rounded-full bg-[#F7F9FC] border border-slate-200 px-3 py-1 text-xs text-slate-600">
                      {edu.period}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">{edu.degree}</p>
                  <p className="text-xs font-semibold text-[#0D4F4B] pt-1">{edu.grade}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="bg-[#0B2E33] text-white py-20 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10">
            <h2 className="section-title text-3xl sm:text-4xl text-white">Contact</h2>
            <p className="mt-1 text-sm text-teal-100/80">
              Feel free to reach out for internships, collaborations, or full-stack roles.
            </p>
          </div>

          <div className="grid gap-10 lg:grid-cols-12">
            <form onSubmit={handleContactSubmit} className="lg:col-span-7 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Your Name"
                  className="w-full rounded-xl border border-teal-700 bg-[#082226] px-4 py-3 text-sm text-white placeholder:text-teal-200/50 focus:border-emerald-400 focus:outline-none transition-colors"
                />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Email Address"
                  className="w-full rounded-xl border border-teal-700 bg-[#082226] px-4 py-3 text-sm text-white placeholder:text-teal-200/50 focus:border-emerald-400 focus:outline-none transition-colors"
                />
              </div>

              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="Subject"
                className="w-full rounded-xl border border-teal-700 bg-[#082226] px-4 py-3 text-sm text-white placeholder:text-teal-200/50 focus:border-emerald-400 focus:outline-none transition-colors"
              />

              <textarea
                rows={4}
                required
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Write your message..."
                className="w-full rounded-xl border border-teal-700 bg-[#082226] px-4 py-3 text-sm text-white placeholder:text-teal-200/50 focus:border-emerald-400 focus:outline-none resize-none transition-colors"
              />

              {submitState.success && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 px-4 py-3 text-xs text-emerald-100">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  {submitState.success}
                </div>
              )}

              {submitState.error && (
                <div className="rounded-xl bg-amber-500/20 border border-amber-400/40 px-4 py-3 text-xs text-amber-100">
                  {submitState.error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitState.loading}
                className="group inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-6 py-3 text-sm font-semibold text-[#062226] hover:bg-emerald-300 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98] disabled:opacity-60 transition-all cursor-pointer"
              >
                <Send className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                {submitState.loading ? 'Sending...' : 'Send Message'}
              </button>
            </form>

            <div className="lg:col-span-5 flex flex-col justify-center space-y-4 text-sm">
              <a
                href={`mailto:${profile.email}`}
                className="flex items-center gap-3.5 rounded-xl border border-teal-800 bg-[#082226]/70 p-4 hover:border-emerald-400/50 hover:-translate-y-0.5 transition-all"
              >
                <Mail className="h-5 w-5 text-emerald-300 shrink-0" />
                <span>{profile.email}</span>
              </a>
              <a
                href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                className="flex items-center gap-3.5 rounded-xl border border-teal-800 bg-[#082226]/70 p-4 hover:border-emerald-400/50 hover:-translate-y-0.5 transition-all"
              >
                <Phone className="h-5 w-5 text-emerald-300 shrink-0" />
                <span>{profile.phone}</span>
              </a>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-teal-700 bg-[#082226] px-4 py-2.5 text-xs font-medium hover:border-emerald-400 hover:-translate-y-0.5 transition-all"
                >
                  <Github className="h-4 w-4 text-emerald-300" />
                  GitHub
                </a>
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-teal-700 bg-[#082226] px-4 py-2.5 text-xs font-medium hover:border-emerald-400 hover:-translate-y-0.5 transition-all"
                >
                  <Linkedin className="h-4 w-4 text-emerald-300" />
                  LinkedIn
                </a>
                <a
                  href={profile.leetcodeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-teal-700 bg-[#082226] px-4 py-2.5 text-xs font-medium hover:border-emerald-400 hover:-translate-y-0.5 transition-all"
                >
                  <Code2 className="h-4 w-4 text-emerald-300" />
                  LeetCode
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-white py-6 text-center border-t border-slate-100 text-xs text-slate-500">
        © {new Date().getFullYear()} {profile.name}
      </footer>
    </div>
  );
}
