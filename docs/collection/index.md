---
title: Ansible collection
description: Record the results of existing Ansible runs in Glodrik.
sidebar:
  label: Overview
---

The `glodrik.report` collection provides a callback for your local Ansible setup. Keep running `ansible-playbook` on your own controller or runner. The callback sends run details, task events, and the final recap to a team in Glodrik.

- [Install and configure the callback](/collection/setup).
- [Find reported runs and understand what they contain](/collection/reported-runs).

To run a working copy on a Glodrik worker, use the [Glodrik CLI](/cli).
