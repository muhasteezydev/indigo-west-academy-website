import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  ChevronRight,
  Globe,
  X,
  ArrowRight,
  FileText,
  KeyRound,
  ShieldAlert,
  Lightbulb,
  Menu,
} from 'lucide-react';
import {
  SCHOOL_NEWS,
  SCHOOL_TEACHERS,
  SCHOOL_IQA_PAPERS,
  SCHOOL_SUGGESTIONS,
  SCHOOL_SOCIALS,
  type DesignNewsItem,
  type DesignSuggestion,
} from './data/schoolData';

type PageRoute =
  | 'home'
  | 'news'
  | 'teachers'
  | 'iqa'
  | 'feedback'
  | 'contacts'
  | 'admin';

type MegaMenuKey = 'news' | 'teachers' | 'iqa' | 'feedback' | 'contacts' | null;

function resolveRoute(pathname: string): PageRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/admin' || clean.startsWith('/admin/')) return 'admin';
  if (clean === '/news') return 'news';
  if (clean === '/teachers') return 'teachers';
  if (clean === '/iqa') return 'iqa';
  if (clean === '/feedback') return 'feedback';
  if (clean === '/contacts') return 'contacts';
  return 'home';
}

const ROUTE_PATHS: Record<PageRoute, string> = {
  home: '/',
  news: '/news',
  teachers: '/teachers',
  iqa: '/iqa',
  feedback: '/feedback',
  contacts: '/contacts',
  admin: '/admin',
};

const HERO_SLIDES = [
  {
    id: 'campus',
    label: '01 • Школа в Бишкеке',
    eyebrow: 'INDIGO WEST ACADEMY • БИШКЕК',
    headline: 'LEARN. GROW. SERVE.',
    subtitle:
      'Современная академическая среда в Бишкеке: сильные преподаватели, открытые знания и активное сообщество учеников.',
    ctaLabel: 'НОВОСТИ И СОБЫТИЯ',
    targetRoute: 'news' as PageRoute,
  },
  {
    id: 'iqa',
    label: '02 • Архив IQA Past Papers',
    eyebrow: 'INDIGO QUIZ ASSESSMENT • 6–11 КЛАССЫ',
    headline: 'PAST PAPERS OF IQA',
    subtitle:
      'Официальная база экзаменационных вариантов прошлых лет с бланками PDF, темами спецификации и ключами ответов.',
    ctaLabel: 'ОТКРЫТЬ АРХИВ IQA',
    targetRoute: 'iqa' as PageRoute,
  },
  {
    id: 'voice',
    label: '03 • Советы и жалобы',
    eyebrow: 'ОТКРЫТЫЙ ДИАЛОГ И БЕЗОПАСНОСТЬ',
    headline: 'ГОЛОС УЧЕНИКОВ',
    subtitle:
      'Предлагайте идеи по улучшению кампуса или отправляйте 100% анонимные обращения напрямую руководству школы.',
    ctaLabel: 'ПЕРЕЙТИ К БЛАНКУ',
    targetRoute: 'feedback' as PageRoute,
  },
];

