import { Award, BadgeDollarSign, Building2, CalendarClock, Check, Clock, Heart, House, Leaf, ShieldCheck, Sparkles, Star, Truck, Users, Wrench, type LucideIcon } from "lucide-react";
import type { IconName } from "@/lib/page-blocks/icons";

const MAP: Record<IconName, LucideIcon> = {
	wrench: Wrench,
	award: Award,
	dollar: BadgeDollarSign,
	users: Users,
	leaf: Leaf,
	calendar: CalendarClock,
	shield: ShieldCheck,
	sparkles: Sparkles,
	home: House,
	clock: Clock,
	heart: Heart,
	star: Star,
	check: Check,
	truck: Truck,
	building: Building2,
};

export function BlockIcon({ name, size = 24 }: { name: string; size?: number }) {
	const Icon = MAP[name as IconName] ?? Sparkles;
	return <Icon size={size} />;
}
