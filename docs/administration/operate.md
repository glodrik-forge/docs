---
title: Operate a Glodrik instance
description: Check services and worker capacity, configure system settings, and inspect audit records.
---

## System settings

Open **Settings** as a system administrator. Under **General**, **Public address** is the address users open, including the port. Notification links and the SSO callback use it. The installer sets it to `https://<name>:8443` from the name you gave at installation, so the field is locked there. To change it, set `glodrik_url` in the installer's inventory, [replace the certificate](/get-started/install#configure-https-trust) if the name changed, and run the playbook again. The other sections cover single sign-on, jobs and workers (timeouts, gateway certificate validity, how long jobs get stored facts, the largest test run upload, masking patterns), monitoring with OpenTelemetry, and retention. A value set in the service's environment wins and locks its field; see [Environment variables](/administration/environment-variables).

Use **Organization** for organization-level defaults, such as machine and Vault credentials, the execution environment, and Galaxy servers. Keep access grants scoped to the teams and resources that need them.

## Check the runtime

Use the [architecture diagram](/concepts/architecture) to identify which services handle the step that is failing.

`glodrikctl status`, run as root or as the `glodrik` user, shows whether each container runs. [Troubleshoot an instance](/administration/troubleshooting) has the logs, a shell beside a container, and what to check for common problems.

Open **Topology** to inspect services, machines, workers, brokers, and gateways. If jobs wait for capacity, check that a worker is online and review its running jobs. A worker of another version than Glodrik's shows **other version** and gets no jobs until it's updated, so update Glodrik and all its workers together. If environment startup fails, check whether the worker can pull the image and whether it has space to run it.

## Set how many jobs run at a time

Open **Topology**, select **Workers** and edit the worker:

| Field | Meaning | Default | Variable |
| --- | --- | --- | --- |
| **Jobs at a time** | Playbook runs, project syncs and inventory syncs | One per 2 CPUs | `GLODRIK_WORKER_PARALLEL_JOBS` |
| **Library jobs at a time** | Imports and remote source syncs, beside the other jobs | One per 4 CPUs | `GLODRIK_WORKER_LIBRARY_JOBS` |
| **Versions each Library job imports at once** | Collection and role versions | The CPUs divided by the Library jobs | `GLODRIK_WORKER_LIBRARY_THREADS` |

The defaults are lower on machines with little RAM; see [Choose a size](/get-started/install#choose-a-size). A change applies within 15 seconds, and running jobs go on. A variable in the worker's environment wins and locks its field.

Jobs of the same template still run one after another, unless the template [allows simultaneous jobs](/use/templates#run-jobs-of-a-template-at-the-same-time).

A worker that copies projects has self-healing among its settings too.

## Start and stop the services

From version 0.2.1, `glodrikctl` starts and stops all of Glodrik's containers, with Podman or Docker. Run it as root or as the `glodrik` user:

```sh
glodrikctl status
glodrikctl stop
glodrikctl start
glodrikctl restart
glodrikctl stop --all
```

`stop` leaves the HTTPS proxy running: until the next `start`, browsers get a maintenance page that reloads by itself, and API clients get status 503. `stop --all` stops the proxy too. The installer shows the same page while it updates Glodrik. A stopped Glodrik starts again when the host boots. On a gateway's machine, `glodrikctl` does the same for the gateway.

Stopping the worker lets running jobs finish, for at most 5 minutes. Jobs waiting for a free slot run after the next start.

The installer writes the files in `~/.config/glodrik` again on each run, except `ca` and `tls`, so changes to the others are lost. Change settings on the **Settings** page instead.

## Audit changes

Open **Audit log** to investigate changes, sign-ins, and automation activity. Filter by actor, action, or time and open an event for details. Where permitted, export the matching records or verify audit integrity. Review retention settings when you decide how long history should stay available.

## Remove an installation

This deletes all of Glodrik's data, including job history and stored credentials. Make a [backup](/administration/backup-and-upgrade) first if you may need it again.

With Podman:

```sh
glodrikctl stop --all
systemctl --user disable glodrik-proxy.socket
rm ~/.config/containers/systemd/glodrik* ~/.config/systemd/user/glodrik-proxy.socket
systemctl --user daemon-reload
podman volume rm glodrik-postgres glodrik-valkey glodrik-library glodrik-worker
podman network rm glodrik-web glodrik-api glodrik-db glodrik-valkey glodrik-egress
podman secret rm $(podman secret ls -q --filter name=glodrik-)
rm -rf ~/.config/glodrik ~/.local/share/glodrik ~/.config/glodrikctl.conf
```

On several machines, also remove the volume `glodrik-sentinel` where it exists. The database's own machine has no proxy socket and fewer volumes and networks: errors about those are harmless.

With Docker:

```sh
export XDG_RUNTIME_DIR=/run/user/$(id -u)
docker compose -f ~/.config/glodrik/compose.yml down -v
rootlesskit rm -rf ~/.config/glodrik
rm ~/.config/glodrikctl.conf
```

Then, as root: `rm /usr/bin/glodrikctl` and, from version 0.3.0, `rm -r /etc/glodrik-installer`.
