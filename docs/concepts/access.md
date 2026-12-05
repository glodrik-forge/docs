---
title: Organizations and access
description: Choose the right scope when sharing automation or granting permissions.
---

The organization switcher scopes the web UI to the organization you are working in. Within an organization, teams can own automation and organization-level resources can be shared. Folders organize templates within the organization or team.

## Check access before sharing

1. Select the organization that owns the resource.
2. On the relevant organization, team, folder, or resource, open its **Access** or **Permissions** view.
3. Check how the user gets their current permissions. A grant on a parent can apply to resources below it.
4. Grant the smallest scope and role that allow the task. For example, grant Run on a template to let someone launch its saved configuration. Set direct access to projects, inventories, or credentials separately when that person needs to manage them.

Use groups when several users need the same access. Organization administrators can map a group to groups from their identity provider. See [Configure single sign-on](/administration/single-sign-on).

The CLI's uploaded test runs require the **Tester** role on the team where the run is recorded. See [Run from a working copy](/cli/test-runs).
