"use client";

import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import { Editor, EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  ExternalLink,
  ImagePlus,
  Italic,
  Link2,
  Redo2,
  Strikethrough,
  Trash2,
  Underline as UnderlineIcon,
  Undo2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

type RichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeightClassName?: string;
};

function htmlEquals(a: string, b: string) {
  if (a === b) {
    return true;
  }

  return normalizeRichText(a) === normalizeRichText(b);
}

function ToolbarButton({
  onClick,
  active,
  disabled,
  label,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`rounded-lg p-2 transition-colors ${
        active
          ? "bg-[#cdbf6a] text-black"
          : "text-white/70 hover:bg-white/10 hover:text-white"
      } disabled:cursor-not-allowed disabled:opacity-40`}
    >
      {children}
    </button>
  );
}

function LinkPopover({ editor }: { editor: Editor }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const rangeRef = useRef<{ from: number; to: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const openPopover = () => {
    // capture the current selection before the popover steals focus
    const { from, to } = editor.state.selection;
    rangeRef.current = { from, to };

    const existing = editor.getAttributes("link").href as string | undefined;
    setUrl(existing ?? "");
    setOpen(true);
  };

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      });
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const applyLink = () => {
    const trimmed = url.trim();
    const range = rangeRef.current;

    if (!range) {
      setOpen(false);
      return;
    }

    const hasSelection = range.from !== range.to;

    // empty input -> remove the link
    if (!trimmed) {
      editor
        .chain()
        .focus()
        .setTextSelection(range)
        .extendMarkRange("link")
        .unsetLink()
        .run();
      setOpen(false);
      return;
    }

    const href = /^https?:\/\/|^mailto:|^tel:/i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;

    if (hasSelection) {
      // text was selected -> turn it into a link
      editor
        .chain()
        .focus()
        .setTextSelection(range)
        .extendMarkRange("link")
        .setLink({ href })
        .run();

      const endPos = editor.state.selection.to;
      // move past the link and drop the stored mark so further typing is plain text
      editor.chain().focus().setTextSelection(endPos).unsetLink().run();
    } else {
      // nothing was selected -> insert the URL itself as new linked text
      editor
        .chain()
        .focus()
        .insertContentAt(range.from, {
          type: "text",
          text: href,
          marks: [{ type: "link", attrs: { href } }],
        })
        .run();

      const endPos = range.from + href.length;
      editor.chain().focus().setTextSelection(endPos).unsetLink().run();
    }

    setOpen(false);
  };

  const removeLink = () => {
    const range = rangeRef.current;
    editor
      .chain()
      .focus()
      .setTextSelection(range ?? editor.state.selection)
      .extendMarkRange("link")
      .unsetLink()
      .run();
    setOpen(false);
  };

  return (
    <div className="relative inline-block">
      <ToolbarButton label="Link" onClick={openPopover} active={editor.isActive("link")}>
        <Link2 className="h-4 w-4" />
      </ToolbarButton>

      {open && (
        <div
          ref={popoverRef}
          className="absolute left-0 top-full z-50 mt-2 flex w-72 items-center gap-1 rounded-lg border border-white/10 bg-black/90 p-1.5 shadow-xl backdrop-blur"
        >
          <input
            ref={inputRef}
            type="text"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                applyLink();
              }
              if (event.key === "Escape") {
                event.preventDefault();
                setOpen(false);
              }
            }}
            placeholder="Paste or type a link"
            className="flex-1 rounded-md border-none bg-transparent px-2 py-1.5 text-sm text-white outline-none placeholder:text-white/40 focus:ring-1 focus:ring-[#cdbf6a]"
          />
          {editor.isActive("link") && url && (
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => window.open(url, "_blank", "noopener,noreferrer")}
              className="rounded-md p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
              title="Open link"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          )}
          {editor.isActive("link") && (
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={removeLink}
              className="rounded-md p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
              title="Remove link"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function isEmptyRichText(html: string) {
  if (!html.trim()) {
    return true;
  }

  const text = html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
  const hasImage = /<img[\s>]/i.test(html);

  return !text && !hasImage;
}

export function normalizeRichText(html: string) {
  return isEmptyRichText(html) ? "" : html;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Write the help content here...",
  minHeightClassName = "min-h-48",
}: RichTextEditorProps) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        bulletList: { keepMarks: true, keepAttributes: true },
        orderedList: { keepMarks: true, keepAttributes: true },
      }),
      Underline,
      LinkExtension.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          class: "text-[#cdbf6a] underline underline-offset-2",
        },
      }),
      ImageExtension.configure({
        allowBase64: true,
        HTMLAttributes: {
          class: "rich-text-editor__image",
        },
      }),
      Placeholder.configure({ placeholder }),
    ],
    content: value || "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: `rich-text-editor__body ${minHeightClassName} px-4 py-3 text-sm leading-7 text-white outline-none`,
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      onChangeRef.current(currentEditor.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) {
      return;
    }

    const editorHtml = editor.getHTML();
    if (htmlEquals(editorHtml, value)) {
      return;
    }

    editor.commands.setContent(value || "", { emitUpdate: false });
  }, [editor, value]);

  if (!editor) {
    return (
      <div className="rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white/40">
        Loading editor...
      </div>
    );
  }

  const runCommand = (command: () => void) => {
    command();
    editor.commands.focus();
  };

  const insertImage = () => {
    imageInputRef.current?.click();
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      window.alert("Please choose an image file.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        return;
      }

      runCommand(() => {
        editor.chain().focus().setImage({ src: result, alt: file.name }).run();
      });
      event.target.value = "";
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="rich-text-editor overflow-hidden rounded-xl border border-white/10 bg-black/30">
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageUpload}
      />
      <div className="flex flex-wrap gap-1 border-b border-white/10 bg-black/40 p-2">
        <ToolbarButton
          label="Bold"
          onClick={() => runCommand(() => editor.chain().focus().toggleBold().run())}
          active={editor.isActive("bold")}
        >
          <Bold className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Italic"
          onClick={() => runCommand(() => editor.chain().focus().toggleItalic().run())}
          active={editor.isActive("italic")}
        >
          <Italic className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Underline"
          onClick={() => runCommand(() => editor.chain().focus().toggleUnderline().run())}
          active={editor.isActive("underline")}
        >
          <UnderlineIcon className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Strikethrough"
          onClick={() => runCommand(() => editor.chain().focus().toggleStrike().run())}
          active={editor.isActive("strike")}
        >
          <Strikethrough className="h-4 w-4" />
        </ToolbarButton>
        <span className="mx-1 w-px self-stretch bg-white/10" />
        <LinkPopover editor={editor} />
        <ToolbarButton label="Insert image" onClick={insertImage}>
          <ImagePlus className="h-4 w-4" />
        </ToolbarButton>
        <span className="mx-1 w-px self-stretch bg-white/10" />
        <ToolbarButton
          label="Undo"
          onClick={() => runCommand(() => editor.chain().focus().undo().run())}
          disabled={!editor.can().chain().focus().undo().run()}
        >
          <Undo2 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Redo"
          onClick={() => runCommand(() => editor.chain().focus().redo().run())}
          disabled={!editor.can().chain().focus().redo().run()}
        >
          <Redo2 className="h-4 w-4" />
        </ToolbarButton>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}