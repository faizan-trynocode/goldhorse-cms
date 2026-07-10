import { helpCategories } from "./seed-data";
import type { HelpArticle, HelpCategory, HelpSubCategory } from "./types";

export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function findCategory(categoryId: string): HelpCategory | undefined {
  return helpCategories.find((c) => c.id === categoryId);
}

export function findSubCategory(categoryId: string, subCategoryId: string): HelpSubCategory | undefined {
  return findCategory(categoryId)?.children.find((c) => c.id === subCategoryId);
}

export function findArticle(categoryId: string, subCategoryId: string, articleId: string): HelpArticle | undefined {
  return findSubCategory(categoryId, subCategoryId)?.articles.find((a) => a.id === articleId);
}

export function findArticleLocation(articleId: string): {
  category: HelpCategory;
  subCategory: HelpSubCategory;
  article: HelpArticle;
} | undefined {
  for (const category of helpCategories) {
    for (const subCategory of category.children) {
      const article = subCategory.articles.find((a) => a.id === articleId);
      if (article) {
        return { category, subCategory, article };
      }
    }
  }
  return undefined;
}

export function findCategoryInTree(
  categories: HelpCategory[],
  categoryId: string
): HelpCategory | undefined {
  return categories.find((c) => c.id === categoryId);
}

export function findSubCategoryInTree(
  categories: HelpCategory[],
  categoryId: string,
  subCategoryId: string
): HelpSubCategory | undefined {
  return findCategoryInTree(categories, categoryId)?.children.find(
    (c) => c.id === subCategoryId
  );
}

export function findArticleInTree(
  categories: HelpCategory[],
  categoryId: string,
  subCategoryId: string,
  articleId: string
): HelpArticle | undefined {
  return findSubCategoryInTree(categories, categoryId, subCategoryId)?.articles.find(
    (a) => a.id === articleId
  );
}

export function findArticleLocationInTree(
  categories: HelpCategory[],
  articleId: string
):
  | {
      category: HelpCategory;
      subCategory: HelpSubCategory;
      article: HelpArticle;
    }
  | undefined {
  for (const category of categories) {
    for (const subCategory of category.children) {
      const article = subCategory.articles.find((a) => a.id === articleId);
      if (article) {
        return { category, subCategory, article };
      }
    }
  }
  return undefined;
}
