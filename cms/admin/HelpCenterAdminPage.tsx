"use client";

import { findArticleInTree, findCategoryInTree, useHelpCenterData } from "@/cms";
import RichTextEditor, { normalizeRichText } from "./RichTextEditor";
import {
  FeedbackToast,
  SaveButton,
  SaveStatus,
  useSaveFeedback,
} from "./save-feedback";
import {
  Check,
  ChevronRight,
  ExternalLink,
  FileText,
  Folder,
  FolderOpen,
  Lightbulb,
  MousePointerClick,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type SelectedNode =
  | { level: "main"; mainCategoryId: string }
  | { level: "category"; mainCategoryId: string; categoryId: string }
  | {
      level: "subcategory";
      mainCategoryId: string;
      categoryId: string;
      subCategoryId: string;
    };

type AddType = "section" | "topic" | "article";

type CreateFlow = {
  sectionId?: string;
  sectionTitle?: string;
  topicId?: string;
  topicTitle?: string;
};

const LEVEL_LABELS = {
  main: { label: "Section", hint: "Top-level group shown on the help center home page" },
  category: { label: "Topic", hint: "A group of articles inside a section" },
  subcategory: { label: "Article", hint: "An individual help page with a title and body" },
} as const;

function MainCategoryEditor({
  categoryTitle,
  onSave,
  onDelete,
  onSaved,
}: {
  categoryTitle: string;
  onSave: (title: string) => void;
  onDelete: () => void;
  onSaved?: (message: string) => void;
}) {
  const [draftTitle, setDraftTitle] = useState(categoryTitle);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setDraftTitle(categoryTitle);
  }, [categoryTitle]);

  useEffect(() => {
    if (!justSaved) {
      return;
    }

    const timer = window.setTimeout(() => setJustSaved(false), 2200);
    return () => window.clearTimeout(timer);
  }, [justSaved]);

  const isDirty = draftTitle !== categoryTitle;

  return (
    <div className="space-y-4">
      <SaveStatus dirty={isDirty} saved={justSaved} />
      <div>
        <label className="mb-2 block text-sm font-medium text-white/80">Section name</label>
        <input
          value={draftTitle}
          onChange={(e) => setDraftTitle(e.target.value)}
          placeholder="e.g. Account related"
          className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-[#cdbf6a]/50"
        />
      </div>
      <div className="flex flex-wrap gap-3">
        <SaveButton
          label="Save section"
          onSave={() => {
            const trimmed = draftTitle.trim();
            if (!trimmed) {
              return false;
            }

            onSave(trimmed);
            setJustSaved(true);
            onSaved?.("Section saved successfully");
            return true;
          }}
        />
        <button
          type="button"
          onClick={() => {
            if (window.confirm(`Delete "${categoryTitle}" and everything inside it?`)) {
              onDelete();
            }
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 px-4 py-3 text-sm text-red-300 transition-colors hover:bg-red-500/10"
        >
          <Trash2 className="h-4 w-4" />
          Delete section
        </button>
      </div>
    </div>
  );
}

function CategoryEditor({
  categoryTitle,
  onSave,
  onDelete,
  onSaved,
}: {
  categoryTitle: string;
  onSave: (title: string) => void;
  onDelete: () => void;
  onSaved?: (message: string) => void;
}) {
  const [draftTitle, setDraftTitle] = useState(categoryTitle);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setDraftTitle(categoryTitle);
  }, [categoryTitle]);

  useEffect(() => {
    if (!justSaved) {
      return;
    }

    const timer = window.setTimeout(() => setJustSaved(false), 2200);
    return () => window.clearTimeout(timer);
  }, [justSaved]);

  const isDirty = draftTitle !== categoryTitle;

  return (
    <div className="space-y-4">
      <SaveStatus dirty={isDirty} saved={justSaved} />
      <div>
        <label className="mb-2 block text-sm font-medium text-white/80">Topic name</label>
        <input
          value={draftTitle}
          onChange={(e) => setDraftTitle(e.target.value)}
          placeholder="e.g. Account opening related"
          className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-[#cdbf6a]/50"
        />
      </div>
      <div className="flex flex-wrap gap-3">
        <SaveButton
          label="Save topic"
          onSave={() => {
            const trimmed = draftTitle.trim();
            if (!trimmed) {
              return false;
            }

            onSave(trimmed);
            setJustSaved(true);
            onSaved?.("Topic saved successfully");
            return true;
          }}
        />
        <button
          type="button"
          onClick={() => {
            if (window.confirm(`Delete "${categoryTitle}" and all its articles?`)) {
              onDelete();
            }
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 px-4 py-3 text-sm text-red-300 transition-colors hover:bg-red-500/10"
        >
          <Trash2 className="h-4 w-4" />
          Delete topic
        </button>
      </div>
    </div>
  );
}

function ArticleEditor({
  articleTitle,
  articleContent,
  onSave,
  onDelete,
  onSaved,
}: {
  articleTitle: string;
  articleContent: string;
  onSave: (title: string, content: string) => void;
  onDelete: () => void;
  onSaved?: (message: string) => void;
}) {
  const [draftTitle, setDraftTitle] = useState(articleTitle);
  const [draftContent, setDraftContent] = useState(articleContent);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setDraftTitle(articleTitle);
  }, [articleTitle]);

  useEffect(() => {
    setDraftContent(articleContent);
  }, [articleContent]);

  useEffect(() => {
    if (!justSaved) {
      return;
    }

    const timer = window.setTimeout(() => setJustSaved(false), 2200);
    return () => window.clearTimeout(timer);
  }, [justSaved]);

  const normalizedDraftContent = normalizeRichText(draftContent);
  const normalizedSavedContent = normalizeRichText(articleContent);
  const isDirty =
    draftTitle !== articleTitle || normalizedDraftContent !== normalizedSavedContent;

  return (
    <div className="space-y-4">
      <SaveStatus dirty={isDirty} saved={justSaved} />
      <div>
        <label className="mb-2 block text-sm font-medium text-white/80">Article title</label>
        <input
          value={draftTitle}
          onChange={(e) => setDraftTitle(e.target.value)}
          placeholder="e.g. How to open an account online"
          className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-[#cdbf6a]/50"
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-white/80">Article content</label>
        <p className="mb-2 text-xs text-white/45">
          Format text, add lists, links, and headings. This appears on the public help page.
        </p>
        <RichTextEditor
          value={draftContent}
          onChange={setDraftContent}
          placeholder="Write the help content here..."
        />
      </div>
      <div className="flex flex-wrap gap-3">
        <SaveButton
          label="Save article"
          onSave={() => {
            const trimmed = draftTitle.trim();
            if (!trimmed) {
              return false;
            }

            const content = normalizeRichText(draftContent);
            onSave(trimmed, content);
            setJustSaved(true);
            onSaved?.("Article saved successfully");
            return true;
          }}
        />
        <button
          type="button"
          onClick={() => {
            if (window.confirm(`Delete "${articleTitle}"?`)) {
              onDelete();
            }
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 px-4 py-3 text-sm text-red-300 transition-colors hover:bg-red-500/10"
        >
          <Trash2 className="h-4 w-4" />
          Delete article
        </button>
      </div>
    </div>
  );
}

function LevelBadge({ level }: { level: keyof typeof LEVEL_LABELS }) {
  return (
    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#cdbf6a]">
      {LEVEL_LABELS[level].label}
    </span>
  );
}

function EmptySelectionPanel({ onAddSection }: { onAddSection: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-black/20 px-6 py-14 text-center">
      <MousePointerClick className="mb-4 h-10 w-10 text-[#cdbf6a]/70" />
      <h3 className="text-lg font-medium">Select something to edit</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-white/55">
        Click a <strong className="text-white/80">section</strong>,{" "}
        <strong className="text-white/80">topic</strong>, or{" "}
        <strong className="text-white/80">article</strong> in the tree on the left to edit it here.
      </p>
      <button
        type="button"
        onClick={onAddSection}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#cdbf6a] px-5 py-3 text-sm font-medium text-black transition-colors hover:bg-[#e2d68b]"
      >
        <Plus className="h-4 w-4" />
        Or add a new section
      </button>
    </div>
  );
}

type HelpCenterAdminPageProps = {
  publicHelpCenterHref?: string;
};

export default function HelpCenterAdminPage({
  publicHelpCenterHref = "/help-center",
}: HelpCenterAdminPageProps) {
  const {
    categories,
    addMainCategory,
    updateMainCategory,
    deleteMainCategory,
    addCategory,
    updateCategory,
    deleteCategory,
    addSubCategory,
    updateSubCategory,
    deleteSubCategory,
  } = useHelpCenterData();
  const { feedback, showFeedback } = useSaveFeedback();

  const [selectedNode, setSelectedNode] = useState<SelectedNode | null>(null);
  const [panelMode, setPanelMode] = useState<"edit" | "add">("edit");
  const [addType, setAddType] = useState<AddType>("section");
  const [createFlow, setCreateFlow] = useState<CreateFlow>({});

  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [newTopicTitle, setNewTopicTitle] = useState("");
  const [newTopicSectionId, setNewTopicSectionId] = useState("");
  const [newArticleTitle, setNewArticleTitle] = useState("");
  const [newArticleContent, setNewArticleContent] = useState("");
  const [newArticleSectionId, setNewArticleSectionId] = useState("");
  const [newArticleTopicId, setNewArticleTopicId] = useState("");

  const resolvedSelectedNode = useMemo<SelectedNode | null>(() => {
    if (!selectedNode || !categories.length) {
      return null;
    }

    const currentMain =
      findCategoryInTree(categories, selectedNode.mainCategoryId) ?? categories[0];
    if (!currentMain) {
      return null;
    }

    if (selectedNode.level === "main") {
      return currentMain.id === selectedNode.mainCategoryId
        ? selectedNode
        : { level: "main", mainCategoryId: currentMain.id };
    }

    const currentCategory = currentMain.children.find(
      (child) => child.id === selectedNode.categoryId
    );
    if (!currentCategory) {
      return { level: "main", mainCategoryId: currentMain.id };
    }

    if (selectedNode.level === "category") {
      return selectedNode;
    }

    const currentArticle = currentCategory.articles.find(
      (article) => article.id === selectedNode.subCategoryId
    );

    if (!currentArticle) {
      return {
        level: "category",
        mainCategoryId: currentMain.id,
        categoryId: currentCategory.id,
      };
    }

    return selectedNode;
  }, [categories, selectedNode]);

  const selectedMainCategoryId = resolvedSelectedNode?.mainCategoryId ?? "";
  const selectedMainCategory = selectedMainCategoryId
    ? findCategoryInTree(categories, selectedMainCategoryId)
    : undefined;

  const selectedCategoryId =
    resolvedSelectedNode?.level === "category" || resolvedSelectedNode?.level === "subcategory"
      ? resolvedSelectedNode.categoryId
      : "";
  const selectedCategory = selectedMainCategory?.children.find(
    (child) => child.id === selectedCategoryId
  );

  const selectedSubCategoryId =
    resolvedSelectedNode?.level === "subcategory" ? resolvedSelectedNode.subCategoryId : "";
  const selectedArticle =
    selectedMainCategory && selectedCategory && selectedSubCategoryId
      ? findArticleInTree(
          categories,
          selectedMainCategoryId,
          selectedCategoryId,
          selectedSubCategoryId
        )
      : undefined;

  const topicSectionId =
    createFlow.sectionId || newTopicSectionId || categories[0]?.id || "";
  const topicSection = findCategoryInTree(categories, topicSectionId);

  const articleSectionId =
    createFlow.sectionId || newArticleSectionId || categories[0]?.id || "";
  const articleSection = findCategoryInTree(categories, articleSectionId);
  const articleTopicId =
    createFlow.topicId || newArticleTopicId || articleSection?.children[0]?.id || "";
  const articleTopic = articleSection?.children.find((child) => child.id === articleTopicId);

  const categoryCount = categories.reduce(
    (count, category) => count + category.children.length,
    0
  );
  const articleCount = categories.reduce(
    (count, category) =>
      count + category.children.reduce((childCount, child) => childCount + child.articles.length, 0),
    0
  );

  const isNodeSelected = (node: SelectedNode) => {
    if (!resolvedSelectedNode) return false;
    if (node.level !== resolvedSelectedNode.level) return false;
    if (node.mainCategoryId !== resolvedSelectedNode.mainCategoryId) return false;
    if (node.level === "main" && resolvedSelectedNode.level === "main") return true;
    if (node.level === "category" && resolvedSelectedNode.level === "category") {
      return node.categoryId === resolvedSelectedNode.categoryId;
    }
    if (node.level === "subcategory" && resolvedSelectedNode.level === "subcategory") {
      return (
        node.categoryId === resolvedSelectedNode.categoryId &&
        node.subCategoryId === resolvedSelectedNode.subCategoryId
      );
    }
    return false;
  };

  const openAddPanel = (type: AddType, options?: { resetFlow?: boolean }) => {
    setPanelMode("add");
    setAddType(type);
    if (options?.resetFlow ?? type === "section") {
      setCreateFlow({});
    }
    if (type === "topic" && selectedNode?.level === "main") {
      const section = findCategoryInTree(categories, selectedNode.mainCategoryId);
      setNewTopicSectionId(selectedNode.mainCategoryId);
      setCreateFlow({
        sectionId: selectedNode.mainCategoryId,
        sectionTitle: section?.title,
      });
    }
    if (type === "article") {
      if (selectedNode?.level === "category") {
        const section = findCategoryInTree(categories, selectedNode.mainCategoryId);
        const topic = section?.children.find((child) => child.id === selectedNode.categoryId);
        setNewArticleSectionId(selectedNode.mainCategoryId);
        setNewArticleTopicId(selectedNode.categoryId);
        setCreateFlow({
          sectionId: selectedNode.mainCategoryId,
          sectionTitle: section?.title,
          topicId: selectedNode.categoryId,
          topicTitle: topic?.title,
        });
      } else if (selectedNode?.level === "subcategory") {
        const section = findCategoryInTree(categories, selectedNode.mainCategoryId);
        const topic = section?.children.find((child) => child.id === selectedNode.categoryId);
        setNewArticleSectionId(selectedNode.mainCategoryId);
        setNewArticleTopicId(selectedNode.categoryId);
        setCreateFlow({
          sectionId: selectedNode.mainCategoryId,
          sectionTitle: section?.title,
          topicId: selectedNode.categoryId,
          topicTitle: topic?.title,
        });
      }
    }
  };

  const handleSelect = (node: SelectedNode) => {
    setSelectedNode(node);
    setPanelMode("edit");
    setCreateFlow({});
  };

  const handleAddSection = () => {
    const title = newSectionTitle.trim();
    if (!title) return;

    const sectionId = addMainCategory(title);
    if (!sectionId) return;

    setCreateFlow({ sectionId, sectionTitle: title });
    setNewTopicSectionId(sectionId);
    setNewArticleSectionId(sectionId);
    setNewSectionTitle("");
    setAddType("topic");
    showFeedback(`Section "${title}" created — now add a topic`);
  };

  const handleAddTopic = () => {
    const title = newTopicTitle.trim();
    if (!topicSectionId || !title) return;

    const topicId = addCategory(topicSectionId, title);
    if (!topicId) return;

    const section = findCategoryInTree(categories, topicSectionId);

    setCreateFlow((current) => ({
      sectionId: topicSectionId,
      sectionTitle: section?.title ?? current.sectionTitle,
      topicId,
      topicTitle: title,
    }));
    setNewArticleSectionId(topicSectionId);
    setNewArticleTopicId(topicId);
    setNewTopicTitle("");
    setAddType("article");
    showFeedback(`Topic "${title}" created — now add an article`);
  };

  const resetAddForm = () => {
    setCreateFlow({});
    setAddType("section");
    setNewSectionTitle("");
    setNewTopicTitle("");
    setNewTopicSectionId("");
    setNewArticleTitle("");
    setNewArticleContent("");
    setNewArticleSectionId("");
    setNewArticleTopicId("");
    setPanelMode("add");
  };

  const handleAddArticle = () => {
    const title = newArticleTitle.trim();
    if (!articleSectionId || !articleTopicId || !title) return;

    const articleId = addSubCategory(
      articleSectionId,
      articleTopicId,
      title,
      normalizeRichText(newArticleContent)
    );
    if (!articleId) return;

    resetAddForm();
    showFeedback(`Article "${title}" created successfully`);
  };

  const selectionBreadcrumb = useMemo(() => {
    if (!resolvedSelectedNode || !selectedMainCategory) return null;
    if (resolvedSelectedNode.level === "main") {
      return selectedMainCategory.title;
    }
    if (resolvedSelectedNode.level === "category" && selectedCategory) {
      return `${selectedMainCategory.title} › ${selectedCategory.title}`;
    }
    if (resolvedSelectedNode.level === "subcategory" && selectedCategory && selectedArticle) {
      return `${selectedMainCategory.title} › ${selectedCategory.title} › ${selectedArticle.title}`;
    }
    return null;
  }, [resolvedSelectedNode, selectedMainCategory, selectedCategory, selectedArticle]);

  return (
    <div className="min-h-screen bg-[#0f1115] text-white">
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 lg:py-14">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <p className="mb-2 text-xs uppercase tracking-[0.24em] text-[#a79a28]">
              Help Center Manager
            </p>
            <h1 className="text-3xl font-medium leading-tight md:text-4xl">
              Manage your help center content
            </h1>
            <p className="mt-3 text-sm leading-7 text-white/65 md:text-base">
              Organize content in three levels: sections, topics, and articles. Changes save
              automatically in your browser.
            </p>
          </div>
          <Link
            href={publicHelpCenterHref}
            target="_blank"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-[#cdbf6a]/40 bg-[#cdbf6a]/10 px-4 py-3 text-sm font-medium text-[#cdbf6a] transition-colors hover:bg-[#cdbf6a]/20"
          >
            Preview public site
            <ExternalLink className="h-4 w-4" />
          </Link>
        </div>

        {/* Quick start guide */}
        <div className="mb-8 rounded-2xl border border-[#cdbf6a]/20 bg-[#cdbf6a]/5 p-5">
          <div className="mb-3 flex items-center gap-2 text-[#cdbf6a]">
            <Lightbulb className="h-4 w-4" />
            <span className="text-sm font-semibold">How it works</span>
          </div>
          <ol className="grid gap-3 text-sm text-white/75 md:grid-cols-3">
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#cdbf6a] text-xs font-bold text-black">
                1
              </span>
              <span>
                <strong className="text-white">Browse the tree</strong> on the left to see your
                content structure.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#cdbf6a] text-xs font-bold text-black">
                2
              </span>
              <span>
                <strong className="text-white">Click any item</strong> to edit its name or content
                on the right.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#cdbf6a] text-xs font-bold text-black">
                3
              </span>
              <span>
                <strong className="text-white">Use “Add new”</strong> when you need to create a
                section, topic, or article.
              </span>
            </li>
          </ol>
        </div>

        {/* Structure legend */}
        <div className="mb-6 flex flex-wrap gap-4 text-xs text-white/55">
          <span className="inline-flex items-center gap-1.5">
            <FolderOpen className="h-3.5 w-3.5 text-[#cdbf6a]" /> Section — top-level group
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Folder className="h-3.5 w-3.5 text-[#cdbf6a]" /> Topic — group of articles
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5 text-[#cdbf6a]" /> Article — individual help page
          </span>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.15fr_1fr]">
          {/* Left: Content tree */}
          <section className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl shadow-black/20 md:p-6">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-medium">Your content</h2>
                <p className="mt-1 text-sm text-white/50">
                  {categories.length} sections · {categoryCount} topics · {articleCount} articles
                </p>
              </div>
            </div>

            {categories.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/15 bg-black/20 px-6 py-12 text-center">
                <FolderOpen className="mx-auto mb-3 h-8 w-8 text-white/30" />
                <p className="text-sm text-white/55">No content yet.</p>
                <button
                  type="button"
                  onClick={() => openAddPanel("section")}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#cdbf6a] px-4 py-2.5 text-sm font-medium text-black hover:bg-[#e2d68b]"
                >
                  <Plus className="h-4 w-4" />
                  Add your first section
                </button>
              </div>
            ) : (
              <div className="max-h-[32rem] space-y-3 overflow-y-auto pr-1">
                {categories.map((mainCategory) => {
                  const mainSelected = isNodeSelected({
                    level: "main",
                    mainCategoryId: mainCategory.id,
                  });

                  return (
                    <div
                      key={mainCategory.id}
                      className={`rounded-2xl border p-4 transition-colors ${
                        mainSelected
                          ? "border-[#cdbf6a]/60 bg-[#cdbf6a]/10"
                          : "border-white/10 bg-black/20 hover:border-white/20"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          handleSelect({ level: "main", mainCategoryId: mainCategory.id })
                        }
                        className="flex w-full items-start gap-3 text-left"
                      >
                        <FolderOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#cdbf6a]" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium">{mainCategory.title}</p>
                            <LevelBadge level="main" />
                          </div>
                          <p className="mt-0.5 text-xs text-white/40">
                            {mainCategory.children.length}{" "}
                            {mainCategory.children.length === 1 ? "topic" : "topics"}
                          </p>
                        </div>
                      </button>

                      {mainCategory.children.length > 0 && (
                        <div className="mt-3 space-y-2 border-l border-white/10 pl-4 ml-2">
                          {mainCategory.children.map((category) => {
                            const catSelected = isNodeSelected({
                              level: "category",
                              mainCategoryId: mainCategory.id,
                              categoryId: category.id,
                            });

                            return (
                              <div key={category.id}>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSelect({
                                      level: "category",
                                      mainCategoryId: mainCategory.id,
                                      categoryId: category.id,
                                    })
                                  }
                                  className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition-colors ${
                                    catSelected
                                      ? "bg-[#cdbf6a]/15 text-white"
                                      : "text-white/75 hover:bg-white/5 hover:text-white"
                                  }`}
                                >
                                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#cdbf6a]" />
                                  <Folder className="h-3.5 w-3.5 shrink-0 text-white/40" />
                                  <span className="flex-1">{category.title}</span>
                                  <LevelBadge level="category" />
                                </button>

                                {category.articles.length > 0 && (
                                  <div className="ml-6 mt-1.5 flex flex-wrap gap-1.5">
                                    {category.articles.map((article) => {
                                      const artSelected = isNodeSelected({
                                        level: "subcategory",
                                        mainCategoryId: mainCategory.id,
                                        categoryId: category.id,
                                        subCategoryId: article.id,
                                      });

                                      return (
                                        <button
                                          key={article.id}
                                          type="button"
                                          onClick={() =>
                                            handleSelect({
                                              level: "subcategory",
                                              mainCategoryId: mainCategory.id,
                                              categoryId: category.id,
                                              subCategoryId: article.id,
                                            })
                                          }
                                          className={`inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1 text-xs transition-colors ${
                                            artSelected
                                              ? "bg-[#cdbf6a] text-black"
                                              : "bg-white/8 text-white/70 hover:bg-white/12"
                                          }`}
                                        >
                                          <FileText className="h-3 w-3 shrink-0" />
                                          <span className="truncate">{article.title}</span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Right: Edit / Add panel */}
          <section className="space-y-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPanelMode("edit")}
                className={`flex-1 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  panelMode === "edit"
                    ? "bg-white/10 text-white"
                    : "text-white/50 hover:bg-white/5 hover:text-white/80"
                }`}
              >
                Edit selected
              </button>
              <button
                type="button"
                onClick={() => setPanelMode("add")}
                className={`flex-1 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  panelMode === "add"
                    ? "bg-[#cdbf6a] text-black"
                    : "text-white/50 hover:bg-white/5 hover:text-white/80"
                }`}
              >
                <span className="inline-flex items-center justify-center gap-1.5">
                  <Plus className="h-4 w-4" />
                  Add new
                </span>
              </button>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 md:p-6">
              {panelMode === "edit" ? (
                <>
                  {resolvedSelectedNode && selectionBreadcrumb ? (
                    <>
                      <div className="mb-5">
                        <p className="text-xs uppercase tracking-wide text-white/40">Editing</p>
                        <p className="mt-1 text-sm text-[#cdbf6a]">{selectionBreadcrumb}</p>
                        <p className="mt-2 text-xs text-white/45">
                          {LEVEL_LABELS[resolvedSelectedNode.level].hint}
                        </p>
                      </div>

                      {resolvedSelectedNode.level === "main" && selectedMainCategory ? (
                        <MainCategoryEditor
                          key={selectedMainCategory.id}
                          categoryTitle={selectedMainCategory.title}
                          onSave={(title) =>
                            updateMainCategory(selectedMainCategory.id, title)
                          }
                          onSaved={showFeedback}
                          onDelete={() => {
                            deleteMainCategory(selectedMainCategory.id);
                            setSelectedNode(null);
                          }}
                        />
                      ) : resolvedSelectedNode.level === "category" &&
                        selectedMainCategory &&
                        selectedCategory ? (
                        <CategoryEditor
                          key={selectedCategory.id}
                          categoryTitle={selectedCategory.title}
                          onSave={(title) =>
                            updateCategory(
                              selectedMainCategory.id,
                              selectedCategory.id,
                              title
                            )
                          }
                          onSaved={showFeedback}
                          onDelete={() => {
                            deleteCategory(selectedMainCategory.id, selectedCategory.id);
                            setSelectedNode(null);
                          }}
                        />
                      ) : resolvedSelectedNode.level === "subcategory" &&
                        selectedMainCategory &&
                        selectedCategory &&
                        selectedArticle ? (
                        <ArticleEditor
                          key={selectedArticle.id}
                          articleTitle={selectedArticle.title}
                          articleContent={selectedArticle.content ?? ""}
                          onSave={(title, content) =>
                            updateSubCategory(
                              selectedMainCategory.id,
                              selectedCategory.id,
                              selectedArticle.id,
                              title,
                              content
                            )
                          }
                          onSaved={showFeedback}
                          onDelete={() => {
                            deleteSubCategory(
                              selectedMainCategory.id,
                              selectedCategory.id,
                              selectedArticle.id
                            );
                            setSelectedNode(null);
                          }}
                        />
                      ) : null}
                    </>
                  ) : (
                    <EmptySelectionPanel onAddSection={() => openAddPanel("section")} />
                  )}
                </>
              ) : (
                <>
                  <div className="mb-5">
                    <h2 className="text-xl font-medium">Add new content</h2>
                    <p className="mt-1 text-sm text-white/50">
                      {addType === "section" &&
                        "Start by creating a section — you'll be guided to add a topic and article next."}
                      {addType === "topic" &&
                        (createFlow.sectionTitle
                          ? `Section "${createFlow.sectionTitle}" is ready. Now add a topic inside it.`
                          : "Add a topic to group related articles under a section.")}
                      {addType === "article" &&
                        (createFlow.topicTitle
                          ? `Topic "${createFlow.topicTitle}" is ready. Now write the article content.`
                          : "Add an article with a title and help content.")}
                    </p>
                  </div>

                  <div className="mb-6 grid grid-cols-3 gap-2">
                    {(
                      [
                        { type: "section" as const, label: "Section", step: 1, icon: FolderOpen },
                        { type: "topic" as const, label: "Topic", step: 2, icon: Folder },
                        { type: "article" as const, label: "Article", step: 3, icon: FileText },
                      ] as const
                    ).map(({ type, label, step, icon: Icon }) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setAddType(type)}
                        className={`flex flex-col items-center gap-2 rounded-xl border px-3 py-4 text-center text-xs transition-colors ${
                          addType === type
                            ? "border-[#cdbf6a]/60 bg-[#cdbf6a]/10 text-white"
                            : "border-white/10 bg-black/20 text-white/60 hover:border-white/20"
                        }`}
                      >
                        <Icon className="h-5 w-5 text-[#cdbf6a]" />
                        <span className="font-medium">
                          {step}. {label}
                        </span>
                      </button>
                    ))}
                  </div>

                  {addType === "section" && (
                    <div className="space-y-4">
                      <p className="text-sm text-white/55">{LEVEL_LABELS.main.hint}</p>
                      <div>
                        <label className="mb-2 block text-sm font-medium text-white/80">
                          Section name
                        </label>
                        <input
                          value={newSectionTitle}
                          onChange={(e) => setNewSectionTitle(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleAddSection()}
                          placeholder="e.g. Account related"
                          className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-[#cdbf6a]/50"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleAddSection}
                        disabled={!newSectionTitle.trim()}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#cdbf6a] px-4 py-3 text-sm font-medium text-black transition-colors hover:bg-[#e2d68b] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="h-4 w-4" />
                        Create section & continue
                      </button>
                    </div>
                  )}

                  {addType === "topic" && (
                    <div className="space-y-4">
                      <p className="text-sm text-white/55">{LEVEL_LABELS.category.hint}</p>
                      {!createFlow.sectionId ? (
                        <div>
                          <label className="mb-2 block text-sm font-medium text-white/80">
                            Which section does this topic belong to?
                          </label>
                          <select
                            value={topicSectionId}
                            onChange={(e) => setNewTopicSectionId(e.target.value)}
                            className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-[#cdbf6a]/50"
                          >
                            {categories.map((section) => (
                              <option key={section.id} value={section.id}>
                                {section.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <p className="rounded-xl border border-[#cdbf6a]/20 bg-[#cdbf6a]/5 px-4 py-3 text-sm text-[#cdbf6a]">
                          Adding topic under section: <strong>{createFlow.sectionTitle}</strong>
                        </p>
                      )}
                      <div>
                        <label className="mb-2 block text-sm font-medium text-white/80">
                          Topic name
                        </label>
                        <input
                          value={newTopicTitle}
                          onChange={(e) => setNewTopicTitle(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleAddTopic()}
                          placeholder="e.g. Account opening related"
                          className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-[#cdbf6a]/50"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleAddTopic}
                        disabled={!newTopicTitle.trim() || !topicSectionId}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#cdbf6a] px-4 py-3 text-sm font-medium text-black transition-colors hover:bg-[#e2d68b] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="h-4 w-4" />
                        Create topic & continue
                      </button>
                    </div>
                  )}

                  {addType === "article" && (
                    <div className="space-y-4">
                      <p className="text-sm text-white/55">{LEVEL_LABELS.subcategory.hint}</p>
                      {createFlow.sectionId && createFlow.topicId ? (
                        <p className="rounded-xl border border-[#cdbf6a]/20 bg-[#cdbf6a]/5 px-4 py-3 text-sm text-[#cdbf6a]">
                          Adding article under{" "}
                          <strong>
                            {createFlow.sectionTitle} › {createFlow.topicTitle}
                          </strong>
                        </p>
                      ) : (
                        <>
                          <div>
                            <label className="mb-2 block text-sm font-medium text-white/80">
                              Section
                            </label>
                            <select
                              value={articleSectionId}
                              onChange={(e) => {
                                setNewArticleSectionId(e.target.value);
                                setNewArticleTopicId("");
                              }}
                              className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-[#cdbf6a]/50"
                            >
                              {categories.map((section) => (
                                <option key={section.id} value={section.id}>
                                  {section.title}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="mb-2 block text-sm font-medium text-white/80">
                              Topic
                            </label>
                            <select
                              value={articleTopicId}
                              onChange={(e) => setNewArticleTopicId(e.target.value)}
                              disabled={!articleSection?.children.length}
                              className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-[#cdbf6a]/50 disabled:opacity-40"
                            >
                              {articleSection?.children.map((topic) => (
                                <option key={topic.id} value={topic.id}>
                                  {topic.title}
                                </option>
                              ))}
                            </select>
                            {!articleSection?.children.length && (
                              <p className="mt-2 text-xs text-amber-300/80">
                                Create a topic in this section first before adding an article.
                              </p>
                            )}
                          </div>
                        </>
                      )}
                      <div>
                        <label className="mb-2 block text-sm font-medium text-white/80">
                          Article title
                        </label>
                        <input
                          value={newArticleTitle}
                          onChange={(e) => setNewArticleTitle(e.target.value)}
                          placeholder="e.g. How to open an account online"
                          className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-[#cdbf6a]/50"
                        />
                      </div>
                      <div>
                        <label className="mb-2 block text-sm font-medium text-white/80">
                          Article content
                        </label>
                        <p className="mb-2 text-xs text-white/45">
                          Format text, add lists, links, and headings.
                        </p>
                        <RichTextEditor
                          value={newArticleContent}
                          onChange={setNewArticleContent}
                          placeholder="Write the help content here..."
                          minHeightClassName="min-h-32"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleAddArticle}
                        disabled={
                          !newArticleTitle.trim() ||
                          !articleSectionId ||
                          !articleTopicId
                        }
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#cdbf6a] px-4 py-3 text-sm font-medium text-black transition-colors hover:bg-[#e2d68b] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="h-4 w-4" />
                        Create article & start over
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setCreateFlow({});
                      setPanelMode("edit");
                    }}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs text-white/40 transition-colors hover:text-white/70"
                  >
                    <X className="h-3.5 w-3.5" />
                    Cancel and go back to editing
                  </button>
                </>
              )}
            </div>
          </section>
        </div>
      </div>
      <FeedbackToast message={feedback ?? ""} visible={Boolean(feedback)} />
    </div>
  );
}
