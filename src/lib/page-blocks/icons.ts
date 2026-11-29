// Íconos que se pueden elegir en las tarjetas de los bloques (nombre → lucide en el sitio).
export const ICONS = ["wrench", "badge", "award", "dollar", "users", "leaf", "calendar", "shield", "sparkles", "home", "clock", "heart", "star", "check", "truck", "building"] as const;
export type IconName = (typeof ICONS)[number];
export const ICON_LABELS: Record<IconName, string> = {
	wrench: "Tools",
	badge: "Badge",
	award: "Award",
	dollar: "Price",
	users: "Team",
	leaf: "Eco",
	calendar: "Calendar",
	shield: "Shield",
	sparkles: "Sparkles",
	home: "Home",
	clock: "Clock",
	heart: "Heart",
	star: "Star",
	check: "Check",
	truck: "Moving",
	building: "Office",
};
