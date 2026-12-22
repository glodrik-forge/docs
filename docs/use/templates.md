---
title: Templates
description: Create a repeatable launch configuration for a playbook.
---

1. In **Templates**, choose the folder where the template should live and select **New template**.
2. Select the project and playbook, the inventory, and keep the [default execution environment](/use/environments#default-execution-environment) or choose another one that has the required dependencies. If the playbook is missing, verify that the project has synced and that you are looking at the intended branch.
3. Set the limit: the hosts or groups to run on, or `all` for every host of the inventory. Add extra variables or Vault credentials if needed. Choose the job type (**Run** or **Check**) and, under **Run options**, set [tags and other options](#run-options) of `ansible-playbook` if the jobs need them.
4. Select the speech bubble beside each setting the person launching may change, such as the limit or the inventory. A filled bubble means prompt on launch; the count at the top shows how many there are, and selecting it outlines them.
5. Save. To collect answers from the person launching, add a [survey](/use/surveys) on the template's **Survey** tab.
6. Open the template and select **Launch**. Change the prompted settings, answer the survey, review the inputs, then follow the job's output.

## Prompt on launch

A template can prompt for its inventory, machine credential, Vault credentials, application credentials, execution environment, branch, limit, extra variables, timeout, and its [run options](#run-options) except force handlers and become. The launch dialog starts with the template's own settings. Everything else stays as the template sets it; Glodrik refuses a launch that changes it.

Launching needs run on the template. Choosing a credential, inventory, or execution environment other than the template's also needs use on it. The limit is never empty. To run on every host, enter `all`. Extra variables entered at launch are added to the template's, and survey answers win over both.

A schedule of the template can make the same choices. A relaunch reuses the job's choices, its run options included; force handlers and become come from the template. If the template no longer prompts for one of them, launch the template anew.

## Run options

*Since Glodrik 0.2.3.* A template sets these options of `ansible-playbook` for its jobs. Left empty or off, Ansible's default applies.

| Option | What it does |
|---|---|
| **Job type** | **Run** changes the hosts. **Check** runs the playbook without changing them and reports what it would change (`--check`); tasks that don't support check mode are skipped. |
| **Job tags** | Only tasks with one of these tags run (`--tags`). The tags of the playbook's plays are offered from the project's last sync; you can also type others. |
| **Skip tags** | Tasks with one of these tags don't run (`--skip-tags`). |
| **Verbosity** | How much the output shows, from 0 (Normal) to 5 (WinRM debug), as `-v` to `-vvvvv`. |
| **Forks** | How many hosts Ansible works on at the same time. 0 takes the project's `ansible.cfg`, or else Ansible's 5. |
| **Start at task** | The name of the task to start at, as the output shows it. The tasks before it don't run. |
| **Diff mode** | The output shows the changes to files and templates (`--diff`). |
| **Force handlers** | Notified handlers run even if a task fails on the host (`--force-handlers`). |
| **Become** | Every play runs with become (`--become`). The become password comes from the host's credential. |

Select the speech bubble beside an option to let the person launching, or a schedule, choose another value, for example **Check** before a real run. Force handlers and become have no prompt: they are the template's. The [job](/use/jobs) page shows the options a job ran with under **Options**, and **Compare with** lists the options that differ between two runs.

Diff mode and higher verbosity show more of what the playbook handles. Glodrik masks secrets in that output as in the rest of it.

## Copy a template

*Since Glodrik 0.2.3.* In the template's row of the **Templates** list, or on its page, select **More actions**, then **Copy**. Enter a name and choose a folder of the same team; the copy opens. The copy has the template's settings, prompts, and survey. Its schedules, permissions, and notifications stay with the original. Copying needs edit on the chosen folder and use on the project, inventory, and credentials, as creating the template would.

## Run jobs of a template at the same time

Jobs of the same template run one after another, so a schedule and a launch by hand don't change the same hosts at once. The next job shows why it waits. Select **Allow simultaneous jobs** in the template if its jobs may overlap, for example because each one works on different hosts. Jobs of different templates don't wait for each other.

How many jobs run at a time in total depends on the [worker](/administration/operate#set-how-many-jobs-run-at-a-time).

## Check changes and past runs

Use a host limit to try changes on a small set of hosts first. Verify the target names, credentials, and Git revision on the resulting [job](/use/jobs).

The template's tabs give you its survey, job history, schedules, notifications, permissions, and statistics. Use the template-specific history to investigate past runs without searching across the entire organization.
