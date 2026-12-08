import { Markdown } from "@tiptap/markdown";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Heading2, Heading3, ImagePlus, Italic, Link as LinkIcon, List, ListOrdered, Loader2, Quote, Redo, Undo } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Toggle } from "@/admin/components/ui/toggle";
import { cn } from "@/admin/lib/utils";
import { MediaLibraryDialog } from "../../components/image-field";

// Editor rico que guarda Markdown (@tiptap/markdown). El cuerpo usa la clase
// `prose-blog` del sitio: lo que se ve aquí es como se ve en /blog/<slug>.

function Btn({ editor, label, active, onClick, children, disabled }: { editor: Editor; label: string; active?: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean }) {
	return (
		<Toggle size="sm" aria-label={label} title={label} pressed={!!active} disabled={disabled || !editor.isEditable} onPressedChange={() => onClick()} className="size-8 p-0">
			{children}
		</Toggle>
	);
}

export function BodyEditor({ value, onChange, disabled }: { value: string; onChange: (md: string) => void; disabled?: boolean }) {
	const [library, setLibrary] = useState(false);
	const editor = useEditor({
		extensions: [StarterKit.configure({ link: { openOnClick: false } }), Markdown, Image, Placeholder.configure({ placeholder: "Write your post…" })],
		content: value,
		contentType: "markdown",
		editable: !disabled,
		immediatelyRender: false,
		editorProps: { attributes: { class: "prose-blog min-h-[420px] px-5 py-4 outline-none" } },
		onUpdate: ({ editor }) => onChange(editor.getMarkdown()),
	});
	// El valor llega después de montar (form.reset al cargar el post o al restaurar del historial):
	// si cambió desde afuera, se carga en el editor. Lo que escribe el usuario ya coincide → no-op.
	useEffect(() => {
		if (editor && value !== editor.getMarkdown()) editor.commands.setContent(value, { contentType: "markdown", emitUpdate: false });
	}, [editor, value]);
	if (!editor) return <div className="flex min-h-[460px] items-center justify-center rounded-md border"><Loader2 className="animate-spin text-muted-foreground" /></div>;

	const setLink = () => {
		const prev = editor.getAttributes("link").href as string | undefined;
		const url = window.prompt("Link URL (leave empty to remove)", prev ?? "https://");
		if (url === null) return;
		if (url === "") editor.chain().focus().unsetLink().run();
		else if (!/^(https?:\/\/|\/|mailto:|tel:)/.test(url)) toast.error("Use a full URL (https://…) or a site path (/contact)");
		else editor.chain().focus().setLink({ href: url }).run();
	};
	const c = () => editor.chain().focus();

	const tools = (
		<>
			<Btn editor={editor} label="Bold" active={editor.isActive("bold")} onClick={() => c().toggleBold().run()}><Bold /></Btn>
			<Btn editor={editor} label="Italic" active={editor.isActive("italic")} onClick={() => c().toggleItalic().run()}><Italic /></Btn>
			<Btn editor={editor} label="Heading" active={editor.isActive("heading", { level: 2 })} onClick={() => c().toggleHeading({ level: 2 }).run()}><Heading2 /></Btn>
			<Btn editor={editor} label="Subheading" active={editor.isActive("heading", { level: 3 })} onClick={() => c().toggleHeading({ level: 3 }).run()}><Heading3 /></Btn>
			<Btn editor={editor} label="Quote" active={editor.isActive("blockquote")} onClick={() => c().toggleBlockquote().run()}><Quote /></Btn>
			<Btn editor={editor} label="Bullet list" active={editor.isActive("bulletList")} onClick={() => c().toggleBulletList().run()}><List /></Btn>
			<Btn editor={editor} label="Numbered list" active={editor.isActive("orderedList")} onClick={() => c().toggleOrderedList().run()}><ListOrdered /></Btn>
			<Btn editor={editor} label="Link" active={editor.isActive("link")} onClick={setLink}><LinkIcon /></Btn>
		</>
	);

	return (
		<div className={cn("overflow-hidden rounded-md border bg-background focus-within:ring-2 focus-within:ring-ring/40", disabled && "opacity-70")}>
			<div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b bg-background/95 px-2 py-1.5 backdrop-blur">
				{tools}
				<Btn editor={editor} label="Insert image" onClick={() => setLibrary(true)}><ImagePlus /></Btn>
				<div className="mx-1 h-5 w-px bg-border" />
				<Btn editor={editor} label="Undo" disabled={!editor.can().undo()} onClick={() => c().undo().run()}><Undo /></Btn>
				<Btn editor={editor} label="Redo" disabled={!editor.can().redo()} onClick={() => c().redo().run()}><Redo /></Btn>
			</div>
			<BubbleMenu editor={editor} options={{ placement: "top" }}>
				<div className="flex items-center gap-0.5 rounded-md border bg-popover p-1 shadow-md">{tools}</div>
			</BubbleMenu>
			<EditorContent editor={editor} />
			<MediaLibraryDialog
				open={library}
				onOpenChange={setLibrary}
				onSelect={(m) => {
					c().setImage({ src: m.url, alt: m.alt || "" }).run();
					setLibrary(false);
				}}
			/>
		</div>
	);
}
