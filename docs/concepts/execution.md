---
title: Execution and connections
description: Follow a job from launch to worker to target host.
---

When you launch a template, Glodrik records a job and queues it. A worker prepares the project content and runs Ansible inside the template's execution environment. Output and host results return to Glodrik for viewing in the job history.

See the [architecture diagram](/concepts/architecture) for the services each launch passes through.

## Reach your targets

The execution environment never gets SSH keys or passwords. For a job that connects to hosts, the worker also starts a connection broker. It holds the machine credentials of the hosts in the job and opens the connection to a host when Ansible first needs it: one over SSH, or WinRM for [Windows hosts](/use/windows). Ansible in the execution environment only uses these connections.

- Directly reachable hosts are connected to with the inventory's connection settings and their machine credential.
- A [gateway](/administration/gateways) provides a path to hosts in another network.
- A play on `localhost` runs inside the execution environment. With Podman, containers can't reach the machine they run on by its own address, so such an installation can't manage its own host this way.

Choose an execution environment with the collections and tools that the playbook needs. If a job is waiting, check for a required project or inventory sync, or ask your administrator to check [worker capacity and logs](/administration/operate). If it starts but cannot reach hosts, review the inventory address, machine credentials, and gateway path.
