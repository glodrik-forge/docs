---
title: Architecture
description: See which services accept requests, dispatch work, and run Ansible on a single host.
---

The [installer](/get-started/install) runs the services below on one Linux host. The hosts in your inventories can be on other networks. On [Kubernetes or OpenShift](/get-started/install-kubernetes), from version 0.2.2, Glodrik's Helm chart runs them as pods, and each job in a pod of its own.

![Single-host Glodrik architecture. Browsers, CLI clients and webhooks connect over HTTPS through the proxy and frontend to the API; inventory hosts send host requests through the proxy too. The API connects to PostgreSQL, Valkey, the identity provider, mail and chat services and Git servers. The worker connects to Valkey too, which carries jobs and events between it and the API. The worker connects to the API on the same host over HTTP to fetch job specifications and report back, and reaches Git and Galaxy servers, container registries and inventory APIs. For each job, the worker starts an execution environment and, when the job connects to hosts, a connection broker. The execution environment installs collections from the Library through the proxy. The broker holds the machine credentials and connects to the inventory hosts, directly or through an SSH gateway on port 2222.](/media/diagrams/single-host-architecture.svg)

## What each service does

| Component | Responsibility |
| --- | --- |
| HTTPS proxy and web frontend | Serve the UI and pass API requests to the API service. Browsers and CLI clients use the same public address. |
| API | Authenticates users, checks permissions, dispatches jobs, and serves job status and output. |
| PostgreSQL | Keeps configuration and job history. Back it up together with the Glodrik configuration directory. |
| Valkey | Transports queued work and job events between the API and workers. |
| Worker | Prepares job inputs and starts the execution environment for each job with its own Podman, whichever engine runs Glodrik, and a connection broker when the job connects to hosts. |
| Execution environment | Runs Ansible with the collections and tools the playbook needs. It gets no logins of your hosts. |
| Connection broker | Holds the job's machine credentials and opens the SSH and WinRM connections to the target hosts, directly or through a configured [SSH gateway](/administration/gateways). Ansible in the execution environment only uses these connections. |

Use [Execution and connections](/concepts/execution) to trace an individual launch. For service status and worker health, see [Operate a Glodrik instance](/administration/operate).
