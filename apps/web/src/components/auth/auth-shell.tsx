'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';

import { BrandLogo } from '@/components/brand-logo';
import { LanguageSwitcher } from '@/components/i18n/language-switcher';
import { useLocale } from '@/components/i18n/locale-context';
import type { Locale } from '@/components/i18n/dictionaries';
import { PromoFlyer } from '@/components/illustrations/promo-flyer';
import { ThemeToggle } from '@/components/theme-toggle';
import { PROMO_FLYER_IMAGES } from '@/lib/promo-images';

type AuthSlide = { eyebrow: string; title: string; body: string };

const AUTH_COPY: Record<
  Locale,
  {
    backToSite: string;
    footer: string;
    slides: AuthSlide[];
    login: { eyebrow: string; title: string; subtitle: string };
    register: { eyebrow: string; title: string; subtitle: string };
  }
> = {
  en: {
    backToSite: 'Back to site',
    footer: 'Dealo Talent Network · Nigeria',
    slides: [
      {
        eyebrow: 'Direct recruitment',
        title: 'Hire people onto your team, step by step.',
        body: 'Tell us the role. We find, check, shortlist, interview, and place.',
      },
      {
        eyebrow: 'For job seekers',
        title: 'Get seen by employers who are hiring now.',
        body: 'Build your profile once. Dealo matches you to real roles in office work and skilled trades.',
      },
      {
        eyebrow: 'Managed staffing',
        title: 'Let Dealo run staffing for your team.',
        body: 'Clear terms. Dealo handles hiring and stays with you after placement.',
      },
      {
        eyebrow: 'Free CV builder',
        title: 'A CV that gets you shortlisted.',
        body: 'Make a clean CV in minutes, apply to jobs and track every application in one place.',
      },
    ],
    login: {
      eyebrow: 'Onboarding & Sign in',
      title: 'Welcome back',
      subtitle:
        "Sign in to your Dealo workspace. Whether you're hiring verified talent or finding your next role, pick up right where you left off.",
    },
    register: {
      eyebrow: 'Join Dealo',
      title: 'Create your account',
      subtitle: 'Sign up with email, Google or LinkedIn. We verify accounts to keep Dealo trusted.',
    },
  },
  fr: {
    backToSite: 'Retour au site',
    footer: 'Dealo Talent Network · Nigeria',
    slides: [
      {
        eyebrow: 'Recrutement direct',
        title: 'Recrutez étape par étape des profils vérifiés.',
        body: 'Décrivez le poste. Nous sourçons, vérifions, présélectionnons et plaçons.',
      },
      {
        eyebrow: 'Pour les candidats',
        title: 'Soyez visible auprès des employeurs qui recrutent.',
        body: 'Créez votre profil une seule fois. Dealo vous relie à de vrais postes.',
      },
      {
        eyebrow: 'Personnel géré',
        title: 'Laissez Dealo gérer vos équipes sur site.',
        body: 'Conditions claires et suivi continu après le placement.',
      },
      {
        eyebrow: 'Créateur de CV gratuit',
        title: 'Un CV qui vous fait présélectionner.',
        body: 'Créez un CV propre en quelques minutes et postulez en un geste.',
      },
    ],
    login: {
      eyebrow: 'Connexion',
      title: 'Bon retour',
      subtitle:
        'Connectez-vous à votre espace Dealo pour recruter des talents vérifiés ou suivre vos candidatures.',
    },
    register: {
      eyebrow: 'Rejoindre Dealo',
      title: 'Créez votre compte',
      subtitle: 'Inscrivez-vous par e-mail, Google ou LinkedIn. Nous vérifions les comptes pour plus de confiance.',
    },
  },
  zh: {
    backToSite: '返回首页',
    footer: 'Dealo 人才网络 · 尼日利亚',
    slides: [
      {
        eyebrow: '直接招聘',
        title: '一步步为团队招聘经过核验的人才。',
        body: '告诉我们岗位需求，我们负责寻访、背调、推荐与入职跟进。',
      },
      {
        eyebrow: '求职者专区',
        title: '让正在招聘的企业看到你。',
        body: '一次完善档案，匹配办公室岗位与技术工种的真实机会。',
      },
      {
        eyebrow: '托管用工',
        title: '让 Dealo 为你全程管理用工。',
        body: '条款清晰，入职后持续保障与替补支持。',
      },
      {
        eyebrow: '免费简历工具',
        title: '一份让你进入面试的简历。',
        body: '几分钟制作专业 PDF 简历，一键投递并追踪进度。',
      },
    ],
    login: {
      eyebrow: '登录账号',
      title: '欢迎回来',
      subtitle: '登录您的 Dealo 工作台，继续招聘经过核验的人才或追踪求职进度。',
    },
    register: {
      eyebrow: '加入 Dealo',
      title: '创建您的账号',
      subtitle: '使用邮箱、Google 或 LinkedIn 注册。我们会核验账号以保障平台可信度。',
    },
  },
  ko: {
    backToSite: '사이트로 돌아가기',
    footer: 'Dealo 인재 네트워크 · 나이지리아',
    slides: [
      {
        eyebrow: '직접 채용',
        title: '검증된 인재를 단계별로 채용하세요.',
        body: '포지션을 알려주시면 발굴, 검증, 쇼트리스트, 면접까지 진행합니다.',
      },
      {
        eyebrow: '구직자용',
        title: '지금 채용 중인 기업에 바로 노출되세요.',
        body: '프로필을 한 번 만들면 실제 사무직·기술직 공고에 매칭됩니다.',
      },
      {
        eyebrow: '인력 위탁 관리',
        title: '팀 인력 운영을 Dealo에 맡기세요.',
        body: '투명한 조건과 배치 후 90일 교체 보장을 제공합니다.',
      },
      {
        eyebrow: '무료 이력서 빌더',
        title: '서류 통과를 부르는 깔끔한 이력서.',
        body: '몇 분 만에 PDF 이력서를 만들고 한 번의 탭으로 지원하세요.',
      },
    ],
    login: {
      eyebrow: '로그인',
      title: '다시 오신 것을 환영합니다',
      subtitle: 'Dealo 워크스페이스에 로그인해 검증된 인재 채용이나 지원 현황을 이어가세요.',
    },
    register: {
      eyebrow: 'Dealo 시작하기',
      title: '계정 만들기',
      subtitle: '이메일, Google 또는 LinkedIn으로 가입하세요. 신뢰를 위해 계정을 확인합니다.',
    },
  },
};

