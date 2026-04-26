const sections = [
  {
    id: "mental-model",
    title: "1. Mental Model First",
    body: [
      "In the App Router, pages and layouts are Server Components by default. That means you can fetch data directly inside page.jsx without useEffect.",
      "If the same fetch logic is needed in multiple routes, move the fetching function into a shared helper such as src/Service/getIssues.js or, even better in many projects, src/lib/getIssues.js.",
      "Use client-side fetching only when the data depends on user interaction, browser state, or frequent live updates after the page has already loaded.",
    ],
  },
  {
    id: "ssr-ssg-isr",
    title: "2. Core Concepts: SSR, SSG, and ISR",
    body: [
      "These three terms are still very important in Next.js, but in the App Router they are better understood through rendering behavior: request-time rendering, build-time prerendering, and revalidation.",
      "SSR means Server-Side Rendering: the server generates fresh HTML for the request. In App Router terms, this usually means the route is rendered dynamically at request time.",
      "SSG means Static Site Generation: the page is generated ahead of time and served as static content. In App Router terms, this is usually called prerendering or static rendering.",
      "ISR means Incremental Static Regeneration: the page starts as static, but Next.js can refresh it later without rebuilding the whole app.",
      "A practical beginner rule is this: if data must be fresh per request, think SSR; if the page can be reused for many users, think SSG; if the page should stay fast but also update over time, think ISR.",
    ],
    files: [
      {
        path: "src/Service/getBooks.js",
        code: `// SSR-style behavior through fresh request-time fetching
const getBooks = async () => {
  // This fetch happens when the request comes in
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
        code: `// SSG-style behavior through cached/static-friendly fetching
const getProducts = async () => {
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
        code: `// ISR-style example in App Router
export const revalidate = 60;

export const generateStaticParams = async () => {
  const res = await fetch("http://localhost:5001/books");
  const books = await res.json();

  // Prebuild known book detail routes
  return books.map((book) => ({
    bookid: String(book.id),
  }));
};

const BookDetailsPage = async ({ params }) => {
  const { bookid } = await params;
  const res = await fetch(\`http://localhost:5001/books/\${bookid}\`);

  if (!res.ok) {
    throw new Error("Failed to fetch book");
  }

  const book = await res.json();

  return (
    <div>
      <h1>{book.title}</h1>
      <p>{book.description}</p>
    </div>
  );
};

export default BookDetailsPage;`,
      },
    ],
    guide: [
      "Use SSR when every request may need fresh data, such as dashboards, user-specific pages, or rapidly changing content.",
      "Use SSG when many users can share the same page output, such as marketing pages, product lists, blog indexes, or documentation.",
      "Use ISR when static speed is ideal but the content should refresh periodically, such as product catalogs, blogs, or book detail pages.",
      "In App Router, do not think only in old terms. Also think in terms of static, dynamic, cached, streamed, and revalidated rendering.",
      "A good mental shortcut is: SSR = request time, SSG = build time, ISR = static plus timed refresh.",
    ],
    visual: {
      title: "How this works visually",
      items: [
        {
          heading: "SSR",
          text: "Browser request -> server fetches fresh data -> server renders HTML -> browser receives up-to-date page",
        },
        {
          heading: "SSG",
          text: "Build time -> page is generated once -> static file is served to many users very fast",
        },
        {
          heading: "ISR",
          text: "Build time -> static page is served -> after revalidate time Next refreshes it in the background",
        },
      ],
    },
  },
  {
    id: "local-json",
    title: "3. Pattern: Load Data from a Local JSON File",
    body: [
      "Your project already uses this pattern in the tasks feature. Instead of calling an external API, the data is imported from a local JSON file and returned from a helper.",
      "This is useful for mock data, demos, assignments, static datasets, or cases where you want to practice the same data flow without needing a backend.",
      "The important detail is that your JSON file may contain an object with a nested array, so your helper should return the exact shape your page expects.",
    ],
    files: [
      {
        path: "src/data/tasks.json",
        code: `{
  "tasks": [
    {
      "id": "1",
      "title": "Set up Next.js boilerplate"
    }
  ]
}`,
      },
      {
        path: "src/lib/tasks.js",
        code: `import tasksData from "../data/tasks.json";

export const getTasks = async () => {
  // Return the array, not the whole JSON object
  return tasksData.tasks;
};`,
      },
      {
        path: "src/app/tasks/page.jsx",
        code: `import { getTasks } from "@/lib/tasks";

const TasksPage = async () => {
  const tasks = await getTasks();

  return (
    <div>
      <h1>Task Board</h1>
      <p>Total tasks: {tasks.length}</p>
    </div>
  );
};

export default TasksPage;`,
      },
    ],
    guide: [
      "Use this when your data is local to the project and does not need a real API.",
      "Use this for demos, seeded content, local mock data, and learning exercises.",
      "Import the JSON in a helper file, not directly in every page.",
      "Return the right data shape, for example `tasksData.tasks` instead of the full object.",
      "Keep the page code the same as API-driven pages so you can swap the data source later if needed.",
    ],
    visual: {
      title: "How this works visually",
      items: [
        {
          heading: "1. Local file",
          text: "`tasks.json` stores the raw task data inside the project",
        },
        {
          heading: "2. Helper",
          text: "`getTasks()` imports that file and returns the `tasks` array",
        },
        {
          heading: "3. Page",
          text: "`tasks/page.jsx` awaits the helper and maps over the array just like normal fetched data",
        },
      ],
    },
  },
  {
    id: "form-creation",
    title: "4. Pattern: Creating Forms for Data Input",
    body: [
      "Before a Server Action can update data, you need a form that collects the input properly.",
      "In Next.js App Router, the most important rule is simple: every input needs a `name` attribute, because the submitted values are read from `FormData` on the server.",
      "Since your tasks data already has fields like `title`, `description`, `status`, `priority`, `dueDate`, `assignee`, and `tags`, the form should collect those exact values in a shape that is easy for the server action to process.",
      "This section focuses on building the form itself. The actual mutation logic comes in the next section.",
    ],
    files: [
      {
        path: "src/components/TaskCreateForm.jsx",
        code: `const TaskCreateForm = ({ createTaskAction }) => {
  return (
    <form action={createTaskAction} className="space-y-4">
      {/* Text fields */}
      <input name="title" placeholder="Task title" required />
      <textarea name="description" placeholder="Task description" required />

      {/* Select fields */}
      <select name="status" defaultValue="todo">
        <option value="todo">To Do</option>
        <option value="in-progress">In Progress</option>
        <option value="review">Review</option>
        <option value="completed">Completed</option>
      </select>

      <select name="priority" defaultValue="medium">
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
        <option value="urgent">Urgent</option>
      </select>

      {/* Date and person fields */}
      <input type="date" name="dueDate" required />
      <input name="assignee" placeholder="Assignee name" required />

      {/* Comma-separated tags are easy to parse later */}
      <input
        name="tags"
        placeholder="analytics, nextjs, ui"
        required
      />

      <button type="submit">Create Task</button>
    </form>
  );
};

export default TaskCreateForm;`,
      },
      {
        path: "src/app/tasks/page.jsx",
        code: `import TaskCreateForm from "@/components/TaskCreateForm";
import { createTask } from "./actions";
import { getTasks } from "@/lib/tasks";

const TasksPage = async () => {
  const tasks = await getTasks();

  return (
    <div>
      <TaskCreateForm createTaskAction={createTask} />
      <p>Total tasks: {tasks.length}</p>
    </div>
  );
};

export default TasksPage;`,
      },
    ],
    guide: [
      "Use a form when users need to send data back to the server, such as creating tasks, updating products, or submitting feedback.",
      "Make the form fields match the shape of the data you want to save.",
      "Always add `name` attributes, because Server Actions read submitted values from `FormData` by field name.",
      'Use simple HTML validation like `required`, `type="date"`, and `select` options to make the input cleaner before submission.',
      "Keep the form component focused on collecting input. Let the Server Action handle the actual write logic.",
    ],
    visual: {
      title: "How this works visually",
      items: [
        {
          heading: "1. User input",
          text: "The user fills in title, description, status, priority, due date, assignee, and tags",
        },
        {
          heading: "2. Form submit",
          text: "The form sends those values as `FormData` using the field names",
        },
        {
          heading: "3. Server receives it",
          text: "The action function reads each field from `formData.get(...)`",
        },
      ],
    },
  },
  {
    id: "server-actions",
    title: "5. Pattern: Server Actions for Mutating Data",
    body: [
      "According to the local Next.js docs, a Server Action is a Server Function used in an action or mutation context, most commonly through a form submission.",
      "This is one of the most important App Router ideas: instead of sending form data to a separate REST endpoint yourself, you can connect a form directly to an async server function.",
      "In your project, `tasks.json` is local project data. So a teaching example for Server Actions is: read the current tasks, add a new one from manual form input, write the updated JSON file back to disk, and then revalidate the `/tasks` page.",
      "For learning and demo projects this is very useful. In a production app, you would usually write to a database instead of editing a JSON file on disk.",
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
    tags: String(formData.get("tags"))
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
  };

  tasksData.tasks.push(newTask);

  await writeFile(filePath, JSON.stringify(tasksData, null, 2));

  // Refresh the tasks page after mutation
  revalidatePath("/tasks");
};`,
      },
      {
        path: "src/components/TaskCreateForm.jsx",
        code: `const TaskCreateForm = ({ createTaskAction }) => {
  return (
    <form action={createTaskAction}>
      <input name="title" required />
      <textarea name="description" required />
      <select name="status" defaultValue="todo">
        <option value="todo">To Do</option>
        <option value="in-progress">In Progress</option>
        <option value="review">Review</option>
        <option value="completed">Completed</option>
      </select>
      <select name="priority" defaultValue="medium">
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
        <option value="urgent">Urgent</option>
      </select>
      <input type="date" name="dueDate" required />
      <input name="assignee" required />
      <input name="tags" required />
      <button type="submit">Create Task</button>
    </form>
  );
};

export default TaskCreateForm;`,
      },
    ],
    guide: [
      "Use a Server Action when the user is changing data, such as creating, updating, deleting, or approving something.",
      'Mark the action with `"use server"` so Next knows it must run on the server.',
      "Read submitted values from the `formData` object using the input `name` values.",
      'After mutating the source, use `revalidatePath("/tasks")` so the tasks page shows the fresh data.',
      "For real applications, prefer a database. Writing to local JSON files is best used as a teaching pattern, local demo, or temporary prototype.",
    ],
    visual: {
      title: "How this works visually",
      items: [
        {
          heading: "Form submission",
          text: "The user submits the task form and React sends the data to the Server Action",
        },
        {
          heading: "Server mutation",
          text: "The Server Action reads `tasks.json`, creates a new task object, and writes the file back",
        },
        {
          heading: "UI refresh",
          text: "`revalidatePath('/tasks')` tells Next to refresh the cached route so the new task appears",
        },
      ],
    },
  },
  {
    id: "form-validation-feedback",
    title: "6. Pattern: Form Validation and Submission Feedback",
    body: [
      "A beginner-friendly form flow is not complete without validation and feedback.",
      "In real projects, users need to know when a field is missing, when the server rejected the input, and when a submission is still in progress.",
      "The local Next.js docs mention `useActionState` for reading action results in Client Components. This is helpful when you want to show messages such as 'Title is required' or 'Task created successfully'.",
      "You can combine simple HTML validation like `required` with server-side checks inside the Server Action. That gives you both a better user experience and safer data handling.",
    ],
    files: [
      {
        path: "src/app/tasks/actions.js",
        code: `"use server";

import { revalidatePath } from "next/cache";

export const createTask = async (prevState, formData) => {
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();

  if (!title) {
    return {
      message: "Title is required",
    };
  }

  if (!description) {
    return {
      message: "Description is required",
    };
  }

  // Save data here
  revalidatePath("/tasks");

  return {
    message: "Task created successfully",
  };
};`,
      },
      {
        path: "src/components/TaskCreateForm.jsx",
        code: `"use client";

import { useActionState } from "react";
import { createTask } from "@/app/tasks/actions";

const initialState = {
  message: "",
};

const TaskCreateForm = () => {
  const [state, formAction, pending] = useActionState(createTask, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <input name="title" placeholder="Task title" required />
      <textarea name="description" placeholder="Task description" required />

      <button type="submit" disabled={pending}>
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
      "Use validation when the submitted data must follow rules, such as required fields, valid dates, or approved status values.",
      "Start with simple HTML validation like `required`, `type`, and sensible default values.",
      "Add server-side validation inside the Server Action so invalid data cannot be saved even if the client-side checks are bypassed.",
      "Use `useActionState` when you want to show success messages, error messages, or pending submission state in the UI.",
      "For bigger projects, you can later upgrade this pattern with schema validation libraries like Zod.",
    ],
    visual: {
      title: "How this works visually",
      items: [
        {
          heading: "1. User submits",
          text: "The form sends data to the Server Action",
        },
        {
          heading: "2. Server checks it",
          text: "The action validates the data before saving it",
        },
        {
          heading: "3. UI responds",
          text: "The form shows a pending state, success message, or error message",
        },
      ],
    },
  },
  {
    id: "dynamic-route-fetching",
    title: "7. Pattern: Dynamic Route Params with generateStaticParams",
    body: [
      "Your book details route uses a dynamic segment: `src/app/books/[bookid]/page.jsx`.",
      "This is a very common data-fetching pattern in Next.js: first generate the list of possible route params, then fetch the single record for the selected route.",
      "The key rule is that `generateStaticParams()` must return an array of objects whose key matches the folder name exactly. Since the folder is `[bookid]`, the key must be `bookid`.",
    ],
    files: [
      {
        path: "src/app/books/[bookid]/page.jsx",
        code: `export const generateStaticParams = async () => {
  const res = await fetch("http://localhost:5001/books");
  const books = await res.json();

  return books.slice(0, 5).map((book) => ({
    // Must match the folder name: [bookid]
    bookid: String(book.id),
  }));
};

const BookDetails = async ({ params }) => {
  // Read the route param from the URL
  const { bookid } = await params;
  const res = await fetch(\`http://localhost:5001/books/\${bookid}\`);

  if (!res.ok) {
    throw new Error("Failed to fetch book");
  }

  const book = await res.json();

  return (
    <div>
      <h1>{book.title}</h1>
      <p>{book.description}</p>
    </div>
  );
};

export default BookDetails;`,
      },
    ],
    guide: [
      "Use this when each URL should represent one item, such as a product detail page, book details page, or blog post page.",
      "Use `generateStaticParams()` when you want Next.js to know which dynamic pages it can prebuild.",
      "Make sure the returned object key matches the folder name exactly, such as `bookid` for `[bookid]`.",
      "Read the param from `params`, then use it to fetch a single record.",
      "This pattern is ideal for detail pages built from a list of items.",
    ],
    visual: {
      title: "How this works visually",
      items: [
        {
          heading: "Step 1",
          text: "Next reads all books and creates route params like `{ bookid: '1' }`, `{ bookid: '2' }`",
        },
        {
          heading: "Step 2",
          text: "User visits `/books/3`",
        },
        {
          heading: "Step 3",
          text: "The page receives `params.bookid` and fetches only book `3`",
        },
      ],
    },
  },
  {
    id: "fetch-cache-options",
    title: "8. Pattern: Understanding fetch Cache Options",
    body: [
      'Your project already uses `cache: "no-store"` in `getBooks.js` and `cache: "force-cache"` in `getProducts.js`.',
      "These options are a practical way to control whether Next should always fetch fresh data or allow cached static-style behavior.",
      "This is one of the most useful App Router concepts because it directly shapes whether a route behaves more like SSR or SSG.",
    ],
    files: [
      {
        path: "src/Service/getBooks.js",
        code: `const getBooks = async () => {
  const res = await fetch("http://localhost:5001/books", {
    // Always fetch fresh data
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed to load books");
  }

  return res.json();
};

export default getBooks;`,
      },
      {
        path: "src/Service/getProducts.js",
        code: `const getProducts = async () => {
  const res = await fetch("http://localhost:5001/products", {
    // Allow cached/static-style behavior
    cache: "force-cache",
  });

  if (!res.ok) {
    throw new Error("Failed to load products");
  }

  return res.json();
};

export default getProducts;`,
      },
    ],
    guide: [
      'Use `cache: "no-store"` when the page should fetch fresh data for every request.',
      'Use `cache: "force-cache"` when cached or static-style reuse is acceptable.',
      "This is a practical bridge between the concepts of SSR and SSG in App Router.",
      "Be consistent: if the data changes very often, `no-store` is safer; if it changes slowly, cached behavior is often better.",
      "Think of these options as explicit signals to Next about how fresh the data needs to be.",
    ],
    visual: {
      title: "How this works visually",
      items: [
        {
          heading: "`no-store`",
          text: "Request -> fetch fresh data now -> render page -> next request fetches again",
        },
        {
          heading: "`force-cache`",
          text: "First request builds cache -> later requests can reuse cached result instead of refetching immediately",
        },
      ],
    },
  },
  {
    id: "server-fetch-page",
    title: "9. Pattern: Fetch Directly Inside a Server Page",
    body: [
      "This is the simplest and most common pattern in Next.js App Router.",
      "Use it when the data is only needed by one route or when you want the page itself to own the loading and error flow.",
      "Your posts page is already following this pattern.",
    ],
    files: [
      {
        path: "src/app/posts/page.jsx",
        code: `const PostsPage = async () => {
  // 1. Send the request from the server
  const res = await fetch("https://jsonplaceholder.typicode.com/posts");

  // 2. Stop if the API response failed
  if (!res.ok) {
    throw new Error("Failed to load posts");
  }

  // 3. Parse the JSON body
  const posts = await res.json();

  return (
    <div>
      {/* 4. Render the fetched data */}
      <h1>Posts: {posts.length}</h1>
      <ul>
        {posts.slice(0, 5).map((post) => (
          <li key={post.id}>{post.title}</li>
        ))}
      </ul>
    </div>
  );
};

export default PostsPage;`,
      },
    ],
    guide: [
      "Use this when one page alone needs the data.",
      "Use this as the default starting pattern in App Router.",
      "Make the page component async.",
      "Await fetch().",
      "Check res.ok before trusting the response.",
      "Parse with await res.json().",
      "Render the result in JSX.",
    ],
    visual: {
      title: "How this works visually",
      items: [
        {
          heading: "Request",
          text: "User opens the page route",
        },
        {
          heading: "Fetch",
          text: "`page.jsx` fetches the data directly on the server",
        },
        {
          heading: "Render",
          text: "The server sends HTML that already includes the fetched data",
        },
      ],
    },
  },
  {
    id: "shared-service",
    title: "10. Pattern: Shared Service Function for Reuse Across Pages",
    body: [
      "This is what you were trying to do with the issues API, and yes, it is a standard pattern.",
      "This is not Context API. This is a reusable server-side helper function.",
      "Use this when multiple pages or components need the same API logic.",
    ],
    files: [
      {
        path: "src/Service/getIssues.js",
        code: `const getIssues = async () => {
  // Shared helper that can be imported into many pages
  const res = await fetch("https://phi-lab-server.vercel.app/api/v1/lab/issues");

  if (!res.ok) {
    throw new Error("Failed to fetch issues");
  }

  // Return parsed data to the caller
  return res.json();
};

export default getIssues;`,
      },
      {
        path: "src/app/issues/page.jsx",
        code: `import getIssues from "../../Service/getIssues";

const IssuePage = async () => {
  // Reuse the shared service here
  const issues = await getIssues();
  const issuesData = issues.data;

  return (
    <div>
      <h1>Github Issues</h1>
      <p>Total issues: {issuesData.length}</p>
    </div>
  );
};

export default IssuePage;`,
      },
    ],
    guide: [
      "Use this when the same API logic is needed in multiple pages.",
      "Use this when you want a cleaner page component and reusable server-side helpers.",
      "Keep the fetch logic in one function.",
      "Import that function into any page that needs it.",
      "Await the function inside the async page.",
      "This keeps the route file cleaner and improves reuse.",
    ],
    visual: {
      title: "How this works visually",
      items: [
        {
          heading: "Page",
          text: "`issues/page.jsx` asks for data",
        },
        {
          heading: "Helper",
          text: "`getIssues()` handles the fetch logic in one reusable place",
        },
        {
          heading: "Result",
          text: "The helper returns data back to the page, and any other page can reuse the same helper",
        },
      ],
    },
  },
  {
    id: "parallel-fetch",
    title: "11. Pattern: Fetch Multiple APIs in Parallel",
    body: [
      "If a page needs posts and issues together, do not await them one by one unless one depends on the other.",
      "Run independent requests together with Promise.all to reduce total waiting time.",
    ],
    files: [
      {
        path: "src/app/data-fetch-summary/page.jsx",
        code: `import getIssues from "@/Service/getIssues";

const getPosts = async () => {
  const res = await fetch("https://jsonplaceholder.typicode.com/posts");

  if (!res.ok) {
    throw new Error("Failed to fetch posts");
  }

  return res.json();
};

const DataFetchSummaryPage = async () => {
  // Start both requests together because they are independent
  const [posts, issues] = await Promise.all([getPosts(), getIssues()]);

  return (
    <div>
      <h1>Dashboard Summary</h1>
      <p>Total posts: {posts.length}</p>
      <p>Total issues: {issues.data.length}</p>
    </div>
  );
};

export default DataFetchSummaryPage;`,
      },
    ],
    guide: [
      "Use this when one page needs multiple unrelated APIs.",
      "Use this to reduce total waiting time.",
      "Use Promise.all when requests are independent.",
      "This is faster than awaiting one request and then starting the next.",
      "If one request depends on another request's output, then sequential fetching is correct.",
    ],
    visual: {
      title: "How this works visually",
      items: [
        {
          heading: "Wrong mental model",
          text: "Request A finishes first, then Request B starts, so the page waits twice",
        },
        {
          heading: "Better mental model",
          text: "Request A and Request B start together, then the page waits once for both",
        },
      ],
    },
  },
  {
    id: "loading-file",
    title: "12. Pattern: Route-Level Loading UI with loading.jsx",
    body: [
      "According to the local Next.js docs in this project, loading.js or loading.jsx wraps the page in a Suspense boundary automatically.",
      "Use it when you want a route to show an instant loading state during navigation.",
      "This is especially useful for pages like posts or issues that may take noticeable time to fetch.",
    ],
    files: [
      {
        path: "src/app/issues/loading.jsx",
        code: `const Loading = () => {
  // Show quick fallback UI while the route data loads
  return <p>Loading issues...</p>;
};

export default Loading;`,
      },
    ],
    guide: [
      "Use this when the whole route needs a visible loading state.",
      "Use this when route transitions may feel slow to users.",
      "Put loading.jsx in the same route segment as page.jsx.",
      "Keep it light and fast. Skeletons and tiny placeholders are ideal.",
      "This helps users feel the app is responsive while the route data is loading.",
    ],
    visual: {
      title: "How this works visually",
      items: [
        {
          heading: "Navigate",
          text: "User clicks the route",
        },
        {
          heading: "Fallback",
          text: "`loading.jsx` shows immediately",
        },
        {
          heading: "Swap",
          text: "When data finishes loading, the real page replaces the fallback",
        },
      ],
    },
  },
  {
    id: "suspense-streaming",
    title: "13. Pattern: Component-Level Streaming with Suspense",
    body: [
      "Use this when only one part of the page is slow and you want the rest of the UI to appear immediately.",
      "This is more granular than loading.jsx because you decide exactly which part should wait.",
    ],
    files: [
      {
        path: "src/app/issues/page.jsx",
        code: `import { Suspense } from "react";
import getIssues from "@/Service/getIssues";

const IssuesList = async () => {
  // This async component fetches only the slow section
  const issues = await getIssues();

  return (
    <ul>
      {issues.data.slice(0, 5).map((issue) => (
        <li key={issue.id}>{issue.title}</li>
      ))}
    </ul>
  );
};

const IssuesPage = () => {
  return (
    <div>
      {/* This part can render immediately */}
      <h1>Issues</h1>
      <p>The heading renders first, the list can stream in later.</p>

      {/* This part can wait and show fallback UI */}
      <Suspense fallback={<p>Loading issue list...</p>}>
        <IssuesList />
      </Suspense>
    </div>
  );
};

export default IssuesPage;`,
      },
    ],
    guide: [
      "Use this when only one section of the page is slow.",
      "Use this when you want the rest of the UI to appear first.",
      "Keep static content outside Suspense.",
      "Put only the slow async part inside Suspense.",
      "This creates better perceived performance on larger pages.",
    ],
    visual: {
      title: "How this works visually",
      items: [
        {
          heading: "Immediate UI",
          text: "Header and static text render first",
        },
        {
          heading: "Fallback UI",
          text: "The wrapped section shows loading content while waiting",
        },
        {
          heading: "Streamed result",
          text: "Only the slow section swaps in when the data is ready",
        },
      ],
    },
  },
  {
    id: "client-useeffect",
    title: "14. Pattern: Client-Side Fetching with useEffect",
    body: [
      "Use this when the fetch should happen in the browser after hydration, not on the server.",
      "Common cases are search-as-you-type, filter changes, pagination buttons, polling, and browser-only conditions.",
      "This is valid, but it should not be your first choice for normal page data in the App Router.",
    ],
    files: [
      {
        path: "src/components/ClientIssues.jsx",
        code: `"use client";

import { useEffect, useState } from "react";

const ClientIssues = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // Fetch in the browser after the component mounts
    const loadIssues = async () => {
      try {
        const res = await fetch("https://phi-lab-server.vercel.app/api/v1/lab/issues");

        if (!res.ok) {
          throw new Error("Failed to fetch issues");
        }

        const data = await res.json();
        setIssues(data.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadIssues();
  }, []);

  // Handle browser-side loading and error states
  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;

  return (
    <ul>
      {issues.map((issue) => (
        <li key={issue.id}>{issue.title}</li>
      ))}
    </ul>
  );
};

export default ClientIssues;`,
      },
    ],
    guide: [
      "Use this when the browser must control when the request happens.",
      "Use this for filters, user-triggered actions, live updates, or browser-only logic.",
      "Add use client at the top because hooks run only in Client Components.",
      "Use local state for data, loading, and errors.",
      "This pattern is fine for interactivity, but less ideal for SEO-first route content.",
    ],
    visual: {
      title: "How this works visually",
      items: [
        {
          heading: "1. Page loads",
          text: "The browser receives the component first",
        },
        {
          heading: "2. Effect runs",
          text: "`useEffect` starts the fetch after the component mounts",
        },
        {
          heading: "3. State updates",
          text: "React re-renders with loading, error, or fetched data",
        },
      ],
    },
  },
  {
    id: "client-swr",
    title: "15. Pattern: Client Fetching with SWR",
    body: [
      "The local Next.js docs recommend React use or a community library like SWR for client-side fetching patterns.",
      "SWR is great when the browser should revalidate, refetch, cache, and stay updated automatically.",
      "This project does not currently show SWR installed, so this is a reference snippet, not a live integration.",
    ],
    files: [
      {
        path: "src/components/IssuesWithSWR.jsx",
        code: `"use client";

import useSWR from "swr";

const fetcher = (url) => fetch(url).then((res) => {
  // Centralized response validation
  if (!res.ok) {
    throw new Error("Failed to fetch");
  }

  return res.json();
});

const IssuesWithSWR = () => {
  // SWR manages caching, revalidation, and loading state
  const { data, error, isLoading } = useSWR(
    "https://phi-lab-server.vercel.app/api/v1/lab/issues",
    fetcher
  );

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Failed to load issues.</p>;

  return (
    <ul>
      {data.data.map((issue) => (
        <li key={issue.id}>{issue.title}</li>
      ))}
    </ul>
  );
};

export default IssuesWithSWR;`,
      },
    ],
    guide: [
      "Use this when you want client-side caching and background revalidation.",
      "Use this for dashboards or frequently refreshed data in the browser.",
      "Use SWR when client caching and background revalidation matter.",
      "This is stronger than plain useEffect for interactive dashboards and frequently changing client data.",
      "Install SWR first if you want to use this in the actual app.",
    ],
    visual: {
      title: "How this works visually",
      items: [
        {
          heading: "1. Component asks for data",
          text: "SWR checks whether it already has cached data for that key",
        },
        {
          heading: "2. Immediate UI",
          text: "Cached data can show quickly while SWR revalidates in the background",
        },
        {
          heading: "3. Fresh update",
          text: "When the new response returns, SWR updates the UI automatically",
        },
      ],
    },
  },
  {
    id: "route-handler",
    title: "16. Pattern: Route Handler as a Backend-for-Frontend Layer",
    body: [
      "Use a Route Handler when you want your frontend to fetch from your own Next.js endpoint instead of talking directly to the external API.",
      "This is useful for hiding tokens, reshaping responses, combining multiple APIs, or keeping browser requests cleaner.",
      "The local docs in this repo confirm that Route Handlers live inside app and use route.js.",
    ],
    files: [
      {
        path: "src/app/api/issues/route.js",
        code: `export const GET = async () => {
  // Your app talks to the external API here
  const res = await fetch("https://phi-lab-server.vercel.app/api/v1/lab/issues");

  if (!res.ok) {
    return Response.json({ message: "Failed to fetch issues" }, { status: 500 });
  }

  const data = await res.json();

  // Return a clean JSON response from your own API layer
  return Response.json(data);
};`,
      },
      {
        path: "src/app/issues/page.jsx",
        code: `const IssuePage = async () => {
  // Call your own Next.js API route
  const res = await fetch("http://localhost:3000/api/issues");

  if (!res.ok) {
    throw new Error("Failed to fetch issues");
  }

  const issues = await res.json();

  return (
    <div>
      <h1>Issues</h1>
      <p>Total issues: {issues.data.length}</p>
    </div>
  );
};

export default IssuePage;`,
      },
    ],
    guide: [
      "Use this when your UI should not call the external API directly.",
      "Use this when you need auth, secrets, response shaping, or combined APIs.",
      "Create route.js inside app/api/...",
      "Fetch the external API there.",
      "Return Response.json(...) to your frontend.",
      "This is especially useful once auth, secrets, or response shaping enter the picture.",
    ],
    visual: {
      title: "How this works visually",
      items: [
        {
          heading: "Page",
          text: "Your UI fetches `/api/issues`",
        },
        {
          heading: "Route Handler",
          text: "The Next.js server receives that request and talks to the external API",
        },
        {
          heading: "Response",
          text: "Your app returns a clean JSON shape back to the UI",
        },
      ],
    },
  },
  {
    id: "cache-patterns",
    title: "17. Pattern: Caching Shared Data",
    body: [
      "The local Next.js docs in node_modules mention the newer use cache model and cacheLife().",
      "Your current next.config.mjs does not enable cacheComponents, so treat this section as a future-ready reference.",
      "If you enable that feature later, you can cache shared data helpers instead of refetching every time.",
    ],
    files: [
      {
        path: "next.config.mjs",
        code: `const nextConfig = {
  cacheComponents: true,
};

export default nextConfig;`,
      },
      {
        path: "src/lib/getPosts.js",
        code: `import { cacheLife } from "next/cache";

export const getPosts = async () => {
  // Cache the function result for reuse
  "use cache";
  cacheLife("hours");

  const res = await fetch("https://jsonplaceholder.typicode.com/posts");

  if (!res.ok) {
    throw new Error("Failed to fetch posts");
  }

  return res.json();
};`,
      },
    ],
    guide: [
      "Use this when data can stay the same for some time.",
      "Use this for expensive or frequently reused reads after enabling cacheComponents.",
      "Use caching when the data does not need to be brand new on every request.",
      "Do not cache everything by default.",
      "For frequently changing data, prefer fresh fetches plus Suspense or loading UI.",
    ],
    visual: {
      title: "How this works visually",
      items: [
        {
          heading: "First run",
          text: "The helper fetches the data and Next stores the result",
        },
        {
          heading: "Later runs",
          text: "The cached result can be reused instead of repeating the work immediately",
        },
        {
          heading: "Revalidation",
          text: "After the cache lifetime expires or you invalidate it, Next refreshes the stored result",
        },
      ],
    },
  },
  {
    id: "context-api",
    title: "18. Where Context API Actually Fits",
    body: [
      "Context API is for sharing state through a React tree, usually in Client Components.",
      "It is not the main tool for server-side page data fetching in Next.js App Router.",
      "Use Context when multiple client components on the same page need the same live state, such as auth UI state, theme, cart state, or selected filters.",
      "For reusable server-side API calls across routes, shared helper functions are usually the cleaner pattern.",
      "Use Context when many child components need the same client state. Do not use it just to avoid importing a shared fetch helper.",
    ],
    files: [
      {
        path: "src/context/TaskFilterContext.jsx",
        code: `"use client";

import { createContext, useContext, useState } from "react";

const TaskFilterContext = createContext(null);

export const TaskFilterProvider = ({ children }) => {
  const [statusFilter, setStatusFilter] = useState("all");

  return (
    <TaskFilterContext.Provider value={{ statusFilter, setStatusFilter }}>
      {children}
    </TaskFilterContext.Provider>
  );
};

export const useTaskFilter = () => useContext(TaskFilterContext);`,
      },
    ],
    guide: [
      "Use Context when many client-side components need the same shared state.",
      "Use it for things like theme, filters, auth UI state, or cart state.",
      "Do not use Context as your default server data-loading tool.",
      "Fetch on the server first when possible, then use Context only for interactive shared client state.",
      "A good rule is: data loading and state sharing are related, but they are not the same problem.",
    ],
    visual: {
      title: "How this works visually",
      items: [
        {
          heading: "Provider",
          text: "One parent component stores the shared state",
        },
        {
          heading: "Children",
          text: "Multiple child components read and update the same value",
        },
        {
          heading: "Use case",
          text: "This is great for shared client state, but not a replacement for server-side fetching",
        },
      ],
    },
  },
  {
    id: "mistakes",
    title: "19. Common Mistakes You Already Ran Into",
    body: [
      "Naming the route file pages.jsx instead of page.jsx. The App Router only recognizes page.jsx as a route page.",
      "Calling an async fetch helper without making the page async.",
      "Shadowing the imported function name with a local variable like const getIssues = getIssues().",
      "Forgetting await res.json().",
      "Using client-side fetch for data that could have been fetched on the server more simply.",
    ],
  },
  {
    id: "decision-guide",
    title: "20. Which Pattern Should You Choose?",
    body: [
      "Use direct server-page fetch when only one route needs the data.",
      "Use a shared service/helper when many routes need the same API logic.",
      "Use Promise.all when multiple independent requests are needed on one page.",
      "Use loading.jsx when the whole route may take time to resolve.",
      "Use Suspense when only part of the page is slow.",
      "Use useEffect or SWR when the browser should fetch after hydration or react to user interaction.",
      "Use Route Handlers when your frontend should talk to your own API layer first.",
      "Use Context API for shared client-side state, not as your default server data-fetching pattern.",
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
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              {item.heading}
            </p>
            <p className="mt-2 text-sm leading-6 text-base-content/75">
              {item.text}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

const Section = ({ id, title, body, code, files, guide, visual }) => {
  return (
    <section
      id={id}
      className="scroll-mt-24 space-y-4 rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm"
    >
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">{title}</h2>
        {body.map((item) => (
          <p key={item} className="leading-7 text-base-content/80">
            {item}
          </p>
        ))}
      </div>

      {files ? (
        files.map((file) => (
          <CodeBlock key={file.path} path={file.path} code={file.code} />
        ))
      ) : code ? (
        <CodeBlock path="Example snippet" code={code} />
      ) : null}

      {visual ? <VisualGuide visual={visual} /> : null}

      {guide ? (
        <div className="space-y-2">
          <h3 className="text-lg font-semibold">Implementation Guide</h3>
          <ul className="space-y-2">
            {guide.map((item) => (
              <li
                key={item}
                className="rounded-xl bg-base-200 px-4 py-3 text-sm leading-6"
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

const DataFetchAllPattern = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-base-200 via-base-100 to-base-100">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 lg:px-8">
        <section className="space-y-6 rounded-3xl border border-base-300 bg-base-100 p-8 shadow-sm">
          <div className="space-y-4">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary">
              Next.js Data Fetching Reference
            </p>
            <h1 className="text-4xl font-black leading-tight lg:text-5xl">
              A practical guide to data fetching patterns in the App Router
            </h1>
            <p className="max-w-3xl text-base leading-7 text-base-content/80">
              This page is designed as a ready-made note for future revision.
              The examples use the same ideas you already have in{" "}
              <span className="font-semibold">posts</span>,{" "}
              <span className="font-semibold">issues</span>,{" "}
              <span className="font-semibold">products</span>,{" "}
              <span className="font-semibold">books</span>, and{" "}
              <span className="font-semibold">tasks</span>, while also covering
              forms, Server Actions, streaming, loading states, shared helpers,
              local JSON data, dynamic routes, Route Handlers, and caching.
            </p>
          </div>

          <div className="rounded-2xl bg-base-200 p-5">
            <h2 className="text-lg font-semibold">Best starting rule</h2>
            <p className="mt-2 leading-7 text-base-content/80">
              In modern Next.js App Router, start with{" "}
              <span className="font-semibold">
                server-side fetching in page.jsx
              </span>
              . Move the fetch into a shared helper only when multiple routes
              need the same logic. Reach for client fetching only when the
              browser truly needs to own the request.
            </p>
          </div>

          <div className="rounded-2xl border border-base-300 bg-base-100 p-5">
            <h2 className="text-lg font-semibold">
              When should I use which pattern?
            </h2>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-base-content/80">
              <li>
                <span className="font-semibold text-base-content">
                  Local JSON file:
                </span>{" "}
                use a helper that imports project data and returns the array you
                need.
              </li>
              <li>
                <span className="font-semibold text-base-content">
                  Form creation:
                </span>{" "}
                build the input fields first so the submitted `FormData` shape
                is clean.
              </li>
              <li>
                <span className="font-semibold text-base-content">
                  Server Action:
                </span>{" "}
                use an async server function to mutate data and refresh the
                page.
              </li>
              <li>
                <span className="font-semibold text-base-content">
                  Validation and feedback:
                </span>{" "}
                use `required`, server-side checks, and `useActionState` when
                the form needs user feedback.
              </li>
              <li>
                <span className="font-semibold text-base-content">
                  Dynamic details page:
                </span>{" "}
                use route params and `generateStaticParams`.
              </li>
              <li>
                <span className="font-semibold text-base-content">
                  Fresh vs cached fetch:
                </span>{" "}
                use `no-store` or `force-cache` depending on how fresh the data
                must be.
              </li>
              <li>
                <span className="font-semibold text-base-content">
                  Direct server fetch:
                </span>{" "}
                one page owns one data source.
              </li>
              <li>
                <span className="font-semibold text-base-content">
                  Shared service/helper:
                </span>{" "}
                many pages need the same API logic.
              </li>
              <li>
                <span className="font-semibold text-base-content">
                  Promise.all:
                </span>{" "}
                one page needs multiple independent APIs.
              </li>
              <li>
                <span className="font-semibold text-base-content">
                  loading.jsx:
                </span>{" "}
                the whole route needs a loading experience.
              </li>
              <li>
                <span className="font-semibold text-base-content">
                  Suspense:
                </span>{" "}
                only one part of the page is slow.
              </li>
              <li>
                <span className="font-semibold text-base-content">
                  useEffect:
                </span>{" "}
                the browser should fetch after render.
              </li>
              <li>
                <span className="font-semibold text-base-content">SWR:</span>{" "}
                browser data should cache and revalidate automatically.
              </li>
              <li>
                <span className="font-semibold text-base-content">
                  Route Handler:
                </span>{" "}
                your app should sit between the UI and external API.
              </li>
              <li>
                <span className="font-semibold text-base-content">
                  Context API:
                </span>{" "}
                many client components need the same live state.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-base-300 bg-[linear-gradient(180deg,#fffaf0_0%,#f8fbff_100%)] p-5">
            <h2 className="text-lg font-semibold">Recommended Learning Flow</h2>
            <ol className="mt-3 space-y-2 text-sm leading-6 text-base-content/80">
              <li>
                <span className="font-semibold text-base-content">1.</span>{" "}
                Start with the mental model and SSR / SSG / ISR so you know how
                App Router thinks.
              </li>
              <li>
                <span className="font-semibold text-base-content">2.</span>{" "}
                Learn local data, direct fetch, shared helpers, and cache
                options so you can read data cleanly.
              </li>
              <li>
                <span className="font-semibold text-base-content">3.</span>{" "}
                Learn dynamic routes if your project has detail pages like
                books, products, or blog posts.
              </li>
              <li>
                <span className="font-semibold text-base-content">4.</span>{" "}
                Learn loading UI and Suspense so the user experience stays
                smooth.
              </li>
              <li>
                <span className="font-semibold text-base-content">5.</span>{" "}
                Learn form creation, then Server Actions, then validation and
                feedback so users can submit and update data safely.
              </li>
              <li>
                <span className="font-semibold text-base-content">6.</span>{" "}
                Learn client fetching, Route Handlers, caching, and Context API
                only when your project actually needs them.
              </li>
            </ol>
          </div>
        </section>

        <section className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm">
          <h2 className="text-2xl font-bold">Quick Navigation</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="rounded-full border border-base-300 px-4 py-2 text-sm font-medium transition hover:border-primary hover:text-primary"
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

export default DataFetchAllPattern;
