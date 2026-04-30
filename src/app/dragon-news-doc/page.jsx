import Link from "next/link";

const markdown = "# 1. Project Overview\n\n## What this project does\n\nDragon News is a news portal built with Next.js. It shows a newspaper-style homepage with categories, news cards, a breaking news ticker, a shared header/navigation area, category-filtered news pages, and individual news detail pages.\n\nThe project is mostly a frontend application, but it uses server-side data fetching from an external public API:\n\n```txt\nhttps://openapi.programming-hero.com/api/news\n```\n\n## Core features\n\n- Homepage with default news category content.\n- Category sidebar that links to category-specific pages.\n- Dynamic category route: `/category/[id]`.\n- Dynamic news details route: `/news/[id]`.\n- Shared header, navigation bar, and right sidebar.\n- Breaking news marquee using local demo JSON data.\n- Custom 404 page through `src/app/not-found.jsx`.\n- Optimized images through Next.js `<Image />`.\n- Google fonts loaded through `next/font/google`.\n\n## Tech stack used\n\n- **Next.js 16.2.4**: React framework using the App Router.\n- **React 19.2.4** and **React DOM 19.2.4**.\n- **Tailwind CSS 4.2.4**: Utility-first styling.\n- **DaisyUI 5.5.19**: Prebuilt Tailwind component classes such as `btn`.\n- **date-fns 4.1.0**: Date formatting in the header.\n- **react-icons 5.6.0**: Icon components for navigation, ratings, social links, and buttons.\n- **react-fast-marquee 1.6.5**: Breaking news scrolling ticker.\n- **ESLint 9** with `eslint-config-next`.\n\n## Architecture summary\n\nThis is a **Next.js App Router** project. Routes are created inside `src/app` using folders and `page` files. Layouts are created with `layout` files.\n\nThe app is organized around three main layers:\n\n```txt\nsrc/app         Route definitions and route layouts\nsrc/components  Reusable UI components\nsrc/service     Data-fetching helper functions\n```\n\nMost pages and components are **Server Components** by default. The only explicit Client Component is `NavLink.jsx`, because it uses `usePathname()` from `next/navigation` to detect the active route in the browser.\n\n# 2. Folder Structure Breakdown\n\n## Root files\n\n```txt\npackage.json\nnext.config.mjs\npostcss.config.mjs\neslint.config.mjs\njsconfig.json\nREADME.md\nAGENTS.md\nCLAUDE.md\n```\n\n- `package.json`: Defines scripts and dependencies.\n- `next.config.mjs`: Enables the React Compiler and allows remote images.\n- `postcss.config.mjs`: Connects Tailwind CSS 4 to PostCSS through `@tailwindcss/postcss`.\n- `eslint.config.mjs`: Configures Next.js Core Web Vitals linting.\n- `jsconfig.json`: Defines the `@/*` import alias, so files can import from `src` without long relative paths.\n- `README.md`: Default Next.js starter documentation.\n- `AGENTS.md` and `CLAUDE.md`: Tooling/instruction files, not part of the runtime app.\n\n## `src/app`\n\n`src/app` is the routing layer. This project does not use the old Pages Router. There is no `pages` folder.\n\n```txt\nsrc/app\n├── layout.js\n├── globals.css\n├── not-found.jsx\n├── favicon.ico\n├── (main)\n│   ├── layout.jsx\n│   ├── page.js\n│   ├── about/page.jsx\n│   ├── career/page.jsx\n│   ├── category/[id]/page.jsx\n│   └── news/[id]/page.jsx\n└── (auth)\n    ├── layout.jsx\n    ├── login/page.jsx\n    └── register/page.jsx\n```\n\nImportant App Router concepts used here:\n\n- `layout.js`: Shared wrapper for child routes.\n- `page.js` or `page.jsx`: The UI for a public route.\n- `(main)` and `(auth)`: Route groups. Parentheses organize files without adding URL segments.\n- `[id]`: Dynamic route segment. It captures a URL value and passes it through `params`.\n- `not-found.jsx`: Custom UI used for missing routes or when `notFound()` is called.\n\n## `src/components`\n\n```txt\nsrc/components\n├── home\n│   ├── AllCategories.jsx\n│   ├── AllNewsByCategory.jsx\n│   └── socialSection.jsx\n└── shared\n    ├── BreakingNews.jsx\n    ├── Header.jsx\n    ├── NavBar.jsx\n    └── NavLink.jsx\n```\n\n- `home`: Components mainly used by homepage/category pages.\n- `shared`: Components reused across route groups and pages.\n\nThe project keeps route files focused by moving repeated UI into components. For example, category pages and the homepage both use `AllCategories`, `AllNewsByCategory`, and `SocialSection`.\n\n## `src/service`\n\n```txt\nsrc/service\n├── getAllCategories.js\n├── getNewsByCategory.js\n└── getNewsDetails.js\n```\n\nThese files hide API-fetching details from the UI. Instead of placing raw `fetch()` calls everywhere, pages/components call readable helper functions.\n\nExample:\n\n```js\nconst categories = await getAllCategories();\n```\n\nThis keeps pages easier to read and makes future API changes simpler because the URL logic is centralized.\n\n## `src/demo-data`\n\n```txt\nsrc/demo-data\n├── categories.json\n└── news.json\n```\n\nLocal JSON files provide sample data. In the current project, `news.json` is used by `BreakingNews.jsx` to render the ticker. The live category and news page data come from the external API.\n\n## `src/assets`\n\nContains local images such as logos, avatars, and demo graphics:\n\n```txt\nlogo.png\nnav-logo.png\nuser.png\nfb.png\ninstagram.png\ntwitter.png\n...\n```\n\nImages imported from `src/assets` are handled by Next.js and can be passed directly to `<Image />`.\n\n## `public`\n\nContains static public files from the default Next.js starter. Files in `public` can be served directly from the site root.\n\n# 3. Routing System\n\n## How routing works\n\nNext.js App Router uses the filesystem. A folder creates a route segment, and a `page` file makes that segment publicly accessible.\n\nExamples from this project:\n\n```txt\nsrc/app/(main)/page.js                 -> /\nsrc/app/(main)/about/page.jsx          -> /about\nsrc/app/(main)/career/page.jsx         -> /career\nsrc/app/(auth)/login/page.jsx          -> /login\nsrc/app/(auth)/register/page.jsx       -> /register\nsrc/app/(main)/category/[id]/page.jsx  -> /category/01\nsrc/app/(main)/news/[id]/page.jsx      -> /news/<news-id>\n```\n\nThe folders `(main)` and `(auth)` do not appear in the URL. They are route groups used only for organization and layout separation.\n\n## Dynamic routes\n\nThere are two dynamic routes:\n\n```txt\n/category/[id]\n/news/[id]\n```\n\nIn Next.js 16, `params` is a promise, so route files use `await params`:\n\n```js\nconst { id } = await params;\n```\n\nThe category route uses the `id` to fetch all news for a category:\n\n```js\n<AllNewsByCategory activeCategoryId={data} />\n```\n\nThe news details route uses the `id` to fetch one news item:\n\n```js\nconst news = await getNewsDetails(id);\n\nif (!news) {\n  notFound();\n}\n```\n\nCalling `notFound()` tells Next.js to render `src/app/not-found.jsx`.\n\n## Layout structure\n\nThe root layout is `src/app/layout.js`. It is required in App Router and must render `<html>` and `<body>`.\n\nIt also:\n\n- Imports global CSS.\n- Loads Poppins and Montserrat through `next/font/google`.\n- Sets default metadata.\n- Wraps all routes in the body.\n\nThe main route group has its own layout:\n\n```txt\nsrc/app/(main)/layout.jsx\n```\n\nIt renders:\n\n```txt\nHeader\nNavBar\nchildren\n```\n\nThat means `/`, `/about`, `/career`, `/category/[id]`, and `/news/[id]` all share the news-site header and navigation.\n\nThe auth route group has a different layout:\n\n```txt\nsrc/app/(auth)/layout.jsx\n```\n\nIt only renders:\n\n```txt\nNavBar\nchildren\n```\n\nThis is useful because login/register pages usually do not need the full newspaper header.\n\n# 4. Components Architecture\n\n## Key components and their roles\n\n### `Header.jsx`\n\nRenders the top branding area:\n\n- Dragon News logo.\n- Tagline.\n- Current date.\n- `BreakingNews` ticker.\n\nIt uses `date-fns` for date formatting and `next/image` for the logo.\n\n### `BreakingNews.jsx`\n\nRenders a horizontal scrolling news ticker using `react-fast-marquee`.\n\nIt imports local news data:\n\n```js\nimport newsData from \"@/demo-data/news.json\";\n```\n\nThis is appropriate for demo content because it does not require a network request. In a production app, this could be replaced with a live API call.\n\n### `NavBar.jsx`\n\nRenders the top navigation:\n\n- Home\n- About\n- Career\n- User avatar\n- Login button\n\nIt uses `NavLink` for route-aware link styling.\n\n### `NavLink.jsx`\n\nThis is a Client Component:\n\n```js\n\"use client\";\n```\n\nIt needs to run in the browser because it uses:\n\n```js\nconst pathname = usePathname();\n```\n\nThat hook checks the current URL and applies an active underline when the link matches the current route.\n\n### `AllCategories.jsx`\n\nReceives categories and the active category ID as props:\n\n```js\n<AllCategories categories={categories} activeCategoryId=\"01\" />\n```\n\nIt maps each category into a Next.js `<Link />`. The active category gets stronger styling.\n\nWhy this is done: the component does not fetch data itself. It only renders what it receives. That makes it reusable on the homepage and category pages.\n\n### `AllNewsByCategory.jsx`\n\nThis is an async Server Component. It receives `activeCategoryId`, fetches news for that category, and renders article cards.\n\nIt handles:\n\n- Empty category result.\n- Author avatar.\n- Title.\n- Main image.\n- Excerpt.\n- Link to detail page.\n- Rating stars.\n- Total views.\n\nIt also keeps small formatting helpers near the component:\n\n```js\nformatDate()\ngetExcerpt()\n```\n\n### `SocialSection.jsx`\n\nRenders the right sidebar with login buttons and social links. Currently these are UI-only controls; they do not perform authentication.\n\n## Reusability patterns\n\nThe main reuse pattern is simple prop-driven composition:\n\n```js\n<AllCategories categories={categories} activeCategoryId={data} />\n<AllNewsByCategory activeCategoryId={data} />\n<SocialSection />\n```\n\nThe homepage hardcodes the default category `\"01\"`, while the dynamic category page reads the category from the URL. Both screens can reuse the same components because the variable part is passed as props.\n\n## Props flow\n\nHomepage flow:\n\n```txt\nHome page\n├── fetch categories\n├── pass categories + \"01\" to AllCategories\n├── pass \"01\" to AllNewsByCategory\n└── render SocialSection\n```\n\nCategory page flow:\n\n```txt\nCategory page\n├── read id from params\n├── fetch categories\n├── pass categories + id to AllCategories\n├── pass id to AllNewsByCategory\n└── render SocialSection\n```\n\nNews details page flow:\n\n```txt\nNews details page\n├── read id from params\n├── fetch one news item\n├── call notFound() if no item exists\n├── render article\n└── render SocialSection\n```\n\n# 5. Data Flow & State Management\n\n## How data is fetched\n\nData fetching happens mainly in Server Components and service helper files.\n\n### Categories\n\n```js\nconst res = await fetch(\n  \"https://openapi.programming-hero.com/api/news/categories\",\n);\nconst data = await res.json();\nreturn data?.data?.news_category ?? [];\n```\n\n### News by category\n\n```js\nconst res = await fetch(\n  `https://openapi.programming-hero.com/api/news/category/${activeCategoryId}`,\n);\nconst data = await res.json();\nreturn data?.data ?? [];\n```\n\n### News details\n\n```js\nconst res = await fetch(\n  `https://openapi.programming-hero.com/api/news/${newsId}`,\n);\nconst data = await res.json();\nreturn data?.data?.[0] ?? null;\n```\n\n## SSR, CSR, Server Actions, and API\n\n- The pages are Server Components by default.\n- The project does not define local API routes.\n- The project does not use Server Actions.\n- The project does not use a database.\n- The project does not use global client state libraries like Redux, Zustand, or Context.\n- Client-side routing is handled by Next.js `<Link />`.\n- Client-only route awareness is limited to `NavLink.jsx`.\n\n## How state is handled\n\nThere is almost no local React state. Instead, route state lives in the URL:\n\n- `/category/01` means category `01` is active.\n- `/news/<id>` means that news item should be loaded.\n\nThis is a good beginner-friendly pattern. The URL becomes the source of truth, so the page can be refreshed or shared and still render the same content.\n\n# 6. API / Backend Logic\n\n## API routes or server actions\n\nThere are no local route handlers such as:\n\n```txt\nsrc/app/api/.../route.js\n```\n\nThere are also no Server Actions. The app directly calls the external Programming Hero API from server-side code.\n\n## External integrations\n\nThe external API endpoints used are:\n\n```txt\nGET /api/news/categories\nGET /api/news/category/:categoryId\nGET /api/news/:newsId\n```\n\nFull base URL:\n\n```txt\nhttps://openapi.programming-hero.com\n```\n\n## Why a service layer is used\n\nThe service files keep fetch logic separate from rendering logic. That gives three benefits:\n\n1. Pages stay readable.\n2. API URLs are easier to change later.\n3. Data fallback behavior is centralized with `?? []` and `?? null`.\n\nFor example, the UI does not need to know the exact response shape:\n\n```js\ndata?.data?.news_category ?? []\n```\n\nOnly the service helper needs to know that.\n\n# 7. Styling System\n\n## Tailwind CSS\n\nGlobal styling is minimal:\n\n```css\n@import \"tailwindcss\";\n@plugin \"daisyui\";\n```\n\nThe project uses Tailwind utility classes directly in JSX:\n\n```jsx\n<div className=\"max-w-7xl mx-auto grid grid-cols-4 gap-5\">\n```\n\nThis approach is fast for small projects because the layout and visual style are visible beside the markup.\n\n## DaisyUI\n\nDaisyUI provides component-style classes such as:\n\n```txt\nbtn\nbtn-outline\nbtn-neutral\n```\n\nThis reduces the amount of custom button styling needed.\n\n## Fonts\n\nFonts are loaded in `src/app/layout.js`:\n\n```js\nimport { Montserrat, Poppins } from \"next/font/google\";\n```\n\nPoppins is applied to the body. Montserrat is exported and reused in the 404 page.\n\nWhy this is useful: `next/font` self-hosts and optimizes fonts, reducing layout shift and avoiding extra runtime font requests.\n\n## Image styling\n\nThe project uses `next/image` for local and remote images.\n\nFor fill images, the parent container uses a stable aspect ratio:\n\n```jsx\n<div className=\"relative aspect-16/8 overflow-hidden rounded-md\">\n  <Image fill className=\"object-cover\" />\n</div>\n```\n\nThis prevents layout jumps while images load.\n\n## Design patterns used\n\n- Centered `max-w-7xl` content areas.\n- Four-column desktop grid:\n  - Left: categories.\n  - Middle: news feed.\n  - Right: social/login sidebar.\n- Card-like article blocks with borders and rounded corners.\n- Gray utility backgrounds for metadata/header areas.\n- Red/orange accents for latest news and read-more actions.\n\n# 8. Key Patterns & Techniques Used\n\n## Route groups for different layouts\n\nThe project uses:\n\n```txt\n(main)\n(auth)\n```\n\nThis allows different page groups to share different layouts while keeping clean URLs. For example, `/login` is inside `(auth)` but the URL is still `/login`, not `/auth/login`.\n\n## Server Components for async data\n\nFiles like `page.js`, `category/[id]/page.jsx`, and `AllNewsByCategory.jsx` are async Server Components. They can fetch data before rendering HTML.\n\nExample:\n\n```js\nexport default async function Home() {\n  const categories = await getAllCategories();\n  return <div>...</div>;\n}\n```\n\nThis avoids needing `useEffect()` for initial data loading.\n\n## Client Component only where needed\n\nOnly `NavLink.jsx` has `\"use client\"` because only it needs a browser hook. This is an important App Router pattern: keep most components server-rendered, and move to Client Components only for interactivity, browser APIs, or client hooks.\n\n## URL-driven filtering\n\nCategory filtering is represented by the URL:\n\n```txt\n/category/03\n```\n\nThat URL produces a specific `params.id`, which is passed into the data fetching component.\n\n## Defensive data access\n\nThe service layer uses optional chaining and fallback values:\n\n```js\nreturn data?.data ?? [];\nreturn data?.data?.[0] ?? null;\n```\n\nThis prevents the UI from crashing when the API response is missing expected fields.\n\n## Custom 404 handling\n\nThe details page calls:\n\n```js\nnotFound();\n```\n\nThis renders the app-level `not-found.jsx`. This is better than manually rendering an error message because it plugs into the App Router's built-in not-found behavior.\n\n## Next image configuration\n\n`next.config.mjs` allows remote HTTPS images:\n\n```js\nimages: {\n  remotePatterns: [\n    {\n      protocol: \"https\",\n      hostname: \"**\",\n    },\n  ],\n},\n```\n\nThis makes remote API image URLs work with `<Image />`. In production, it is better to restrict this to known image hostnames.\n\n# 9. Step-by-Step Rebuild Guide (VERY IMPORTANT)\n\n## Step 1: Project setup\n\nCreate a new Next.js project:\n\n```bash\nnpx create-next-app@latest dragon-news\n```\n\nChoose options similar to:\n\n```txt\nUse src directory: Yes\nUse App Router: Yes\nUse Tailwind CSS: Yes\nUse TypeScript: No, if you want to match this project exactly\n```\n\nThen enter the project:\n\n```bash\ncd dragon-news\n```\n\n## Step 2: Install dependencies\n\nInstall the extra libraries used by this project:\n\n```bash\nnpm install date-fns react-fast-marquee react-icons daisyui\n```\n\nMake sure the project uses Tailwind CSS 4 style setup. Your global CSS should look like:\n\n```css\n@import \"tailwindcss\";\n@plugin \"daisyui\";\n```\n\n## Step 3: Setup folder structure\n\nCreate these folders:\n\n```txt\nsrc/app/(main)\nsrc/app/(main)/about\nsrc/app/(main)/career\nsrc/app/(main)/category/[id]\nsrc/app/(main)/news/[id]\nsrc/app/(auth)\nsrc/app/(auth)/login\nsrc/app/(auth)/register\nsrc/components/home\nsrc/components/shared\nsrc/service\nsrc/demo-data\nsrc/assets\n```\n\nWhy this structure works:\n\n- `app` owns routes.\n- `components` owns reusable UI.\n- `service` owns API calls.\n- `demo-data` owns local JSON.\n- `assets` owns imported images.\n\n## Step 4: Build core components\n\nStart with shared layout components.\n\n### Header\n\nResponsibilities:\n\n- Show logo.\n- Show tagline.\n- Show current date.\n- Render breaking news ticker.\n\nBasic shape:\n\n```jsx\nimport Image from \"next/image\";\nimport { format } from \"date-fns\";\nimport BreakingNews from \"./BreakingNews\";\nimport logo from \"@/assets/logo.png\";\n\nconst Header = () => {\n  return (\n    <div className=\"text-center py-8 space-y-2\">\n      <Image src={logo} width={300} height={200} alt=\"logo\" />\n      <p>Journalism Without Fear or Favour</p>\n      <p>{format(new Date(), \"EEEE, MMM dd yyyy\")}</p>\n      <BreakingNews />\n    </div>\n  );\n};\n\nexport default Header;\n```\n\n### BreakingNews\n\nUse local JSON first. This lets you build the UI before depending on an API.\n\n```jsx\nimport Marquee from \"react-fast-marquee\";\nimport newsData from \"@/demo-data/news.json\";\n\nconst BreakingNews = () => {\n  return (\n    <div className=\"flex max-w-7xl mx-auto gap-5 bg-[#F3F3F3] p-5\">\n      <button className=\"btn bg-red-600 text-white\">Latest</button>\n      <Marquee pauseOnHover speed={80}>\n        {newsData.map((item) => (\n          <span key={item.id}>{item.title} | </span>\n        ))}\n      </Marquee>\n    </div>\n  );\n};\n\nexport default BreakingNews;\n```\n\n### NavBar and NavLink\n\nUse `NavBar` for structure and `NavLink` for active styling.\n\n`NavLink` must be a Client Component:\n\n```jsx\n\"use client\";\n\nimport Link from \"next/link\";\nimport { usePathname } from \"next/navigation\";\n\nconst NavLink = ({ href, children }) => {\n  const pathname = usePathname();\n  const isActive = pathname === href;\n\n  return (\n    <Link className={isActive ? \"border-b-2 border-gray-600\" : \"\"} href={href}>\n      {children}\n    </Link>\n  );\n};\n\nexport default NavLink;\n```\n\n## Step 5: Setup routing\n\nCreate the root layout:\n\n```jsx\nimport { Poppins } from \"next/font/google\";\nimport \"./globals.css\";\n\nconst poppins = Poppins({\n  subsets: [\"latin\"],\n  weight: [\"400\", \"500\", \"600\"],\n});\n\nexport const metadata = {\n  title: \"Home | Dragon News\",\n  description: \"Journalism Without Fear or Favour\",\n};\n\nexport default function RootLayout({ children }) {\n  return (\n    <html lang=\"en\" data-theme=\"light\">\n      <body className={poppins.className}>{children}</body>\n    </html>\n  );\n}\n```\n\nCreate the main layout:\n\n```jsx\nimport Header from \"@/components/shared/Header\";\nimport NavBar from \"@/components/shared/NavBar\";\n\nconst MainLayout = ({ children }) => {\n  return (\n    <main>\n      <Header />\n      <NavBar />\n      {children}\n    </main>\n  );\n};\n\nexport default MainLayout;\n```\n\nCreate the auth layout:\n\n```jsx\nimport NavBar from \"@/components/shared/NavBar\";\n\nconst AuthLayout = ({ children }) => {\n  return (\n    <main>\n      <NavBar />\n      {children}\n    </main>\n  );\n};\n\nexport default AuthLayout;\n```\n\n## Step 6: Add data fetching\n\nCreate service helpers.\n\n`src/service/getAllCategories.js`:\n\n```js\nconst getAllCategories = async () => {\n  const res = await fetch(\n    \"https://openapi.programming-hero.com/api/news/categories\",\n  );\n  const data = await res.json();\n  return data?.data?.news_category ?? [];\n};\n\nexport default getAllCategories;\n```\n\n`src/service/getNewsByCategory.js`:\n\n```js\nconst getNewsByCategory = async (categoryId) => {\n  const res = await fetch(\n    `https://openapi.programming-hero.com/api/news/category/${categoryId}`,\n  );\n  const data = await res.json();\n  return data?.data ?? [];\n};\n\nexport default getNewsByCategory;\n```\n\n`src/service/getNewsDetails.js`:\n\n```js\nconst getNewsDetails = async (newsId) => {\n  const res = await fetch(\n    `https://openapi.programming-hero.com/api/news/${newsId}`,\n  );\n  const data = await res.json();\n  return data?.data?.[0] ?? null;\n};\n\nexport default getNewsDetails;\n```\n\nThen build the homepage:\n\n```jsx\nimport AllCategories from \"@/components/home/AllCategories\";\nimport AllNewsByCategory from \"@/components/home/AllNewsByCategory\";\nimport SocialSection from \"@/components/home/socialSection\";\nimport getAllCategories from \"@/service/getAllCategories\";\n\nexport default async function Home() {\n  const categories = await getAllCategories();\n\n  return (\n    <div className=\"max-w-7xl mx-auto grid grid-cols-4 gap-5\">\n      <div>\n        <h2 className=\"text-xl font-bold\">All Categories</h2>\n        <AllCategories categories={categories} activeCategoryId=\"01\" />\n      </div>\n      <div className=\"col-span-2\">\n        <AllNewsByCategory activeCategoryId=\"01\" />\n      </div>\n      <SocialSection />\n    </div>\n  );\n}\n```\n\nBuild the category page:\n\n```jsx\nconst CategoryPage = async ({ params }) => {\n  const { id } = await params;\n  const categories = await getAllCategories();\n\n  return (\n    <div className=\"max-w-7xl mx-auto grid grid-cols-4 gap-5\">\n      <AllCategories categories={categories} activeCategoryId={id} />\n      <AllNewsByCategory activeCategoryId={id} />\n      <SocialSection />\n    </div>\n  );\n};\n```\n\nBuild the news details page:\n\n```jsx\nimport { notFound } from \"next/navigation\";\n\nconst NewsDetailsPage = async ({ params }) => {\n  const { id } = await params;\n  const news = await getNewsDetails(id);\n\n  if (!news) {\n    notFound();\n  }\n\n  return <article>{news.title}</article>;\n};\n```\n\n## Step 7: Styling\n\nUse a consistent grid for news pages:\n\n```txt\n4 columns total\nleft sidebar: 1 column\nnews feed/details: 2 or 3 columns\nright sidebar: 1 column\n```\n\nUse reusable Tailwind patterns:\n\n```txt\nmax-w-7xl mx-auto\ngrid grid-cols-4 gap-5\nrounded-md border border-gray-200 bg-white\ntext-gray-600\n```\n\nUse DaisyUI for buttons:\n\n```jsx\n<button className=\"btn btn-neutral\">Login</button>\n```\n\nUse `<Image />` with a stable parent size:\n\n```jsx\n<div className=\"relative aspect-16/8 overflow-hidden rounded-md\">\n  <Image src={imageUrl} alt={title} fill className=\"object-cover\" />\n</div>\n```\n\n## Step 8: Final touches\n\nAdd a custom not-found page:\n\n```jsx\nimport Link from \"next/link\";\n\nconst NotFound = () => {\n  return (\n    <div className=\"max-w-7xl mx-auto my-40 text-center\">\n      <h1 className=\"text-7xl font-extrabold\">404</h1>\n      <h2 className=\"text-5xl font-bold\">Page Not found</h2>\n      <Link className=\"btn btn-neutral mt-8\" href=\"/\">\n        Back to Home\n      </Link>\n    </div>\n  );\n};\n\nexport default NotFound;\n```\n\nUpdate `next.config.mjs` so remote images work:\n\n```js\nconst nextConfig = {\n  reactCompiler: true,\n  images: {\n    remotePatterns: [\n      {\n        protocol: \"https\",\n        hostname: \"**\",\n      },\n    ],\n  },\n};\n\nexport default nextConfig;\n```\n\nRun the project:\n\n```bash\nnpm run dev\n```\n\nThen test these routes:\n\n```txt\n/\n/category/01\n/category/02\n/news/<valid-news-id>\n/about\n/career\n/login\n/register\n```\n\n# 10. Common Mistakes to Avoid\n\n## Forgetting that `params` is async\n\nIn this Next.js version, route `params` is a promise. Use:\n\n```js\nconst { id } = await params;\n```\n\nAvoid older examples that do this:\n\n```js\nconst { id } = params;\n```\n\n## Making every component a Client Component\n\nDo not add `\"use client\"` everywhere. Server Components can fetch data directly and avoid sending unnecessary JavaScript to the browser.\n\nUse Client Components only for:\n\n- React state.\n- Event handlers.\n- Browser APIs.\n- Hooks like `usePathname()`.\n\n## Putting fetch logic directly in many components\n\nAvoid repeating API URLs everywhere. Keep API calls in `src/service` so changes are easier.\n\n## Forgetting remote image configuration\n\nNext.js blocks unknown remote image hosts by default. If API images do not render, check `next.config.mjs`.\n\n## Using route groups incorrectly\n\nFolders like `(main)` and `(auth)` are invisible in URLs. Do not link to `/main/about` or `/auth/login`. Correct links are:\n\n```txt\n/about\n/login\n```\n\n## Nesting interactive elements\n\nThis project has examples like a `Link` inside a `button`. A cleaner pattern is to style the `Link` directly:\n\n```jsx\n<Link href=\"/login\" className=\"btn btn-neutral\">\n  Login\n</Link>\n```\n\n## Leaving debug logs in server code\n\n`getNewsByCategory.js` currently logs fetched data. This is useful while learning but should be removed before production.\n\n# 11. Improvements & Optimization Suggestions\n\n## Improve responsive layout\n\nThe current grid is desktop-focused:\n\n```txt\ngrid grid-cols-4\n```\n\nOn mobile, this can become cramped. A better responsive version would use:\n\n```txt\ngrid-cols-1 lg:grid-cols-4\n```\n\nand apply column spans only on larger screens.\n\n## Restrict remote image domains\n\nCurrent config allows every HTTPS hostname:\n\n```js\nhostname: \"**\"\n```\n\nFor production, restrict this to known image domains. This is safer and more intentional.\n\n## Add loading and error states\n\nApp Router supports route-level files:\n\n```txt\nloading.js\nerror.js\n```\n\nAdd these for category and details routes so users see better feedback during slow network requests or API failures.\n\n## Add API error handling\n\nThe service helpers assume `fetch()` succeeds. A stronger version would check:\n\n```js\nif (!res.ok) {\n  throw new Error(\"Failed to fetch news\");\n}\n```\n\nThen `error.js` can show a friendly fallback.\n\n## Improve semantic HTML\n\nSome buttons contain links. Prefer one interactive element:\n\n```jsx\n<Link href=\"/login\" className=\"btn btn-neutral\">\n  Login\n</Link>\n```\n\nThis improves accessibility and avoids invalid nested interactive controls.\n\n## Remove unused imports\n\nSome files import modules that are not used, such as `React` in newer React/Next files or `compareAsc` in `Header.jsx`. Removing unused imports keeps the code clean and avoids lint warnings.\n\n## Add real authentication\n\nThe login/register pages and social login buttons are placeholders. To make them functional, add an auth solution such as:\n\n- NextAuth/Auth.js\n- Firebase Auth\n- Custom backend auth\n\n## Add metadata per page\n\nThe root layout defines global metadata. News details pages could generate article-specific metadata with `generateMetadata()` so browser titles and social previews match each article.\n\n## Add static generation where useful\n\nIf the categories and news IDs are known ahead of time, you could use `generateStaticParams()` for selected pages. This can improve performance for stable content.\n\n## Use TypeScript for safer data modeling\n\nThe API response shape is currently implicit. TypeScript interfaces for `Category`, `NewsItem`, `Author`, and `Rating` would make the project easier to maintain as it grows.\n\n## Normalize file naming\n\n`socialSection.jsx` starts with a lowercase letter while other components use PascalCase filenames. Rename it to `SocialSection.jsx` for consistency.\n\n## Replace demo ticker data with live data\n\n`BreakingNews.jsx` currently reads local JSON. To keep the ticker current, fetch latest/trending news from the API or create a dedicated service helper.\n";

