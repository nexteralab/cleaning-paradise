import { createFileRoute } from "@tanstack/react-router";
import { siteCms } from "@/lib/seo";
import { getChecklist } from "@/features/checklists/checklists-data";
import ChecklistPageView, { checklistHead } from "@/features/checklists/ChecklistPageView";

const page = getChecklist("deep-cleaning", "deep-checklist");

export const Route = createFileRoute("/_site/cleaning-services-in-wa/deep-cleaning/deep-checklist")({
	head: ({ match }) => checklistHead(page, siteCms(match)),
	component: DeepChecklistPage,
});

function DeepChecklistPage() {
	return <ChecklistPageView page={page} />;
}
