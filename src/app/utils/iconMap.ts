import {
  Monitor,
  Server,
  Smartphone,
  Database,
  Wrench,
  Code,
  Briefcase,
  Globe,
  Mail,
  Phone,
  MapPin,
  Github,
  Linkedin,
  Award,
  Layers,
  Terminal,
  Cpu,
  Layout,
  Palette,
  ExternalLink,
  Send,
  type LucideIcon,
} from "lucide-react";

export const ICON_MAP: Record<string, LucideIcon> = {
  Monitor,
  Server,
  Smartphone,
  Database,
  Wrench,
  Code,
  Briefcase,
  Globe,
  Mail,
  Phone,
  MapPin,
  Github,
  Linkedin,
  Award,
  Layers,
  Terminal,
  Cpu,
  Layout,
  Palette,
  ExternalLink,
  Send,
};

export const AVAILABLE_ICONS = Object.keys(ICON_MAP);

export function getIconComponent(name: string, fallback: LucideIcon = Code): LucideIcon {
  return ICON_MAP[name] || fallback;
}