export function AuthShell({ children }: { children: ReactNode }) {
  const { locale } = useLocale();
  const copy = AUTH_COPY[locale] ?? AUTH_COPY.en;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % copy.slides.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [copy.slides.length]);

  const slide = copy.slides[index] ?? copy.slides[0]!;

  return (
    <div className="flex h-svh max-h-svh overflow-hidden bg-background text-foreground">
      <aside className="relative hidden h-svh w-[46%] shrink-0 overflow-hidden lg:block xl:w-[48%]">
        <PromoFlyer
          className="absolute inset-0"
          index={index % PROMO_FLYER_IMAGES.length}
          showDots={false}
          objectPosition="center 18%"
          sizes="(max-width: 1024px) 0px, 50vw"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071f14]/94 via-[#071f14]/58 to-[#071f14]/30" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_20%,color-mix(in_srgb,var(--accent)_35%,transparent),transparent_50%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_85%_85%,color-mix(in_srgb,var(--brand)_28%,transparent),transparent_55%)]" />
        <div className="pointer-events-none absolute inset-0 opacity-25 [background-image:radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.18)_1px,transparent_0)] [background-size:22px_22px]" />

        <div className="relative z-10 flex h-full flex-col justify-between p-8 xl:p-10">
          <BrandLogo force="dark" href="/" priority />

          <div className="max-w-md text-white">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${locale}-${slide.eyebrow}`}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45 }}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9dff6b]">
                  {slide.eyebrow}
                </p>
                <h2 className="mt-4 font-display text-3xl leading-tight xl:text-4xl">
                  {slide.title}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-white/85 xl:text-base">
                  {slide.body}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="mt-8 flex gap-2">
              {copy.slides.map((item, i) => (
                <button
                  key={item.eyebrow}
                  type="button"
                  aria-label={`Show slide ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === index ? 'w-8 bg-[#9dff6b]' : 'w-3 bg-white/35'
                  }`}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
          </div>

          <p className="text-xs text-white/70">{copy.footer}</p>
        </div>
      </aside>

      <section className="section-atmosphere relative flex h-svh min-w-0 flex-1 flex-col overflow-hidden">
        <div className="relative z-10 hidden shrink-0 items-center justify-between gap-3 border-b border-border/80 px-4 py-3 min-[340px]:px-5 sm:px-8 lg:flex">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted transition hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            {copy.backToSite}
          </Link>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>

        <div className="relative z-10 flex shrink-0 items-center justify-end gap-2 px-4 pt-3 lg:hidden">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>

        <div className="relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 min-[340px]:px-6 sm:px-8 sm:py-10 lg:py-10">
          <div className="mx-auto w-full max-w-md py-1 sm:py-2">
            {children}
          </div>
        </div>
      </section>
    </div>
  );
}

export function AuthPageHeader({
  eyebrow,
  title,
  subtitle,
  preset,
}: {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  /** When set, pulls live translated header copy from the active site locale. */
  preset?: 'login' | 'register';
}) {
  const { locale } = useLocale();
  const localized = preset ? (AUTH_COPY[locale] ?? AUTH_COPY.en)[preset] : null;
  const displayEyebrow = localized?.eyebrow ?? eyebrow ?? '';
  const displayTitle = localized?.title ?? title ?? '';
  const displaySubtitle = localized?.subtitle ?? subtitle ?? '';

  return (
    <div className="text-center lg:text-left">
      <div className="mb-5 flex justify-center lg:hidden">
        <BrandLogo href="/" />
      </div>
      <p className="eyebrow text-xs font-bold uppercase tracking-wider text-brand">{displayEyebrow}</p>
      <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-foreground min-[360px]:text-3xl sm:text-4xl lg:display-title lg:mt-2">
        {displayTitle}
      </h1>
      <p className="mt-2.5 text-sm leading-relaxed text-muted sm:text-base">{displaySubtitle}</p>
    </div>
  );
}
