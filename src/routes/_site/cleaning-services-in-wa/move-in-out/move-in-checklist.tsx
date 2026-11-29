import { createFileRoute } from "@tanstack/react-router";
import { siteCms } from "@/lib/seo";
import { getChecklist } from "@/features/checklists/checklists-data";
import ChecklistPageView, { checklistHead } from "@/features/checklists/ChecklistPageView";

const page = getChecklist("move-in-out", "move-in-checklist");

export const Route = createFileRoute("/_site/cleaning-services-in-wa/move-in-out/move-in-checklist")({
	head: ({ match }) => checklistHead(page, siteCms(match)),
	component: MoveInChecklistPage,
});

function MoveInChecklistPage() {
	return <ChecklistPageView page={page} />;
}
