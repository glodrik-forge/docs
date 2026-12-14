// SPDX-FileCopyrightText: 2026 René Koch
// SPDX-License-Identifier: MIT
import { defineConfig } from "blume";
import { filesystem, githubReleases } from "blume/sources";

export default defineConfig({
  title: "Glodrik documentation",
  description: "Install, use and run Glodrik, the open-source Ansible automation platform.",
  logo: { image: "/glodrik-mark.webp", text: "Glodrik" },
  content: {
    sources: [
      filesystem({ root: "docs" }),
      githubReleases({ prefix: "release-notes/glodrik", owner: "glodrik-forge", repo: "glodrik" }),
      githubReleases({
        prefix: "release-notes/collection",
        owner: "glodrik-forge",
        repo: "ansible-collection-glodrik.report",
      }),
      githubReleases({
        prefix: "release-notes/platform",
        owner: "glodrik-forge",
        repo: "ansible-collection-glodrik.platform",
      }),
    ],
  },
  changelog: {
    title: "Release notes",
    description: "Every release of Glodrik and its Ansible collections, newest first.",
  },
  github: { owner: "glodrik-forge", repo: "docs" },
  theme: {
    accent: { light: "#12666d", dark: "#78d6d1" },
    radius: "sm",
  },
  navigation: {
    actions: [{ label: "Glodrik website", href: "https://glodrik.com/" }],
  },
  footer: {
    copyright: "© 2026 René Koch. Text under CC BY 4.0.",
  },
  lastModified: "git",
  feedback: false,
  deployment: { site: "https://docs.glodrik.com" },
});
