import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const notFoundPath = path.join(root, "404.html");
const canonicalHost = "karenalbertini.com";

const files = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/sitemap.xml": ["sitemap.xml", "application/xml; charset=utf-8"],
  "/robots.txt": ["robots.txt", "text/plain; charset=utf-8"],
};
const port = Number(process.env.PORT ?? 3001);

const server = createServer(async (request, response) => {
  if (request.method !== "GET") {
    response.writeHead(405, {
      Allow: "GET",
      "Content-Type": "text/plain; charset=utf-8",
    });
    response.end("Method not allowed");
    return;
  }

  const { pathname } = new URL(request.url, "http://localhost");

  // www.karenalbertini.com -> karenalbertini.com, keeping the path
  if (request.headers.host?.toLowerCase().startsWith(`www.${canonicalHost}`)) {
    response.writeHead(301, { Location: `https://${canonicalHost}${request.url}` });
    response.end();
    return;
  }

  // One URL for the homepage, so search engines don't see "/" and "/index.html" as duplicates
  if (pathname === "/index.html") {
    response.writeHead(301, { Location: "/" });
    response.end();
    return;
  }

  const file = files[pathname];

  try {
    const page = await readFile(file ? path.join(root, file[0]) : notFoundPath);
    response.writeHead(file ? 200 : 404, {
      "Content-Type": file ? file[1] : "text/html; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    });
    response.end(page);
  } catch (error) {
    console.error("Failed to load page:", error);
    response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Unable to load page.");
  }
});

server.listen(port, () => {
  console.log(`Website available at http://localhost:${port}`);
});
