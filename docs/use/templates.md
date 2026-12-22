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

## Launch by webhook

*Since Glodrik 0.2.3.* Other systems and git servers can launch a template by calling its webhook. Select **Enable webhooks** in the template's settings. Then, on its **Permissions** tab, under **Webhook secrets**, select **New secret**: name it after the system that uses it and choose its **Source**. Enter the payload URL and the secret at that system; the secret isn't shown again. Each system gets its own secret, so one template can be launched by GitLab and by Satellite. Calls are refused while the webhook is off or the template has no secret. Turning it on needs edit on the template, making secrets needs admin.

A webhook job runs for the template's team, shown as **Runs as**, not with a user's rights: it keeps working when the person who set it up leaves. Prompts other than the survey and extra variables aren't asked. The job's page shows that a webhook launched it, and with which secret. A copy of the template keeps **Enable webhooks** but not the secrets.

### From any system

Choose **Any system** for systems such as NetBox, Red Hat Satellite, or Alertmanager. Every call launches the template. The caller proves the secret in one of these ways:

- the header `Authorization: Bearer <secret>`, which most systems can add as a custom header;
- an HMAC-SHA512 signature of the body in `X-Hook-Signature`, which NetBox sends when you enter the secret as the webhook's **Secret**;
- an HMAC-SHA256 signature of the body in `X-Hub-Signature-256: sha256=<signature>`.

A JSON body gives the job its variables, as a launch does:

- a key named like a survey question answers it, checked as at launch; a required question without an answer refuses the call;
- other keys are extra variables if the template prompts for extra variables, otherwise they're ignored, so fields a system always sends don't get in the way.

The whole body also reaches the job as `glodrik_webhook_payload`: parsed if it's JSON, else as text. Ansible never evaluates templates in what a call sent, so a value such as `{{ lookup('pipe', 'id') }}` stays plain text, also when the job is launched again. For example, a NetBox event rule on devices whose webhook body template is `{"device": "{{ data.name }}"}` answers a survey question `device`.

### From a git server

Choose **GitHub Enterprise**, **GitLab**, **Gitea or Forgejo**, or **Bitbucket Data Center**, and enter the secret as the webhook's secret, or as GitLab's secret token. A git server's source needs a git project. These events launch the template:

- a push to the template's branch, else the project's branch, else the repository's default branch. Bitbucket doesn't send the default branch: set the template's or the project's branch;
- an opened or reopened pull request (merge request), or new commits on one, from a branch of the same repository. Pull requests from forks are ignored, as their code would run with the template's credentials. The job runs the pull request's branch, so the project must allow a branch per template.

Events from other repositories launch the template too, so a pipeline repository can be triggered by others: the secret decides. The job syncs the project first and runs its commit. It gets `glodrik_webhook_event` (`push` or `pull_request`), `glodrik_webhook_commit`, `glodrik_webhook_branch` (a pull request's branch), and the event as `glodrik_webhook_payload`. Other events, such as issues, are ignored.

### Report the result to the git server

For a git server's secret, choose a source control credential under **Report result to git server**. Its token must be allowed to set commit statuses (Bitbucket: an HTTP access token). The git server then shows the job at the commit, as it shows CI: pending when it's launched, then passed, failed, or canceled, with a link to the job. It's named `glodrik/<template name>`. Glodrik sends the token only to the project's git server; the job's page shows **Result to git server** and why a result wasn't reported, for example for a repository on another server. A git server that's unreachable is tried again after 1, 5, and 30 minutes.

## Run jobs of a template at the same time

Jobs of the same template run one after another, so a schedule and a launch by hand don't change the same hosts at once. The next job shows why it waits. Select **Allow simultaneous jobs** in the template if its jobs may overlap, for example because each one works on different hosts. Jobs of different templates don't wait for each other.

How many jobs run at a time in total depends on the [worker](/administration/operate#set-how-many-jobs-run-at-a-time).

## Check changes and past runs

Use a host limit to try changes on a small set of hosts first. Verify the target names, credentials, and Git revision on the resulting [job](/use/jobs).

The template's tabs give you its survey, job history, schedules, notifications, permissions, and statistics. Use the template-specific history to investigate past runs without searching across the entire organization.
