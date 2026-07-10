"use client";

import { findCategoryInTree, useHelpCenterData } from "@/cms";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function HelpCenterCategoryPage() {
  const params = useParams<{ categoryId: string }>();
  const { categories } = useHelpCenterData();
  const category = findCategoryInTree(categories, params.categoryId);

  if (!category) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-zinc-600 dark:text-zinc-400">Category not found.</p>
        <Link href="/help-center" className="mt-4 inline-block text-sm underline">
          Back to Help Center
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <Link href="/help-center" className="text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300">
          ← Help Center
        </Link>

        <h1 className="mt-4 text-3xl font-semibold">{category.title}</h1>

        <ul className="mt-10 space-y-6">
          {category.children.map((subCategory) => (
            <li key={subCategory.id}>
              <h2 className="text-lg font-medium">{subCategory.title}</h2>
              <ul className="mt-3 space-y-2">
                {subCategory.articles.map((article) => (
                  <li key={article.id}>
                    <Link
                      href={`/help-center/${category.id}/${subCategory.id}/${article.id}`}
                      className="text-zinc-700 underline-offset-2 hover:underline dark:text-zinc-300"
                    >
                      {article.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
