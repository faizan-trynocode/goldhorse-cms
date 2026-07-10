"use client";

import { ArticleContent, findArticleInTree, findCategoryInTree, findSubCategoryInTree, useHelpCenterData } from "@/cms";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function HelpCenterArticlePage() {
  const params = useParams<{
    categoryId: string;
    subCategoryId: string;
    articleId: string;
  }>();
  const { categories } = useHelpCenterData();

  const category = findCategoryInTree(categories, params.categoryId);
  const subCategory = findSubCategoryInTree(
    categories,
    params.categoryId,
    params.subCategoryId
  );
  const article = findArticleInTree(
    categories,
    params.categoryId,
    params.subCategoryId,
    params.articleId
  );

  if (!category || !subCategory || !article) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-zinc-600 dark:text-zinc-400">Article not found.</p>
        <Link href="/help-center" className="mt-4 inline-block text-sm underline">
          Back to Help Center
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <article className="mx-auto max-w-3xl px-6 py-16">
        <nav className="text-sm text-zinc-500">
          <Link href="/help-center" className="hover:text-zinc-700 dark:hover:text-zinc-300">
            Help Center
          </Link>
          <span className="mx-2">/</span>
          <Link
            href={`/help-center/${category.id}`}
            className="hover:text-zinc-700 dark:hover:text-zinc-300"
          >
            {category.title}
          </Link>
          <span className="mx-2">/</span>
          <span>{subCategory.title}</span>
        </nav>

        <h1 className="mt-6 text-3xl font-semibold">{article.title}</h1>

        {article.content ? (
          <ArticleContent content={article.content} className="mt-8" />
        ) : (
          <p className="mt-8 text-zinc-500">Content for this article has not been added yet.</p>
        )}

        <Link
          href={`/help-center/${category.id}`}
          className="mt-10 inline-block text-sm text-zinc-500 underline hover:text-zinc-700 dark:hover:text-zinc-300"
        >
          ← Back to {category.title}
        </Link>
      </article>
    </div>
  );
}
