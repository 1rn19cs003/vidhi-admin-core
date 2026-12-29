# vidhi-admin-core

Shared screens and server client for Vidhi staff websites. The admin site and any later staff site use it, so a button, status or sign-in works the same everywhere.

## What is inside

- **Building blocks:** `Button`, `Input`, `Select`, `Badge`, `Alert`, `Pagination`, `ConfirmModal`, loading skeletons
- **Words:** `StatusPill` and `PageGuide`, which show codes in plain words, and `plainWords`
- **Tables:** `TableHeader`, with the title on the left and the search box at the far right, and `matches`, `withSearch` and `useLatest` for the search itself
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

## Change it

```
npm install
npm test
npm run check
npm run build
```

For each release, raise the version in `package.json` and add a line to `CHANGELOG.md`. Until version 1, a change that breaks an app raises the middle number.