// Reusable Scroll-Reveal wrapper for dynamic UNDP-like motion
function RevealSection({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal-block ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

export function App() {
  const [route, setRoute] = useState<PageRoute>(() =>
    resolveRoute(window.location.pathname)
  );

  // Dynamic Navigation UI state (UNDP mega-dropdown, search drawer, mobile nav)
  const [hoveredMenu, setHoveredMenu] = useState<MegaMenuKey>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [lang, setLang] = useState<'РУС' | 'КЫР' | 'ENG'>('РУС');

  // Dynamic Hero carousel state
  const [heroIdx, setHeroIdx] = useState(0);

  useEffect(() => {
    const onPopState = () => {
      setRoute(resolveRoute(window.location.pathname));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Auto-advance hero slider on Home page
  useEffect(() => {
    if (route !== 'home') return;
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [route]);

  const navigate = (next: PageRoute) => {
    const targetPath = ROUTE_PATHS[next];
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setRoute(next);
    setHoveredMenu(null);
    setSearchOpen(false);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  // Hidden Admin Side state
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [adminLogin, setAdminLogin] = useState('admin');
  const [adminPass, setAdminPass] = useState('');
  const [adminError, setAdminError] = useState('');
  const [adminTab, setAdminTab] = useState<
    'news' | 'iqa' | 'teachers' | 'suggestions' | 'complaints' | 'socials'
  >('news');

  // News state
  const [newsCategory, setNewsCategory] = useState<string>('Все');
  const [readingNews, setReadingNews] = useState<DesignNewsItem | null>(null);

  // Teachers state
  const [teacherDept, setTeacherDept] = useState<string>('Все кафедры');
  const [teacherQuery, setTeacherQuery] = useState<string>('');

  // IQA Past Papers state
  const [iqaSubject, setIqaSubject] = useState<string>('Все предметы');
  const [iqaGrade, setIqaGrade] = useState<string>('Все классы');
  const [iqaQuarter, setIqaQuarter] = useState<string>('Все четверти');

  // Suggestions & Anonymous Complaints state
  const [feedbackTab, setFeedbackTab] = useState<'complaint' | 'idea'>(
    'complaint'
  );
  const [suggestionsList, setSuggestionsList] =
    useState<DesignSuggestion[]>(SCHOOL_SUGGESTIONS);
  const [ideaAuthor, setIdeaAuthor] = useState('');
  const [ideaRole, setIdeaRole] = useState('Ученик');
  const [ideaCategory, setIdeaCategory] =
    useState<DesignSuggestion['category']>('Учебный процесс');
  const [ideaTitle, setIdeaTitle] = useState('');
  const [ideaText, setIdeaText] = useState('');
  const [ideaSuccess, setIdeaSuccess] = useState(false);

  const [complaintsList, setComplaintsList] = useState<
    Array<{
      ticket: string;
      date: string;
      topic: string;
      urgency: 'Обычное' | 'Срочное';
      details: string;
      locationOrClass: string;
    }>
  >([
    {
      ticket: 'ANON-4192',
      date: '15.11.2026',
      topic: 'Столовая и питание',
      urgency: 'Обычное',
      locationOrClass: 'Столовая, 1 этаж',
      details:
        'На большой перемене после 3-го урока не хватает горячих порций для старших классов, очередь не успевает пройти до звонка.',
    },
  ]);
  const [complaintTopic, setComplaintTopic] = useState(
    'Учебный процесс и оценивание'
  );
  const [complaintUrgency, setComplaintUrgency] = useState<
    'Обычное' | 'Срочное'
  >('Обычное');
  const [complaintLocation, setComplaintLocation] = useState('');
  const [complaintDetails, setComplaintDetails] = useState('');
  const [lastComplaintTicket, setLastComplaintTicket] = useState<string | null>(
    null
  );

  // Filtered datasets
  const filteredNews = useMemo(() => {
    if (newsCategory === 'Все') return SCHOOL_NEWS;
    return SCHOOL_NEWS.filter((n) => n.category === newsCategory);
  }, [newsCategory]);

  const filteredTeachers = useMemo(() => {
    return SCHOOL_TEACHERS.filter((t) => {
      const mDept =
        teacherDept === 'Все кафедры' || t.department === teacherDept;
      const q = teacherQuery.trim().toLowerCase();
      const mQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.notes.toLowerCase().includes(q);
      return mDept && mQuery;
    });
  }, [teacherDept, teacherQuery]);

  const filteredPapers = useMemo(() => {
    return SCHOOL_IQA_PAPERS.filter((p) => {
      const mSubj = iqaSubject === 'Все предметы' || p.subject === iqaSubject;
      const mGrade =
        iqaGrade === 'Все классы' || `${p.grade} класс` === iqaGrade;
      const mQuarter =
        iqaQuarter === 'Все четверти' || p.quarter === iqaQuarter;
      return mSubj && mGrade && mQuarter;
    });
  }, [iqaSubject, iqaGrade, iqaQuarter]);

  // Global live search results for the UNDP search drawer
  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return { news: [], teachers: [], papers: [] };
    return {
      news: SCHOOL_NEWS.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.summary.toLowerCase().includes(q)
      ).slice(0, 3),
      teachers: SCHOOL_TEACHERS.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.subject.toLowerCase().includes(q)
      ).slice(0, 3),
      papers: SCHOOL_IQA_PAPERS.filter(
        (p) =>
          p.code.toLowerCase().includes(q) ||
          p.subject.toLowerCase().includes(q) ||
          p.topics.toLowerCase().includes(q)
      ).slice(0, 3),
    };
  }, [globalSearch]);

  const handleIdeaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideaTitle.trim() || !ideaText.trim()) return;
    const newEntry: DesignSuggestion = {
      id: Date.now(),
      date: new Date().toLocaleDateString('ru-RU'),
      author: ideaAuthor.trim()
        ? `${ideaRole}: ${ideaAuthor.trim()}`
        : `${ideaRole} (Анонимно)`,
      category: ideaCategory,
      title: ideaTitle.trim(),
      text: ideaText.trim(),
      status: 'На рассмотрении',
    };
    setSuggestionsList((prev) => [newEntry, ...prev]);
    setIdeaTitle('');
    setIdeaText('');
    setIdeaSuccess(true);
    setTimeout(() => setIdeaSuccess(false), 4000);
  };

  const handleComplaintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintDetails.trim()) return;
    const ticket = `ANON-${Math.floor(1000 + Math.random() * 9000)}`;
    setComplaintsList((prev) => [
      {
        ticket,
        date: new Date().toLocaleDateString('ru-RU'),
        topic: complaintTopic,
        urgency: complaintUrgency,
        locationOrClass: complaintLocation.trim() || 'Не указано',
        details: complaintDetails.trim(),
      },
      ...prev,
    ]);
    setComplaintLocation('');
    setComplaintDetails('');
    setLastComplaintTicket(ticket);
  };

  const handleAdminAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminLogin === 'admin' && adminPass === 'indigo2026') {
      setAdminAuthenticated(true);
      setAdminError('');
    } else {
      setAdminError('Неверный логин или пароль (демо: admin / indigo2026)');
    }
  };

  // ===========================================================================
  // HIDDEN ADMIN SIDE (/admin) — SHARP UNDP × INDIGO PINE DESIGN
  // ===========================================================================
  if (route === 'admin') {
    return (
      <div className="min-h-screen bg-[#051F20] text-[#DAF1DE]">
        <header className="border-b border-[#163832] bg-[#051F20]">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
            <button
              onClick={() => navigate('home')}
              className="flex items-center gap-3 text-left focus:outline-none"
            >
              <img
                src="/indigo-logo.webp"
                alt="Indigo West Academy"
                className="h-10 w-10 rounded-full object-cover ring-1 ring-[#8EB69B]/40"
              />
              <div>
                <div className="text-sm font-extrabold uppercase tracking-[0.12em] text-white">
                  INDIGO WEST ACADEMY
                </div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#8EB69B]">
                  СЛУЖЕБНЫЙ КАБИНЕТ • /ADMIN
                </div>
              </div>
            </button>

            <button
              onClick={() => navigate('home')}
              className="border border-[#8EB69B]/40 bg-[#0B2B26] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#DAF1DE] transition hover:bg-[#235347]"
            >
              ← ПУБЛИЧНЫЙ САЙТ
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-6 py-12">
          {!adminAuthenticated ? (
            <div className="mx-auto max-w-md border border-[#235347] bg-white p-8 text-[#051F20]">
              <div className="h-1 w-14 bg-[#235347]" />
              <h1 className="mt-4 text-2xl font-extrabold uppercase tracking-tight">
                Вход для администрации
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-[#163832]">
                Закрытая сторона портала Indigo West Academy для управления
                новостями, учителями, архивом IQA и анонимными жалобами.
              </p>

              <div className="mt-5 flex items-center justify-between border border-[#8EB69B]/60 bg-[#DAF1DE]/60 px-4 py-2.5 text-xs text-[#051F20]">
                <span>
                  Демо: <strong className="font-mono">admin</strong> /{' '}
                  <strong className="font-mono">indigo2026</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAdminLogin('admin');
                    setAdminPass('indigo2026');
                  }}
                  className="bg-[#051F20] px-3 py-1 text-[11px] font-bold uppercase text-[#DAF1DE]"
                >
                  Подставить
                </button>
              </div>

              <form onSubmit={handleAdminAuth} className="mt-6 space-y-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#163832]">
                    Логин
                  </label>
                  <input
                    type="text"
                    value={adminLogin}
                    onChange={(e) => setAdminLogin(e.target.value)}
                    className="mt-1.5 w-full border border-[#8EB69B] bg-[#F4FAF5] px-4 py-3 text-sm text-[#051F20] outline-none focus:border-[#051F20]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#163832]">
                    Пароль
                  </label>
                  <input
                    type="password"
                    value={adminPass}
                    onChange={(e) => setAdminPass(e.target.value)}
                    placeholder="Введите пароль"
                    className="mt-1.5 w-full border border-[#8EB69B] bg-[#F4FAF5] px-4 py-3 text-sm text-[#051F20] outline-none focus:border-[#051F20]"
                  />
                </div>
                {adminError && (
                  <p className="text-xs font-semibold text-red-900">
                    {adminError}
                  </p>
                )}
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 bg-[#051F20] py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#DAF1DE] transition hover:bg-[#235347]"
                >
                  <span>Войти в систему</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#235347] pb-6">
                <div>
                  <div className="font-mono text-xs uppercase tracking-widest text-[#8EB69B]">
                    УПРАВЛЕНИЕ КОНТЕНТОМ • БИШКЕК
                  </div>
                  <h1 className="mt-1 text-3xl font-extrabold uppercase tracking-tight text-white">
                    Панель Indigo West Academy
                  </h1>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'news', label: 'Новости' },
                      { id: 'iqa', label: 'IQA Past Papers' },
                      { id: 'teachers', label: 'Учителя' },
                      { id: 'suggestions', label: 'Советы' },
                      {
                        id: 'complaints',
                        label: `Жалобы (${complaintsList.length})`,
                      },
                      { id: 'socials', label: 'Соцсети' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setAdminTab(tab.id)}
                      className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                        adminTab === tab.id
                          ? 'bg-[#DAF1DE] text-[#051F20]'
                          : 'border border-[#235347] bg-[#0B2B26] text-[#DAF1DE] hover:bg-[#163832]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white p-8 text-[#051F20]">
                {adminTab === 'news' && (
                  <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-5">
                      <h2 className="text-lg font-extrabold uppercase tracking-wide">
                        Новая публикация
                      </h2>
                      <input
                        type="text"
                        placeholder="Заголовок новости"
                        className="w-full border border-[#8EB69B] bg-[#F4FAF5] px-4 py-3 text-sm outline-none focus:border-[#051F20]"
                      />
                      <select className="w-full border border-[#8EB69B] bg-[#F4FAF5] px-4 py-3 text-sm outline-none">
                        <option>Олимпиады</option>
                        <option>Учебная часть</option>
                        <option>Объявление</option>
                        <option>Экзамены IQA</option>
                      </select>
                      <textarea
                        rows={4}
                        placeholder="Текст новости..."
                        className="w-full border border-[#8EB69B] bg-[#F4FAF5] p-4 text-sm outline-none focus:border-[#051F20]"
                      />
                      <button
                        type="button"
                        className="bg-[#051F20] px-6 py-3 text-xs font-bold uppercase tracking-widest text-[#DAF1DE] hover:bg-[#235347]"
                      >
                        Опубликовать ›
                      </button>
                    </div>
                    <div className="space-y-3 lg:col-span-7">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-[#235347]">
                        Опубликованные новости ({SCHOOL_NEWS.length})
                      </h3>
                      {SCHOOL_NEWS.map((n) => (
                        <div
                          key={n.id}
                          className="flex items-center justify-between border border-[#D5E4DA] bg-[#F4FAF5] p-4"
                        >
                          <div>
                            <div className="font-mono text-[11px] text-[#235347]">
                              {n.date} • {n.category}
                            </div>
                            <div className="mt-0.5 text-sm font-bold">
                              {n.title}
                            </div>
                          </div>
                          <span className="bg-[#051F20] px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#DAF1DE]">
                            LIVE
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {adminTab === 'iqa' && (
                  <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-5">
                      <h2 className="text-lg font-extrabold uppercase tracking-wide">
                        Загрузить IQA Past Paper
                      </h2>
                      <input
                        type="text"
                        placeholder="Шифр (напр. IQA-MATH-10-2026-Q2)"
                        className="w-full border border-[#8EB69B] bg-[#F4FAF5] px-4 py-3 font-mono text-sm outline-none"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <select className="border border-[#8EB69B] bg-[#F4FAF5] px-3 py-3 text-sm">
                          <option>Математика</option>
                          <option>Английский язык</option>
                          <option>Логика (IQ)</option>
                          <option>Информатика</option>
                          <option>Физика</option>
                        </select>
                        <select className="border border-[#8EB69B] bg-[#F4FAF5] px-3 py-3 text-sm">
                          <option>10 класс</option>
                          <option>9 класс</option>
                          <option>8 класс</option>
                          <option>11 класс</option>
                        </select>
                      </div>
                      <div className="border-2 border-dashed border-[#8EB69B] bg-[#DAF1DE]/40 p-5 text-center text-xs font-semibold text-[#163832]">
                        Перетащите PDF-бланк IQA и файл ключей сюда
                      </div>
                      <button
                        type="button"
                        className="bg-[#051F20] px-6 py-3 text-xs font-bold uppercase tracking-widest text-[#DAF1DE]"
                      >
                        Добавить в реестр ›
                      </button>
                    </div>
                    <div className="space-y-3 lg:col-span-7">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-[#235347]">
                        Варианты в архиве ({SCHOOL_IQA_PAPERS.length})
                      </h3>
                      {SCHOOL_IQA_PAPERS.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between border border-[#D5E4DA] bg-[#F4FAF5] p-4"
                        >
                          <div>
                            <span className="font-mono text-xs font-bold text-[#235347]">
                              {p.code}
                            </span>
                            <div className="text-sm font-bold">
                              {p.subject} • {p.grade} класс ({p.quarter})
                            </div>
                          </div>
                          <span className="bg-[#0B2B26] px-3 py-1 font-mono text-[11px] text-[#DAF1DE]">
                            {p.fileSize}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {adminTab === 'teachers' && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {SCHOOL_TEACHERS.map((t) => (
                      <div
                        key={t.id}
                        className="border border-[#D5E4DA] bg-[#F4FAF5] p-5"
                      >
                        <div className="font-mono text-[11px] font-bold uppercase text-[#235347]">
                          {t.department} • {t.room}
                        </div>
                        <div className="mt-1 text-base font-bold">{t.name}</div>
                        <div className="text-xs text-[#163832]">{t.subject}</div>
                      </div>
                    ))}
                  </div>
                )}

                {adminTab === 'suggestions' && (
                  <div className="space-y-4">
                    {suggestionsList.map((s) => (
                      <div
                        key={s.id}
                        className="border border-[#D5E4DA] bg-[#F4FAF5] p-5"
                      >
                        <div className="flex items-center justify-between text-xs text-[#235347]">
                          <span>
                            {s.date} • {s.author}
                          </span>
                          <span className="bg-[#DAF1DE] px-3 py-0.5 font-bold uppercase text-[#051F20]">
                            {s.status}
                          </span>
                        </div>
                        <div className="mt-1.5 text-base font-bold">
                          {s.title}
                        </div>
                        <p className="mt-1 text-sm text-[#163832]">{s.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                {adminTab === 'complaints' && (
                  <div className="space-y-4">
                    <div className="border-l-4 border-[#051F20] bg-[#DAF1DE] p-4 text-xs font-semibold text-[#051F20]">
                      Закрытый раздел анонимных обращений. Эти сообщения никогда
                      не отображаются на публичной стороне сайта.
                    </div>
                    {complaintsList.map((c) => (
                      <div
                        key={c.ticket}
                        className="border border-[#D5E4DA] bg-[#F4FAF5] p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="bg-[#051F20] px-2.5 py-0.5 font-mono font-bold text-[#DAF1DE]">
                              {c.ticket}
                            </span>
                            <span className="font-bold text-[#235347]">
                              {c.topic}
                            </span>
                            <span className="text-[#163832]/70">• {c.date}</span>
                          </div>
                          <span
                            className={`px-3 py-0.5 text-[11px] font-bold uppercase ${
                              c.urgency === 'Срочное'
                                ? 'bg-red-900 text-white'
                                : 'bg-[#DAF1DE] text-[#051F20]'
                            }`}
                          >
                            {c.urgency}
                          </span>
                        </div>
                        <div className="mt-2 text-xs text-[#235347]">
                          Место / кабинет: <strong>{c.locationOrClass}</strong>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-[#051F20]">
                          {c.details}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {adminTab === 'socials' && (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {SCHOOL_SOCIALS.map((soc) => (
                      <div
                        key={soc.id}
                        className="border border-[#D5E4DA] bg-[#F4FAF5] p-4"
                      >
                        <div className="text-sm font-bold">{soc.name}</div>
                        <div className="font-mono text-xs text-[#235347]">
                          {soc.handle}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  // ===========================================================================
  // ICONIC UNDP KYRGYZSTAN STICKY HEADER WITH HANGING CREST & DYNAMIC MEGA-MENU
  // ===========================================================================
  const navItems: Array<{ id: Exclude<MegaMenuKey, null>; label: string }> = [
    { id: 'news', label: 'НОВОСТИ' },
    { id: 'teachers', label: 'УЧИТЕЛЯ' },
    { id: 'iqa', label: 'IQA PAST PAPERS' },
    { id: 'feedback', label: 'СОВЕТЫ И ЖАЛОБЫ' },
    { id: 'contacts', label: 'СОЦСЕТИ' },
  ];

  const activeSlide = HERO_SLIDES[heroIdx];

  return (
    <div className="min-h-screen bg-white text-[#051F20]">
      {/* =====================================================================
          UNDP-STYLE STICKY WHITE HEADER + HANGING DEEP PINE CREST TAB
      ===================================================================== */}
      <div
        className="sticky top-0 z-50 border-b border-[#D5E4DA] bg-white/98 backdrop-blur-md"
        onMouseLeave={() => setHoveredMenu(null)}
      >
        <header className="mx-auto flex h-[76px] max-w-[1400px] items-center justify-between px-4 sm:px-8">
          {/* Left: UNDP-inspired Hanging Dark Pine Emblem Block + School Name */}
          <button
            onClick={() => navigate('home')}
            className="group relative flex h-full items-center gap-4 focus:outline-none"
          >
            {/* Hanging rectangular emblem tab (just like UNDP's blue crest box) */}
            <div className="flex h-[88px] w-[66px] translate-y-[6px] flex-col items-center justify-center bg-[#051F20] px-2 shadow-lg transition group-hover:bg-[#0B2B26]">
              <img
                src="/indigo-logo.webp"
                alt="Indigo West Academy"
                className="h-11 w-11 rounded-full object-cover"
              />
              <span className="mt-1 font-mono text-[9px] font-bold tracking-[0.22em] text-[#DAF1DE]">
                IWA
              </span>
            </div>

            <div className="text-left leading-tight">
              <div className="text-base font-extrabold tracking-tight text-[#051F20] sm:text-lg">
                Indigo West Academy
              </div>
              <div className="text-[11px] font-medium text-[#235347]">
                Бишкек • Кыргызстан
              </div>
            </div>
          </button>

          {/* Center: Crisp Wide-Tracked ALL-CAPS UNDP Navigation */}
          <nav className="hidden h-full items-center gap-7 lg:flex">
            {navItems.map((item) => {
              const isCurrent = route === item.id;
              const isHovered = hoveredMenu === item.id;
              return (
                <button
                  key={item.id}
                  onMouseEnter={() => setHoveredMenu(item.id)}
                  onClick={() => navigate(item.id)}
                  className={`relative flex h-full items-center text-[12px] font-bold uppercase tracking-[0.12em] transition ${
                    isCurrent || isHovered
                      ? 'text-[#235347]'
                      : 'text-[#051F20] hover:text-[#235347]'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`absolute inset-x-0 bottom-0 h-[3px] bg-[#235347] transition-transform duration-200 ${
                      isCurrent || isHovered ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Right: UNDP Utility Icons (Globe, Live Search Drawer, Language Switcher) */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('contacts')}
              title="Контакты и соцсети"
              className="hidden text-[#051F20] transition hover:text-[#235347] sm:block"
            >
              <Globe className="h-[19px] w-[19px]" />
            </button>

            <button
              onClick={() => {
                setSearchOpen((v) => !v);
                setHoveredMenu(null);
              }}
              title="Поиск по порталу"
              className={`p-1.5 transition ${
                searchOpen
                  ? 'bg-[#051F20] text-[#DAF1DE]'
                  : 'text-[#051F20] hover:text-[#235347]'
              }`}
            >
              {searchOpen ? (
                <X className="h-[19px] w-[19px]" />
              ) : (
                <Search className="h-[19px] w-[19px]" />
              )}
            </button>

            <button
              onClick={() =>
                setLang((prev) =>
                  prev === 'РУС' ? 'КЫР' : prev === 'КЫР' ? 'ENG' : 'РУС'
                )
              }
              className="hidden items-center gap-1 border-l border-[#D5E4DA] pl-4 font-mono text-xs font-bold tracking-wider text-[#235347] hover:text-[#051F20] sm:flex"
            >
              <span>{lang}</span>
            </button>

            <button
              onClick={() => setMobileNavOpen((v) => !v)}
              className="p-1.5 text-[#051F20] lg:hidden"
              aria-label="Меню"
            >
              {mobileNavOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </header>

        {/* DYNAMIC FULL-WIDTH HOVER MEGA-MENU (SIGNATURE UNDP INTERACTION!) */}
        {hoveredMenu && !searchOpen && (
          <div className="hidden border-t border-[#D5E4DA] bg-[#F4FAF5] shadow-xl lg:block animate-fade-slide-up">
            <div className="mx-auto grid max-w-[1400px] grid-cols-12 gap-8 px-8 py-8">
              {hoveredMenu === 'news' && (
                <>
                  <div className="col-span-4 border-r border-[#D5E4DA] pr-6">
                    <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#235347]">
                      РАЗДЕЛ • НОВОСТИ КАМПУСА
                    </div>
                    <h3 className="mt-2 text-2xl font-extrabold text-[#051F20]">
                      События, олимпиады и объявления школы
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#163832]">
                      Оперативная хроника Indigo West Academy в Бишкеке — победы
                      учеников, расписание и обновления кампуса.
                    </p>
                    <button
                      onClick={() => navigate('news')}
                      className="mt-5 inline-flex items-center gap-2 bg-[#051F20] px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-[#DAF1DE] hover:bg-[#235347]"
                    >
                      Все новости <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="col-span-4 space-y-2.5">
                    <div className="text-[11px] font-bold uppercase tracking-widest text-[#235347]">
                      Рубрики
                    </div>
                    {['Олимпиады', 'Объявление', 'Учебная часть', 'Экзамены IQA'].map(
                      (c) => (
                        <button
                          key={c}
                          onClick={() => {
                            setNewsCategory(c);
                            navigate('news');
                          }}
                          className="flex w-full items-center justify-between border-b border-[#D5E4DA] py-2 text-left text-sm font-semibold text-[#051F20] hover:text-[#235347]"
                        >
                          <span>{c}</span>
                          <ChevronRight className="h-4 w-4 text-[#235347]" />
                        </button>
                      )
                    )}
                  </div>
                  <div className="col-span-4 bg-[#0B2B26] p-6 text-[#DAF1DE]">
                    <div className="font-mono text-[10px] uppercase tracking-widest text-[#8EB69B]">
                      ПОСЛЕДНЯЯ ПУБЛИКАЦИЯ • {SCHOOL_NEWS[0].date}
                    </div>
                    <div className="mt-2 text-base font-bold leading-snug text-white">
                      {SCHOOL_NEWS[0].title}
                    </div>
                    <button
                      onClick={() => {
                        setReadingNews(SCHOOL_NEWS[0]);
                        setHoveredMenu(null);
                      }}
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8EB69B] hover:text-white"
                    >
                      Читать статью <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </>
              )}

              {hoveredMenu === 'teachers' && (
                <>
                  <div className="col-span-4 border-r border-[#D5E4DA] pr-6">
                    <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#235347]">
                      РАЗДЕЛ • УЧИТЕЛЬСКИЙ СОСТАВ
                    </div>
                    <h3 className="mt-2 text-2xl font-extrabold text-[#051F20]">
                      Кафедры и наставники Indigo West
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#163832]">
                      Олимпиадные тренеры, преподаватели STEM, IELTS/SAT и
                      гуманитарных наук.
                    </p>
                    <button
                      onClick={() => navigate('teachers')}
                      className="mt-5 inline-flex items-center gap-2 bg-[#051F20] px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-[#DAF1DE] hover:bg-[#235347]"
                    >
                      Открыть справочник <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="col-span-4 space-y-2.5">
                    <div className="text-[11px] font-bold uppercase tracking-widest text-[#235347]">
                      Фильтр по кафедрам
                    </div>
                    {[
                      'Все кафедры',
                      'Точные науки (STEM)',
                      'Иностранные языки',
                      'Гуманитарные науки',
                    ].map((d) => (
                      <button
                        key={d}
                        onClick={() => {
                          setTeacherDept(d);
                          navigate('teachers');
                        }}
                        className="flex w-full items-center justify-between border-b border-[#D5E4DA] py-2 text-left text-sm font-semibold text-[#051F20] hover:text-[#235347]"
                      >
                        <span>{d}</span>
                        <ChevronRight className="h-4 w-4 text-[#235347]" />
                      </button>
                    ))}
                  </div>
                  <div className="col-span-4 bg-[#DAF1DE] p-6 text-[#051F20]">
                    <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#235347]">
                      АКАДЕМИЧЕСКИЙ СОСТАВ
                    </div>
                    <div className="mt-2 text-4xl font-extrabold">
                      {SCHOOL_TEACHERS.length} ведущих педагогов
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#163832]">
                      Указаны профильное образование, стаж, специализация и номер
                      кабинета для консультаций.
                    </p>
                  </div>
                </>
              )}

              {hoveredMenu === 'iqa' && (
                <>
                  <div className="col-span-4 border-r border-[#D5E4DA] pr-6">
                    <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#235347]">
                      РАЗДЕЛ • PAST PAPERS OF IQA
                    </div>
                    <h3 className="mt-2 text-2xl font-extrabold text-[#051F20]">
                      Официальный архив Indigo Quiz Assessment
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#163832]">
                      Прошлые варианты экзаменов IQA для 6–11 классов с
                      PDF-бланками и ключами ответов.
                    </p>
                    <button
                      onClick={() => navigate('iqa')}
                      className="mt-5 inline-flex items-center gap-2 bg-[#051F20] px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-[#DAF1DE] hover:bg-[#235347]"
                    >
                      Перейти в архив <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="col-span-8 grid grid-cols-3 gap-3">
                    {[
                      'Математика',
                      'Английский язык',
                      'Логика (IQ)',
                      'Информатика',
                      'Физика',
                      'Кыргызский / Русский язык',
                    ].map((subj) => (
                      <button
                        key={subj}
                        onClick={() => {
                          setIqaSubject(subj);
                          navigate('iqa');
                        }}
                        className="flex flex-col justify-between border border-[#D5E4DA] bg-white p-4 text-left transition hover:border-[#235347] hover:bg-[#DAF1DE]/40"
                      >
                        <span className="font-mono text-[10px] font-bold uppercase text-[#235347]">
                          IQA • 6–11 КЛ
                        </span>
                        <span className="mt-2 text-sm font-bold text-[#051F20]">
                          {subj}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {hoveredMenu === 'feedback' && (
                <>
                  <div className="col-span-4 border-r border-[#D5E4DA] pr-6">
                    <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#235347]">
                      РАЗДЕЛ • ОБРАТНАЯ СВЯЗЬ
                    </div>
                    <h3 className="mt-2 text-2xl font-extrabold text-[#051F20]">
                      Советы школе и анонимный бланк жалоб
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#163832]">
                      Выберите открытый совет на доску инициатив или полностью
                      конфиденциальную жалобу без имени.
                    </p>
                  </div>
                  <div className="col-span-4">
                    <button
                      onClick={() => {
                        setFeedbackTab('complaint');
                        navigate('feedback');
                      }}
                      className="flex h-full w-full flex-col justify-between bg-[#051F20] p-6 text-left text-[#DAF1DE] transition hover:bg-[#0B2B26]"
                    >
                      <ShieldAlert className="h-6 w-6 text-[#8EB69B]" />
                      <div>
                        <div className="mt-3 text-base font-extrabold uppercase tracking-wide text-white">
                          Анонимный бланк жалоб
                        </div>
                        <p className="mt-1 text-xs text-[#DAF1DE]/80">
                          100% без имени и без публикации на сайте — напрямую
                          руководству.
                        </p>
                      </div>
                    </button>
                  </div>
                  <div className="col-span-4">
                    <button
                      onClick={() => {
                        setFeedbackTab('idea');
                        navigate('feedback');
                      }}
                      className="flex h-full w-full flex-col justify-between border border-[#235347]/30 bg-[#DAF1DE] p-6 text-left text-[#051F20] transition hover:bg-[#CBE7D1]"
                    >
                      <Lightbulb className="h-6 w-6 text-[#235347]" />
                      <div>
                        <div className="mt-3 text-base font-extrabold uppercase tracking-wide">
                          Советы как улучшить школу
                        </div>
                        <p className="mt-1 text-xs text-[#163832]">
                          Идеи учеников и учителей с официальными ответами
                          администрации.
                        </p>
                      </div>
                    </button>
                  </div>
                </>
              )}

              {hoveredMenu === 'contacts' && (
                <>
                  <div className="col-span-5 border-r border-[#D5E4DA] pr-6">
                    <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#235347]">
                      РАЗДЕЛ • СОЦСЕТИ И КОНТАКТЫ
                    </div>
                    <h3 className="mt-2 text-2xl font-extrabold text-[#051F20]">
                      Кампус Indigo West Academy в Бишкеке
                    </h3>
                    <p className="mt-2 text-sm text-[#163832]">
                      Telegram, Instagram, YouTube, TikTok, приёмная в WhatsApp
                      и карта проезда в 2ГИС.
                    </p>
                  </div>
                  <div className="col-span-7 flex items-center justify-between bg-[#0B2B26] p-6 text-[#DAF1DE]">
                    <div>
                      <div className="font-mono text-xs text-[#8EB69B]">
                        ПРИЁМНАЯ КОМИССИЯ • БИШКЕК
                      </div>
                      <div className="mt-1 font-mono text-xl font-bold text-white">
                        +996 (555) 70-80-90
                      </div>
                      <div className="text-xs text-[#DAF1DE]/80">
                        west@indigoacademy.kg • Пн–Пт 08:00–18:00
                      </div>
                    </div>
                    <button
                      onClick={() => navigate('contacts')}
                      className="bg-[#DAF1DE] px-5 py-3 text-xs font-bold uppercase tracking-widest text-[#051F20] hover:bg-[#8EB69B]"
                    >
                      Все соцсети ›
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* DYNAMIC LIVE SEARCH DRAWER */}
        {searchOpen && (
          <div className="border-t border-[#D5E4DA] bg-[#F4FAF5] shadow-xl animate-fade-slide-up">
            <div className="mx-auto max-w-[1400px] px-6 py-6 sm:px-8">
              <div className="flex items-center gap-3 border-b-2 border-[#051F20] pb-2">
                <Search className="h-5 w-5 text-[#235347]" />
                <input
                  type="text"
                  autoFocus
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Поиск по новостям, учителям и IQA Past Papers (например: математика, олимпиада, IQA)..."
                  className="w-full bg-transparent text-base font-medium text-[#051F20] placeholder-[#235347]/60 outline-none"
                />
                {globalSearch && (
                  <button
                    onClick={() => setGlobalSearch('')}
                    className="text-xs font-bold uppercase text-[#235347]"
                  >
                    Очистить
                  </button>
                )}
              </div>

              {globalSearch.trim() && (
                <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
                  <div>
                    <div className="font-mono text-[11px] font-bold uppercase text-[#235347]">
                      Новости ({searchResults.news.length})
                    </div>
                    <div className="mt-2 space-y-2">
                      {searchResults.news.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => {
                            setReadingNews(n);
                            setSearchOpen(false);
                          }}
                          className="block w-full border border-[#D5E4DA] bg-white p-3 text-left text-xs font-bold text-[#051F20] hover:border-[#235347]"
                        >
                          {n.title}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[11px] font-bold uppercase text-[#235347]">
                      Учителя ({searchResults.teachers.length})
                    </div>
                    <div className="mt-2 space-y-2">
                      {searchResults.teachers.map((t) => (
                        <button
                          key={t.id}
                          onClick={() => {
                            setTeacherQuery(t.name);
                            navigate('teachers');
                          }}
                          className="block w-full border border-[#D5E4DA] bg-white p-3 text-left text-xs hover:border-[#235347]"
                        >
                          <div className="font-bold text-[#051F20]">{t.name}</div>
                          <div className="text-[#235347]">{t.subject}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[11px] font-bold uppercase text-[#235347]">
                      IQA Past Papers ({searchResults.papers.length})
                    </div>
                    <div className="mt-2 space-y-2">
                      {searchResults.papers.map((p) => (
                        <button
                          key={p.id}
                          onClick={() => {
                            setIqaSubject(p.subject);
                            navigate('iqa');
                          }}
                          className="block w-full border border-[#D5E4DA] bg-white p-3 text-left text-xs hover:border-[#235347]"
                        >
                          <div className="font-mono font-bold text-[#235347]">
                            {p.code}
                          </div>
                          <div className="font-bold text-[#051F20]">
                            {p.subject} • {p.grade} класс
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* MOBILE DRAWER */}
        {mobileNavOpen && (
          <div className="border-t border-[#D5E4DA] bg-white px-6 py-4 lg:hidden">
            <div className="flex flex-col divide-y divide-[#E4EFE8]">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className="flex items-center justify-between py-3.5 text-left text-xs font-bold uppercase tracking-[0.14em] text-[#051F20]"
                >
                  <span>{item.label}</span>
                  <ChevronRight className="h-4 w-4 text-[#235347]" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* =====================================================================
          PAGE 1: HOME (/) — UNDP FULL-BLEED DYNAMIC HERO + EDITORIAL SECTIONS
      ===================================================================== */}
      {route === 'home' && (
        <main>
          {/* FULL-BLEED CINEMATIC HERO (Exact UNDP Kyrgyzstan Composition) */}
          <section className="relative min-h-[78vh] w-full overflow-hidden bg-[#051F20] flex flex-col justify-between">
            {/* Animated Panoramic Background */}
            <div
              className="hero-ken-burns pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: `url('/hero-indigo-west.webp')` }}
            />
            {/* Editorial Deep-Pine Scrim matching UNDP's crisp left readability */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(95deg, rgba(5,31,32,0.88) 0%, rgba(5,31,32,0.68) 48%, rgba(5,31,32,0.28) 100%)',
              }}
            />

            {/* Main Left-Aligned Bold UNDP Display Headline + Sharp Rectangular CTA */}
            <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-1 items-center px-6 py-20 sm:px-10">
              <div
                key={activeSlide.id}
                className="max-w-3xl animate-fade-slide-up"
              >
                <div className="mb-4 inline-flex items-center gap-3">
                  <span className="h-[2px] w-10 bg-[#8EB69B]" />
                  <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#DAF1DE]">
                    {activeSlide.eyebrow}
                  </span>
                </div>

                <h1 className="text-4xl font-extrabold uppercase leading-[1.02] tracking-[0.04em] text-white sm:text-6xl lg:text-[70px]">
                  {activeSlide.headline}
                </h1>

                <p className="mt-5 max-w-2xl text-base font-normal leading-relaxed text-[#DAF1DE] sm:text-xl">
                  {activeSlide.subtitle}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    onClick={() => navigate(activeSlide.targetRoute)}
                    className="group inline-flex items-center gap-3 bg-[#235347] px-8 py-4 text-xs font-extrabold uppercase tracking-[0.16em] text-white transition hover:bg-[#8EB69B] hover:text-[#051F20]"
                  >
                    <span>{activeSlide.ctaLabel}</span>
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>

                  <button
                    onClick={() => navigate('teachers')}
                    className="inline-flex items-center gap-2 border border-[#DAF1DE]/50 bg-[#051F20]/45 px-7 py-4 text-xs font-bold uppercase tracking-[0.14em] text-[#DAF1DE] backdrop-blur-xs transition hover:border-white hover:bg-white hover:text-[#051F20]"
                  >
                    <span>УЧИТЕЛЬСКИЙ СОСТАВ</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Dynamic Bottom Slide Switcher Strip with Live Progress Bar */}
            <div className="relative z-10 border-t border-white/15 bg-[#051F20]/75 backdrop-blur-sm">
              <div className="mx-auto grid max-w-[1400px] grid-cols-1 divide-y divide-white/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                {HERO_SLIDES.map((s, idx) => {
                  const isActive = idx === heroIdx;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setHeroIdx(idx)}
                      className={`relative px-6 py-4 text-left transition ${
                        isActive
                          ? 'bg-[#0B2B26]/85 text-white'
                          : 'text-[#8EB69B] hover:bg-[#0B2B26]/40 hover:text-[#DAF1DE]'
                      }`}
                    >
                      <div className="font-mono text-[11px] font-bold uppercase tracking-widest">
                        {s.label}
                      </div>
                      <div className="mt-0.5 truncate text-xs font-semibold">
                        {s.headline}
                      </div>
                      {isActive && (
                        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-[#235347]/40">
                          <div
                            key={`prog-${heroIdx}`}
                            className="hero-progress-bar h-full bg-[#8EB69B]"
                          />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* SECTION 1: 4 DYNAMIC PORTAL PILLARS (UNDP Editorial Card Row) */}
          <section className="bg-white py-20">
            <RevealSection className="mx-auto max-w-[1400px] px-6 sm:px-10">
              <div className="flex flex-col justify-between gap-4 border-b border-[#D5E4DA] pb-6 md:flex-row md:items-end">
                <div>
                  <div className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#235347]">
                    НАВИГАЦИЯ ПО РАЗДЕЛАМ
                  </div>
                  <h2 className="mt-2 text-3xl font-extrabold uppercase tracking-tight text-[#051F20] sm:text-4xl">
                    Ключевые разделы школы
                  </h2>
                </div>
                <p className="max-w-md text-sm text-[#163832]">
                  Каждый раздел открывается как отдельная страница портала
                  Indigo West Academy в Бишкеке.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    num: '01',
                    route: 'news' as PageRoute,
                    tag: 'ХРОНИКА ШКОЛЫ',
                    title: 'Новости и события',
                    desc: 'Олимпиадные победы учеников в Бишкеке, обновления кампуса и объявления учебной части.',
                    bg: 'bg-[#F4FAF5]',
                  },
                  {
                    num: '02',
                    route: 'teachers' as PageRoute,
                    tag: 'АКАДЕМИЧЕСКИЙ СОСТАВ',
                    title: 'Учительский состав',
                    desc: 'Справочник кафедр STEM, языков и гуманитарных наук: стаж, образование и кабинеты.',
                    bg: 'bg-[#F4FAF5]',
                  },
                  {
                    num: '03',
                    route: 'iqa' as PageRoute,
                    tag: 'УЧЕБНЫЙ АРХИВ',
                    title: 'Past Papers of IQA',
                    desc: 'Прошлые экзаменационные варианты IQA для 6–11 классов с PDF-бланками и ключами.',
                    bg: 'bg-[#DAF1DE]/70',
                  },
                  {
                    num: '04',
                    route: 'feedback' as PageRoute,
                    tag: 'ОБРАТНАЯ СВЯЗЬ',
                    title: 'Советы и жалобы',
                    desc: 'Открытая доска идей учеников с ответами школы и 100% анонимный бланк жалоб.',
                    bg: 'bg-[#F4FAF5]',
                  },
                ].map((card) => (
                  <button
                    key={card.num}
                    onClick={() => navigate(card.route)}
                    className={`undp-card group flex flex-col justify-between border border-[#D5E4DA] ${card.bg} p-7 text-left`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#235347]">
                          {card.tag}
                        </span>
                        <span className="font-mono text-sm font-extrabold text-[#8EB69B]">
                          {card.num}
                        </span>
                      </div>
                      <h3 className="mt-4 text-xl font-extrabold tracking-tight text-[#051F20]">
                        {card.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#163832]">
                        {card.desc}
                      </p>
                    </div>

                    <div className="mt-8 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-[#235347] group-hover:text-[#051F20]">
                      <span>ОТКРЫТЬ РАЗДЕЛ</span>
                      <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </button>
                ))}
              </div>
            </RevealSection>
          </section>

          {/* SECTION 2: FEATURED NEWS (UNDP Asymmetric Spotlight Layout) */}
          <section className="border-y border-[#D5E4DA] bg-[#F4FAF5] py-20">
            <RevealSection className="mx-auto max-w-[1400px] px-6 sm:px-10">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#235347]">
                    АКТУАЛЬНОЕ В КАМПУСЕ
                  </div>
                  <h2 className="mt-2 text-3xl font-extrabold uppercase tracking-tight text-[#051F20] sm:text-4xl">
                    Последние новости
                  </h2>
                </div>
                <button
                  onClick={() => navigate('news')}
                  className="inline-flex items-center gap-2 border border-[#051F20] px-6 py-3 text-xs font-extrabold uppercase tracking-[0.14em] text-[#051F20] transition hover:bg-[#051F20] hover:text-[#DAF1DE]"
                >
                  <span>ВСЕ НОВОСТИ ({SCHOOL_NEWS.length})</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left Big Dark Feature Story */}
                <article
                  onClick={() => setReadingNews(SCHOOL_NEWS[0])}
                  className="undp-card group flex cursor-pointer flex-col justify-between bg-[#051F20] p-8 text-[#DAF1DE] sm:p-10 lg:col-span-6"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest text-[#8EB69B]">
                      <span>{SCHOOL_NEWS[0].category}</span>
                      <span>{SCHOOL_NEWS[0].date}</span>
                    </div>
                    <h3 className="mt-5 text-2xl font-extrabold leading-snug text-white sm:text-3xl">
                      {SCHOOL_NEWS[0].title}
                    </h3>
                    <p className="mt-4 text-sm leading-relaxed text-[#DAF1DE]/85 sm:text-base">
                      {SCHOOL_NEWS[0].summary}
                    </p>
                  </div>
                  <div className="mt-10 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-[#8EB69B] group-hover:text-white">
                    <span>ЧИТАТЬ ПОЛНОСТЬЮ</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </article>

                {/* Right Stacked Crisp Editorial Stories */}
                <div className="grid grid-cols-1 gap-6 lg:col-span-6">
                  {SCHOOL_NEWS.slice(1, 3).map((item) => (
                    <article
                      key={item.id}
                      onClick={() => setReadingNews(item)}
                      className="undp-card group flex cursor-pointer flex-col justify-between border border-[#D5E4DA] bg-white p-7"
                    >
                      <div>
                        <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase tracking-widest text-[#235347]">
                          <span>{item.category}</span>
                          <span>{item.date}</span>
                        </div>
                        <h3 className="mt-3 text-xl font-extrabold leading-snug text-[#051F20] group-hover:text-[#235347]">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#163832]">
                          {item.summary}
                        </p>
                      </div>
                      <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#235347]">
                        <span>ПОДРОБНЕЕ</span>
                        <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </RevealSection>
          </section>

          {/* SECTION 3: DEEP PINE IMPACT & MOTTO BAND (Exact UNDP Impact Section) */}
          <section className="bg-[#051F20] py-20 text-white">
            <RevealSection className="mx-auto max-w-[1400px] px-6 sm:px-10">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-5">
                  <div className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#8EB69B]">
                    НАША МИССИЯ • БИШКЕК
                  </div>
                  <h2 className="mt-3 text-4xl font-extrabold uppercase leading-tight tracking-tight text-white sm:text-5xl">
                    Learn.
                    <br />
                    <span className="text-[#8EB69B]">Grow.</span>
                    <br />
                    Serve.
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-[#DAF1DE]/80">
                    Indigo West Academy объединяет сильное академическое
                    образование, открытый доступ к учебным материалам и уважение
                    к голосу каждого ученика.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-px bg-[#235347]/50 lg:col-span-7">
                  {[
                    {
                      big: '6–11',
                      label: 'Классы в архиве IQA',
                      sub: 'Математика, English, Logic, CS, Физика и языки',
                    },
                    {
                      big: `${SCHOOL_TEACHERS.length}+`,
                      label: 'Ведущих наставников',
                      sub: 'Олимпиадные тренеры и эксперты международных программ',
                    },
                    {
                      big: '100%',
                      label: 'Анонимность жалоб',
                      sub: 'Закрытый бланк без имени и публикации на сайте',
                    },
                    {
                      big: '6',
                      label: 'Официальных каналов',
                      sub: 'Telegram, Instagram, YouTube, TikTok, WhatsApp, 2ГИС',
                    },
                  ].map((st) => (
                    <div key={st.label} className="bg-[#0B2B26] p-7 sm:p-8">
                      <div className="font-mono text-4xl font-extrabold text-[#DAF1DE] sm:text-5xl">
                        {st.big}
                      </div>
                      <div className="mt-2 text-sm font-bold uppercase tracking-wide text-white">
                        {st.label}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#8EB69B]">
                        {st.sub}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </RevealSection>
          </section>

          {/* SECTION 4: QUICK ACTION SPLIT (IQA Archive & Anonymous Box) */}
          <section className="bg-white py-20">
            <RevealSection className="mx-auto grid max-w-[1400px] grid-cols-1 gap-6 px-6 sm:px-10 lg:grid-cols-2">
              <div className="flex flex-col justify-between border border-[#D5E4DA] bg-[#DAF1DE] p-9">
                <div>
                  <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#235347]">
                    ПОДГОТОВКА К ЭКЗАМЕНАМ
                  </div>
                  <h3 className="mt-2 text-2xl font-extrabold uppercase tracking-tight text-[#051F20]">
                    Past Papers of IQA
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#163832]">
                    Отфильтруйте нужный предмет, класс и четверть — скачайте
                    чистый PDF-бланк для тренировки и сверьтесь с ключами.
                  </p>
                </div>
                <button
                  onClick={() => navigate('iqa')}
                  className="mt-8 w-fit inline-flex items-center gap-2 bg-[#051F20] px-7 py-3.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#DAF1DE] hover:bg-[#235347]"
                >
                  <span>ОТКРЫТЬ БАЗУ IQA</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-col justify-between bg-[#0B2B26] p-9 text-[#DAF1DE]">
                <div>
                  <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#8EB69B]">
                    КОНФИДЕНЦИАЛЬНО И ОТКРЫТО
                  </div>
                  <h3 className="mt-2 text-2xl font-extrabold uppercase tracking-tight text-white">
                    Советы и Анонимный бланк жалоб
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#DAF1DE]/80">
                    Столкнулись с проблемой или есть идея, как сделать Indigo
                    West Academy лучше? Напишите анонимно или предложите
                    инициативу совету школы.
                  </p>
                </div>
                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    onClick={() => {
                      setFeedbackTab('complaint');
                      navigate('feedback');
                    }}
                    className="inline-flex items-center gap-2 bg-[#DAF1DE] px-6 py-3.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#051F20] hover:bg-[#8EB69B]"
                  >
                    <span>АНОНИМНАЯ ЖАЛОБА</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      setFeedbackTab('idea');
                      navigate('feedback');
                    }}
                    className="inline-flex items-center gap-2 border border-[#8EB69B]/60 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#DAF1DE] hover:border-white hover:text-white"
                  >
                    <span>СОВЕТ ШКОЛЕ</span>
                  </button>
                </div>
              </div>
            </RevealSection>
          </section>
        </main>
      )}

      {/* =====================================================================
          PAGE 2: НОВОСТИ (/news)
      ===================================================================== */}
      {route === 'news' && (
        <main>
          <section className="bg-[#051F20] py-16 text-white">
            <div className="mx-auto max-w-[1400px] px-6 sm:px-10">
              <div className="font-mono text-xs uppercase tracking-[0.18em] text-[#8EB69B]">
                <button
                  onClick={() => navigate('home')}
                  className="hover:text-white"
                >
                  ГЛАВНАЯ
                </button>{' '}
                / НОВОСТИ
              </div>
              <h1 className="mt-3 text-4xl font-extrabold uppercase tracking-tight sm:text-5xl">
                Новости и события кампуса
              </h1>
              <div className="mt-4 h-[3px] w-20 bg-[#8EB69B]" />
            </div>
          </section>

          <section className="bg-[#F4FAF5] py-12">
            <div className="mx-auto max-w-[1400px] px-6 sm:px-10">
              <div className="flex flex-wrap gap-2 border-b border-[#D5E4DA] pb-6">
                {[
                  'Все',
                  'Олимпиады',
                  'Объявление',
                  'Учебная часть',
                  'Экзамены IQA',
                ].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setNewsCategory(cat)}
                    className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                      newsCategory === cat
                        ? 'bg-[#051F20] text-[#DAF1DE]'
                        : 'border border-[#C9DBD0] bg-white text-[#051F20] hover:border-[#235347]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredNews.map((item) => (
                  <article
                    key={item.id}
                    onClick={() => setReadingNews(item)}
                    className="undp-card group flex cursor-pointer flex-col justify-between border border-[#D5E4DA] bg-white p-7"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase tracking-widest text-[#235347]">
                        <span>{item.category}</span>
                        <span>{item.date}</span>
                      </div>
                      <h2 className="mt-3 text-xl font-extrabold leading-snug text-[#051F20] group-hover:text-[#235347]">
                        {item.title}
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-[#163832]">
                        {item.summary}
                      </p>
                    </div>
                    <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[#235347]">
                      <span>ЧИТАТЬ ПОЛНОСТЬЮ</span>
                      <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* =====================================================================
          PAGE 3: УЧИТЕЛЬСКИЙ СОСТАВ (/teachers)
      ===================================================================== */}
      {route === 'teachers' && (
        <main>
          <section className="bg-[#051F20] py-16 text-white">
            <div className="mx-auto max-w-[1400px] px-6 sm:px-10">
              <div className="font-mono text-xs uppercase tracking-[0.18em] text-[#8EB69B]">
                <button
                  onClick={() => navigate('home')}
                  className="hover:text-white"
                >
                  ГЛАВНАЯ
                </button>{' '}
                / УЧИТЕЛЯ
              </div>
              <h1 className="mt-3 text-4xl font-extrabold uppercase tracking-tight sm:text-5xl">
                Учительский состав Indigo West
              </h1>
              <div className="mt-4 h-[3px] w-20 bg-[#8EB69B]" />
            </div>
          </section>

          <section className="bg-[#F4FAF5] py-12">
            <div className="mx-auto max-w-[1400px] px-6 sm:px-10">
              <div className="flex flex-col justify-between gap-4 border-b border-[#D5E4DA] pb-6 md:flex-row md:items-center">
                <div className="flex flex-wrap gap-2">
                  {[
                    'Все кафедры',
                    'Точные науки (STEM)',
                    'Иностранные языки',
                    'Гуманитарные науки',
                  ].map((dept) => (
                    <button
                      key={dept}
                      onClick={() => setTeacherDept(dept)}
                      className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                        teacherDept === dept
                          ? 'bg-[#051F20] text-[#DAF1DE]'
                          : 'border border-[#C9DBD0] bg-white text-[#051F20] hover:border-[#235347]'
                      }`}
                    >
                      {dept}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  value={teacherQuery}
                  onChange={(e) => setTeacherQuery(e.target.value)}
                  placeholder="Поиск по ФИО или предмету..."
                  className="w-full border border-[#8EB69B] bg-white px-4 py-2.5 text-sm text-[#051F20] outline-none focus:border-[#051F20] md:w-80"
                />
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredTeachers.map((t) => {
                  const initials = t.name
                    .split(' ')
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join('');
                  return (
                    <div
                      key={t.id}
                      className="undp-card flex flex-col justify-between border border-[#D5E4DA] bg-white p-7"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#051F20] font-mono text-sm font-bold text-[#DAF1DE]">
                            {initials}
                          </div>
                          <span className="whitespace-nowrap bg-[#DAF1DE] px-3 py-1 font-mono text-[11px] font-bold text-[#051F20]">
                            {t.room} • стаж {t.experience}
                          </span>
                        </div>

                        <div className="mt-4 font-mono text-[10px] font-bold uppercase tracking-widest text-[#235347]">
                          {t.department}
                        </div>
                        <h2 className="mt-1 text-lg font-extrabold leading-snug text-[#051F20]">
                          {t.name}
                        </h2>
                        <div className="mt-1 text-xs font-semibold text-[#163832]">
                          {t.position}
                        </div>
                        <div className="mt-3 border-l-2 border-[#235347] bg-[#F4FAF5] px-3 py-2 text-xs font-bold text-[#051F20]">
                          {t.subject}
                        </div>
                        <p className="mt-3 text-xs leading-relaxed text-[#163832]">
                          {t.notes}
                        </p>
                      </div>

                      <div className="mt-5 border-t border-[#E4EFE8] pt-3.5 text-[11px] font-medium text-[#235347]">
                        {t.education}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* =====================================================================
          PAGE 4: PAST PAPERS OF IQA (/iqa)
      ===================================================================== */}
      {route === 'iqa' && (
        <main>
          <section className="bg-[#051F20] py-16 text-white">
            <div className="mx-auto max-w-[1400px] px-6 sm:px-10">
              <div className="font-mono text-xs uppercase tracking-[0.18em] text-[#8EB69B]">
                <button
                  onClick={() => navigate('home')}
                  className="hover:text-white"
                >
                  ГЛАВНАЯ
                </button>{' '}
                / PAST PAPERS OF IQA
              </div>
              <h1 className="mt-3 text-4xl font-extrabold uppercase tracking-tight sm:text-5xl">
                Архив Past Papers of IQA
              </h1>
              <p className="mt-3 max-w-2xl text-sm text-[#DAF1DE]/80">
                Прошлые экзаменационные варианты Indigo Quiz Assessment (6–11
                классы) со спецификацией проверяемых тем, бланками и ключами.
              </p>
              <div className="mt-4 h-[3px] w-20 bg-[#8EB69B]" />
            </div>
          </section>

          <section className="bg-[#F4FAF5] py-12">
            <div className="mx-auto max-w-[1400px] px-6 sm:px-10">
              {/* Crisp Filter Strip */}
              <div className="grid grid-cols-1 gap-4 border border-[#C9DBD0] bg-[#DAF1DE] p-6 md:grid-cols-4">
                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#163832]">
                    Предмет
                  </label>
                  <select
                    value={iqaSubject}
                    onChange={(e) => setIqaSubject(e.target.value)}
                    className="mt-1.5 w-full border border-[#8EB69B] bg-white px-4 py-3 text-sm font-semibold text-[#051F20] outline-none"
                  >
                    <option>Все предметы</option>
                    <option>Математика</option>
                    <option>Английский язык</option>
                    <option>Логика (IQ)</option>
                    <option>Информатика</option>
                    <option>Физика</option>
                    <option>Кыргызский / Русский язык</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#163832]">
                    Параллель (класс)
                  </label>
                  <select
                    value={iqaGrade}
                    onChange={(e) => setIqaGrade(e.target.value)}
                    className="mt-1.5 w-full border border-[#8EB69B] bg-white px-4 py-3 text-sm font-semibold text-[#051F20] outline-none"
                  >
                    <option>Все классы</option>
                    <option>6 класс</option>
                    <option>7 класс</option>
                    <option>8 класс</option>
                    <option>9 класс</option>
                    <option>10 класс</option>
                    <option>11 класс</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#163832]">
                    Четверть / Срез
                  </label>
                  <select
                    value={iqaQuarter}
                    onChange={(e) => setIqaQuarter(e.target.value)}
                    className="mt-1.5 w-full border border-[#8EB69B] bg-white px-4 py-3 text-sm font-semibold text-[#051F20] outline-none"
                  >
                    <option>Все четверти</option>
                    <option>I четверть</option>
                    <option>IV четверть</option>
                    <option>Годовой срез</option>
                  </select>
                </div>

                <div className="flex flex-col justify-end">
                  <div className="flex items-center justify-between border border-[#235347]/30 bg-white px-4 py-3 text-xs font-bold text-[#051F20]">
                    <span>НАЙДЕНО: {filteredPapers.length}</span>
                    {(iqaSubject !== 'Все предметы' ||
                      iqaGrade !== 'Все классы' ||
                      iqaQuarter !== 'Все четверти') && (
                      <button
                        onClick={() => {
                          setIqaSubject('Все предметы');
                          setIqaGrade('Все классы');
                          setIqaQuarter('Все четверти');
                        }}
                        className="text-[#235347] underline"
                      >
                        Сбросить
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Papers Grid */}
              <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
                {filteredPapers.length === 0 ? (
                  <div className="col-span-2 border border-[#D5E4DA] bg-white p-10 text-center text-sm text-[#163832]">
                    По выбранным фильтрам вариантов нет — выберите «Все классы»
                    или другой предмет.
                  </div>
                ) : (
                  filteredPapers.map((p) => (
                    <div
                      key={p.id}
                      className="undp-card flex flex-col justify-between border border-[#D5E4DA] bg-white p-6"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="bg-[#051F20] px-3 py-1 font-mono text-xs font-bold text-[#DAF1DE]">
                            {p.code}
                          </span>
                          <span className="font-mono text-xs font-bold text-[#235347]">
                            {p.grade} КЛАСС • {p.quarter} ({p.year})
                          </span>
                        </div>
                        <h2 className="mt-4 text-xl font-extrabold text-[#051F20]">
                          {p.subject}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-[#163832]">
                          {p.topics}
                        </p>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4EFE8] pt-4">
                        <span className="font-mono text-xs text-[#235347]">
                          {p.durationMin} мин • {p.questionsCount} заданий •{' '}
                          {p.fileSize}
                        </span>
                        <div className="flex gap-2">
                          <a
                            href="/api/papers/IQA-MATH-G10-2026-Q1/sheet?key=0"
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 bg-[#051F20] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#DAF1DE] hover:bg-[#235347]"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            <span>Бланк PDF</span>
                          </a>
                          <a
                            href="/api/papers/IQA-MATH-G10-2026-Q1/sheet?key=1"
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 bg-[#DAF1DE] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#051F20] hover:bg-[#8EB69B]"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                            <span>Ключи</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* =====================================================================
          PAGE 5: СОВЕТЫ И АНОНИМНЫЙ БЛАНК ЖАЛОБ (/feedback)
      ===================================================================== */}
      {route === 'feedback' && (
        <main>
          <section className="bg-[#051F20] py-16 text-white">
            <div className="mx-auto max-w-[1400px] px-6 sm:px-10">
              <div className="font-mono text-xs uppercase tracking-[0.18em] text-[#8EB69B]">
                <button
                  onClick={() => navigate('home')}
                  className="hover:text-white"
                >
                  ГЛАВНАЯ
                </button>{' '}
                / СОВЕТЫ И ЖАЛОБЫ
              </div>
              <h1 className="mt-3 text-4xl font-extrabold uppercase tracking-tight sm:text-5xl">
                Советы школе и анонимный бланк жалоб
              </h1>
              <div className="mt-4 h-[3px] w-20 bg-[#8EB69B]" />
            </div>
          </section>

          <section className="bg-[#F4FAF5] py-12">
            <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-start gap-8 px-6 sm:px-10 lg:grid-cols-12">
              {/* Left Form Card */}
              <div className="border border-[#C9DBD0] bg-white p-7 sm:p-9 lg:col-span-5">
                <div className="grid grid-cols-2 border border-[#051F20]">
                  <button
                    type="button"
                    onClick={() => setFeedbackTab('complaint')}
                    className={`py-3 text-xs font-extrabold uppercase tracking-wider transition ${
                      feedbackTab === 'complaint'
                        ? 'bg-[#051F20] text-[#DAF1DE]'
                        : 'bg-white text-[#051F20] hover:bg-[#F4FAF5]'
                    }`}
                  >
                    Анонимная жалоба
                  </button>
                  <button
                    type="button"
                    onClick={() => setFeedbackTab('idea')}
                    className={`py-3 text-xs font-extrabold uppercase tracking-wider transition ${
                      feedbackTab === 'idea'
                        ? 'bg-[#051F20] text-[#DAF1DE]'
                        : 'bg-white text-[#051F20] hover:bg-[#F4FAF5]'
                    }`}
                  >
                    Совет школе
                  </button>
                </div>

                {feedbackTab === 'complaint' ? (
                  <div className="mt-6">
                    <div className="border-l-4 border-[#235347] bg-[#DAF1DE] p-4 text-xs leading-relaxed text-[#051F20]">
                      <strong>100% анонимность:</strong> имя, класс и контакты не
                      запрашиваются. Текст жалобы{' '}
                      <strong>не публикуется на сайте</strong> и передаётся
                      напрямую руководству.
                    </div>

                    <form
                      onSubmit={handleComplaintSubmit}
                      className="mt-5 space-y-4"
                    >
                      <div>
                        <label className="block font-mono text-[11px] font-bold uppercase text-[#163832]">
                          Тема обращения
                        </label>
                        <select
                          value={complaintTopic}
                          onChange={(e) => setComplaintTopic(e.target.value)}
                          className="mt-1.5 w-full border border-[#8EB69B] bg-[#F4FAF5] px-3.5 py-2.5 text-sm font-medium text-[#051F20] outline-none"
                        >
                          <option>Учебный процесс и оценивание</option>
                          <option>Отношения в классе / Конфликт / Буллинг</option>
                          <option>Столовая, питание и санитария</option>
                          <option>Кабинеты, техника и безопасность</option>
                          <option>Отношение сотрудников или учителей</option>
                          <option>Другое (конфиденциально)</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block font-mono text-[11px] font-bold uppercase text-[#163832]">
                            Срочность
                          </label>
                          <div className="mt-1.5 grid grid-cols-2 border border-[#8EB69B]">
                            {(['Обычное', 'Срочное'] as const).map((u) => (
                              <button
                                type="button"
                                key={u}
                                onClick={() => setComplaintUrgency(u)}
                                className={`py-2 text-xs font-bold uppercase ${
                                  complaintUrgency === u
                                    ? 'bg-[#051F20] text-[#DAF1DE]'
                                    : 'bg-[#F4FAF5] text-[#163832]'
                                }`}
                              >
                                {u}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="block font-mono text-[11px] font-bold uppercase text-[#163832]">
                            Место (необяз.)
                          </label>
                          <input
                            type="text"
                            value={complaintLocation}
                            onChange={(e) =>
                              setComplaintLocation(e.target.value)
                            }
                            placeholder="Столовая / 2 этаж"
                            className="mt-1.5 w-full border border-[#8EB69B] bg-[#F4FAF5] px-3 py-2 text-sm text-[#051F20] outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-mono text-[11px] font-bold uppercase text-[#163832]">
                          Описание ситуации *
                        </label>
                        <textarea
                          rows={4}
                          required
                          value={complaintDetails}
                          onChange={(e) => setComplaintDetails(e.target.value)}
                          placeholder="Подробно опишите проблему. Личные данные указывать не нужно..."
                          className="mt-1.5 w-full border border-[#8EB69B] bg-[#F4FAF5] p-3.5 text-sm text-[#051F20] outline-none focus:border-[#051F20]"
                        />
                      </div>

                      {lastComplaintTicket && (
                        <div className="bg-[#0B2B26] p-4 text-xs leading-relaxed text-[#DAF1DE]">
                          <div className="font-mono font-bold uppercase text-[#8EB69B]">
                            Жалоба отправлена анонимно
                          </div>
                          <div className="mt-1">
                            Номер закрытого бланка:{' '}
                            <strong className="font-mono text-white">
                              {lastComplaintTicket}
                            </strong>
                            . Обращение скрыто от публики.
                          </div>
                        </div>
                      )}

                      <button
                        type="submit"
                        className="flex w-full items-center justify-center gap-2 bg-[#051F20] py-4 text-xs font-extrabold uppercase tracking-[0.14em] text-[#DAF1DE] transition hover:bg-[#235347]"
                      >
                        <span>Отправить анонимно</span>
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </form>
                  </div>
                ) : (
                  <form onSubmit={handleIdeaSubmit} className="mt-6 space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        value={ideaRole}
                        onChange={(e) => setIdeaRole(e.target.value)}
                        className="border border-[#8EB69B] bg-[#F4FAF5] px-3 py-2.5 text-xs font-bold text-[#051F20]"
                      >
                        <option>Ученик</option>
                        <option>Учитель</option>
                        <option>Родитель</option>
                        <option>Анонимно</option>
                      </select>
                      <input
                        type="text"
                        value={ideaAuthor}
                        onChange={(e) => setIdeaAuthor(e.target.value)}
                        placeholder="Имя и класс (необяз.)"
                        className="border border-[#8EB69B] bg-[#F4FAF5] px-3 py-2.5 text-xs text-[#051F20]"
                      />
                    </div>

                    <select
                      value={ideaCategory}
                      onChange={(e) =>
                        setIdeaCategory(
                          e.target.value as DesignSuggestion['category']
                        )
                      }
                      className="w-full border border-[#8EB69B] bg-[#F4FAF5] px-3.5 py-2.5 text-xs font-bold text-[#051F20]"
                    >
                      <option>Учебный процесс</option>
                      <option>Инфраструктура</option>
                      <option>Столовая</option>
                      <option>Внеклассная жизнь</option>
                    </select>

                    <input
                      type="text"
                      required
                      value={ideaTitle}
                      onChange={(e) => setIdeaTitle(e.target.value)}
                      placeholder="Суть предложения *"
                      className="w-full border border-[#8EB69B] bg-[#F4FAF5] px-4 py-3 text-sm text-[#051F20] outline-none focus:border-[#051F20]"
                    />

                    <textarea
                      rows={4}
                      required
                      value={ideaText}
                      onChange={(e) => setIdeaText(e.target.value)}
                      placeholder="Опишите, что именно улучшить в Indigo West Academy..."
                      className="w-full border border-[#8EB69B] bg-[#F4FAF5] p-4 text-sm text-[#051F20] outline-none focus:border-[#051F20]"
                    />

                    {ideaSuccess && (
                      <div className="bg-[#DAF1DE] p-3 text-xs font-bold text-[#051F20]">
                        Предложение добавлено на доску инициатив!
                      </div>
                    )}

                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-2 bg-[#051F20] py-4 text-xs font-extrabold uppercase tracking-[0.14em] text-[#DAF1DE] transition hover:bg-[#235347]"
                    >
                      <span>Отправить предложение</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </form>
                )}
              </div>

              {/* Right Dark Transparency Board */}
              <div className="bg-[#0B2B26] p-7 text-[#DAF1DE] sm:p-9 lg:col-span-7">
                <div className="flex items-center justify-between border-b border-[#235347] pb-4">
                  <h2 className="text-xl font-extrabold uppercase tracking-wide text-white">
                    Предложения учеников и ответы школы
                  </h2>
                  <span className="bg-[#163832] px-3 py-1 font-mono text-xs text-[#DAF1DE]">
                    {suggestionsList.length}{' '}
                    {suggestionsList.length === 1
                      ? 'идея'
                      : suggestionsList.length >= 2 &&
                        suggestionsList.length <= 4
                      ? 'идеи'
                      : 'идей'}
                  </span>
                </div>

                <div className="mt-6 space-y-4">
                  {suggestionsList.map((s) => (
                    <div
                      key={s.id}
                      className="border border-[#235347] bg-[#163832]/65 p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                        <span className="text-[#8EB69B]">
                          {s.date} • {s.author} • {s.category}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            s.status === 'Выполнено'
                              ? 'bg-[#8EB69B] text-[#051F20]'
                              : s.status === 'Принято в работу'
                              ? 'bg-[#DAF1DE] text-[#051F20]'
                              : 'bg-[#051F20] text-[#DAF1DE]'
                          }`}
                        >
                          {s.status}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-bold text-white">
                        {s.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#DAF1DE]/80">
                        {s.text}
                      </p>
                      {s.reply && (
                        <div className="mt-3 border-l-2 border-[#8EB69B] bg-[#051F20]/70 px-4 py-2.5 text-xs leading-relaxed text-[#DAF1DE]">
                          <strong className="text-[#8EB69B]">
                            Ответ администрации:{' '}
                          </strong>
                          {s.reply}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* =====================================================================
          PAGE 6: СОЦСЕТИ И КОНТАКТЫ (/contacts)
      ===================================================================== */}
      {route === 'contacts' && (
        <main>
          <section className="bg-[#051F20] py-16 text-white">
            <div className="mx-auto max-w-[1400px] px-6 sm:px-10">
              <div className="font-mono text-xs uppercase tracking-[0.18em] text-[#8EB69B]">
                <button
                  onClick={() => navigate('home')}
                  className="hover:text-white"
                >
                  ГЛАВНАЯ
                </button>{' '}
                / СОЦСЕТИ И КОНТАКТЫ
              </div>
              <h1 className="mt-3 text-4xl font-extrabold uppercase tracking-tight sm:text-5xl">
                Соцсети и контакты в Бишкеке
              </h1>
              <div className="mt-4 h-[3px] w-20 bg-[#8EB69B]" />
            </div>
          </section>

          <section className="bg-[#F4FAF5] py-12">
            <div className="mx-auto max-w-[1400px] px-6 sm:px-10">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {SCHOOL_SOCIALS.map((soc) => (
                  <a
                    key={soc.id}
                    href={soc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="undp-card group flex flex-col justify-between border border-[#D5E4DA] bg-white p-7"
                  >
                    <div>
                      <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#235347]">
                        {soc.scheduleOrNote}
                      </div>
                      <h2 className="mt-2 text-xl font-extrabold text-[#051F20]">
                        {soc.name}
                      </h2>
                      <div className="mt-0.5 font-mono text-xs font-bold text-[#235347]">
                        {soc.handle}
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-[#163832]">
                        {soc.purpose}
                      </p>
                    </div>
                    <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[#235347] group-hover:text-[#051F20]">
                      <span>ПЕРЕЙТИ</span>
                      <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </a>
                ))}
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 bg-[#051F20] p-8 text-[#DAF1DE] sm:grid-cols-3">
                <div>
                  <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#8EB69B]">
                    АДРЕС КАМПУСА
                  </div>
                  <div className="mt-2 text-base font-bold text-white">
                    Кыргызстан, г. Бишкек, Западный кампус (West Campus)
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#8EB69B]">
                    ПРИЁМНАЯ КОМИССИЯ
                  </div>
                  <div className="mt-2 font-mono text-base font-bold text-white">
                    +996 (555) 70-80-90
                  </div>
                  <div className="font-mono text-xs text-[#8EB69B]">
                    west@indigoacademy.kg
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#8EB69B]">
                    ГРАФИК РАБОТЫ
                  </div>
                  <div className="mt-2 text-sm text-white">
                    Пн–Пт: 08:00 – 18:00
                    <br />
                    Сб: 08:30 – 14:30
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* =====================================================================
          UNDP-STYLE INSTITUTIONAL FOOTER (#051F20)
      ===================================================================== */}
      <footer className="border-t border-[#163832] bg-[#051F20] py-12 text-[#DAF1DE]">
        <div className="mx-auto max-w-[1400px] px-6 sm:px-10">
          <div className="flex flex-col justify-between gap-8 border-b border-[#163832] pb-8 md:flex-row md:items-center">
            <div className="flex items-center gap-4">
              <img
                src="/indigo-logo.webp"
                alt="Indigo West Academy"
                className="h-12 w-12 rounded-full object-cover ring-1 ring-[#235347]"
              />
              <div>
                <div className="text-lg font-extrabold uppercase tracking-wider text-white">
                  Indigo West Academy
                </div>
                <div className="font-mono text-xs text-[#8EB69B]">
                  Learn · Grow · Serve • г. Бишкек
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 text-xs font-bold uppercase tracking-widest text-[#8EB69B]">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className="transition hover:text-white"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-col justify-between gap-2 text-xs text-[#8EB69B] sm:flex-row">
            <div>
              © {new Date().getFullYear()} Indigo West Academy (Бишкек). Все
              права защищены.
            </div>
            <div className="font-mono">+996 (555) 70-80-90 • west@indigoacademy.kg</div>
          </div>
        </div>
      </footer>

      {/* =====================================================================
          ARTICLE READER MODAL
      ===================================================================== */}
      {readingNews && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#051F20]/80 p-4 backdrop-blur-xs"
          onClick={() => setReadingNews(null)}
        >
          <div
            className="max-h-[86vh] w-full max-w-2xl overflow-y-auto border-t-4 border-[#235347] bg-white p-8 text-[#051F20] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E4EFE8] pb-4">
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#235347]">
                {readingNews.category} • {readingNews.date}
              </span>
              <button
                onClick={() => setReadingNews(null)}
                className="bg-[#051F20] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#DAF1DE] hover:bg-[#235347]"
              >
                Закрыть ✕
              </button>
            </div>

            <h3 className="mt-5 text-2xl font-extrabold leading-snug text-[#051F20]">
              {readingNews.title}
            </h3>
            <p className="mt-4 border-l-4 border-[#235347] bg-[#F4FAF5] p-4 text-sm font-semibold text-[#0B2B26]">
              {readingNews.summary}
            </p>
            <div className="mt-5 whitespace-pre-line text-sm leading-relaxed text-[#163832]">
              {readingNews.body}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
