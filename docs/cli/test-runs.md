---
title: Run from a working copy
description: Inspect what will be uploaded and use an existing inventory on a worker.
---

You need the **Tester** role on the team where the job will be recorded, and permission to use the inventory, the execution environment and the credentials. By default the job goes to the inventory's team. Use `--team` to choose another team you can test in. An inventory that belongs to the organization rather than a team always needs `--team`.

From your working copy, list the resources you can use and preview the upload:

```sh
glodrik inventories
glodrik environments
glodrik run playbooks/site.yml -i lab --ee creator-ee --list-files
```

In a Git repository, the upload includes tracked files and unignored new files, including uncommitted changes. Outside a Git repository, it includes the working files except excluded directories such as common caches. The compressed upload may be at most 50 MB unless an administrator changed **Largest test run upload** in **Settings**. Check the list for credentials, local configuration, and large files before running.

```sh
glodrik run playbooks/site.yml -i lab --ee creator-ee -l web1 -e version=1.2
```

Use `--credential` for hosts without an assigned machine credential, and repeat `--vault-credential` as needed. Use `--delegate` to declare delegation targets where required. Use `--no-requirements` to skip installing the uploaded copy's roles and collection requirements when the execution environment already includes them.

## Use roles and collections from the working copy

From version 0.3.0. If Ansible doesn't find a role or collection of your working copy, name its directory:

```sh
glodrik run tests/test.yml --roles-path tests/roles --collections-path vendor
```

Both flags can be repeated. These directories come first, before the installed requirements and the execution environment's own content, and replace `roles_path` and `collections_path` in the copy's `ansible.cfg`.

If the repository is itself a role, such as `web`, its tests need a link with the role's name:

```sh
mkdir -p tests/roles && ln -s ../.. tests/roles/web
```

Links are uploaded if they point into the working copy. The CLI leaves out others and names them.

## Save repository defaults

Create `.glodrik.toml` in the working copy. Flags override values in the nearest configuration file.

```toml
[run]
inventory = "lab"
ee = "creator-ee"
limit = "test*"
exclude = ["docs/", "*.iso"]
timeout = 1800
roles_path = ["tests/roles"]
```

Follow output in the terminal. Press Ctrl+C once to request cancellation. Find the run in Glodrik with **External** and **Test run** labels. Test runs cannot be relaunched or send notifications, and Glodrik removes the uploaded copy when the run ends.
