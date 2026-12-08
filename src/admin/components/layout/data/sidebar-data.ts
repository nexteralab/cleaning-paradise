import {
	IconArrowsRightLeft,
	IconBuildingStore,
	IconChartBar,
	IconFileText,
	IconHistory,
	IconInbox,
	IconMail,
	IconMapPin,
	IconMessageStar,
	IconNews,
	IconPhoto,
	IconUsers,
} from "@tabler/icons-react";
import type { SidebarGroup } from "../types";

// Menú del CMS. Los items `soon` son módulos de la próxima etapa.
export const sidebarGroups: SidebarGroup[] = [
	{
		title: "Business",
		items: [
			{ title: "Leads", url: "/admin", icon: IconInbox, permission: { leads: ["view"] } },
			{ title: "Analytics", url: "/admin/analytics", icon: IconChartBar, permission: { analytics: ["view"] } },
		],
	},
	{
		title: "Website",
		items: [
			{ title: "Pages", url: "/admin/pages", icon: IconFileText, permission: { content: ["view"] } },
			{ title: "Cities", url: "/admin/cities", icon: IconMapPin, permission: { content: ["view"] } },
			{ title: "Blog", url: "/admin/blog", icon: IconNews, permission: { content: ["view"] } },
			{ title: "Media", url: "/admin/media", icon: IconPhoto, permission: { content: ["view"] } },
			{ title: "Business info", url: "/admin/business", icon: IconBuildingStore, permission: { content: ["view"] } },
			{ title: "Reviews", url: "/admin/reviews", icon: IconMessageStar, permission: { content: ["view"] } },
			{ title: "Redirects", url: "/admin/redirects", icon: IconArrowsRightLeft, permission: { seo: ["technical"] } },
			{ title: "Activity", url: "/admin/activity", icon: IconHistory, permission: { content: ["view"] } },
		],
	},
	{
		title: "Settings",
		items: [
			{ title: "Notifications", url: "/admin/notifications", icon: IconMail, permission: { team: ["manage"] } },
			{ title: "Team", url: "/admin/team", icon: IconUsers, permission: { team: ["manage"] } },
		],
	},
];
