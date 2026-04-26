import { Geist, Noto_Sans_Bengali } from "next/font/google";

const geist = Geist({
  subsets: ["latin"],
});

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
});

const sections = [
  {
    id: "mental-model",
    title: "1. Mental Model",
    body: [
      "Next.js App Router-এ `page.jsx` আর `layout.js` by default `Server Component` হয়। তাই normally page load-এর জন্য `useEffect` দিয়ে fetch start করতে হয় না।",
      "Easy rule: data যদি page render-এর আগেই লাগে, তাহলে server side থেকে fetch করো। Data যদি browser interaction-এর পরে লাগে, তাহলে client-side pattern use করো।",
      "Real project-এ confusion কমানোর best way হলো: আগে বুঝো data shared নাকি user-specific, fresh দরকার নাকি cached হলেও চলবে।",
    ],
    guide: [
      "Server-first ভাবনা নিয়ে start করো।",
      "Client fetch শুধু তখন use করো যখন browser event, filter, live update, বা local state related কাজ থাকে।",
      "Helper function use করলে repeated fetch logic clean থাকে।",
    ],
    visual: {
      title: "এটা কীভাবে কাজ করে",
      items: [
        {
          heading: "Server",
          text: "Page render-এর আগে data এনে HTML ready করে",
        },
        {
          heading: "Client",
          text: "Page load হওয়ার পরে browser data fetch করে",
        },
        {
          heading: "Decision",
          text: "Fresh data নাকি interactive data, এই question দিয়ে pattern choose করো",
        },
      ],
    },
  },
  {
    id: "rendering",
    title: "2. SSR, SSG, ISR",
    body: [
      "এই ৩টা term Next.js-এ অনেক important। Banglay বললে: request time-এ render হলে SSR, build time-এ pre-generate হলে SSG, আর static page পরে refresh হলে ISR।",
      'Project-এ `cache: "no-store"` দিলে mostly SSR-style behavior পাবে। `cache: "force-cache"` দিলে SSG-like cached behavior পাবে। `revalidate` use করলে ISR-style behavior পাবে।',
    ],
    files: [
      {
        path: "src/Service/getBooks.js",
        code: `const getBooks = async () => {
  const res = await fetch("http://localhost:5001/books", {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch books");
  }

  return res.json();
};

export default getBooks;`,
      },
      {
        path: "src/Service/getProducts.js",
        code: `const getProducts = async () => {
  const res = await fetch("http://localhost:5001/products", {
    cache: "force-cache",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch products");
  }

  return res.json();
};

export default getProducts;`,
      },
      {
        path: "src/app/books/[bookid]/page.jsx",
        code: `export const revalidate = 60;

export const generateStaticParams = async () => {
  const res = await fetch("http://localhost:5001/books");
  const books = await res.json();

  return books.map((book) => ({
    bookid: String(book.id),
  }));
};`,
      },
    ],
    guide: [
      "Fresh per-request data হলে SSR-style।",
      "Shared static-ish data হলে SSG-style।",
      "Static + auto refresh দরকার হলে ISR use করো।",
    ],
    visual: {
      title: "Quick visual",
      items: [
        {
          heading: "SSR",
          text: "Request -> fresh fetch -> render -> response",
        },
        {
          heading: "SSG",
          text: "Build time-এ page ready -> সবাই same static page পায়",
        },
        {
          heading: "ISR",
          text: "Static page -> কিছু time পরে background refresh",
        },
      ],
    },
  },
  {
    id: "local-json",
    title: "3. Local JSON Data",
    body: [
      "তোমার project-এ `tasks.json` দিয়ে local data use হচ্ছে। এটা খুব useful যখন backend ছাড়া same data-flow practice করতে চাও।",
      "Important part হলো: JSON file যদি object-এর ভিতরে array রাখে, তাহলে helper function থেকে ওই exact array-টাই return করতে হবে।",
    ],
    files: [
      {
        path: "src/lib/tasks.js",
        code: `import tasksData from "../data/tasks.json";

export const getTasks = async () => {
  return tasksData.tasks;
};`,
      },
      {
        path: "src/app/tasks/page.jsx",
        code: `import { getTasks } from "@/lib/tasks";

const TasksPage = async () => {
  const tasks = await getTasks();

  return <p>Total tasks: {tasks.length}</p>;
};

export default TasksPage;`,
      },
    ],
    guide: [
      "Demo, practice, assignment, local seed data-এর জন্য use করো।",
      "JSON directly সব page-এ import না করে helper file use করো।",
      "Data shape ভুল হলে `undefined` error আসতে পারে।",
    ],
    visual: {
      title: "Flow",
      items: [
        { heading: "Data file", text: "`tasks.json` raw data store করে" },
        { heading: "Helper", text: "`getTasks()` right shape return করে" },
        { heading: "Page", text: "Page helper থেকে data নিয়ে render করে" },
      ],
    },
  },
  {
    id: "forms",
    title: "4. Form Creation",
    body: [
      "`Server Action` বুঝার আগে form বুঝা দরকার। Form-এ সব input-এর `name` থাকতে হবে, কারণ server side-এ `FormData` এই name দিয়েই value read করে।",
      "Tasks create form বানাতে গেলে title, description, status, priority, dueDate, assignee, tags - এই fieldগুলো meaningful ভাবে নিতে হবে।",
    ],
    files: [
      {
        path: "src/components/TaskCreateForm.jsx",
        code: `const TaskCreateForm = ({ createTaskAction }) => {
  return (
    <form action={createTaskAction} className="space-y-4">
      <input name="title" placeholder="Task title" required />
      <textarea name="description" placeholder="Task description" required />

      <select name="status" defaultValue="todo">
        <option value="todo">To Do</option>
        <option value="in-progress">In Progress</option>
        <option value="review">Review</option>
        <option value="completed">Completed</option>
      </select>

      <input type="date" name="dueDate" required />
      <input name="assignee" required />
      <input name="tags" placeholder="ui, nextjs, api" required />

      <button type="submit">Create Task</button>
    </form>
  );
};

export default TaskCreateForm;`,
      },
    ],
    guide: [
      "Input name-গুলো save করতে চাওয়া data field-এর সাথে match করো।",
      'Simple validation-এর জন্য `required`, `type="date"`, `select` use করো।',
      "Form component-এ input collect করো, mutation logic আলাদা file-এ রাখো।",
    ],
    visual: {
      title: "Flow",
      items: [
        { heading: "User input", text: "User form fill up করে" },
        {
          heading: "FormData",
          text: "Submit হলে field name অনুযায়ী data পাঠায়",
        },
        {
          heading: "Server read",
          text: "Action `formData.get()` দিয়ে value নেয়",
        },
      ],
    },
  },
  {
    id: "server-actions",
    title: "5. Server Action",
    body: [
      "`Server Action` হলো একটা async server function, যেটাকে form-এর `action`-এ directly use করা যায়। মানে আলাদা REST endpoint manually বানানো ছাড়াও form submit handle করতে পারো।",
      "তোমার tasks example-এ `tasks.json` read করে new task add করা, file write back করা, তারপর `/tasks` page revalidate করা - এটা `Server Action`-এর perfect beginner example।",
      "Note: real production app-এ normally JSON file না, database use করবে।",
    ],
    files: [
      {
        path: "src/app/tasks/actions.js",
        code: `"use server";

import { revalidatePath } from "next/cache";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export const createTask = async (formData) => {
  const filePath = path.join(process.cwd(), "src/data/tasks.json");
  const fileContents = await readFile(filePath, "utf-8");
  const tasksData = JSON.parse(fileContents);

  const newTask = {
    id: String(Date.now()),
    title: formData.get("title"),
    description: formData.get("description"),
    status: formData.get("status"),
    priority: formData.get("priority"),
    dueDate: formData.get("dueDate"),
    assignee: formData.get("assignee"),
    tags: String(formData.get("tags")).split(",").map((tag) => tag.trim()).filter(Boolean),
  };

  tasksData.tasks.push(newTask);
  await writeFile(filePath, JSON.stringify(tasksData, null, 2));
  revalidatePath("/tasks");
};`,
      },
    ],
    guide: [
      "User যদি data change করে, তখন `Server Action` use করো।",
      '`"use server"` দিতে ভুলো না।',
      "Mutation-এর পর `revalidatePath()` use করলে updated data দেখাবে।",
    ],
    visual: {
      title: "Flow",
      items: [
        { heading: "Submit", text: "Form data server-এ যায়" },
        { heading: "Mutate", text: "Server JSON/database update করে" },
        { heading: "Refresh", text: "Route revalidate হয়, UI update হয়" },
      ],
    },
  },
  {
    id: "validation",
    title: "6. Validation + Feedback",
    body: [
      "Form create করলেই কাজ শেষ না। User-কে বলে দিতে হবে input ঠিক আছে কিনা, submit হচ্ছে কিনা, success হলো কিনা।",
      "`useActionState` use করে client side-এ server action result read করতে পারো। এটা beginner-দের জন্য খুব useful, কারণ error/success UI দেখানো easy হয়ে যায়।",
    ],
    files: [
      {
        path: "src/app/tasks/actions.js",
        code: `"use server";

export const createTask = async (prevState, formData) => {
  const title = String(formData.get("title") || "").trim();

  if (!title) {
    return { message: "Title is required" };
  }

  return { message: "Task created successfully" };
};`,
      },
      {
        path: "src/components/TaskCreateForm.jsx",
        code: `"use client";

import { useActionState } from "react";
import { createTask } from "@/app/tasks/actions";

const initialState = { message: "" };

const TaskCreateForm = () => {
  const [state, formAction, pending] = useActionState(createTask, initialState);

  return (
    <form action={formAction}>
      <input name="title" required />
      <button disabled={pending}>
        {pending ? "Saving..." : "Create Task"}
      </button>
      <p aria-live="polite">{state?.message}</p>
    </form>
  );
};

export default TaskCreateForm;`,
      },
    ],
    guide: [
      "Client validation + server validation দুইটা মিলে best UX দেয়।",
      "Pending state দেখালে user বুঝতে পারে request চলছে।",
      "Error message clear হলে debugging-ও easy হয়।",
    ],
    visual: {
      title: "Flow",
      items: [
        { heading: "Submit", text: "User form submit করে" },
        { heading: "Check", text: "Server data validate করে" },
        { heading: "Feedback", text: "UI success বা error message দেখায়" },
      ],
    },
  },
  {
    id: "dynamic-routes",
    title: "7. Dynamic Routes + generateStaticParams",
    body: [
      "Detail page যেমন `/books/1`, `/books/2` - এই pattern-এর জন্য dynamic route লাগে।",
      "`generateStaticParams()` return করবে object array, আর key-টা folder name-এর সাথে match করতে হবে। `[bookid]` হলে key-ও `bookid` হবে।",
    ],
    files: [
      {
        path: "src/app/books/[bookid]/page.jsx",
        code: `export const generateStaticParams = async () => {
  const res = await fetch("http://localhost:5001/books");
  const books = await res.json();

  return books.map((book) => ({
    bookid: String(book.id),
  }));
};

const BookDetails = async ({ params }) => {
  const { bookid } = await params;
  const res = await fetch(\`http://localhost:5001/books/\${bookid}\`);
  const book = await res.json();

  return <h1>{book.title}</h1>;
};

export default BookDetails;`,
      },
    ],
    guide: [
      "Product details, blog post, book details - এই type page-এ use করো।",
      "Folder name আর returned param key same রাখতে হবে।",
      "List fetch + single item fetch - দুই step-এ ভাবো।",
    ],
    visual: {
      title: "Flow",
      items: [
        {
          heading: "Params build",
          text: "Next known IDs দিয়ে route list তৈরি করে",
        },
        { heading: "Visit route", text: "User `/books/3`-এ যায়" },
        { heading: "Single fetch", text: "Page শুধু ওই book-টা fetch করে" },
      ],
    },
  },
  {
    id: "fetch-options",
    title: "8. fetch Cache Options",
    body: [
      '`cache: "no-store"` মানে fresh data চাই। `cache: "force-cache"` মানে cached/static behavior accept করা হচ্ছে।',
      "`App Router`-এ এটা অনেক practical concept, কারণ এখানেই often SSR vs SSG behavior-এর difference ধরা পড়ে।",
    ],
    files: [
      {
        path: "src/Service/getBooks.js",
        code: `const getBooks = async () => {
  const res = await fetch("http://localhost:5001/books", {
    cache: "no-store",
  });

  return res.json();
};`,
      },
      {
        path: "src/Service/getProducts.js",
        code: `const getProducts = async () => {
  const res = await fetch("http://localhost:5001/products", {
    cache: "force-cache",
  });

  return res.json();
};`,
      },
    ],
    guide: [
      "Highly fresh data হলে `no-store`।",
      "Slow changing shared data হলে `force-cache`।",
      "এটা choose করার আগে নিজেকে জিজ্ঞেস করো: next request-এ fresh data mandatory নাকি optional?",
    ],
    visual: {
      title: "Flow",
      items: [
        { heading: "no-store", text: "প্রতেক request-এ আবার fetch" },
        { heading: "force-cache", text: "আগে cache থাকলে সেটা reuse" },
      ],
    },
  },
  {
    id: "server-fetch",
    title: "9. Direct Server Fetch",
    body: [
      "এটা সবচেয়ে common pattern। `page.jsx`-কে async করে, `fetch()` করে, তারপর render করে দাও।",
      "One page + one data source হলে এটা দিয়ে start করা best।",
    ],
    files: [
      {
        path: "src/app/posts/page.jsx",
        code: `const PostsPage = async () => {
  const res = await fetch("https://jsonplaceholder.typicode.com/posts");

  if (!res.ok) {
    throw new Error("Failed to load posts");
  }

  const posts = await res.json();

  return <h1>Posts: {posts.length}</h1>;
};

export default PostsPage;`,
      },
    ],
    guide: [
      "Simple route হলে এখানেই start করো।",
      "Always `res.ok` check করো।",
      "Data parse করে render করো।",
    ],
  },
  {
    id: "shared-helper",
    title: "10. Shared Helper / Service",
    body: [
      "Same API logic যদি অনেক জায়গায় লাগে, helper file-এ নিয়ে যাও।",
      "এটা `Context API` না। এটা reusable fetch helper pattern।",
    ],
    files: [
      {
        path: "src/Service/getIssues.js",
        code: `const getIssues = async () => {
  const res = await fetch("https://phi-lab-server.vercel.app/api/v1/lab/issues");

  if (!res.ok) {
    throw new Error("Failed to fetch issues");
  }

  return res.json();
};

export default getIssues;`,
      },
    ],
    guide: [
      "Multiple page-এ same API logic হলে use করো।",
      "Page file clean থাকে।",
      "Testing ও debugging easy হয়।",
    ],
  },
  {
    id: "parallel",
    title: "11. Parallel Fetch",
    body: [
      "দুইটা independent request থাকলে sequential await না করে `Promise.all()` use করো।",
      "এটা total waiting time কমায়।",
    ],
    files: [
      {
        path: "src/app/data-fetch-summary/page.jsx",
        code: `const [posts, issues] = await Promise.all([
  getPosts(),
  getIssues(),
]);`,
      },
    ],
    guide: [
      "Request যদি একটার result-এর উপর আরেকটা depend না করে, parallel করো।",
      "Performance better হয়।",
    ],
  },
  {
    id: "loading-suspense",
    title: "12. loading.jsx + Suspense",
    body: [
      "Whole route loading state লাগলে `loading.jsx` use করো।",
      "Page-এর শুধু একটা section slow হলে `Suspense` use করো।",
    ],
    files: [
      {
        path: "src/app/issues/loading.jsx",
        code: `const Loading = () => {
  return <p>Loading issues...</p>;
};

export default Loading;`,
      },
      {
        path: "src/app/issues/page.jsx",
        code: `import { Suspense } from "react";

<Suspense fallback={<p>Loading issue list...</p>}>
  <IssuesList />
</Suspense>`,
      },
    ],
    guide: [
      "Whole route wait করলে `loading.jsx`।",
      "Partial wait হলে `Suspense`।",
      "User experience noticeably better হয়।",
    ],
  },
  {
    id: "client-fetch",
    title: "13. Client Fetching",
    body: [
      "Browser interaction-এর পরে data লাগলে `useEffect` বা `SWR` use করতে পারো।",
      "`useEffect` basic। `SWR` caching + revalidation friendly।",
    ],
    files: [
      {
        path: "src/components/ClientIssues.jsx",
        code: `"use client";

useEffect(() => {
  loadIssues();
}, []);`,
      },
      {
        path: "src/components/IssuesWithSWR.jsx",
        code: `"use client";

const { data, error, isLoading } = useSWR(url, fetcher);`,
      },
    ],
    guide: [
      "Browser controlled request হলে use করো।",
      "SEO-first route data হলে server fetch বেশি ভালো।",
      "Frequently refreshed UI হলে `SWR` ভালো choice।",
    ],
  },
  {
    id: "route-handler",
    title: "14. Route Handler",
    body: [
      "External API directly browser থেকে hit না করে যদি নিজের app-এর `/api/...` route দিয়ে করতে চাও, তাহলে `Route Handler` use করো।",
      "এটা backend-for-frontend layer-এর মতো কাজ করে।",
    ],
    files: [
      {
        path: "src/app/api/issues/route.js",
        code: `export const GET = async () => {
  const res = await fetch("https://phi-lab-server.vercel.app/api/v1/lab/issues");
  const data = await res.json();
  return Response.json(data);
};`,
      },
    ],
    guide: [
      "Auth, secret, response reshape, multiple API combine করতে হলে use করো।",
      "UI clean থাকে।",
    ],
  },
  {
    id: "caching-context",
    title: "15. Caching + Context API",
    body: [
      "Caching আর `Context` same জিনিস না। `Caching` data reuse করে। `Context` shared client state manage করে।",
      "`use cache` future-friendly concept। `Context` use করো যখন multiple client component এক state share করবে।",
    ],
    files: [
      {
        path: "src/lib/getPosts.js",
        code: `import { cacheLife } from "next/cache";

export const getPosts = async () => {
  "use cache";
  cacheLife("hours");
};`,
      },
      {
        path: "src/context/TaskFilterContext.jsx",
        code: `"use client";

const TaskFilterProvider = ({ children }) => {
  const [statusFilter, setStatusFilter] = useState("all");
  return (
    <TaskFilterContext.Provider value={{ statusFilter, setStatusFilter }}>
      {children}
    </TaskFilterContext.Provider>
  );
};`,
      },
    ],
    guide: [
      "Cached data = reused fetch result।",
      "Context = shared client state।",
      "Confuse হলে মনে রাখো: fetching আর state sharing এক জিনিস না।",
    ],
  },
  {
    id: "mistakes",
    title: "16. Common Mistakes",
    body: [
      "`page.jsx`-এর নাম ভুল রাখা।",
      "Async helper call করে await না করা।",
      "Wrong data shape return করা, like object-এর জায়গায় array expect করা।",
      "Dynamic params-এ wrong key use করা।",
      "Form field-এ `name` না দেওয়া।",
      "React `key`-কে normal prop মনে করা।",
    ],
    guide: [
      "Error হলে first data shape check করো।",
      "তারপর route file naming check করো।",
      "তারপর prop naming আর param naming check করো।",
    ],
  },
  {
    id: "decision",
    title: "17. Quick Decision Guide",
    body: [
      "এক page এক data source? direct server fetch।",
      "Same API অনেক page-এ? shared helper।",
      "Local practice data? local JSON helper।",
      "Detail page? dynamic route + params।",
      "User form submit করে data save করবে? form + server action + validation।",
      "Whole route slow? `loading.jsx`।",
      "Partial slow? `Suspense`।",
      "Browser interaction-এর পর request? `useEffect` / `SWR`।",
      "External API-কে app-এর পিছনে লুকিয়ে রাখতে চাও? `Route Handler`।",
    ],
  },
];

