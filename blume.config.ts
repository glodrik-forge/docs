// SPDX-FileCopyrightText: 2026 René Koch
// SPDX-License-Identifier: MIT
import { defineConfig } from "blume";

export default defineConfig({
  title: "Glodrik documentation",
  description: "Install, use and run Glodrik, the open-source Ansible automation platform.",
  logo: { image: "/glodrik-mark.webp", text: "Glodrik" },
  content: { root: "docs" },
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
