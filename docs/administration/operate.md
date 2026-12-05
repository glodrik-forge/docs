---
title: Operate a Glodrik instance
description: Check services and worker capacity, configure system settings, and inspect audit records.
---

## System settings

Open **Settings** as a system administrator. Set the public URL to the address users open, including the port if required. Notification links and the SSO callback use that address. Settings also include date formatting, worker and job timeouts, certificate validity, and retention. Values locked by deployment settings are controlled by the service environment.

Use **Organization** for organization-level defaults, such as machine and Vault credentials and Galaxy servers. Keep access grants scoped to the teams and resources that need them.

## Check the runtime

On a Podman installation, run service commands as the `glodrik` OS user. After switching accounts with `sudo -iu glodrik`, use the user systemd instance:

```sh
export XDG_RUNTIME_DIR=/run/user/$(id -u)
systemctl --user status 'glodrik-*'
podman logs --tail 100 glodrik-api
podman logs --tail 100 glodrik-worker
```

Open **Topology** to inspect services, workers, brokers, and gateways. If jobs wait for capacity, check that a worker is online and review its running jobs. If environment startup fails, check whether Podman can pull the image and whether it has space to run it. Follow the [installer's service management guide](https://github.com/glodrik-forge/glodrik/blob/main/install/podman/README.md#gear-manage-the-services) for start and stop commands.

## Audit changes

Open **Audit log** to investigate changes, sign-ins, and automation activity. Filter by actor, action, or time and open an event for details. Where permitted, export the matching records or verify audit integrity. Review retention settings when you decide how long history should stay available.