const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const inlinePattern = /(\*\*[^*]+\*\*|`[^`]+`)/g;

function renderInline(text) {
  return text.split(inlinePattern).filter(Boolean).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }

    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={index} className="rounded bg-slate-100 px-1.5 py-0.5 text-[0.92em] text-slate-900">
          {part.slice(1, -1)}
        </code>
      );
    }

    return part;
  });
}

function parseMarkdown(source) {
  const lines = source.split("\n");
  const blocks = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];

    if (!line.trim()) {
      index += 1;
      continue;
    }

    const codeFence = line.match(/^```(.*)$/);
    if (codeFence) {
      const language = codeFence[1].trim() || "text";
      const code = [];
      index += 1;

      while (index < lines.length && !lines[index].startsWith("```")) {
        code.push(lines[index]);
        index += 1;
      }

      blocks.push({ type: "code", language, value: code.join("\n") });
      index += 1;
      continue;
    }

    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      const text = heading[2].trim();
      blocks.push({
        type: "heading",
        level: heading[1].length,
        text,
        id: slugify(text),
      });
      index += 1;
      continue;
    }

    const unordered = line.match(/^-\s+(.+)$/);
    if (unordered) {
      const items = [];
      while (index < lines.length) {
        const item = lines[index].match(/^-\s+(.+)$/);
        if (!item) break;
        items.push(item[1]);
        index += 1;
      }
      blocks.push({ type: "list", ordered: false, items });
      continue;
    }

    const ordered = line.match(/^\d+\.\s+(.+)$/);
    if (ordered) {
      const items = [];
      while (index < lines.length) {
        const item = lines[index].match(/^\d+\.\s+(.+)$/);
        if (!item) break;
        items.push(item[1]);
        index += 1;
      }
      blocks.push({ type: "list", ordered: true, items });
      continue;
    }

    const paragraph = [line.trim()];
    index += 1;

    while (
      index < lines.length &&
      lines[index].trim() &&
      !lines[index].startsWith("```") &&
      !/^(#{1,4})\s+/.test(lines[index]) &&
      !/^-\s+/.test(lines[index]) &&
      !/^\d+\.\s+/.test(lines[index])
    ) {
      paragraph.push(lines[index].trim());
      index += 1;
    }

    blocks.push({ type: "paragraph", value: paragraph.join(" ") });
  }

  return blocks;
}

