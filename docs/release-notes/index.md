---
title: Release notes
description: Find application and Ansible collection changes before an update.
sidebar:
  label: Overview
---

## Glodrik

- **0.1.0a2** is a development pre-release. Consult the release page for its published artifacts.
- **0.1.0a1** is the initial release.

These guides also cover features in the current development build. To check whether your installed build supports a feature, compare its UI and its `/api/docs` reference with the relevant guide.

[Application releases](https://github.com/glodrik-forge/glodrik/releases) · [Application changelog](https://github.com/glodrik-forge/glodrik/blob/main/CHANGELOG.md)

## Ansible collection

- **1.0.1** keeps the reporting callback inactive in Glodrik's own jobs and handles ansible-core versions before and after 2.19.
- **1.0.0** introduces reporting for `ansible-playbook` runs.

[Collection releases](https://github.com/glodrik-forge/ansible-collection-glodrik.report/releases) · [Collection changelog](https://github.com/glodrik-forge/ansible-collection-glodrik.report/blob/main/CHANGELOG.md)

For a Podman deployment, [back up and update](/administration/backup-and-upgrade). For the callback, [install the version served by your instance](/collection/setup).
