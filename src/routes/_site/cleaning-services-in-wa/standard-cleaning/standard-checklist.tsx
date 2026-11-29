import { createFileRoute } from "@tanstack/react-router";
import { siteCms } from "@/lib/seo";
import { getChecklist } from "@/features/checklists/checklists-data";
import ChecklistPageView, { checklistHead } from "@/features/checklists/ChecklistPageView";

const page = getChecklist("standard-cleaning", "standard-checklist");

export const Route = createFileRoute("/_site/cleaning-services-in-wa/standard-cleaning/standard-checklist")({
	head: ({ match }) => checklistHead(page, siteCms(match)),
	component: StandardChecklistPage,
});

function StandardChecklistPage() {
	return <ChecklistPageView page={page} />;
}
