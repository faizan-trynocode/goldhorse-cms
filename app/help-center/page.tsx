"use client";

import { useHelpCenterData } from "@/cms";
import Link from "next/link";

export default function HelpCenterPage() {
  const { categories } = useHelpCenterData();

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <header className="mb-10">
          <p className="text-sm uppercase tracking-widest text-zinc-500">Support</p>
          <h1 className="mt-2 text-3xl font-semibold">Help Center</h1>
          <p className="mt-3 text-zinc-600 dark:text-zinc-400">
            Browse topics by category to find answers and guides.
          </p>
        </header>

        <ul className="space-y-4">
          {categories.map((category) => (
            <li key={category.id}>
              <Link
                href={`/help-center/${category.id}`}
                className="block rounded-2xl border border-zinc-200 bg-white px-5 py-4 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
              >
                <h2 className="text-lg font-medium">{category.title}</h2>
                <p className="mt-1 text-sm text-zinc-500">
                  {category.children.length}{" "}
                  {category.children.length === 1 ? "topic" : "topics"}
                </p>
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-10 text-sm text-zinc-500">
          <Link href="/help-center/admin" className="underline hover:text-zinc-700 dark:hover:text-zinc-300">
            Manage content
          </Link>
        </p>
      </div>
    </div>
  );
}