const blocks = parseMarkdown(markdown);
const toc = blocks.filter((block) => block.type === "heading" && block.level === 1);

function MarkdownContent() {
  return blocks.map((block, index) => {
    if (block.type === "heading") {
      const HeadingTag = `h${Math.min(block.level + 1, 6)}`;
      const className =
        block.level === 1
          ? "mt-14 scroll-mt-24 border-t border-slate-200 pt-10 text-3xl font-extrabold text-slate-950 first:mt-0 first:border-t-0 first:pt-0"
          : block.level === 2
            ? "mt-9 scroll-mt-24 text-2xl font-bold text-slate-900"
            : "mt-7 scroll-mt-24 text-xl font-semibold text-slate-900";

      return (
        <HeadingTag key={index} id={block.id} className={className}>
          {renderInline(block.text)}
        </HeadingTag>
      );
    }

    if (block.type === "paragraph") {
      return (
        <p key={index} className="mt-4 leading-7 text-slate-700">
          {renderInline(block.value)}
        </p>
      );
    }

    if (block.type === "list") {
      const ListTag = block.ordered ? "ol" : "ul";
      return (
        <ListTag
          key={index}
          className={`mt-4 space-y-2 pl-6 leading-7 text-slate-700 ${
            block.ordered ? "list-decimal" : "list-disc"
          }`}
        >
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderInline(item)}</li>
          ))}
        </ListTag>
      );
    }

    return (
      <div key={index} className="mt-5 overflow-hidden rounded-lg border border-slate-800 bg-slate-950 shadow-sm">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
          <span>{block.language}</span>
        </div>
        <pre className="overflow-x-auto p-4 text-sm leading-6 text-slate-100">
          <code>{block.value}</code>
        </pre>
      </div>
    );
  });
}

