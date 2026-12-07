export interface HeroStat {
  value: string;
  label: string;
}

export interface HeroData {
  badge: string;
  headlineLine1: string;
  headlineLine2: string;
  subtitle: string;
  descriptionPrefix: string;
  name: string;
  descriptionSuffix: string;
  primaryCtaLabel: string;
  primaryCtaTarget: string;
  secondaryCtaLabel: string;
  cvUrl: string;
  backgroundGradient: string;
  accentColor: string;
  primaryColor: string;
  stats: HeroStat[];
  images: {
    main: string;
    topLeft: string;
    bottomRight: string;
  };
  techStack: string[];
  latestWork: {
    label: string;
    title: string;
    subtitle: string;
  };
  gpaCard: {
    title: string;
    subtitle: string;
  };
}

export interface AboutStat {
  label: string;
  value: string;
  color: string;
}

export interface AboutData {
  eyebrow: string;
  heading: string;
  subheading: string;
  avatar: string;
  name: string;
  role: string;
  location: string;
  email: string;
  description: string;
  education: {
    label: string;
    institution: string;
    degree: string;
    gpa: string;
    honors: string;
  };
  quickStats: AboutStat[];
}

export interface SkillCategory {
  id: string;
  icon: string;
  title: string;
  color: string;
  bg: string;
  border: string;
  skills: string[];
}

export interface SkillsData {
  eyebrow: string;
  heading: string;
  subheading: string;
  categories: SkillCategory[];
}

export type ProjectCategory = "website" | "mobile" | "ui/ux" | "desktop";

export interface ProjectItem {
  id: number;
  title: string;
  description: string;
  image: string;
  tags: string[];
  category: ProjectCategory;
  link: string;
  playStoreLink?: string;
  appStoreLink?: string;
  githubLink: string;
  hasLink: boolean;
  accent: string;
  accentBg: string;
}

export interface ProjectsData {
  eyebrow: string;
  heading: string;
  subheading: string;
  categoryLabels: Record<"all" | ProjectCategory, string>;
  projects: ProjectItem[];
}

export interface ExperienceProject {
  name: string;
  link: string;
  category: ProjectCategory;
}

export interface ExperienceItem {
  id: number;
  company: string;
  role: string;
  period: string;
  icon: string;
  color: string;
  bg: string;
  border: string;
  description: string;
  tags: string[];
  projects: ExperienceProject[];
}

export interface ExperienceData {
  eyebrow: string;
  heading: string;
  subheading: string;
  experiences: ExperienceItem[];
}

export interface ContactItem {
  icon: string;
  label: string;
  value: string;
  href: string;
  color: string;
  bg: string;
  border: string;
}

export interface ContactData {
  eyebrow: string;
  heading: string;
  subheading: string;
  contactItems: ContactItem[];
  ctaBanner: {
    title: string;
    description: string;
    buttonLabel: string;
    buttonHref: string;
    bg: string;
    borderColor: string;
    textColor: string;
    buttonBg: string;
  };
  mapEmbedUrl: string;
  mapTitle: string;
}

export interface FooterNavLink {
  label: string;
  id: string;
}

export interface FooterConnectLink {
  icon: string;
  label: string;
  href: string;
  external: boolean;
}

export interface FooterData {
  logo: string;
  tagline: string;
  backgroundColor: string;
  accentColor: string;
  navTitle: string;
  navLinks: FooterNavLink[];
  connectTitle: string;
  connectLinks: FooterConnectLink[];
  copyrightName: string;
  copyrightSuffix: string;
  backToTopLabel: string;
}

export interface PortfolioDataMap {
  hero: HeroData;
  about: AboutData;
  skills: SkillsData;
  projects: ProjectsData;
  experience: ExperienceData;
  contact: ContactData;
  footer: FooterData;
}

export type SectionKey = keyof PortfolioDataMap;
