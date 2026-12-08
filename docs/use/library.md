---
title: Library
description: Publish collections and roles, install them with ansible-galaxy, and copy content from other Galaxy servers and git repositories.
---

The **Library** is each organization's own Galaxy server. `ansible-galaxy` publishes to it and installs from it, and Glodrik's project syncs and CLI test runs install from it without extra setup. It has collections and standalone roles.

## Namespaces and who may do what

A collection's name starts with its namespace: `acme` in `acme.tools`. Open **Library → Namespaces → New namespace**, choose a name (lowercase letters, digits and `_`), and an owner: a team or the whole organization. The name can't change later.

| Role on the namespace | May |
| --- | --- |
| Viewer | See and install its collections and roles. |
| Editor | Publish and upload versions, deprecate and delete collections, roles and versions, edit the namespace and its notifications. |
| Admin | As editor, and grant access on the namespace's **Permissions** tab. |

Everyone in the organization sees and installs an organization's namespace. A team's namespace is visible to the team and to the teams it's shared with. A namespace is either published to or filled by syncs from Galaxy servers, never both; roles from git tags count as published.

A namespace's **Notifications** tab sends its imports' events (uploads and publishing) to notifiers, as a project's tab does for its syncs.

A namespace's icon shows beside it and its collections and roles. Editors upload one with **⋮ → Upload icon**: a PNG, JPEG, GIF, WebP or SVG of at most 512 KB. Namespaces filled by remote sources get the icon of the server's namespace of the same name, such as galaxy.ansible.com's; an uploaded icon replaces it, and syncs keep it.

## Publish a collection

Build the collection and publish it with a [personal API token](/api/authentication) of a namespace editor:

```sh
ansible-galaxy collection build --output-path dist
ansible-galaxy collection publish dist/acme-tools-1.2.0.tar.gz \
  --server https://glodrik.example.com/api/library/Acme/ --token "$GLODRIK_TOKEN"
```

Or open the namespace and choose **Upload**, then drop the tarball. `ansible-galaxy` publishes roles only to galaxy.ansible.com; to publish roles from CI, tag them in git and let a [remote source](#import-roles-from-git-tags) import the tags.

Glodrik then imports the version as a job, without network, in its management execution environment. The import checks the manifest and each file's checksum and reads the README, `meta/runtime.yml` and the documentation of each module and plugin. The job's output is the version's **Import log**; a failed import shows up in **Jobs** with its reason, such as "Manifest doesn't match the files". The version can be installed once its import succeeded.

A version can't change: the same version with other content is refused ("Version already exists"); the same file again changes nothing. The largest tarball is set on the **Settings** page (default 100 MB).

## Install

**Library → Install** shows the organization's URL and an `ansible.cfg` to copy:

```ini
[galaxy]
server_list = glodrik

[galaxy_server.glodrik]
url = https://glodrik.example.com/api/library/Acme/
```

Give `ansible-galaxy` your token in the environment, then install as from any Galaxy server:

```sh
export ANSIBLE_GALAXY_SERVER_GLODRIK_TOKEN=<your token>
ansible-galaxy collection install acme.tools:1.2.0
```

A token installs what its user may see.

**Project syncs and CLI test runs** install their requirements files from the organization's **Galaxy servers** (**Organization → Galaxy servers**). The Library is the first entry of a new organization; each job gets a token of its own that sees what the project's owner may use. Organization admins can move or remove the entry. Collections the Library doesn't have come only from servers listed after it; add a remote source to copy them into the Library instead.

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

**Library → Roles** lists the standalone roles and the roles in the latest version of each collection, named as playbooks use them (`acme.linux.ssh`); the **Packaged** filter tells them apart. A standalone role's page has the tabs of a collection's page without **Contents**: its README is on **Details**, its **Dependencies** are the roles it needs. Sections a README folds with `<details>`, as docsible writes argument specs, show folded as on GitHub and GitLab. A role in a collection opens its collection's **Contents** with the role's documentation.

## A collection's page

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

Editors deprecate a collection or role and delete it with **⋮** on its page or in the lists. Deprecated ones are marked and still install. Deleting a version, or a collection or role with all its versions, names the projects whose last sync installed it; their next sync needs another version. A collection or role whose last version was deleted stays, empty, until it's deleted itself.

## Copy collections from other servers

A **remote source** is a Galaxy server whose collections and roles the Library copies (galaxy.ansible.com, an Automation Hub, or another Glodrik's Library), or a git repository whose tags it imports as a role's versions ([below](#import-roles-from-git-tags)).

1. Open **Library → Remote sources → New remote source**. Enter the server's URL and, if it needs one, a credential of the type **Galaxy** (for Automation Hub with its SSO URL). Proxy and certificate authorities are set as for projects.
2. Under **Collections**, list what to copy, one per line as in a requirements file: `community.general >=8.0,<10`, or a namespace alone, such as `ansible`, for all its collections. Under **Roles**, list standalone roles, such as `geerlingguy.docker`, with an exact version if you want only that one (`geerlingguy.docker 7.4.1`).
3. Optionally narrow it under **Filters**: a pattern the version must match, only the latest versions, only versions whose `requires_ansible` allows a given ansible-core version, pre-releases. **Download dependencies** (on by default) copies what the synced versions require; turn it off when the list already names every dependency.
4. Save, then **Sync now**.

A sync is a job: it downloads what's new, checks each file against the server's checksum and imports each version as an upload would be. Synced collections and roles go into the namespace of their name, which the sync creates with the source's owner. When the filters change, the next sync removes the versions this source brought that they no longer pick, such as those whose `requires_ansible` no longer fits the ansible-core version. It keeps versions the server no longer lists, uploads and versions from other sources, and collections or roles no longer named in "What to sync". A sync also copies the icons of the namespaces it fills when they changed on the server.

A worker downloads and imports several versions at once and runs several Library jobs beside its other jobs, as many as its CPUs allow. A first sync of a large collection with all its versions still takes a while (all of `community.general`, over 300 versions, about ten minutes on 8 CPUs); the **Latest** filter keeps it short.

Editors of the source's owner create and change it; users who may use it sync it.

A source's **Schedules** tab syncs it by a schedule, as for projects; a run is skipped while a sync of the source runs. Its **Notifications** tab sends its syncs' events to notifiers.

## Import roles from git tags

A role developed in its own git repository comes into the Library from its tags: each tag is a version.

1. Open **Library → Remote sources → New remote source** and choose the type **Git repository**.
2. Choose a **Project** whose repository it is: the sync uses the project's URL, credential, proxy and certificate settings. Or choose none and enter the repository's URL (`https://`, `ssh://` or `git@host:path`), a **Source control** credential if it isn't public, and the connection settings.
3. Under **Role**, enter the name it gets in the Library, such as `acme.firewall`. It goes in that namespace like an upload: you, and whoever syncs the source (a schedule's owner), must be its editors. A namespace that doesn't exist yet is created for the source's owner. Leave **Tag** empty for every tag the **Filters** let through (a pattern the tag must match, only the latest tags, pre-releases such as `v2.0.0-rc.1`), or enter one tag.
4. Save, then **Sync now**, or add a schedule on the **Schedules** tab, so new tags arrive by themselves.

A sync lists the repository's tags, fetches only the new ones that the filters pick, and imports each as an uploaded role would be. A tag that moved later keeps the version it was imported with. When the filters change, the next sync removes the versions this source brought that they no longer pick.