const CodeBlock = ({ code, path }) => {
  const lines = code.split("\n");

  return (
    <div
      className="overflow-hidden rounded-2xl border shadow-sm"
      style={{ borderColor: "#3e4451" }}
    >
      <div
        className="border-b px-5 py-3 text-sm font-medium"
        style={{
          backgroundColor: "#21252b",
          borderColor: "#3e4451",
          color: "#98c379",
        }}
      >
        {path}
      </div>
      <pre
        className="overflow-x-auto px-5 py-4 text-[15px] leading-7"
        style={{ backgroundColor: "#282c34" }}
      >
        <code>
          {lines.map((line, index) => {
            const trimmed = line.trim();
            const isComment =
              trimmed.startsWith("//") ||
              trimmed.startsWith("/*") ||
              trimmed.startsWith("*") ||
              trimmed.startsWith("*/") ||
              trimmed.startsWith("{/*");

            return (
              <span
                key={`${line}-${index}`}
                className="block whitespace-pre"
                style={{ color: isComment ? "#abb2bf" : "#ffffff" }}
              >
                {line || " "}
              </span>
            );
          })}
        </code>
      </pre>
    </div>
  );
};

const VisualGuide = ({ visual }) => {
  return (
    <div className="space-y-3 rounded-2xl border border-base-300 bg-[linear-gradient(180deg,#fffaf0_0%,#f8fbff_100%)] p-5">
      <h3 className="text-lg font-semibold">{visual.title}</h3>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {visual.items.map((item) => (
          <div
            key={`${item.heading}-${item.text}`}
            className="rounded-2xl border border-base-300 bg-white/80 p-4 shadow-sm"
          >
            <p
              className={`text-sm font-semibold uppercase tracking-wide text-primary ${geist.className}`}
            >
              {item.heading}
            </p>
            <p
              className={`mt-2 text-sm leading-6 text-base-content/75 ${notoSansBengali.className}`}
            >
              {item.text}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

const Section = ({ id, title, body, files, guide, visual }) => {
  return (
    <section
      id={id}
      className="scroll-mt-24 space-y-4 rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm"
    >
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">{title}</h2>
        {body.map((item) => (
          <p
            key={item}
            className={`leading-7 text-base-content/80 ${notoSansBengali.className}`}
          >
            {item}
          </p>
        ))}
      </div>

      {files
        ? files.map((file) => (
            <CodeBlock key={file.path} path={file.path} code={file.code} />
          ))
        : null}

      {visual ? <VisualGuide visual={visual} /> : null}

      {guide ? (
        <div className="space-y-2">
          <h3 className="text-lg font-semibold">Implementation Guide</h3>
          <ul className="space-y-2">
            {guide.map((item) => (
              <li
                key={item}
                className={`rounded-xl bg-base-200 px-4 py-3 text-sm leading-6 ${notoSansBengali.className}`}
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
};

const DocumentationBanglaPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-base-200 via-base-100 to-base-100">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 lg:px-8">
        <section className="space-y-6 rounded-3xl border border-base-300 bg-base-100 p-8 shadow-sm">
          <div className="space-y-4">
            <p
              className={`text-sm font-semibold uppercase tracking-[0.3em] text-primary ${geist.className}`}
            >
              Next.js Documentation Bangla
            </p>
            <h1
              className={`text-4xl font-black leading-tight lg:text-5xl ${geist.className}`}
            >
              Bangla + English mix e Data Fetching, Forms, Server Actions guide
            </h1>
            <p
              className={`max-w-3xl text-base leading-7 text-base-content/80 ${notoSansBengali.className}`}
            >
              এই page-টা fully beginner-friendly quick reference হিসেবে বানানো।
              Main goal হলো real project-এ কাজ করতে করতে যেন তুমি quickly বুঝতে
              পারো কোন concept কোথায় use করতে হবে, কেন use করতে হবে, আর এটা
              কীভাবে কাজ করে।
            </p>
          </div>

          <div className="rounded-2xl bg-base-200 p-5">
            <h2 className={`text-lg font-semibold ${geist.className}`}>
              Best Start Rule
            </h2>
            <p
              className={`mt-2 leading-7 text-base-content/80 ${notoSansBengali.className}`}
            >
              প্রথমে server side fetch বুঝো। তারপর local JSON, dynamic routes,
              forms, server actions, validation, loading UI, and finally
              client-side patterns বুঝো।
            </p>
          </div>

          <div className="rounded-2xl border border-base-300 bg-[linear-gradient(180deg,#fffaf0_0%,#f8fbff_100%)] p-5">
            <h2 className={`text-lg font-semibold ${geist.className}`}>
              Learning Flow
            </h2>
            <ol
              className={`mt-3 space-y-2 text-sm leading-6 text-base-content/80 ${notoSansBengali.className}`}
            >
              <li>1. Mental model বুঝো</li>
              <li>2. SSR / SSG / ISR বুঝো</li>
              <li>3. Direct fetch, local JSON, helper pattern বুঝো</li>
              <li>4. Dynamic route বুঝো</li>
              <li>5. Form creation → Server Action → Validation flow বুঝো</li>
              <li>6. Loading, Suspense, client fetching, Route Handler বুঝো</li>
              <li>
                7. Finally caching and Context API কোথায় fit করে সেটা বুঝো
              </li>
            </ol>
          </div>
        </section>

        <section className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm">
          <h2 className={`text-2xl font-bold ${geist.className}`}>
            Quick Navigation
          </h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className={`rounded-full border border-base-300 px-4 py-2 text-sm font-medium transition hover:border-primary hover:text-primary ${geist.className}`}
              >
                {section.title}
              </a>
            ))}
          </div>
        </section>

        <div className="space-y-6">
          {sections.map((section) => (
            <Section key={section.id} {...section} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default DocumentationBanglaPage;
