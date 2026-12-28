---
title: Library
description: Publish collections and roles, install them with ansible-galaxy, and copy content from other Galaxy servers and git repositories.
---

The **Library** is your organization's Galaxy server. Use it to share collections and standalone roles with your team, or to make a local copy of content from other Galaxy servers.

- [Install content](#install-content) from the Library with `ansible-galaxy`.
- [Publish a collection](#publish-a-collection) or [upload a standalone role](#roles).
- [Copy content from another Galaxy server](#copy-collections-from-other-servers) or [import roles from Git](#import-roles-from-git).

## Install content

1. Open **Library → Use the Library** in the organization you want to use.
2. Copy the configuration into your project's `ansible.cfg`. Use the Galaxy server URL shown on the page.

   ```ini
   [galaxy]
   server_list = glodrik

   [galaxy_server.glodrik]
   url = https://glodrik.example.com/api/library/Acme/
   ```

3. Select **Create token** and copy your personal API token. Set it in your shell using the command on the page. Keep the token out of `ansible.cfg` and version control.
4. Open **Library → Collections**, choose a collection and version, and copy its install command. For example:

   ```sh
   ansible-galaxy collection install acme_windows.server:1.2.0
   ```

   If your project already has a `requirements.yml`, run `ansible-galaxy install -r requirements.yml`. Your token can install content you have permission to see.

[![Use the Library page with connection setup, token instructions, and commands for installing and publishing.](/media/screenshots/library-install.webp)](/media/screenshots/library-install.webp)

### Install requirements when Glodrik runs a job

Project syncs and CLI test runs use the servers listed under **Organization → Galaxy servers**, with access based on the project's owner. New organizations have their Library first. An organization admin can change the order or add another server for collections that the Library doesn't carry. Standalone roles come from the first server that serves roles, so copy the roles you need into the Library if it comes first.

## Namespaces and who may do what

A collection's name starts with its namespace: `acme` in `acme.tools`. Open **Library → Namespaces → New namespace**, choose a name (lowercase letters, digits and `_`), and an owner: a team or the whole organization. The name can't change later.

| Role on the namespace | May |
| --- | --- |
| Viewer | See and install its collections and roles. |
| Editor | Publish and upload versions, deprecate and delete collections, roles and versions, edit the namespace and its notifications. |
| Admin | As editor, and grant access on the namespace's **Permissions** tab. |

Everyone in the organization sees and installs an organization's namespace. A team's namespace is visible to the team and to the teams it's shared with. A namespace is either published to or filled by syncs from Galaxy servers, never both; roles imported from git count as published, so they can't go in a namespace filled from a Galaxy server.

A namespace's **Notifications** tab sends its imports' events (uploads and publishing) to notifiers, as a project's tab does for its syncs.

A namespace's icon shows beside it and its collections and roles. Editors upload one with **⋮ → Upload icon**: a PNG, JPEG, GIF, WebP or SVG of at most 512 KB. Namespaces filled by remote sources get the icon of the server's namespace of the same name, such as galaxy.ansible.com's; an uploaded icon replaces it, and syncs keep it.

## Publish a collection

You need **Editor** access on the [namespace](#namespaces-and-who-may-do-what). In the web UI, open the namespace, select **Upload**, and choose the collection archive. To publish from your terminal, [configure the Library and your token](#install-content), then run these commands from the collection's source directory:

```sh
ansible-galaxy collection build --output-path dist
ansible-galaxy collection publish dist/acme-tools-1.2.0.tar.gz
```

Open the version's **Import log** to check the result. The version is ready to install when the import succeeds. If it fails, the log explains what to fix in the archive. For roles, [upload the archive](#roles) or [import it from Git](#import-roles-from-git).

A version can't change: the same version with other content is refused ("Version already exists"); the same file again changes nothing. The largest tarball is set on the **Settings** page (default 100 MB).

## Roles

A role that isn't part of a collection installs as a role: `ansible-galaxy role install acme.nginx`. Open the namespace, choose **Upload → A role**, enter the role's name and version (a tag such as `1.4.0` or `v1.4`) and drop its tarball: the role's directory packed, or a release archive from GitHub or GitLab with one directory at the top. `.ansible` directories, ansible's local cache, are left out. The import reads `meta/main.yml`, the README and `meta/argument_specs.yml`, without running anything of the role.

Install with the same `ansible.cfg` and token as collections:

```sh
ansible-galaxy role install acme.nginx            # the latest version
ansible-galaxy role install acme.nginx,v1.4
```

The roles a role's `meta/main.yml` depends on install with it. A `requirements.yml` can name both:

```yaml
---
collections:
  - name: acme.tools
    version: "1.2.0"
roles:
  - name: acme.nginx
    version: "v1.4"
```

`ansible-galaxy install -r requirements.yml` installs both; project syncs and CLI test runs install `roles/requirements.yml` from the Library the same way. `ansible-galaxy` asks only the first server of its list that serves roles, so with the Library first, every role comes from the Library: copy the ones you need from galaxy.ansible.com with a remote source.

**Library → Roles** lists the standalone roles and the roles in the latest version of each collection, named as playbooks use them (`acme.linux.ssh`); the **Packaged** filter tells them apart. Open a standalone role's **Details** for its README and **Dependencies** for the roles it needs. A role in a collection opens its collection's **Contents** with the role's documentation.

## Browse a collection

**Library → Collections** lists every collection you may see; the search also finds module and plugin names. A collection's page has a version picker and these tabs:

| Tab | Shows |
| --- | --- |
| Details | The version, `requires_ansible`, license, the install command, links, tags and the README. |
| Contents | Modules, plugins and roles; each opens its documentation beside the list. |
| Dependencies | What the version requires, whether the Library has a fitting version, and which collections depend on it. |
| Versions | Every version with its source and state. Editors can delete versions. |
| Import log | The selected version's import job. |
| Used by | Projects whose last sync installed the collection, with the version. |
| Permissions | The namespace's. |

[![The Contents tab of the demo Windows collection lists its modules, roles, and playbooks.](/media/screenshots/library-collection.webp)](/media/screenshots/library-collection.webp)

Editors deprecate a collection or role and delete it with **⋮** on its page or in the lists. Deprecated ones are marked and still install. Deleting a version, or a collection or role with all its versions, names the projects whose last sync installed it; their next sync needs another version. A collection or role whose last version was deleted stays, empty, until it's deleted itself.

## Copy collections from other servers

A **remote source** is a Galaxy server whose collections and roles the Library copies (galaxy.ansible.com, an Automation Hub, or another Glodrik's Library), or a git repository whose roles it imports, with its tags or a branch's commits as their versions ([below](#import-roles-from-git)).

1. Open **Library → Remote sources → New remote source**. Choose a credential of the type **Galaxy / Automation Hub / Library** if the server needs one (for Automation Hub with its SSO URL): the source syncs from the credential's server. Without a credential, enter the server's URL. Proxy and certificate authorities are set as for projects.
2. Under **Collections**, list what to copy, one per line as in a requirements file: `community.general >=8.0,<10`, or a namespace alone, such as `ansible`, for all its collections. Under **Roles**, list standalone roles, such as `geerlingguy.docker`, with an exact version if you want only that one (`geerlingguy.docker 7.4.1`).
3. Optionally narrow it under **Filters**: a pattern the version must match, only the latest versions, only versions whose `requires_ansible` allows a given ansible-core version, pre-releases. **Download dependencies** (on by default) copies what the synced versions require; turn it off when the list already names every dependency.
4. Save, then **Sync now**.

Open the sync job to see what was imported or why an item failed. Versions become available as they finish importing. If a sync stops partway through, the versions already imported stay available. The first sync can take longer when a collection has many versions. Use **Latest versions** if you only need the newest matching versions.

Changing filters can remove versions that this source previously imported. Versions already missing from the remote server, uploads, versions from other sources, and entries removed from **What to sync** stay in the Library. Synced content goes to the namespace in its name. If the namespace is new, it takes the source's owner.

Editors of the source's owner create and change it; users who may use it sync it.

A source's **Schedules** tab syncs it by a schedule, as for projects; a run is skipped while a sync of the source runs. Its **Notifications** tab sends its syncs' events to notifiers.

## Import roles from git

Roles developed in git come into the Library from their repository: one role at its top, or many in `roles/`. Standalone roles have no version of their own, so a tag, or a commit, is one.

1. Open **Library → Remote sources → New remote source** and choose the type **Git repository**.
2. Choose a **Project** whose repository it is: the sync uses the project's URL, credential, proxy and certificate settings. Or choose none and enter the repository's URL (`https://`, `ssh://` or `git@host:path`), a **Source control** credential if it isn't public, and the connection settings.
3. Under **Roles**, list the roles as the Library names them, one per line:

    | Line | Imports |
    | --- | --- |
    | `acme.firewall` | The role in `roles/firewall`, or at the repository's top. |
    | `acme.firewall extra/fw` | The role in `extra/fw`. |
    | `acme` | Each role in `roles/`, named after its directory: `acme.nginx`, `acme.ssh`. Roles added later come with the next sync. |
    | `acme ansible/roles` | Each role in `ansible/roles/`. |

    A directory is a role when it has `meta/main.yml`, which `ansible-galaxy` needs to install it; a role no fetched version has is a warning on the sync. The roles go in their namespaces like uploads: whoever syncs the source must be their editors; a schedule's sync publishes only into namespaces of the source's owner. A namespace that doesn't exist yet is created for the source's owner.
4. Under **Versions**, choose where they come from:
    - **Tags**: each tag is a version of every role the tag has; a repository tagged `1.2.0` gives `acme.nginx` and `acme.ssh` version `1.2.0`. Leave **Tag** empty for every tag the **Filters** let through (a pattern the tag must match, only the latest tags, pre-releases such as `v2.0.0-rc.1`), or enter one tag.
    - **A branch's commits**, for repositories without tags: each new commit on the **Branch** (empty: the project's branch, else the repository's default branch) is a version such as `0.0.0+20261208.143012.a1b2c3d`, its date and time (UTC) and the commit. `ansible-galaxy role install acme.nginx` installs the newest; a requirements file can pin one. **Latest versions** keeps only the newest.
5. Save, then **Sync now**, or add a schedule on the **Schedules** tab, so new tags and commits arrive by themselves.

A sync fetches only the tags, or the branch's head, it hasn't looked at yet, and imports each role there as an uploaded role would be. A tag that moved later keeps the versions it was imported with; a role a tag doesn't have gets no version from it. When the filters change, the next sync removes the versions this source brought that they no longer pick; a branch's versions don't remove those its tags brought before.
