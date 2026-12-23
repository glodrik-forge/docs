---
title: Credentials
description: Store reusable authentication material and give jobs only what they need.
---

Open **Credentials**, create a credential with an appropriate owner, and choose its type according to where it will be used.

| I need to… | Configure |
| --- | --- |
| Clone a private repository | A source control credential on the project. |
| Connect to a Linux, Unix or [Windows](/use/windows) host | A machine credential at the appropriate inventory, host, or default scope. |
| Decrypt Ansible Vault data | A Vault credential with the vault ID expected by the files or values. |
| Authenticate an inventory plugin or cloud playbook | An application credential matching the plugin, or an environment credential where supported. |
| Reach a service behind a proxy or using a private CA | The applicable proxy or certificate authority credential where Glodrik exposes that field. |

A machine credential's **Platform** decides its fields: Unix connects over SSH, [Windows](/use/windows) over WinRM or SSH. Its connection settings, such as the port, are optional, and the variables of inventories, groups and hosts win over them.

The SSH key of a machine or source control credential may have a passphrase: enter it as **Key passphrase**. If it's wrong, a job warns with the credential's name and goes on without the key, so only the hosts that need it fail; a project sync fails.

Give users permission to use a credential for the intended resource. Limit permission to edit or rotate it. If a form omits an expected credential, check its type, organization, and the user's access. When replacing a credential, inspect its usage first and verify a run with the replacement.

Glodrik masks known secrets in job output. Use Ansible's `no_log: true` on tasks that handle sensitive data, and avoid printing passwords or tokens from playbooks.

## Ask for secrets at launch

*Since Glodrik 0.2.3.* A machine credential's password, become password and key passphrase each have **Prompt on launch**. With it checked, Glodrik doesn't store that secret: whoever launches a job that uses the credential enters it, and a stored value is removed when you save.

A job may use the credentials of its inventory's hosts and groups, and the one for hosts without their own, from the template or a default. The launch dialog's **Secrets** step asks for every secret those credentials ask at launch, also for hosts outside the limit, because a playbook may delegate to them. The job keeps what was entered, encrypted, until it ends; a relaunch asks again.

Schedules, webhooks, host requests and CLI test runs can't enter secrets, so they can't launch jobs that use such a credential. The schedule's last run, or the webhook's answer, says which credentials ask.

## Copy a credential

*Since Glodrik 0.2.3.* In the credential's row of the **Credentials** list, or on its page, select **More actions**, then **Copy**, and enter a name. The copy has the same owner, settings, and stored secrets, which you don't see or enter again. Copying needs permission to edit the credential, as its secrets go along. The copy's secrets stay with its server: if you change its URL to another server, enter them again.
