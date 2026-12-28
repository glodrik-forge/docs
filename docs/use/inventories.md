---
title: Inventories
description: Manage hosts, groups, variables, and synchronized inventory sources.
---

## Set up hosts and groups

1. Open **Inventories → New inventory**, choose the owner, and save it.
2. Open **Hosts** to add targets. Give each host a stable inventory name and set its connection address if different. A host without a port uses its group's or credential's, else the connection's default, such as 22 for SSH.
3. Use **Groups** to organize hosts and share variables. Select applicable machine credentials and gateways for your hosts. A host uses its own gateway, else its groups', else the inventory's: set that under **Edit → Connection → Gateway** for hosts that all go through the same gateway or [gateway group](/administration/gateways#use-a-gateway-group). Hosts in a network where only Glodrik can be reached from get a [worker zone](/administration/worker-zones) the same way.
4. Check the effective variables for a host or group before a launch. Review where a value came from when the same key appears at several levels.

[![The Production inventory shows host addresses, their NetBox source, and their last job results.](/media/screenshots/inventory.webp)](/media/screenshots/inventory.webp)

## Disable a host

*Since Glodrik 0.3.0.* Switch a host off to keep it out of jobs without removing it, for example while it's in maintenance. Use the **Enabled** switch in its row of the **Hosts** tab, on its page, or on its form. To switch several at once, select their rows, then select **Enable** or **Disable**. Sourced hosts can be switched off too, and stay off through their source's syncs.

Jobs leave a disabled host out, as if it weren't in the inventory, also from its groups. It keeps its variables, groups, and past results, and the inventory's page counts the disabled hosts. A launch whose delegate hosts name a disabled host is refused.

A source can disable the hosts it reports, such as stopped virtual machines: see [Disable hosts from a source](#disable-hosts-from-a-source).

## See a host's facts

*Since Glodrik 0.3.0.* A host's **Facts** tab shows the facts that the last job of a template with the [fact cache](/use/templates#keep-facts-between-jobs) gathered: when and by which job, a summary such as the operating system, CPUs, memory, and IP addresses, and all facts to browse and search by name or value. **Expired** means they're older than the time set in **Settings**, so jobs don't get them anymore.

**Changes** lists what jobs changed in the facts, newest first, for the last 50 changes. Facts that change on every run, such as the time, free memory, uptime, and the environment of Ansible's session, are left out. Values the job output masks are masked here too.

To make the next job gather the facts again, select **Clear facts**; this needs edit on the inventory. The changes stay.

## Run commands on hosts

*Since Glodrik 0.3.0.* To run a single module on hosts without writing a playbook, select **Run commands**. It's on every inventory, host, and group page, in every row of the **Inventories** list and of the **Hosts** and **Groups** tabs, and above these lists. Above the **Hosts** and **Groups** tabs it runs on the rows you select, or on all hosts if you select none. The launch opens with the inventory and the limit filled in; you can change both. Then choose the module:

- **ping** checks that Glodrik reaches the hosts and can run modules there.
- **setup** gathers facts and shows them. Enter names or patterns, such as `ansible_distribution*`, to gather only those; leave it empty for all.
- **command** runs the command you enter, without a shell.
- **shell** runs the command you enter in the host's shell, with pipes and variables.

The job shows each host's output. To run commands on several inventories, select them in the **Inventories** list and select **Run commands**: you answer once, and each inventory gets a job of its own. With none selected, you choose the inventory in the launch.

Run commands is a template that every team has. You need run on it, which operators have, and run or use on the inventory. If several teams' Run commands can run on an inventory, such as one the organization owns, the launch asks which team's to use. That team's settings apply: edit its **Run commands** template to set a machine credential, an execution environment, become, or more prompts, such as the credential. Its name, project, playbook, and survey come with Glodrik and can't be changed, and it can't be copied or deleted. To keep a team's operators from running it, [remove Run](/concepts/access#remove-permissions) from them on the template.

## Copy an inventory

*Since Glodrik 0.3.0.* In the inventory's row of the **Inventories** list, or on its page, select **More actions**, then **Copy**, and enter a name; the copy opens. The copy has the same owner and everything the inventory holds now: its variables and gateway, its hosts and groups with their variables, and the credentials and gateways set on them. Its sources come along with what they last synced; the copy's next sync updates it, and the original stays as it is. Schedules, permissions, and notifications stay with the original. Copying needs edit on the owner and use on the credentials, gateways, projects, and execution environments the inventory uses. The audit log records the copy as one entry instead of an entry for each host.

## Sync from a source

Open the inventory's **Sources** tab. Add a project-backed source by selecting a project and a file, directory, or inventory plugin configuration from it. Select the execution environment and any credentials the plugin needs.

Glodrik also has built-in sources for NetBox, Foreman or Red Hat Satellite, Amazon EC2, and Checkmk, which need no project. Choose the source type, select the matching credential, and enter the plugin options shown on the form.

Run the source's sync, open its job for output, and check the imported hosts and groups. You can combine manually managed entries with multiple sources. Source order affects how overlapping variables are resolved. Edit data managed by a source at its origin, or review the variable layers when you need an inventory override.

A source's `ansible_host` and `ansible_port` become the host's address and port, also when they're templates of the host's own variables, such as `ansible_host: "{{ qemu_vm_ip }}"` with `qemu_vm_ip` in `host_vars`. An address that can't be worked out during the sync, because it needs facts or an undefined variable, is left out with a warning, and the host's name is its address. Logins such as `ansible_user` are left out with a warning too: Glodrik connects through credentials and gateways.

From a source or set by hand, `ansible_connection` can be `ssh`, `psrp` or `winrm` (see [Windows hosts](/use/windows)), or `local`: such a host runs in the execution environment.

Use **Sync after the project** on a project-backed source to pick up project changes automatically or **Update on launch** to refresh before a job, subject to the source's cache setting. An inventory can also [schedule source syncs](/use/schedules).

### Read another branch, limit the hosts

*Since Glodrik 0.3.0.* If the project allows a branch per template, a project-backed source can read its own **Branch, tag or commit**. Each sync of the source then syncs that branch first and reads the commit fetched, as a template with its own branch does. **Sync after the project** isn't offered then, as the project's own syncs are of its branch.

Under **Sync behavior**, **Limit** keeps only the hosts that match a pattern, as Ansible's `--limit` takes it, such as `webservers:!web3`; the sync removes the other hosts the source held. **Verbosity** shows more of what ansible-inventory and the plugin do in the sync's output, as `-v` to `-vvvvv`.

### Credentials and gateways from a source

*Since Glodrik 0.3.0.* A source can set a host's or group's machine credential and gateway by name, so they stay with the host when it leaves the source and comes back:

```yaml
# host_vars/web1.yml
glodrik_gateway: DMZ gateways
# group_vars/windows.yml
glodrik_credential: Windows admin
```

`glodrik_gateway` names a gateway or [gateway group](/administration/gateways#use-a-gateway-group), `glodrik_credential` a machine credential, and `glodrik_zone` a [worker zone](/administration/worker-zones#set-hosts-to-a-zone). Each sync looks the credential and gateway names up among what the inventory's owner may use: its team's own first, then those shared with the team, then the organization's; zones are everyone's. They're fields, not variables: jobs don't see them. A name that isn't found, or that two credentials share at the same level, is a warning in the sync's output, and that host or group gets nothing from it. In the source's `group_vars/all`, they apply to the whole inventory, as Ansible reads `all`.

A source's value beats the one set by hand in the UI. The host's or group's page shows which source set it, and its form shows the field greyed out. The value set by hand comes back when the source no longer sets one. Hand-made hosts, groups and inventory variables can't hold these names: use the fields.

For sources without your own files, such as NetBox, set **Machine credential** and **Gateway** under the source's **Connection**: they apply to the hosts it reports that get none from themselves or their groups. A host's credential and gateway come from the first that sets one: the host, its groups, its sources' **Connection**, the inventory, then for a credential the template's or a default. The template's **Variables** tab shows which one a host gets and where it comes from.

### Disable hosts from a source

*Since Glodrik 0.3.0.* Under **Sync behavior**, set **Enabled variable** to a host variable that the source reports, such as `status`, or a path into one, such as `runtime.powerState`. Set **Enabled value** to the value that means enabled, such as `running` or `poweredOn`. Without a value, a true value means enabled: `true`, `yes`, `on`, or a number other than 0.

Hosts whose variable has another value are disabled while the source reports them so; their **Enabled** column shows which source. A host without the variable stays enabled. The hand switch can't turn such a host on: change the source's enabled variable instead. A change to either field applies at once to what the source last synced.
