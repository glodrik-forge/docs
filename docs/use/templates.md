---
title: Templates
description: Create a repeatable launch configuration for a playbook.
---

1. In **Templates**, choose the folder where the template should live and select **New template**.
2. Select the project and playbook, the inventory, and keep the [default execution environment](/use/environments#default-execution-environment) or choose another one that has the required dependencies. If the playbook is missing, verify that the project has synced and that you are looking at the intended branch.
3. Set the limit: the hosts or groups to run on, or `all` for every host of the inventory. Add extra variables or Vault credentials if needed. Choose the job type (**Run** or **Check**) and, under **Run options**, set [tags and other options](#run-options) of `ansible-playbook` if the jobs need them.
4. Select the speech bubble beside each setting the person launching may change, such as the limit or the inventory. A filled bubble means prompt on launch; the count at the top shows how many there are, and selecting it outlines them.
5. Select **Preview launch** to see the launch dialog the form's settings make, before you save. *Since Glodrik 0.3.0.*
6. Save. To collect answers from the person launching, add a [survey](/use/surveys) on the template's **Survey** tab.
7. Open the template and select **Launch**. Change the prompted settings, answer the survey, review the inputs, then follow the job's output.

## Prompt on launch

A template can prompt for its inventory, machine credential, Vault credentials, application credentials, execution environment, branch, limit, extra variables, timeout, and its [run options](#run-options) except force handlers and become. The launch dialog starts with the template's own settings. Everything else stays as the template sets it; Glodrik refuses a launch that changes it.

Launching needs run on the template. Choosing a credential, inventory, or execution environment other than the template's also needs use on it. The limit is never empty. To run on every host, enter `all`. Extra variables entered at launch are added to the template's, and survey answers win over both.

A schedule of the template can make the same choices. A relaunch reuses the job's choices, its run options included; force handlers and become come from the template. If the template no longer prompts for one of them, launch the template anew.

*Since Glodrik 0.3.0.* With the inventory's speech bubble filled, the template's **Inventory** may be **None: chosen at launch**. Each launch and schedule then chooses one. Webhooks and host requests launch with the template's own inventory, so they need one, and the **Variables** tab has no hosts to show without it.

If the job's machine credentials [ask for secrets at launch](/use/credentials#ask-for-secrets-at-launch), the launch dialog has a **Secrets** step for them, and a relaunch asks for them again.

**Preview launch** opens this dialog without launching or saving anything: in the template's form with the values you just entered, on the **Survey** tab, and in the survey editor. It asks for the same prompts, survey questions, and secrets as a launch. You can change values and answers to see how the dialog reacts.

## Run options

*Since Glodrik 0.3.0.* A template sets these options of `ansible-playbook` for its jobs. Left empty or off, Ansible's default applies.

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

*Since Glodrik 0.3.0.* In the template's row of the **Templates** list, or on its page, select **More actions**, then **Copy**. Enter a name and choose a folder of the same team; the copy opens. The copy has the template's settings, prompts, and survey, and the defaults of the survey's password questions if you may edit the template. Its schedules, permissions, and notifications stay with the original. Copying needs edit on the chosen folder and use on the project, inventory, and credentials, as creating the template would.

## Launch by webhook

*Since Glodrik 0.3.0.* Other systems and git servers can launch a template by calling its webhook. Select **Enable webhooks** in the template's settings. Then, on its **Permissions** tab, under **Webhook secrets**, select **New secret**: name it after the system that uses it and choose its **Source**. Enter the payload URL and the secret at that system; the secret isn't shown again. Each system gets its own secret, so one template can be launched by GitLab and by Satellite. Calls are refused while the webhook is off or the template has no secret. Turning it on needs edit on the template, making secrets needs admin.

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

## Let hosts request runs

*Since Glodrik 0.3.0.* A host of the template's inventory can ask for a run of the template on itself, for example a laptop that comes online, or a machine at a branch office with a changing address. Glodrik doesn't need to know where the host is, or dynamic DNS for it: it can connect to the address the host reports. Hosts send their requests to a port of their own, which serves nothing else, so only their networks need to reach it. Your administrator opens it at [installation](/get-started/install#let-hosts-request-runs).

1. In the template's settings, select **Allow host requests** and save.
2. On the template's **Permissions** tab, under **Host requests**, select **Edit**. Choosing how hosts prove who they are needs admin on the template, as webhook secrets do.
3. Under **Host authentication**, choose **Token**, or **Client certificate** with the **Certificate authority** that signs the hosts' certificates (a credential of type CA) and the rules under **Certificate names the host**.
4. Select **Use the address the host reports** for hosts without a fixed address. Glodrik then connects to the `address` in the request, else to the address the request came from, instead of the inventory's. Have hosts behind NAT report an address Glodrik can reach, such as their VPN address.
5. Save. The card shows the **Request URL** hosts call.

A host request runs the template for its team, shown as **Runs as**, on that host only. Only hosts of the template's inventory are accepted, and not while they're [disabled](/use/inventories#disable-a-host). While a host's request job is queued or running, its next request is refused. The job's page shows which host asked and the address Glodrik connected to. That address is for this job only, and a relaunch uses it again; the inventory doesn't change. A copy of the template has the same settings.

### Prove the host with a token

Each host has a token of its own, for every template of its inventory. Put it on the host in one of two ways:

- **Shown once:** open the host in its inventory and select **New token** beside **Host request token**. Copy the token into your image, device management or configuration code: it isn't shown again. This works for hosts Glodrik has never reached.
- **Handed by a job:** a job of a template with token authentication gives each of its hosts the token as the variable `glodrik_host_request_token`, and the request URL as `glodrik_host_request_url`, so the run can set the host up to send requests, for example with a systemd timer or a scheduled task at login. Hosts without a token get one then. Glodrik masks it in the job's output.

**New token** also replaces a token, for example for a laptop that was lost: the old one stops working at once.

**Deleting a host deletes its token.** A host created again with the same name is a new host without a token, and the token on the machine doesn't work for it any more: give it a new one, shown once or by a job, before its next request. The same goes for a host that a source removes and brings back later, and for the hosts of a copied inventory.

### Prove the host with a client certificate

The host sends a certificate that the template's certificate authority signed. The rules under **Certificate names the host** say where the certificate names the host and what it must say there; one matching rule is enough:

| Field | Where in the certificate |
|---|---|
| **Subject alternative name: DNS** | A DNS name of its subject alternative names, as Active Directory Certificate Services, FreeIPA and most other CAs put a machine's name |
| **Subject alternative name: IP address** | An IP address of its subject alternative names |
| **Subject: common name** | The `CN` of its subject, for CAs that put the name only there |

The value is text with the host's variables as `{{ name }}`: `inventory_hostname`, or any of the host's own variables. Filters and expressions aren't allowed. Names compare in any case. For example:

- `{{ inventory_hostname }}` as DNS name, the default: the certificate names the host as the inventory does.
- `{{ glodrik_fqdn }}` as DNS name, for inventories with short names: set `glodrik_fqdn` on each host to its full name. A host without the variable doesn't match this rule.
- `{{ inventory_hostname }}.corp.example.com` as common name, for short inventory names and a CA that writes the full name into the subject.

### Send a request

The request is a `POST` with a JSON body. `host` is the host's name in the inventory, `address` the address to connect to (used only with **Use the address the host reports**), and `vars` answers the [survey](/use/surveys) and gives extra variables, as a [webhook](#from-any-system) body does. With a token:

```sh
curl --fail -X POST "$URL" \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"host": "laptop-042", "address": "10.8.0.17"}'
```

With a client certificate, from Windows PowerShell:

```powershell
$cert = Get-ChildItem Cert:\LocalMachine\My | Where-Object { $_.Subject -eq "CN=laptop-042" }
Invoke-RestMethod -Method Post -Uri $Url -Certificate $cert -ContentType "application/json" `
  -Body '{"host": "laptop-042"}'
```

`host` is required with both kinds of authentication. Glodrik answers with the job. A refused request says why: a wrong token (401), a certificate that isn't accepted for the host (403), a disabled host or a job that's still running (409).

## Run jobs of a template at the same time

Jobs of the same template run one after another, so a schedule and a launch by hand don't change the same hosts at once. The next job shows why it waits. Select **Allow simultaneous jobs** in the template if its jobs may overlap, for example because each one works on different hosts. Jobs of different templates don't wait for each other.

How many jobs run at a time in total depends on the [worker](/administration/operate#set-how-many-jobs-run-at-a-time).

## Keep facts between jobs

*Since Glodrik 0.3.0.* With **Fact cache** on (the default), the template's jobs get the facts that earlier jobs gathered on their hosts, and store what they gather, including facts set with `ansible.builtin.set_fact` and `cacheable: true`. A play with `gather_facts: false` can then use the facts of its hosts and of other hosts in the inventory. Facts are given to jobs for 4 hours after they were gathered, unless an administrator changed **Facts given to jobs for** in **Settings**; older ones stay on the host's page. Turn **Fact cache** off for a template whose jobs should neither get nor store facts.

Each host's **Facts** tab shows its facts and what jobs changed in them: see [Inventories](/use/inventories#see-a-hosts-facts).

## Run commands

*Since Glodrik 0.3.0.* Every team has a template named **Run commands** for ping, setup, command, or shell on hosts you choose, started from the inventory pages: see [Run commands on hosts](/use/inventories#run-commands-on-hosts).

## Check changes and past runs

Use a host limit to try changes on a small set of hosts first. Verify the target names, credentials, and Git revision on the resulting [job](/use/jobs).

The template's tabs give you its survey, job history, schedules, notifications, permissions, and statistics. Use the template-specific history to investigate past runs without searching across the entire organization.
