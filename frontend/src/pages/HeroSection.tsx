import React, { useRef } from 'react';
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Zap,
  ChevronDown,
} from 'lucide-react';
import {
  LazyMotion,
  domAnimation,
  MotionConfig,
  m,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { InstagramIcon } from '../components/ui/InstagramIcon';

interface HeroSectionProps {
  onGetStarted: () => void;
  onSignIn?: () => void;
}

// ─── The three cards that fan out on the right ───────────────────────────────
type FanCard = {
  type: 'comment' | 'dm';
  user: string;
  avatar: string;
  text: string;
  time: string;
  rotate: number;
  position: string; // absolute position inside the fan
};

const FAN_CARDS: FanCard[] = [
  {
    type: 'comment',
    user: '@sarah_design',
    avatar: 'SD',
    text: 'PRICE please! 🔥',
    time: 'just now',
    rotate: -6,
    position: 'left-0 top-0',
  },
  {
    type: 'dm',
    user: 'Chatty Bot',
    avatar: 'CY',
    text: 'Hey @sarah_design! Here is your 30% discount code: CHATTY30 🎉',
    time: '0.8s later',
    rotate: 4,
    position: 'right-0 top-[132px]',
  },
  {
    type: 'comment',
    user: '@alex_v',
    avatar: 'AV',
    text: 'LINK please!',
    time: '2m ago',
    rotate: -3,
    position: 'left-4 bottom-0',
  },
];

const EASE_OUT = [0.16, 0.84, 0.3, 1] as const;

// Each headline line clips up from below, one after the other.
const HEADLINE_LINES = ['TURN', 'COMMENTS', 'INTO DMs', '& REVENUE.'] as const;

const lineSize =
  'text-[clamp(3.25rem,12vw,5.5rem)] lg:text-[clamp(4rem,7.4vw,8rem)]';

export function HeroSection({ onGetStarted }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);

  // Pointer position (-1 → 1), smoothed with a spring, drives the fan tilt.
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 90, damping: 18 });
  const smoothY = useSpring(mouseY, { stiffness: 90, damping: 18 });
  const tiltX = useTransform(smoothY, [-1, 1], [5, -5]);
  const tiltY = useTransform(smoothX, [-1, 1], [-9, 9]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set(((e.clientX - rect.left) / rect.width) * 2 - 1);
    mouseY.set(((e.clientY - rect.top) / rect.height) * 2 - 1);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <LazyMotion features={domAnimation}>
    <MotionConfig reducedMotion="user">
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-[92vh] flex flex-col justify-center bg-[#F6C8B5] border-b-2 border-black overflow-hidden pt-12 pb-24 px-4 sm:px-8"
    >
      {/* ── Editorial watermark (decorative) ── */}
      <div
        aria-hidden
        className="pointer-events-none select-none absolute inset-x-0 bottom-0 z-0 flex justify-center overflow-hidden"
      >
        <m.span
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 0.07, y: 0 }}
          transition={{ duration: 1.3, delay: 0.3, ease: EASE_OUT }}
          className="font-editorial text-[30vw] font-black uppercase leading-[0.8] tracking-tight text-[#D0181E] whitespace-nowrap translate-y-[8%]"
        >
          CHATTY
        </m.span>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-12 items-center">
        {/* ───────── Left: headline + CTAs ───────── */}
        <div>
          {/* Badges */}
          {/* <m.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center gap-2 mb-7"
          >
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-black text-white text-xs font-black uppercase tracking-wider border-2 border-black shadow-[2px_2px_0px_0px_#D0181E]">
              <Sparkles className="w-3.5 h-3.5 text-[#F6C8B5]" />
              MEET CHATTY • THE COMMENT ENGINE
            </div>
            <div className="inline-flex items-center gap-1 px-2.5 py-1 bg-white text-black text-xs font-bold uppercase tracking-wider border-2 border-black">
              <ShieldCheck className="w-3.5 h-3.5 text-[#D0181E]" />
              Official Meta Graph API OAuth
            </div>
          </m.div> */}

          {/* Headline: one <h1>, four lines that slam up */}
          <h1 className="font-editorial font-black uppercase tracking-tight text-black mb-7">
            {HEADLINE_LINES.map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.06em]">
                <m.span
                  initial={{ y: '110%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.85, delay: 0.08 + i * 0.11, ease: EASE_OUT }}
                  className={`block leading-[0.9] ${lineSize}`}
                >
                  {line === 'COMMENTS' ? (
                    <span className="inline-block bg-[#D0181E] text-[#F6C8B5] px-2">
                      {line}
                    </span>
                  ) : line === '& REVENUE.' ? (
                    <span className="text-[#D0181E] underline decoration-2 decoration-black/70 underline-offset-[6px]">
                      {line}
                    </span>
                  ) : (
                    line
                  )}
                </m.span>
              </span>
            ))}
          </h1>

          <m.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="text-base sm:text-lg font-bold text-neutral-800 max-w-xl leading-relaxed mb-8"
          >
            <strong className="text-black font-black uppercase">Chatty</strong> is an intelligent
            Instagram comment-to-DM automation platform. Automatically deliver links, discounts, and
            guides to commenters in under 2 seconds.
          </m.p>

          <m.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-10"
          >
            <button
              onClick={onGetStarted}
              className="px-8 py-4 bg-[#D0181E] text-white font-editorial text-xl sm:text-2xl uppercase tracking-wider border-2 border-black shadow-[5px_5px_0px_0px_#000000] hover:bg-[#b01318] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-all flex items-center justify-center gap-3"
            >
              <span>START FREE</span>
              <ArrowRight className="w-6 h-6" />
            </button>
            <a
              href="#how-it-works"
              className="px-6 py-4 bg-white text-black font-editorial text-xl uppercase tracking-wider border-2 border-black shadow-[4px_4px_0px_0px_#000000] hover:bg-neutral-100 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-all text-center flex items-center justify-center"
            >
              <span>SEE HOW IT WORKS</span>
            </a>
          </m.div>

          {/* Stats ribbon */}
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.9 }}
            className="flex flex-wrap gap-x-8 gap-y-4 pt-5 border-t-2 border-black/20 max-w-xl"
          >
            {[
              { val: '< 2s', label: 'DM delivery' },
              { val: '5×', label: 'more leads' },
              { val: '24/7', label: 'autopilot' },
              { val: '100%', label: 'automated' },
            ].map((s) => (
              <div key={s.val} className="flex flex-col">
                <span className="font-editorial text-3xl text-black leading-none">{s.val}</span>
                <span className="text-[11px] font-black uppercase tracking-wider text-neutral-700">
                  {s.label}
                </span>
              </div>
            ))}
          </m.div>
        </div>

        {/* ───────── Right: tilting card fan ───────── */}
        <div className="hidden lg:flex items-center justify-center" style={{ perspective: 1000 }}>
          <m.div
            style={{ rotateX: tiltX, rotateY: tiltY, transformStyle: 'preserve-3d' }}
            className="relative w-[360px] h-[440px]"
          >
            {FAN_CARDS.map((card, i) => {
              const isDm = card.type === 'dm';
              return (
                <m.div
                  key={card.user}
                  initial={{ opacity: 0, y: 70, rotate: 0, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, rotate: card.rotate, scale: 1 }}
                  transition={{ duration: 1.1, delay: 0.5 + i * 0.18, ease: [0.2, 0.75, 0.25, 1] }}
                  style={{ zIndex: isDm ? 3 : 2 - i }}
                  className={`absolute ${card.position} w-[270px]`}
                >
                  {/* Idle float, kept on its own layer so it never fights the entrance */}
                  <m.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 4 + i, repeat: Infinity, ease: 'easeInOut' }}
                    className={`p-4 border-2 border-black shadow-[6px_6px_0px_0px_#000] ${
                      isDm ? 'bg-black text-white' : 'bg-white text-black'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 mb-3">
                      <div
                        className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center font-black text-[10px] border-2 ${
                          isDm
                            ? 'bg-[#F6C8B5] text-black border-[#F6C8B5]'
                            : 'bg-black text-[#F6C8B5] border-black'
                        }`}
                      >
                        {card.avatar}
                      </div>
                      <div className="min-w-0">
                        <div className="font-black text-[11px] uppercase truncate">{card.user}</div>
                        <div
                          className={`text-[10px] font-bold ${
                            isDm ? 'text-[#F6C8B5]' : 'text-neutral-500'
                          }`}
                        >
                          {isDm ? '⚡ Via Chatty • ' : ''}
                          {card.time}
                        </div>
                      </div>
                      <div className="ml-auto shrink-0">
                        {isDm ? (
                          <span className="text-[9px] px-1.5 py-0.5 bg-[#D0181E] text-white font-black uppercase border border-white">
                            DM
                          </span>
                        ) : (
                          <InstagramIcon className="w-4 h-4 text-black" />
                        )}
                      </div>
                    </div>
                    <p className="text-sm font-bold leading-snug">{card.text}</p>
                  </m.div>
                </m.div>
              );
            })}

            {/* Speed sticker */}
            <m.div
              initial={{ opacity: 0, scale: 0.4, rotate: 0 }}
              animate={{ opacity: 1, scale: 1, rotate: 8 }}
              transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 1.3 }}
              style={{ zIndex: 4 }}
              className="absolute -right-3 -top-3 flex items-center gap-1.5 px-3 py-2 bg-[#D0181E] text-white border-2 border-black shadow-[3px_3px_0px_0px_#000] font-editorial text-lg uppercase"
            >
              <Zap className="w-4 h-4 fill-white" />
              0.8s
            </m.div>
          </m.div>
        </div>
      </div>

      {/* Scroll hint */}
      <m.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.7 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1 text-black/60"
      >
        <m.div
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        >
        </m.div>
      </m.div>
    </section>
    </MotionConfig>
    </LazyMotion>
  );
}

export default HeroSection;