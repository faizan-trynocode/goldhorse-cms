"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { CMS_STORAGE_KEY } from "./constants";
import { helpCategories } from "./seed-data";
import type { HelpCategory } from "./types";
import { slugify } from "./utils";

type HelpCenterContextValue = {
  categories: HelpCategory[];
  resetData: () => void;
  importData: (nextValue: HelpCategory[]) => void;
  addMainCategory: (title: string) => string | undefined;
  updateMainCategory: (categoryId: string, title: string) => void;
  deleteMainCategory: (categoryId: string) => void;
  addCategory: (mainCategoryId: string, title: string) => string | undefined;
  updateCategory: (mainCategoryId: string, categoryId: string, title: string) => void;
  deleteCategory: (mainCategoryId: string, categoryId: string) => void;
  addSubCategory: (
    mainCategoryId: string,
    categoryId: string,
    title: string,
    content: string
  ) => string | undefined;
  updateSubCategory: (
    mainCategoryId: string,
    categoryId: string,
    subCategoryId: string,
    title: string,
    content: string
  ) => void;
  deleteSubCategory: (
    mainCategoryId: string,
    categoryId: string,
    subCategoryId: string
  ) => void;
};

const HelpCenterDataContext = createContext<HelpCenterContextValue | null>(null);

function cloneCategories(data: HelpCategory[]) {
  return JSON.parse(JSON.stringify(data)) as HelpCategory[];
}

function ensureUniqueSlug(baseTitle: string, usedIds: string[]) {
  const base = slugify(baseTitle) || "item";
  if (!usedIds.includes(base)) {
    return base;
  }

  let suffix = 2;
  while (usedIds.includes(`${base}-${suffix}`)) {
    suffix += 1;
  }

  return `${base}-${suffix}`;
}

export function HelpCenterDataProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<HelpCategory[]>(() =>
    cloneCategories(helpCategories)
  );
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const storedValue = window.localStorage.getItem(CMS_STORAGE_KEY);
      if (storedValue) {
        const parsed = JSON.parse(storedValue) as HelpCategory[];
        if (Array.isArray(parsed)) {
          setCategories(cloneCategories(parsed));
        }
      }
    } catch {
      // Fall back to the bundled seed data.
    }

    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated || typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(categories));
  }, [categories, isHydrated]);

  const updateCategories = (updater: (current: HelpCategory[]) => HelpCategory[]) => {
    setCategories((current) => updater(cloneCategories(current)));
  };

  const resetData = () => {
    setCategories(cloneCategories(helpCategories));
  };

  const importData = (nextValue: HelpCategory[]) => {
    setCategories(cloneCategories(nextValue));
  };

  const addMainCategory = (title: string) => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      return undefined;
    }

    let createdId: string | undefined;

    updateCategories((current) => {
      const id = ensureUniqueSlug(
        trimmedTitle,
        current.map((category) => category.id)
      );
      createdId = id;
      return [...current, { id, title: trimmedTitle, children: [] }];
    });

    return createdId;
  };

  const updateMainCategory = (categoryId: string, title: string) => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      return;
    }

    updateCategories((current) =>
      current.map((category) =>
        category.id === categoryId ? { ...category, title: trimmedTitle } : category
      )
    );
  };

  const deleteMainCategory = (categoryId: string) => {
    updateCategories((current) => current.filter((category) => category.id !== categoryId));
  };

  const addCategory = (mainCategoryId: string, title: string) => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      return undefined;
    }

    let createdId: string | undefined;

    updateCategories((current) =>
      current.map((mainCategory) => {
        if (mainCategory.id !== mainCategoryId) {
          return mainCategory;
        }

        const id = ensureUniqueSlug(
          trimmedTitle,
          mainCategory.children.map((category) => category.id)
        );
        createdId = id;

        return {
          ...mainCategory,
          children: [...mainCategory.children, { id, title: trimmedTitle, articles: [] }],
        };
      })
    );

    return createdId;
  };

  const updateCategory = (mainCategoryId: string, categoryId: string, title: string) => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      return;
    }

    updateCategories((current) =>
      current.map((mainCategory) => {
        if (mainCategory.id !== mainCategoryId) {
          return mainCategory;
        }

        return {
          ...mainCategory,
          children: mainCategory.children.map((category) =>
            category.id === categoryId ? { ...category, title: trimmedTitle } : category
          ),
        };
      })
    );
  };

  const deleteCategory = (mainCategoryId: string, categoryId: string) => {
    updateCategories((current) =>
      current.map((mainCategory) => {
        if (mainCategory.id !== mainCategoryId) {
          return mainCategory;
        }

        return {
          ...mainCategory,
          children: mainCategory.children.filter((category) => category.id !== categoryId),
        };
      })
    );
  };

  const addSubCategory = (
    mainCategoryId: string,
    categoryId: string,
    title: string,
    content: string
  ) => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      return undefined;
    }

    let createdId: string | undefined;

    updateCategories((current) =>
      current.map((mainCategory) => {
        if (mainCategory.id !== mainCategoryId) {
          return mainCategory;
        }

        return {
          ...mainCategory,
          children: mainCategory.children.map((category) => {
            if (category.id !== categoryId) {
              return category;
            }

            const id = ensureUniqueSlug(
              trimmedTitle,
              category.articles.map((article) => article.id)
            );
            createdId = id;

            return {
              ...category,
              articles: [
                ...category.articles,
                { id, title: trimmedTitle, content: content.trim() || undefined },
              ],
            };
          }),
        };
      })
    );

    return createdId;
  };

  const updateSubCategory = (
    mainCategoryId: string,
    categoryId: string,
    subCategoryId: string,
    title: string,
    content: string
  ) => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      return;
    }

    updateCategories((current) =>
      current.map((mainCategory) => {
        if (mainCategory.id !== mainCategoryId) {
          return mainCategory;
        }

        return {
          ...mainCategory,
          children: mainCategory.children.map((category) => {
            if (category.id !== categoryId) {
              return category;
            }

            return {
              ...category,
              articles: category.articles.map((article) =>
                article.id === subCategoryId
                  ? {
                      ...article,
                      title: trimmedTitle,
                      content: content.trim() || undefined,
                    }
                  : article
              ),
            };
          }),
        };
      })
    );
  };

  const deleteSubCategory = (
    mainCategoryId: string,
    categoryId: string,
    subCategoryId: string
  ) => {
    updateCategories((current) =>
      current.map((mainCategory) => {
        if (mainCategory.id !== mainCategoryId) {
          return mainCategory;
        }

        return {
          ...mainCategory,
          children: mainCategory.children.map((category) => {
            if (category.id !== categoryId) {
              return category;
            }

            return {
              ...category,
              articles: category.articles.filter((article) => article.id !== subCategoryId),
            };
          }),
        };
      })
    );
  };

  const value: HelpCenterContextValue = {
    categories,
    resetData,
    importData,
    addMainCategory,
    updateMainCategory,
    deleteMainCategory,
    addCategory,
    updateCategory,
    deleteCategory,
    addSubCategory,
    updateSubCategory,
    deleteSubCategory,
  };

  return <HelpCenterDataContext.Provider value={value}>{children}</HelpCenterDataContext.Provider>;
}

export function useHelpCenterData() {
  const context = useContext(HelpCenterDataContext);

  if (!context) {
    throw new Error("useHelpCenterData must be used within a HelpCenterDataProvider");
  }

  return context;
}
