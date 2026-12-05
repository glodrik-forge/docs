---
title: Automation resources
description: Understand the inputs to a repeatable Ansible job.
---

![A template brings together a project, inventory, execution environment, and applicable credentials. Launching it creates a job with recorded inputs, output, and results.](/media/diagrams/template-to-job.svg)

| Resource | What it provides |
| --- | --- |
| Project | Playbooks and related content from a Git repository. |
| Inventory | Hosts, groups, variables, and optional sources that populate them. |
| Credential | Authentication material for a specific purpose, such as Git, SSH, Vault, or an inventory plugin. |
| Execution environment | A container image with Ansible and the runtime dependencies for a run or an inventory source. |
| Template | A saved launch configuration, including a project, playbook, inventory, environment, and optional survey. |
| Job | A record of a particular execution, such as a playbook run or a sync. |

A project's Git credentials let a worker fetch the repository. Credentials for inventory hosts let the playbook connect to those hosts. An environment determines which Ansible version and supporting tools run the playbook.

A template refers to reusable resources so a team can launch the same operation again. A job records what the launch used, including the Git revision when available. Edit the template for future launches and open the job for the history of a completed run.
