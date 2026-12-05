---
title: Templates
description: Create a repeatable launch configuration for a playbook.
---

1. In **Templates**, choose the folder where the template should live and select **New template**.
2. Select the project and playbook, the inventory, and an [execution environment](/use/environments) that has the required dependencies. If the playbook is missing, verify that the project has synced and that you are looking at the intended branch.
3. Set defaults such as a host limit, extra variables, or Vault credentials if needed. Add a [survey](/use/surveys) to collect answers from the person launching.
4. Save, open the template, and select **Launch**. Review the inputs, then follow the job's output.

Use a host limit to try changes on a small set of hosts first. Verify the target names, credentials, and Git revision on the resulting [job](/use/jobs).

The template's tabs give you its survey, job history, schedules, notifications, permissions, and statistics. Use the template-specific history to investigate past runs without searching across the entire organization.
