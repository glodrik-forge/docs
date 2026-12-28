---
title: Projects
description: Connect a repository, sync its content, and choose which revision to run.
---

## Add and sync a Git project

1. Open **Projects → New project** in the correct organization. Choose the owner.
2. Enter the repository URL, such as `https://git.example.com/automation/playbooks.git`. Select a source credential if the repository is private.
3. Enter a branch, tag, or commit if you want to use a specific revision. Leave it empty to use the repository's default branch.
4. Save, open the project, and select **Sync project**. Open the sync job to follow progress if it takes a while.
5. In the project header, check the last synced branch and revision. Open **Content** to browse the discovered playbooks, roles, and collections.

[![A synced Git project with its revision in the header and the Content tab showing a filterable list of playbooks.](/media/screenshots/project.webp)](/media/screenshots/project.webp)

## Decide when to update

- Use **Sync project** to update on demand or **Schedules** for regular updates.
- Enable **Update on launch** to have Glodrik check for an update before launches. The cache timeout controls how long a recent sync can be reused.
- Enable **Allow branch override** on the project if templates should use a different branch. Check the revision recorded on the job to confirm what ran.
- To sync on push, enable **Sync on push**, create a webhook secret on the project's **Permissions** tab, and configure a webhook in GitHub, GitLab, Gitea, Forgejo or Bitbucket Data Center with the supplied endpoint and secret; Bitbucket needs the project's branch set. Pushes are refused until the project has a secret. Verify the first delivery in the project's sync history.

When **Install requirements** is enabled, Glodrik looks for `collections/requirements.yml` and `roles/requirements.yml`. It uses the organization's Galaxy servers when they are configured.

## Diagnose sync failures

Check the sync job's output and the project's last successful revision. Check the repository URL, branch, and credential first. For private certificate authorities, Git proxies, submodules, or Git LFS, review **Connection settings** (proxy and certificate authority) and **Advanced Git options** (submodules and LFS), and confirm the worker can reach every required source.

From version 0.3.0, the sync's last task, **List the playbooks' tags**, names the playbooks whose tags couldn't be listed, with Ansible's reason, such as a role that only the job's execution environment has. The sync still succeeds and you can run these playbooks, but Glodrik doesn't suggest their tags.

## Copy a project

*Since Glodrik 0.3.0.* In the project's row of the **Projects** list, or on its page, select **More actions**, then **Copy**, and enter a name. The copy has the same owner, repository or path, and settings, and a Git copy syncs once, as a new project does. Its webhook secrets, schedules, permissions, and notifications stay with the original.
