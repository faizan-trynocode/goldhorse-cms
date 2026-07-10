# Help Center CMS

Portable CMS module for managing help-center content. Copy this entire `cms/` folder into another Next.js project.

## Folder structure

```
cms/
  index.ts                 # Public exports
  types.ts                 # Data types
  constants.ts             # localStorage key
  seed-data.ts             # Default content
  utils.ts                 # Slug + lookup helpers
  provider.tsx             # React context + CRUD + localStorage sync
  admin/
    HelpCenterAdminPage.tsx  # Admin UI (no site navbar)
  README.md
```

## Quick setup in a new project

1. Copy the `cms/` folder into your project root.
2. Wrap your app with the provider in `app/layout.tsx`:

```tsx
import { HelpCenterDataProvider } from "@/cms";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <HelpCenterDataProvider>{children}</HelpCenterDataProvider>
      </body>
    </html>
  );
}
```

3. Add an admin route (example):

```tsx
// app/help-center/admin/page.tsx
"use client";

import Navbar from "@/components/Navbar/Navbar";
import { HelpCenterAdminPage } from "@/cms";

export default function AdminRoute() {
  return (
    <>
      <Navbar />
      <HelpCenterAdminPage publicHelpCenterHref="/help-center" />
    </>
  );
}
```

4. Read CMS data in public pages:

```tsx
import { useHelpCenterData, findCategoryInTree } from "@/cms";

const { categories } = useHelpCenterData();
const category = findCategoryInTree(categories, categoryId);
```

## Public API

| Export | Description |
|--------|-------------|
| `HelpCenterDataProvider` | Context provider (required at app root) |
| `useHelpCenterData` | Hook for categories + CRUD actions |
| `HelpCenterAdminPage` | Full admin UI component |
| `helpCategories` | Seed/default data |
| `CMS_STORAGE_KEY` | localStorage key (customize in `constants.ts`) |
| `find*InTree` | Lookup helpers against live CMS data |
| Types | `HelpCategory`, `HelpSubCategory`, `HelpArticle` |

## Customization

- **Seed content:** edit `cms/seed-data.ts`
- **Storage key:** edit `cms/constants.ts` to avoid collisions across projects
- **Admin styling:** edit `cms/admin/HelpCenterAdminPage.tsx`

## Notes

- Data is stored in `localStorage` for now (browser-only persistence).
- The provider initializes with seed data on the server, then hydrates from `localStorage` on the client to avoid React hydration mismatches.
