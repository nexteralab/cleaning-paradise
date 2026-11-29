import { createFileRoute } from "@tanstack/react-router";
import { siteCms } from "@/lib/seo";
import { getChecklist } from "@/features/checklists/checklists-data";
import ChecklistPageView, { checklistHead } from "@/features/checklists/ChecklistPageView";

const page = getChecklist("move-in-out", "move-out-checklist");

export const Route = createFileRoute("/_site/cleaning-services-in-wa/move-in-out/move-out-checklist")({
	head: ({ match }) => checklistHead(page, siteCms(match)),
	component: MoveOutChecklistPage,
});

function MoveOutChecklistPage() {
	return <ChecklistPageView page={page} />;
}
