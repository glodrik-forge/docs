---
title: Templates
description: Create a repeatable launch configuration for a playbook.
---

1. In **Templates**, choose the folder where the template should live and select **New template**.
2. Select the project and playbook, the inventory, and keep the [default execution environment](/use/environments#default-execution-environment) or choose another one that has the required dependencies. If the playbook is missing, verify that the project has synced and that you are looking at the intended branch.
3. Set the limit: the hosts or groups to run on, or `all` for every host of the inventory. Add extra variables or Vault credentials if needed, and a [survey](/use/surveys) to collect answers from the person launching.
4. Select **Prompt on launch** under each setting the person launching may change, such as the limit or the inventory.
5. Save, open the template, and select **Launch**. Change the prompted settings, answer the survey, review the inputs, then follow the job's output.

## Prompt on launch

A template can prompt for its inventory, machine credential, Vault credentials, application credentials, execution environment, branch, limit, and extra variables. The launch dialog starts with the template's own settings. Everything else stays as the template sets it; Glodrik refuses a launch that changes it.

Launching needs run on the template. Choosing a credential, inventory, or execution environment other than the template's also needs use on it. The limit is never empty. To run on every host, enter `all`. Extra variables entered at launch are added to the template's, and survey answers win over both.

A relaunch reuses the job's choices. If the template no longer prompts for one of them, launch the template anew.

Use a host limit to try changes on a small set of hosts first. Verify the target names, credentials, and Git revision on the resulting [job](/use/jobs).

The template's tabs give you its survey, job history, schedules, notifications, permissions, and statistics. Use the template-specific history to investigate past runs without searching across the entire organization.
