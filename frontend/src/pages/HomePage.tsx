import React, { useState, useRef } from 'react';
import {
  ArrowRight,
  Lock,
  Zap,
  Sparkles,
  Clock,
  TrendingUp,
  Sliders,
  MessageSquare,
  Send,
  ShieldCheck,
  RefreshCw,
  Layers,
  Heart,
  ChevronDown,
  HelpCircle,
  Check,
  ExternalLink,
} from 'lucide-react';
import {
  LazyMotion,
  domMax,
  m,
  MotionConfig,
  useMotionValue,
  useTransform,
  AnimatePresence,
} from 'motion/react';
import { InstagramIcon } from '../components/ui/InstagramIcon';
import NewHero from './HeroSection';

interface HomePageProps {
  onGetStarted: () => void;
  onSignIn: () => void;
  isAuthenticated?: boolean;
  userEmail?: string;
  onGoToDashboard?: () => void;
}

// ─── Scroll-triggered reveal wrapper ─────────────────────────────────────────
function Reveal({
  children,
  delay = 0,
  y = 32,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <m.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </m.div>
  );
}

// ─── Staggered children reveal ────────────────────────────────────────────────
function StaggerReveal({
  children,
  className = '',
  stagger = 0.09,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}) {
  return (
    <m.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: stagger } },
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}

