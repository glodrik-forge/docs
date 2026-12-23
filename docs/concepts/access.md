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

## Remove permissions

*Since Glodrik 0.2.3.* To change permissions for a user or group, open the resource’s **Permissions** view and select **Edit** in their row. Leave the permissions they should keep checked. To revoke all permissions, select **Remove** in the row’s three-dot menu.

A removal applies to the resource and everything below it. The row lists the permissions they still have, or shows **No permissions**. To re-enable permissions, check them again in **Edit**. If the inherited role is gone, **Use inherited permissions** clears the local restriction. To change a restriction set on a parent resource, open that resource’s **Permissions** view.

To delete a direct assignment that shows **No permissions**, choose **Delete** in its three-dot menu. Delete is disabled while the restriction blocks an inherited assignment. Change the inherited assignment where it was granted. Deleting a local restriction allows any other grants to apply again.

For example, uncheck **Run** for a team's operators on the team's **Run commands** template: they still see it and its jobs, but can't launch it. Users with **Admin** on the resource keep all their permissions, as do system administrators. Schedules and webhooks run for the team and aren't affected.

Use groups when several users need the same access. Organization administrators can map a group to groups from their identity provider. See [Configure single sign-on](/administration/single-sign-on).

The CLI's uploaded test runs require the **Tester** role on the team where the run is recorded. See [Run from a working copy](/cli/test-runs).
