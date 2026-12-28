---
title: Job runs
description: Follow a run live, diagnose failures, and review past work.
---

Open **Jobs** from the workspace, or the job history on a project or template. Use the available filters to narrow the list by status, target, trigger, or time. Select a run to see its recorded inputs and results.

The **Output** tab lets you filter by host or task result. It shows each task result in its result's color, as Ansible does: ok in green, changed in amber, failed in red, skipped in blue, and ignored in teal. Warnings are amber, and the recap colors each count above zero. The **Hosts** and **Tasks** tabs summarize the run.

[![Job Output tab showing host and result filters, Ansible task events, and the final play recap.](/media/screenshots/job.webp)](/media/screenshots/job.webp)

## Find the failure

1. Open the job's output and look for the first failed or unreachable result. If its message shows `\n`, click the line to see the message with its line breaks; click again to show it as one line.
2. Check host and task results to see which targets were affected and which tasks already changed state.
3. Verify the launch inputs and revision. For connection failures, check host addresses, credentials, and gateway reachability.
4. If the job is a Git or inventory sync, inspect the sync job's own output before retrying the playbook.

Cancel a queued or running job if you need to stop it. Cancellation does not undo changes a task has already made.

## Launch a job again

Select **Launch again** on the job's page. For a Git project, choose **Same commit** to run the job's own revision again, or the latest commit. The job's limit, variables, survey answers, and prompt choices are reused. CLI test runs and externally reported runs have their own launch behavior. See [CLI test runs](/cli/test-runs) and [externally reported runs](/collection/reported-runs).

*Since Glodrik 0.3.0.* When hosts failed or were unreachable, **Launch again** also offers **Failed hosts only**, with their names. The new job runs only on those hosts: their names become its limit. That works even if the template doesn't prompt for the limit, as it only narrows the job's own run.