function StaggerItem({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <m.div
      variants={{
        hidden: { opacity: 0, y: 28 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}

// ─── Floating DM/Comment cards for the hero ───────────────────────────────────
const HERO_CARDS = [
  {
    type: 'comment',
    user: '@sarah_design',
    avatar: 'SD',
    text: 'PRICE please! 🔥',
    time: 'just now',
    color: 'bg-white',
    offset: { x: -38, y: -18, rot: -7, z: 2 },
  },
  {
    type: 'dm',
    user: 'Chatty Bot',
    avatar: 'CY',
    text: 'Hey @sarah_design! Here is your 30% discount code: CHATTY30 🎉',
    time: '< 1s',
    color: 'bg-[#F6C8B5]',
    offset: { x: 32, y: 22, rot: 5, z: 3 },
  },
  {
    type: 'comment',
    user: '@alex_v',
    avatar: 'AV',
    text: 'LINK please!',
    time: '2m ago',
    color: 'bg-white',
    offset: { x: -24, y: 50, rot: -4, z: 1 },
  },
];

// ─── Hero Section with WordmarkCardHero-style animation ───────────────────────
function HeroSection({ onGetStarted, onSignIn }: { onGetStarted: () => void; onSignIn: () => void }) {
  const heroRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Fan tilt on mouse move
  const tiltX = useTransform(mouseY, [-1, 1], ['-4deg', '4deg']);
  const tiltY = useTransform(mouseX, [-1, 1], ['-8deg', '8deg']);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set(((e.clientX - rect.left) / rect.width) * 2 - 1);
    mouseY.set(((e.clientY - rect.top) / rect.height) * 2 - 1);
  };
  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Wordmark lines
  const wordmarkLines = ['CHATTY'];

  return (
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-[92vh] flex flex-col justify-center bg-[#D0181E] border-b-2 border-black overflow-hidden pt-6 pb-20 px-4 sm:px-8"
    >
      {/* ── Giant background wordmark (decorative) ── */}
      <div
        aria-hidden
        className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden z-0"
      >
        {wordmarkLines.map((line, i) => (
          <m.span
            key={i}
            initial={{ opacity: 0, scale: 1.15 }}
            animate={{ opacity: 0.08, scale: 1 }}
            transition={{ duration: 1.4, delay: 0.3 + i * 0.15, ease: [0.16, 0.84, 0.3, 1] }}
            className="font-editorial text-[28vw] font-black tracking-tight text-white uppercase whitespace-nowrap absolute"
          >
            {line}
          </m.span>
        ))}
      </div>

      {/* ── Main content grid ── */}
      <div className="relative z-10 max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

        {/* Left column: headline + CTAs */}
        <div>
          {/* Badge */}
          <m.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center gap-2 mb-7"
          >
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-black text-white text-xs font-black uppercase tracking-wider border-2 border-black shadow-[2px_2px_0px_0px_#F6C8B5]">
              <Sparkles className="w-3.5 h-3.5 text-[#F6C8B5]" />
              MEET CHATTY • THE COMMENT ENGINE
            </div>
            <div className="inline-flex items-center gap-1 px-2.5 py-1 bg-white text-black text-xs font-bold uppercase tracking-wider border-2 border-black">
              <ShieldCheck className="w-3.5 h-3.5 text-[#D0181E]" />
              Official Meta Graph API OAuth
            </div>
          </m.div>

          {/* Wordmark slam — each line clips up from below */}
          <div className="mb-7">
            {/* Line 1 */}
            <div style={{ overflow: 'hidden', lineHeight: 0.88 }}>
              <m.h1
                initial={{ y: '105%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.85, delay: 0.08, ease: [0.16, 0.84, 0.3, 1] }}
                className="font-editorial text-[13vw] sm:text-[11vw] lg:text-[8.5vw] font-black uppercase tracking-tight text-white leading-none"
              >
                TURN
              </m.h1>
            </div>
            {/* Line 2 */}
            <div style={{ overflow: 'hidden', lineHeight: 0.88 }}>
              <m.div
                initial={{ y: '105%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.85, delay: 0.19, ease: [0.16, 0.84, 0.3, 1] }}
                className="font-editorial text-[13vw] sm:text-[11vw] lg:text-[8.5vw] font-black uppercase tracking-tight leading-none"
              >
                <span className="text-black bg-white px-1">COMMENTS</span>
              </m.div>
            </div>
            {/* Line 3 */}
            <div style={{ overflow: 'hidden', lineHeight: 0.88 }}>
              <m.h1
                initial={{ y: '105%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.85, delay: 0.3, ease: [0.16, 0.84, 0.3, 1] }}
                className="font-editorial text-[13vw] sm:text-[11vw] lg:text-[8.5vw] font-black uppercase tracking-tight text-white leading-none"
              >
                INTO DMs
              </m.h1>
            </div>
            {/* Line 4 — accent */}
            <div style={{ overflow: 'hidden', lineHeight: 0.88 }}>
              <m.h1
                initial={{ y: '105%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.85, delay: 0.41, ease: [0.16, 0.84, 0.3, 1] }}
                className="font-editorial text-[13vw] sm:text-[11vw] lg:text-[8.5vw] font-black uppercase tracking-tight leading-none"
              >
                <span className="text-black underline decoration-4 decoration-white">&amp; REVENUE.</span>
              </m.h1>
            </div>
          </div>

          {/* Subtitle */}
          <m.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="text-base sm:text-lg font-bold text-white/90 max-w-xl leading-relaxed mb-8"
          >
            <strong className="text-white font-black uppercase">Chatty</strong> is an intelligent
            Instagram comment-to-DM automation platform. Automatically deliver links, discounts, and
            guides to commenters in under 2 seconds.
          </m.p>

          {/* CTAs */}
          <m.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-10"
          >
            <button
              onClick={onGetStarted}
              className="px-8 py-4 bg-black text-white font-editorial text-xl sm:text-2xl uppercase tracking-wider border-2 border-black shadow-[5px_5px_0px_0px_#FFFFFF] hover:bg-neutral-900 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-all flex items-center justify-center gap-3"
            >
              <span>START FREE</span>
              <ArrowRight className="w-6 h-6" />
            </button>
            <a
              href="#how-it-works"
              className="px-6 py-4 bg-white text-black font-editorial text-xl uppercase tracking-wider border-2 border-black shadow-[4px_4px_0px_0px_#000000] hover:bg-neutral-100 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-all text-center flex items-center justify-center gap-2"
            >
              <span>SEE HOW IT WORKS</span>
            </a>
          </m.div>

          {/* Stats ribbon */}
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.9 }}
            className="flex flex-wrap gap-5"
          >
            {[
              { val: '< 2s', label: 'DM delivery' },
              { val: '5×', label: 'more leads' },
              { val: '24/7', label: 'autopilot' },
              { val: '100%', label: 'automated' },
            ].map((s) => (
              <div key={s.val} className="flex flex-col">
                <span className="font-editorial text-3xl text-white leading-none">{s.val}</span>
                <span className="text-[11px] font-black uppercase tracking-wider text-white/70">
                  {s.label}
                </span>
              </div>
            ))}
          </m.div>
        </div>

        {/* Right column: animated card fan */}
        <div className="hidden lg:flex items-center justify-center">
          <m.div
            style={{ rotateX: tiltX, rotateY: tiltY }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            className="relative w-72 h-80"
            style={{ perspective: '1000px', transformStyle: 'preserve-3d' } as React.CSSProperties}
          >
            {HERO_CARDS.map((card, i) => (
              <m.div
                key={i}
                initial={{
                  opacity: 0,
                  x: 0,
                  y: 60,
                  rotate: 0,
                  scale: 0.85,
                }}
                animate={{
                  opacity: 1,
                  x: `${card.offset.x}px`,
                  y: `${card.offset.y}px`,
                  rotate: card.offset.rot,
                  scale: 1,
                }}
                transition={{
                  duration: 1.1,
                  delay: 0.5 + i * 0.18,
                  ease: [0.2, 0.75, 0.25, 1],
                }}
                className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-64 ${card.color} border-2 border-black shadow-[6px_6px_0px_0px_#000] p-4`}
                style={{ zIndex: card.offset.z }}
              >
                {/* Card header */}
                <div className="flex items-center gap-2.5 mb-3">
                  <div
                    className={`w-7 h-7 ${card.type === 'dm' ? 'bg-black text-white' : 'bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white'} flex items-center justify-center font-bold text-[10px] border border-black rounded-full`}
                  >
                    {card.avatar}
                  </div>
                  <div>
                    <div className="font-black text-[11px] text-black uppercase">{card.user}</div>
                    <div
                      className={`text-[9px] font-bold ${card.type === 'dm' ? 'text-emerald-600' : 'text-neutral-500'}`}
                    >
                      {card.type === 'dm' ? '⚡ Via Chatty • ' : ''}
                      {card.time}
                    </div>
                  </div>
                  <div className="ml-auto">
                    {card.type === 'dm' ? (
                      <span className="text-[9px] px-1.5 py-0.5 bg-[#D0181E] text-white font-black uppercase border border-black">
                        DM
                      </span>
                    ) : (
                      <InstagramIcon className="w-4 h-4 text-black" />
                    )}
                  </div>
                </div>
                <p className="text-xs font-bold text-black leading-snug">{card.text}</p>
              </m.div>
            ))}

            {/* Floating accent dot */}
            <m.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -right-6 -top-6 w-12 h-12 bg-black border-2 border-white flex items-center justify-center"
            >
              <Zap className="w-5 h-5 text-[#F6C8B5]" />
            </m.div>
          </m.div>
        </div>
      </div>

      {/* Bottom scroll hint */}
      <m.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.7 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-white/60"
      >
        <span className="text-[10px] font-black uppercase tracking-widest">Scroll to explore</span>
        <m.div
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ChevronDown className="w-4 h-4" />
        </m.div>
      </m.div>
    </section>
  );
}

export default function HomePage({
  onGetStarted,
  onSignIn,
  isAuthenticated = false,
  userEmail,
  onGoToDashboard,
}: HomePageProps) {
  // Interactive Simulator State
  const [selectedKeyword, setSelectedKeyword] = useState<'PRICE' | 'LINK' | 'GUIDE' | 'VIP'>('PRICE');
  const [simulatedComment, setSimulatedComment] = useState('How much does this cost? Can you send me the link?');
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulatedSent, setSimulatedSent] = useState(true);

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const triggerPresets: Record<
    'PRICE' | 'LINK' | 'GUIDE' | 'VIP',
    { comment: string; dmReply: string; publicReply: string; buttonLabel: string; link: string }
  > = {
    PRICE: {
      comment: 'Price please! Can you send me the early-bird pricing?',
      dmReply: 'Hey @sarah_design! 👋 Here is your exclusive early-bird 30% discount link: use code CHATTY30 at checkout.',
      publicReply: 'Sent you a DM with the discount link! Check your message requests 🚀',
      buttonLabel: 'Claim 30% Off Now',
      link: 'chatty.app/offer/special',
    },
    LINK: {
      comment: 'Drop the link for this! Need this setup so badly 🔥',
      dmReply: 'Hey @alex_creator! Here is the direct link to the template you requested: click below to clone it instantly.',
      publicReply: 'Link just dropped into your DMs! Let me know if you need any help 🙌',
      buttonLabel: 'Access Direct Link',
      link: 'chatty.app/resources/kit',
    },
    GUIDE: {
      comment: 'GUIDE please! Looking forward to learning this strategy.',
      dmReply: 'Boom! 📚 Here is your free 42-page 2026 Instagram Growth Blueprint (PDF). Download it before the link expires.',
      publicReply: 'Sent the complete guide to your inbox! Happy reading 📖',
      buttonLabel: 'Download Free PDF',
      link: 'chatty.app/downloads/guide',
    },
    VIP: {
      comment: 'VIP pass please! Want to join the private community.',
      dmReply: 'Welcome to the inner circle! 🎟️ Here is your VIP invite link to our private Discord & weekly masterclass.',
      publicReply: 'VIP pass sent to your DMs! See you on the inside ⭐',
      buttonLabel: 'Join VIP Community',
      link: 'chatty.app/vip/invite',
    },
  };

  const handleSelectKeyword = (keyword: 'PRICE' | 'LINK' | 'GUIDE' | 'VIP') => {
    setSelectedKeyword(keyword);
    setSimulatedComment(triggerPresets[keyword].comment);
    setIsSimulating(true);
    setSimulatedSent(false);

    setTimeout(() => {
      setIsSimulating(false);
      setSimulatedSent(true);
    }, 450);
  };

  return (
    <LazyMotion features={domMax}>
      <MotionConfig reducedMotion="user">
        <div className="relative min-h-screen w-full bg-[#F6C8B5] text-black overflow-x-hidden selection:bg-[#D0181E] selection:text-white font-body">

          {/* =========================================================================
              TOP NAVIGATION BAR
          ========================================================================= */}
          <header className="sticky top-0 z-40 w-full bg-[#F6C8B5]/95 backdrop-blur-md border-b-2 border-black px-4 sm:px-8 py-3.5 flex items-center justify-between transition-all">
            {/* Brand Logo */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-black text-white flex items-center justify-center font-editorial text-xl border-2 border-black shadow-[2px_2px_0px_0px_#D0181E]">
                CY
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="font-editorial text-2xl tracking-tight uppercase leading-none text-black">
                    CHATTY
                  </span>
                  <span className="px-1.5 py-0.5 bg-[#D0181E] text-white text-[9px] font-black uppercase tracking-wider border border-black">
                    Comment to DM
                  </span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-700 hidden sm:block">
                  Instagram Automation Platform
                </span>
              </div>
            </div>

            {/* Center Nav Links (Desktop) */}
            <nav className="hidden lg:flex items-center gap-6 text-xs font-black uppercase tracking-wider">
              <a href="#what-is-chatty" className="hover:text-[#D0181E] transition-colors">
                What is Chatty
              </a>
              <a href="#how-it-works" className="hover:text-[#D0181E] transition-colors">
                How It Works
              </a>
              <a href="#benefits" className="hover:text-[#D0181E] transition-colors">
                Key Benefits
              </a>
              <a href="#interactive-demo" className="hover:text-[#D0181E] transition-colors">
                Interactive Demo
              </a>
              <a href="#security" className="hover:text-[#D0181E] transition-colors">
                Security &amp; Privacy
              </a>
              <a href="#faq" className="hover:text-[#D0181E] transition-colors">
                FAQ
              </a>
            </nav>

            {/* Right CTA Actions */}
            <div className="flex items-center gap-2 sm:gap-3">
              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  {userEmail && (
                    <span className="hidden md:inline-block text-[11px] font-bold text-neutral-700 uppercase">
                      {userEmail}
                    </span>
                  )}
                  <button
                    onClick={onGoToDashboard}
                    className="px-4 py-2 bg-[#D0181E] text-white font-editorial text-sm sm:text-base uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_0px_#000000] hover:bg-[#b01318] active:translate-x-0.5 active:translate-y-0.5 transition-all flex items-center gap-1.5"
                  >
                    <span>DASHBOARD</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <button
                    onClick={onSignIn}
                    className="px-3.5 py-1.5 sm:px-4 sm:py-2 bg-white text-black font-editorial text-sm sm:text-base uppercase tracking-wider border-2 border-black shadow-[2px_2px_0px_0px_#000000] hover:bg-neutral-100 active:translate-x-0.5 active:translate-y-0.5 transition-all"
                  >
                    SIGN IN
                  </button>
                  <button
                    onClick={onGetStarted}
                    className="px-3.5 py-1.5 sm:px-5 sm:py-2 bg-[#D0181E] text-white font-editorial text-sm sm:text-base uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_0px_#000000] hover:bg-[#b01318] active:translate-x-0.5 active:translate-y-0.5 transition-all flex items-center gap-1.5"
                  >
                    <span>GET STARTED</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </header>

          {/* =========================================================================
              HERO — WordmarkCardHero-style
          ========================================================================= */}
          <NewHero onGetStarted={onGetStarted} />

          {/* =========================================================================
              WHAT IS CHATTY SECTION
          ========================================================================= */}
          <section id="what-is-chatty" className="py-16 sm:py-24 px-4 sm:px-8 bg-white border-b-2 border-black">
            <div className="max-w-6xl mx-auto">
              {/* Header */}
              <Reveal>
                <div className="mb-12">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#D0181E]/10 border border-[#D0181E] text-[#D0181E] text-xs font-black uppercase tracking-wider mb-3">
                    <MessageSquare className="w-4 h-4" />
                    THE PLATFORM EXPLAINED
                  </div>
                  <h2 className="font-editorial text-3xl sm:text-5xl md:text-6xl text-black uppercase tracking-tight leading-tight">
                    WHAT IS CHATTY?
                  </h2>
                  <p className="text-base sm:text-lg font-bold text-neutral-700 max-w-3xl mt-3">
                    <strong className="text-black">Chatty</strong> is a high-velocity comment-to-DM
                    automation platform built specifically for modern Instagram creators, e-commerce
                    stores, coaches, and digital marketers.
                  </p>
                </div>
              </Reveal>

              {/* Side-by-side: Old Way vs Chatty Way */}
              <StaggerReveal className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                {/* The Old Way */}
                <StaggerItem>
                  <div className="p-6 sm:p-8 bg-neutral-100 border-2 border-black shadow-[5px_5px_0px_0px_#000000] h-full">
                    <div className="inline-block px-2.5 py-0.5 bg-neutral-300 text-neutral-800 text-xs font-black uppercase tracking-wider border border-black mb-4">
                      The Manual Struggle
                    </div>
                    <h3 className="font-editorial text-2xl sm:text-3xl uppercase text-black mb-4">
                      HOW CREATORS USED TO OPERATE
                    </h3>
                    <ul className="space-y-3 text-sm font-bold text-neutral-700">
                      <li className="flex items-start gap-2.5">
                        <span className="text-[#D0181E] font-black text-lg leading-none">✕</span>
                        <span>Constantly checking notifications and manually copying links into DMs.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="text-[#D0181E] font-black text-lg leading-none">✕</span>
                        <span>Missing inquiries while sleeping or offline; leads turn cold in hours.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="text-[#D0181E] font-black text-lg leading-none">✕</span>
                        <span>Getting rate-limited or shadow-banned by sending repetitive manual messages.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="text-[#D0181E] font-black text-lg leading-none">✕</span>
                        <span>Zero audit trail, no click attribution, and lost revenue.</span>
                      </li>
                    </ul>
                  </div>
                </StaggerItem>

                {/* The Chatty Way */}
                <StaggerItem>
                  <div className="p-6 sm:p-8 bg-[#F6C8B5] border-2 border-black shadow-[5px_5px_0px_0px_#D0181E] h-full">
                    <div className="inline-block px-2.5 py-0.5 bg-[#D0181E] text-white text-xs font-black uppercase tracking-wider border border-black mb-4">
                      The Chatty Standard
                    </div>
                    <h3 className="font-editorial text-2xl sm:text-3xl uppercase text-black mb-4">
                      AUTONOMOUS COMMENT-TO-DM FUNNELS
                    </h3>
                    <ul className="space-y-3 text-sm font-bold text-neutral-900">
                      <li className="flex items-start gap-2.5">
                        <span className="text-black font-black text-lg leading-none">✓</span>
                        <span><strong>Real-time webhook triggers:</strong> Instant sub-second DM delivery right when the follower comments.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="text-black font-black text-lg leading-none">✓</span>
                        <span><strong>Selective keyword matching:</strong> Target exact words (&ldquo;PRICE&rdquo;) or conversational phrases (&ldquo;contains link&rdquo;).</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="text-black font-black text-lg leading-none">✓</span>
                        <span><strong>Dual-response engagement:</strong> Automatically likes the comment, drops a public reply, and sends the DM in tandem.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="text-black font-black text-lg leading-none">✓</span>
                        <span><strong>Deduplication safeguards:</strong> Tracks comment IDs so no user receives duplicate spam.</span>
                      </li>
                    </ul>
                  </div>
                </StaggerItem>
              </StaggerReveal>

              {/* Three Pillars Summary */}
              <StaggerReveal className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    icon: <Send className="w-5 h-5 text-[#F6C8B5]" />,
                    bg: 'bg-black',
                    title: 'Comment-to-DM Delivery',
                    desc: 'Connect your Instagram post to targeted direct messages with deep links, files, and promotional offers.',
                  },
                  {
                    icon: <Heart className="w-5 h-5" />,
                    bg: 'bg-[#D0181E]',
                    title: 'Algorithm Booster',
                    desc: "Auto-liking comments and instant public replies signal high engagement to Instagram's algorithm, boosting post reach.",
                  },
                  {
                    icon: <Sliders className="w-5 h-5 text-[#F6C8B5]" />,
                    bg: 'bg-black',
                    title: 'Granular Control',
                    desc: 'Run automations across all posts or selectively pick reels and carousel posts with custom keywords per campaign.',
                  },
                ].map((p, i) => (
                  <StaggerItem key={i}>
                    <div className="p-5 border-2 border-black bg-white shadow-[4px_4px_0px_0px_#000] h-full">
                      <div className={`w-10 h-10 ${p.bg} text-white flex items-center justify-center mb-3 border border-black`}>
                        {p.icon}
                      </div>
                      <h4 className="font-editorial text-xl uppercase mb-2">{p.title}</h4>
                      <p className="text-xs font-bold text-neutral-600 leading-relaxed">{p.desc}</p>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerReveal>
            </div>
          </section>

          {/* =========================================================================
              HOW IT WORKS (4-STEP WORKFLOW)
          ========================================================================= */}
          <section id="how-it-works" className="py-16 sm:py-24 px-4 sm:px-8 border-b-2 border-black bg-[#F8CFBF]">
            <div className="max-w-6xl mx-auto">
              {/* Section Heading */}
              <Reveal className="text-center max-w-3xl mx-auto mb-14">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-black text-white text-xs font-black uppercase tracking-wider mb-3">
                  <Zap className="w-3.5 h-3.5 text-[#D0181E]" />
                  SIMPLE 4-STEP SETUP
                </div>
                <h2 className="font-editorial text-3xl sm:text-5xl md:text-6xl text-black uppercase tracking-tight leading-none mb-4">
                  HOW CHATTY WORKS
                </h2>
                <p className="text-base sm:text-lg font-bold text-neutral-700">
                  Go from zero to fully automated Instagram comment funnels in under 2 minutes. No
                  coding required.
                </p>
              </Reveal>

              {/* 4 Steps Timeline Grid */}
              <StaggerReveal className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  {
                    num: '01',
                    icon: <InstagramIcon className="w-4 h-4 text-black" />,
                    iconBg: 'bg-amber-100',
                    title: 'CONNECT INSTAGRAM',
                    desc: 'Authorize your Instagram Creator or Business account via official Meta Graph API OAuth. Your password is never entered or seen.',
                    badge: '✓ One-Click Meta OAuth',
                  },
                  {
                    num: '02',
                    icon: <Layers className="w-4 h-4 text-black" />,
                    iconBg: 'bg-sky-100',
                    title: 'SELECT POSTS',
                    desc: 'Choose between targeting all current and future posts or picking specific high-converting reels, promotional drops, or carousels.',
                    badge: '✓ All Posts or Specific Media',
                  },
                  {
                    num: '03',
                    icon: <Sliders className="w-4 h-4 text-black" />,
                    iconBg: 'bg-emerald-100',
                    title: 'SET KEYWORDS & DM REPLIES',
                    desc: 'Configure trigger keywords ("PRICE", "LINK", "GUIDE"), set exact or partial match, and write your tailored DM response with resource links.',
                    badge: '✓ Exact or Partial Keyword Matching',
                  },
                  {
                    num: '04',
                    icon: <Zap className="w-4 h-4 text-black" />,
                    iconBg: 'bg-rose-100',
                    title: 'AUTOMATE ON AUTOPILOT',
                    desc: 'Chatty listens to Meta webhooks 24/7. When anyone comments, their DM is dispatched instantly and recorded in your Activity Log.',
                    badge: '✓ Instant Webhooks & Audit Logs',
                  },
                ].map((step, i) => (
                  <StaggerItem key={i}>
                    <div className="relative bg-white border-2 border-black p-6 shadow-[5px_5px_0px_0px_#000000] flex flex-col justify-between h-full">
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <span className="font-editorial text-3xl text-[#D0181E]">{step.num}</span>
                          <div className={`w-8 h-8 rounded-none border border-black ${step.iconBg} flex items-center justify-center`}>
                            {step.icon}
                          </div>
                        </div>
                        <h3 className="font-editorial text-xl sm:text-2xl text-black uppercase mb-2">
                          {step.title}
                        </h3>
                        <p className="text-xs font-bold text-neutral-600 leading-relaxed mb-4">
                          {step.desc}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-neutral-200">
                        <span className="text-[10px] font-black uppercase tracking-wider text-[#D0181E]">
                          {step.badge}
                        </span>
                      </div>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerReveal>

              {/* Quick CTA inside Workflow */}
              <Reveal delay={0.3} className="mt-12 text-center">
                <button
                  onClick={onGetStarted}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-black text-white font-editorial text-lg uppercase tracking-wider border-2 border-black shadow-[4px_4px_0px_0px_#D0181E] hover:bg-neutral-800 transition-all"
                >
                  <span>CONNECT YOUR INSTAGRAM ACCOUNT NOW</span>
                  <ArrowRight className="w-5 h-5 text-[#D0181E]" />
                </button>
              </Reveal>
            </div>
          </section>

          {/* =========================================================================
              INTERACTIVE DEMO / LIVE SIMULATOR
          ========================================================================= */}
          <section id="interactive-demo" className="py-16 sm:py-24 px-4 sm:px-8 bg-white border-b-2 border-black">
            <div className="max-w-6xl mx-auto">
              <Reveal className="flex flex-col lg:flex-row items-center justify-between gap-8 mb-10">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#D0181E]/10 text-[#D0181E] border border-[#D0181E] text-xs font-black uppercase tracking-wider mb-3">
                    <Sparkles className="w-3.5 h-3.5" />
                    HANDS-ON SIMULATION
                  </div>
                  <h2 className="font-editorial text-3xl sm:text-5xl text-black uppercase tracking-tight leading-none mb-3">
                    TRY THE CHATTY SIMULATOR
                  </h2>
                  <p className="text-sm sm:text-base font-bold text-neutral-600 max-w-xl">
                    Click any trigger keyword below to see how Chatty captures comments and dispatches
                    direct messages in real time.
                  </p>
                </div>

                {/* Keyword Preset Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  {(['PRICE', 'LINK', 'GUIDE', 'VIP'] as const).map((kw) => (
                    <button
                      key={kw}
                      onClick={() => handleSelectKeyword(kw)}
                      className={`px-4 py-2 font-editorial text-base uppercase tracking-wider border-2 border-black transition-all ${
                        selectedKeyword === kw
                          ? 'bg-[#D0181E] text-white shadow-[3px_3px_0px_0px_#000]'
                          : 'bg-white text-black hover:bg-neutral-100'
                      }`}
                    >
                      +{kw}
                    </button>
                  ))}
                </div>
              </Reveal>

              {/* Dual Simulator Container */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                {/* Left: Simulated Instagram Post & Comment */}
                <m.div
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className="bg-[#F8CFBF] border-2 border-black p-5 sm:p-6 shadow-[6px_6px_0px_0px_#000000]"
                >
                  <div className="flex items-center justify-between pb-3 border-b-2 border-black/15 mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 p-[2px]">
                        <div className="w-full h-full rounded-full bg-white flex items-center justify-center font-bold text-xs">
                          CY
                        </div>
                      </div>
                      <div>
                        <span className="font-black text-xs uppercase text-black block leading-none">
                          @chatty_creator
                        </span>
                        <span className="text-[10px] text-neutral-600 font-semibold">Sponsored Campaign</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-black text-white">
                      Live Post
                    </span>
                  </div>

                  {/* Simulated Post Image Card */}
                  <div className="bg-black text-white border-2 border-black p-6 text-center space-y-2 mb-4">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#F6C8B5]">
                      NEW PRODUCT DROP • 2026 EDITION
                    </span>
                    <p className="font-editorial text-2xl sm:text-3xl uppercase tracking-tight text-white leading-tight">
                      COMMENT &ldquo;{selectedKeyword}&rdquo; TO RECEIVE THE PRIVATE ACCESS LINK
                    </p>
                    <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-neutral-400">
                      <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                      <span>3,412 likes • 842 comments</span>
                    </div>
                  </div>

                  {/* Comment Input Simulation */}
                  <div className="space-y-3">
                    <div className="text-[11px] font-black uppercase text-black flex items-center justify-between">
                      <span>Simulated Follower Comment:</span>
                      <span className="text-[#D0181E]">Trigger keyword: &ldquo;{selectedKeyword}&rdquo;</span>
                    </div>
                    <div className="p-3 bg-white border-2 border-black flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-neutral-300 font-bold text-[10px] flex items-center justify-center">
                          U
                        </span>
                        <span className="text-xs font-bold text-neutral-800">{simulatedComment}</span>
                      </div>
                      <span className="text-[10px] font-black bg-emerald-100 text-emerald-800 px-1.5 py-0.5 border border-emerald-400 whitespace-nowrap">
                        MATCHED
                      </span>
                    </div>

                    {/* Public Reply Pill */}
                    <div className="p-2.5 bg-neutral-100 border border-black/30 text-[11px] font-bold text-neutral-700 flex items-start gap-2">
                      <span className="text-[#D0181E] font-black">↳ Reply:</span>
                      <span>{triggerPresets[selectedKeyword].publicReply}</span>
                    </div>
                  </div>
                </m.div>

                {/* Right: Instant DM Result */}
                <m.div
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                  className="bg-white border-2 border-black p-5 sm:p-6 shadow-[6px_6px_0px_0px_#D0181E] relative"
                >
                  <div className="flex items-center justify-between pb-3 border-b-2 border-black/15 mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center font-bold text-xs">
                        DM
                      </div>
                      <div>
                        <span className="font-black text-xs uppercase text-black block leading-none">
                          Instagram Direct Message
                        </span>
                        <span className="text-[10px] text-emerald-600 font-bold">
                          {isSimulating ? 'Sending...' : 'Delivered Sub-Second • Active'}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-[#D0181E] text-white">
                      Automated via Chatty
                    </span>
                  </div>

                  {/* Chat Bubble Container */}
                  <div className="space-y-4 min-h-[220px] flex flex-col justify-center">
                    {isSimulating ? (
                      <div className="flex items-center justify-center py-10 gap-3 font-editorial text-lg text-neutral-500">
                        <RefreshCw className="w-5 h-5 animate-spin text-[#D0181E]" />
                        <span>DISPATCHING DM VIA WEBHOOK...</span>
                      </div>
                    ) : (
                      <>
                        <div className="bg-neutral-100 border-2 border-black p-4 text-xs font-bold text-neutral-800 space-y-2 max-w-[90%]">
                          <p>{triggerPresets[selectedKeyword].dmReply}</p>
                        </div>

                        {/* Action Card Button in DM */}
                        <div className="p-3 bg-[#F6C8B5] border-2 border-black space-y-2">
                          <div className="flex items-center justify-between text-[10px] font-black uppercase text-neutral-700">
                            <span>One-Click Action Button</span>
                            <ExternalLink className="w-3.5 h-3.5 text-black" />
                          </div>
                          <div className="w-full py-2 bg-black text-white font-editorial text-sm uppercase tracking-wider text-center border border-black shadow-[2px_2px_0px_0px_#D0181E]">
                            {triggerPresets[selectedKeyword].buttonLabel}
                          </div>
                          <div className="text-[10px] font-mono text-neutral-600 truncate text-center">
                            https://{triggerPresets[selectedKeyword].link}
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Simulator Footer note */}
                  <div className="mt-4 pt-3 border-t border-neutral-200 flex items-center justify-between text-[11px] font-bold text-neutral-600">
                    <span>Webhook latency: &lt; 850ms</span>
                    <span className="text-emerald-700 font-black">100% Delivery Verified</span>
                  </div>
                </m.div>
              </div>
            </div>
          </section>

          {/* =========================================================================
              KEY BENEFITS SECTION
          ========================================================================= */}
          <section id="benefits" className="py-16 sm:py-24 px-4 sm:px-8 bg-[#F6C8B5] border-b-2 border-black">
            <div className="max-w-6xl mx-auto">
              {/* Header */}
              <Reveal className="text-center max-w-3xl mx-auto mb-14">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-black text-white text-xs font-black uppercase tracking-wider mb-3">
                  <TrendingUp className="w-3.5 h-3.5 text-[#D0181E]" />
                  MEASURABLE ROI &amp; LEVERAGE
                </div>
                <h2 className="font-editorial text-3xl sm:text-5xl md:text-6xl text-black uppercase tracking-tight leading-none mb-4">
                  WHY CREATORS SWITCH TO CHATTY
                </h2>
                <p className="text-base sm:text-lg font-bold text-neutral-800">
                  Transform passive scrolling commenters into engaged leads, paying customers, and
                  community members.
                </p>
              </Reveal>

              {/* 3 Core Benefits Cards */}
              <StaggerReveal className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                {[
                  {
                    icon: <Clock className="w-6 h-6 text-[#F6C8B5]" />,
                    iconBg: 'bg-black',
                    iconShadow: 'shadow-[3px_3px_0px_0px_#D0181E]',
                    title: 'SAVE 15+ HOURS WEEKLY',
                    desc: 'Eliminate repetitive manual copy-pasting. Never spend your evenings answering "Where is the link?" or "How much?" one by one again.',
                    checks: [
                      'Handles 10 to 10,000+ comments effortlessly',
                      'Works while you sleep or film content',
                    ],
                    badge: 'Time Reclaimed for Growth',
                  },
                  {
                    icon: <TrendingUp className="w-6 h-6" />,
                    iconBg: 'bg-[#D0181E]',
                    iconShadow: 'shadow-[3px_3px_0px_0px_#000000]',
                    title: 'ENGAGE LEADS AT PEAK INTENT',
                    desc: "When a follower comments, their curiosity is at 100%. Chatty lands in their DMs within seconds while their phone is still open in their hand.",
                    checks: ['Up to 5x higher link click-through rates', 'Direct bridge from comment to checkout'],
                    badge: 'Higher Conversion Rate',
                  },
                  {
                    icon: <Sliders className="w-6 h-6 text-[#F6C8B5]" />,
                    iconBg: 'bg-black',
                    iconShadow: 'shadow-[3px_3px_0px_0px_#D0181E]',
                    title: 'TOTAL AUTOMATION CONTROL',
                    desc: 'Full control over your rules. Toggle campaigns on or off in one click, inspect real audit logs of sent messages, and safeguard against spam.',
                    checks: [
                      'Audit logs tracking username, comment, and DM',
                      'Per-user deduplication prevents spam flags',
                    ],
                    badge: 'Precision at Scale',
                  },
                ].map((b, i) => (
                  <StaggerItem key={i}>
                    <div className="bg-white border-2 border-black p-6 sm:p-8 shadow-[6px_6px_0px_0px_#000000] flex flex-col justify-between h-full">
                      <div>
                        <div className={`w-12 h-12 ${b.iconBg} text-white flex items-center justify-center font-editorial text-2xl border-2 border-black mb-5 ${b.iconShadow}`}>
                          {b.icon}
                        </div>
                        <h3 className="font-editorial text-2xl sm:text-3xl uppercase text-black mb-3">
                          {b.title}
                        </h3>
                        <p className="text-xs font-bold text-neutral-600 leading-relaxed mb-4">{b.desc}</p>
                        <div className="space-y-2 text-xs font-bold text-neutral-800">
                          {b.checks.map((c, ci) => (
                            <div key={ci} className="flex items-center gap-2">
                              <Check className="w-4 h-4 text-[#D0181E]" />
                              <span>{c}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="mt-6 pt-4 border-t border-neutral-200">
                        <span className="text-[11px] font-black uppercase text-[#D0181E]">{b.badge}</span>
                      </div>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerReveal>
            </div>
          </section>

          {/* =========================================================================
              SECURITY & PRIVACY SECTION
          ========================================================================= */}
          <section id="security" className="py-16 sm:py-24 px-4 sm:px-8 bg-white border-b-2 border-black">
            <div className="max-w-6xl mx-auto">
              <Reveal className="mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-black text-white text-xs font-black uppercase tracking-wider mb-3">
                  <Lock className="w-4 h-4 text-[#F6C8B5]" />
                  SECURITY &amp; PRIVACY
                </div>
                <h2 className="font-editorial text-3xl sm:text-5xl md:text-6xl text-black uppercase tracking-tight leading-tight">
                  HOW WE PROTECT YOUR DATA
                </h2>
                <p className="text-base sm:text-lg font-bold text-neutral-700 max-w-3xl">
                  We believe in technical transparency. Here is how Chatty handles authentication,
                  token storage, and data protection according to our actual codebase.
                </p>
              </Reveal>

              {/* 4 Technical Security Pillars */}
              <StaggerReveal className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {[
                  {
                    num: '01',
                    title: 'AES-256-GCM Token Encryption',
                    desc: (
                      <>
                        Instagram OAuth access tokens are never stored in plaintext. In our backend (
                        <code className="bg-neutral-200 px-1 py-0.5 text-[11px] font-mono">
                          token-encryption.ts
                        </code>
                        ), tokens are encrypted at rest using industry-standard{' '}
                        <strong>AES-256-GCM</strong> authenticated encryption with a secure 32-byte
                        key, random 12-byte initialization vectors (IVs), and authentication
                        integrity tags.
                      </>
                    ),
                    mono: 'CIPHER: aes-256-gcm • 256-bit Key • Random IV per token',
                  },
                  {
                    num: '02',
                    title: 'Official Meta OAuth Protocol',
                    desc: (
                      <>
                        You authenticate directly on Facebook/Meta&apos;s official login dialog.
                        Chatty <strong>never asks for, sees, or stores your Instagram password</strong>
                        . Access is granted solely through granular scopes needed for comments and
                        messaging (
                        <code className="bg-neutral-200 px-1 py-0.5 text-[11px] font-mono">
                          instagram_manage_comments
                        </code>
                        ,{' '}
                        <code className="bg-neutral-200 px-1 py-0.5 text-[11px] font-mono">
                          instagram_manage_messages
                        </code>
                        ).
                      </>
                    ),
                    mono: 'AUTH: Meta OAuth 2.0 • Zero Password Stored • Scoped Access',
                  },
                  {
                    num: '03',
                    title: 'Strict Multi-Tenant Isolation',
                    desc: 'Every API call is verified via Supabase JWT Bearer authentication headers. Database records for automation rules, connected Instagram accounts, and logs are strictly partitioned by authenticated user ID with PostgreSQL foreign key cascading rules.',
                    mono: 'DATA: Supabase JWT Header • Strict User Foreign Key Isolation',
                  },
                  {
                    num: '04',
                    title: 'Data Sovereignty & Disconnect',
                    desc: 'You maintain complete ownership of your Instagram account. If you ever disconnect your account in the dashboard, the backend immediately deletes your encrypted access token and disconnects all webhook listeners.',
                    mono: 'CONTROL: Instant One-Click Disconnect • Immediate Token Purge',
                  },
                ].map((p, i) => (
                  <StaggerItem key={i}>
                    <div className="p-6 bg-neutral-50 border-2 border-black shadow-[4px_4px_0px_0px_#000] h-full">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 bg-black text-white flex items-center justify-center font-editorial text-sm">
                          {p.num}
                        </div>
                        <h3 className="font-editorial text-xl sm:text-2xl text-black uppercase">
                          {p.title}
                        </h3>
                      </div>
                      <p className="text-xs font-bold text-neutral-700 leading-relaxed mb-3">
                        {p.desc}
                      </p>
                      <div className="text-[11px] font-mono bg-neutral-200/70 p-2.5 border border-black/20 text-neutral-800">
                        {p.mono}
                      </div>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerReveal>

              {/* Honest Note Card */}
              <Reveal>
                <div className="p-4 bg-amber-50 border-2 border-black text-xs font-bold text-neutral-800 flex items-start gap-3">
                  <span className="px-2 py-0.5 bg-black text-white text-[10px] font-black uppercase">
                    Notice
                  </span>
                  <span>
                    Chatty uses standard authenticated cryptography and official Meta developer
                    protocols. We do not make misleading claims or invent unverified certifications:
                    our protection is built into our open and inspectable backend architecture.
                  </span>
                </div>
              </Reveal>
            </div>
          </section>

          {/* =========================================================================
              FAQ SECTION
          ========================================================================= */}
          <section id="faq" className="py-16 sm:py-24 px-4 sm:px-8 bg-[#F8CFBF] border-b-2 border-black">
            <div className="max-w-4xl mx-auto">
              <Reveal className="text-center mb-12">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-black text-white text-xs font-black uppercase tracking-wider mb-3">
                  <HelpCircle className="w-3.5 h-3.5 text-[#F6C8B5]" />
                  FREQUENTLY ASKED QUESTIONS
                </div>
                <h2 className="font-editorial text-3xl sm:text-5xl text-black uppercase tracking-tight leading-none mb-3">
                  EVERYTHING YOU NEED TO KNOW
                </h2>
                <p className="text-sm sm:text-base font-bold text-neutral-700">
                  Clear answers on how Chatty works with your Instagram profile.
                </p>
              </Reveal>

              <div className="space-y-4">
                {[
                  {
                    q: 'What type of Instagram account do I need?',
                    a: 'You need an Instagram Professional account (either Creator or Business). Personal Instagram accounts cannot access Meta Graph API webhooks and messaging. Switching to a Professional account is completely free in Instagram settings.',
                  },
                  {
                    q: 'How does Chatty avoid being flagged or marked as spam?',
                    a: "Chatty operates strictly through Meta's official Messenger API and webhook infrastructure, rather than using fragile web-scraping bots. Furthermore, Chatty tracks comment IDs to prevent duplicate DMs, and incorporates anti-spam delays to adhere to Meta rate limits.",
                  },
                  {
                    q: 'Can I target specific posts or does it apply to all posts?',
                    a: 'You have full flexibility! You can configure an automation rule to apply to ALL posts (ideal for evergreen keywords like "LINK" or "HELP") or restrict it to specific selected media, reels, or carousels.',
                  },
                  {
                    q: 'How are my access tokens and data protected?',
                    a: 'Your access tokens are encrypted at rest using AES-256-GCM with unique initialization vectors. We never have access to your Instagram password, and authentication is routed through official Meta OAuth.',
                  },
                  {
                    q: 'Can I cancel or disconnect my Instagram account at any time?',
                    a: 'Yes. With one click in your dashboard settings, you can disconnect your Instagram account. This immediately deletes your access tokens from our database and halts automation triggers.',
                  },
                ].map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <Reveal key={idx} delay={idx * 0.07}>
                      <div className="bg-white border-2 border-black shadow-[4px_4px_0px_0px_#000000] overflow-hidden">
                        <button
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          className="w-full p-4 sm:p-5 text-left font-editorial text-lg sm:text-xl uppercase text-black flex items-center justify-between gap-4 hover:bg-neutral-50 transition-colors"
                        >
                          <span>{faq.q}</span>
                          <ChevronDown
                            className={`w-5 h-5 text-black shrink-0 transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-[#D0181E]' : ''
                            }`}
                          />
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <m.div
                              key="faq-body"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                              style={{ overflow: 'hidden' }}
                            >
                              <div className="px-4 pb-5 sm:px-5 border-t border-neutral-200 pt-3 text-xs sm:text-sm font-bold text-neutral-700 leading-relaxed">
                                {faq.a}
                              </div>
                            </m.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </section>

          {/* =========================================================================
              FINAL BOTTOM CTA BANNER
          ========================================================================= */}
          <section className="py-16 sm:py-24 px-4 sm:px-8 bg-black text-white border-b-2 border-black relative overflow-hidden">
            {/* Subtle decorative watermark */}
            <div className="pointer-events-none select-none absolute inset-0 flex items-center justify-center opacity-10">
              <span className="font-editorial text-[22vw] text-white font-black uppercase whitespace-nowrap">
                CHATTY
              </span>
            </div>

            <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
              <Reveal y={20}>
                <div className="inline-block px-3 py-1 bg-[#D0181E] text-white text-xs font-black uppercase tracking-wider border border-white">
                  Ready in 2 Minutes
                </div>
              </Reveal>

              <Reveal y={28} delay={0.1}>
                <h2 className="font-editorial text-4xl sm:text-6xl md:text-7xl uppercase tracking-tight leading-[0.95]">
                  START TURNING COMMENTS INTO CUSTOMERS TODAY
                </h2>
              </Reveal>

              <Reveal y={20} delay={0.2}>
                <p className="text-base sm:text-xl font-bold text-neutral-300 max-w-2xl mx-auto">
                  Join modern creators and brands automating direct messages with Chatty.
                </p>
              </Reveal>

              <Reveal y={20} delay={0.3}>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                  <button
                    onClick={onGetStarted}
                    className="w-full sm:w-auto px-8 py-4 bg-[#D0181E] text-white font-editorial text-xl sm:text-2xl uppercase tracking-wider border-2 border-white shadow-[4px_4px_0px_0px_#FFFFFF] hover:bg-[#b01318] active:translate-x-0.5 active:translate-y-0.5 transition-all flex items-center justify-center gap-3"
                  >
                    <span>GET STARTED WITH CHATTY</span>
                    <ArrowRight className="w-6 h-6" />
                  </button>
                  <button
                    onClick={onSignIn}
                    className="w-full sm:w-auto px-8 py-4 bg-white text-black font-editorial text-xl uppercase tracking-wider border-2 border-white shadow-[4px_4px_0px_0px_#D0181E] hover:bg-neutral-100 active:translate-x-0.5 active:translate-y-0.5 transition-all"
                  >
                    SIGN IN TO ACCOUNT
                  </button>
                </div>
              </Reveal>

              <Reveal delay={0.4}>
                <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 pt-2">
                  Official Meta Graph API • AES-256-GCM Encrypted • No Credit Card Required
                </p>
              </Reveal>
            </div>
          </section>

          {/* =========================================================================
              FOOTER
          ========================================================================= */}
          <footer className="py-8 px-4 sm:px-8 bg-[#F6C8B5] text-black">
            <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 bg-black text-white flex items-center justify-center font-editorial text-sm border-2 border-black">
                  CY
                </div>
                <span className="font-editorial text-xl uppercase tracking-tight">
                  CHATTY • COMMENT-TO-DM ENGINE
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs font-bold uppercase tracking-wider text-neutral-700">
                <a href="#what-is-chatty" className="hover:text-black">
                  What is Chatty
                </a>
                <span>•</span>
                <a href="#how-it-works" className="hover:text-black">
                  How it works
                </a>
                <span>•</span>
                <a href="#security" className="hover:text-black">
                  Security
                </a>
                <span>•</span>
                <a href="#faq" className="hover:text-black">
                  FAQ
                </a>
              </div>

              <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-600">
                Built with Bun + React 19 + Tailwind CSS
              </div>
            </div>
          </footer>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
