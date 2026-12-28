---
title: Execution environments
description: Choose the container image and Ansible dependencies that workers run.
---

1. Open **Environments → New environment**. Choose a name and owner, and enter an image reference such as `registry.example.com/automation/ansible:1.0`.
2. If the registry is private, select a **Container registry** credential for that registry's host.
3. Choose a pull policy and save. Use the environment's inspection to check Ansible, Python, the available tools, and installed collections.
4. Make it a default (see below), select it on a template or an inventory source, or use its name with the CLI's `--ee` option.

For Windows hosts, the image needs [Ansible's Windows libraries](/use/windows#use-an-environment-with-the-windows-libraries).

## Default execution environment

Open **Organization → Defaults** and edit the organization or a team to set its default execution environment. A template set to **Default** runs in its team's default, else the organization's, else Glodrik's management EE. The template's page shows which one applies and where it comes from.

When you change a default, the next job of every template that uses it runs in the new environment. A template with an environment of its own keeps it. Inventory sources don't use these defaults: without an environment of their own, they run in the management EE.

The organization's default has to belong to the organization itself, not to a team. An environment that is a default can't be deleted until you choose another one.

## Pull policy

| Pull policy | Worker behavior |
| --- | --- |
| If missing | Pulls the image if it is absent on that worker. |
| Always | Pulls before each job. Useful with a tag that changes. |
| Never | Uses an image already present on that worker. Provision it on every eligible worker. |

Use an immutable image reference when you need repeatable runs. To diagnose a failed pull, check the exact image reference, registry credential, and worker network access. The environment's **Workers** section shows which workers have the image and whether their digest matches the inspected image.

## Copy an execution environment

*Since Glodrik 0.3.0.* In the environment's row of the **Environments** list, or on its page, select **More actions**, then **Copy**, and enter a name. The copy has the same owner, image, pull policy, and registry credential, for example to try a newer image tag beside the one in use. A copy of the built-in environment is an ordinary one that Glodrik doesn't update.
