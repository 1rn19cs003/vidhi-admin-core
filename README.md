# vidhi-admin-core

Shared screens and server client for Vidhi staff websites. The admin site and any later staff site use it, so a button, status or sign-in works the same everywhere.

## What is inside

- **Building blocks:** `Button`, `Input`, `Select`, `Badge`, `Alert`, `Pagination`, `ConfirmModal`, loading skeletons
- **Forms:** `FormModal`, a form in a pop-up that says which table the result shows up in
- **Words:** `StatusPill` and `PageGuide`, which show codes in plain words, and `plainWords`
- **People:** `Avatar`, a photo or the first letters of the name, and `VerifiedTick`
- **Tables:** `TableHeader`, with the title and filters on the left, then the search box, then the button that adds to that table, and `matches`, `withSearch` and `useLatest` for the search itself
- **Server:** `createApiClient`, which keeps the session alive and passes on the server's own error messages

Pages, menus, roles and the words themselves stay in each app.

## Use

The app needs React 19 and Tailwind 4. Tell Tailwind to read the package, in the app's main CSS file:

```css
@import "tailwindcss";
@source "../../node_modules/vidhi-admin-core/dist";
```

```tsx
import { createApiClient, StatusPill } from 'vidhi-admin-core';

export const api = createApiClient({ baseUrl: 'https://example.com/v1', storagePrefix: 'vidhi_admin' });

<StatusPill status="ACTIVE" words={{ ACTIVE: { label: 'Live', tone: 'good' } }} />;
```

Wrap the app in `AccentProvider` to give the main buttons its own colour:

```tsx
<AccentProvider className="bg-teal-600 hover:bg-teal-700">{children}</AccentProvider>
```

## Change it

```
npm install
npm test
npm run check
npm run build
```

To release, raise the version with `npm version 0.3.2 --no-git-tag-version`, add a line to `CHANGELOG.md` and push to `main`. Then push a tag with the same number, and GitHub Actions tests and publishes it to npm and GitHub Packages:

```
git tag v0.3.2
git push origin v0.3.2
```

Until version 1, a change that breaks an app raises the middle number.