export const metadata = {
  title: "Dragon News Documentation",
  description: "Architecture and rebuild guide for the Dragon News Next.js project.",
};

export default function DragonNewsDocPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-12 lg:py-16">
          <p className="text-sm font-semibold uppercase tracking-wide text-red-600">Next.js App Router Guide</p>
          <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <h1 className="text-4xl font-extrabold tracking-tight text-slate-950 lg:text-5xl">
                Dragon News Documentation
              </h1>
              <p className="mt-5 text-lg leading-8 text-slate-600">
                A converted version of the project Markdown guide covering architecture, routing, components, data flow, styling, rebuild steps, mistakes, and optimization ideas.
              </p>
            </div>
            <Link href="/" className="btn btn-neutral w-fit">
              Back to Home
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <nav className="sticky top-6 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">Contents</h2>
            <ol className="mt-4 space-y-2 text-sm">
              {toc.map((item) => (
                <li key={item.id}>
                  <a className="block rounded-md px-3 py-2 text-slate-700 hover:bg-red-50 hover:text-red-700" href={`#${item.id}`}>
                    {item.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <article className="rounded-lg border border-slate-200 bg-white px-5 py-8 shadow-sm sm:px-8 lg:px-10">
          <MarkdownContent />
        </article>
      </div>
    </div>
  );
}
