---
title: Choose a setup
description: Decide how many machines Glodrik needs, and how it reaches hosts in other networks.
---

Several machines and worker zones are available from version 0.3.0. For Kubernetes and OpenShift, see [Install on Kubernetes or OpenShift](/get-started/install-kubernetes).

| You need | Setup |
|---|---|
| Glodrik on one machine | [One machine](#one-machine) |
| Collections from the internet, while Glodrik has no internet access | [A worker with internet access](#a-worker-with-internet-access) |
| Glodrik keeps running when a machine fails | [Two machines](#two-machines) or [three or more](#three-or-more-machines) |
| More jobs at a time, away from the web UI and API | [Machines for jobs only](#machines-for-jobs-only) |
| Hosts in networks Glodrik can't reach directly | Any of them, with [gateways or worker zones](#reach-hosts-in-other-networks) |

You can start with one machine and [add others later](/get-started/install-several-machines#add-or-remove-a-machine), once the database, the Library's storage and the job queue are where all machines reach them.

## One machine

Everything runs on one machine, as in [Install with Podman or Docker](/get-started/install). If the machine is down, so is Glodrik.

## A worker with internet access

The [Library](/use/library) is part of Glodrik and stays on its machine. What needs the internet is only the sync of its remote sources, such as Ansible Galaxy. Run these on a worker in a network with internet access:

1. [Install a worker](/get-started/install-worker) there, with a zone such as `internet`.
2. Set **Worker zone** to `internet` in the [Library remote sources](/use/library) that need it.

The worker downloads the collections and roles and sends them to Glodrik. Your projects then install them from the Library.

```yaml
glodrik:
  hosts:
    glodrik.example.com:
  vars:
    glodrik_worker_port: 8445
glodrik_workers:
  hosts:
    worker-internet.example.com:
      glodrik_worker_zone: internet
```

## Two machines

Two machines run all of Glodrik behind your load balancer. Without a third machine, PostgreSQL and Valkey must be your own, and both must keep running when a Glodrik machine fails:

```yaml
glodrik:
  hosts:
    glodrik-1.example.com:
    glodrik-2.example.com:
  vars:
    glodrik_url: https://glodrik.example.com
    glodrik_database_url: "{{ vault_glodrik_database_url }}"
    glodrik_valkey_url: "{{ vault_glodrik_valkey_url }}"
    glodrik_library_dir: /srv/glodrik-library
```

A single Valkey is enough to run, but while it's down, no jobs start. With a third machine in `glodrik_database`, the installer sets up PostgreSQL there, and Valkey with failover on all three. That PostgreSQL has no failover: while its machine is down, so is Glodrik.

## Three or more machines

Three machines run all of Glodrik behind your load balancer, including Valkey with failover. PostgreSQL is your own, with failover if you want Glodrik to survive the loss of any machine. The Library is on a shared directory or in an S3 bucket. See [Install on several machines](/get-started/install-several-machines).

If only a network with internet access may sync the Library's remote sources, add [workers there](#a-worker-with-internet-access). With two or more in the same zone, the syncs go on when one is down.

## Machines for jobs only

A machine in `glodrik_workers` without a zone runs jobs beside the Glodrik machines. It can join one Glodrik machine or several:

```yaml
glodrik_workers:
  hosts:
    worker-1.example.com:
    worker-2.example.com:
```

Each job goes to the least busy worker. The Glodrik machines have a worker too. To keep jobs off them, disable their workers in **Topology → Workers**; at least one worker without a zone must stay enabled.

These workers do the same as the ones on the Glodrik machines, so they need the same access: to your git servers, inventory sources, container registry and hosts. If they use [gateways](/administration/gateways), list the addresses of all worker and Glodrik machines in `glodrik_gateway_allow_from`: by default, a gateway accepts only the Glodrik machines.

## Reach hosts in other networks

Which way your firewall allows connections decides between a gateway and a worker zone:

| Your firewall allows | Use |
|---|---|
| Glodrik's network → the other network | A [gateway](/administration/gateways) there, or two in a [gateway group](/administration/gateways#use-a-gateway-group). One job can reach hosts in several networks. |
| Only the other network → Glodrik's network | A [worker zone](/administration/worker-zones), with one or more workers there. A job runs in one zone. |

You can use both, for different networks.

## Connections

Open these ports in the firewalls between the machines. Where firewalld or ufw is active, the installer opens the ports of Glodrik's own services.

| From | To | Port | When |
|---|---|---|---|
| Users, CLI | Load balancer, or the Glodrik machine | Yours, or 8443 | Always |
| Load balancer | Glodrik machines | 8443 | Several machines |
| Workers on other machines | Load balancer, or the Glodrik machine | `glodrik_worker_port`, such as 8445 | `glodrik_workers` |
| Load balancer | Glodrik machines | `glodrik_worker_port` | `glodrik_workers` and several machines |
| Workers on other machines | Glodrik machine | 6380 (Valkey) | `glodrik_workers` and one Glodrik machine |
| Workers on other machines | Glodrik machines | 6379 (Valkey), 26379 (Sentinel) | `glodrik_workers` and several machines |
| Glodrik machines | Each other | 6379, 26379 | Several machines |
| Glodrik machines | The machine in `glodrik_database` | 5432 | `glodrik_database` |
| Glodrik machines | The machine in `glodrik_database` | 26379 | Two Glodrik machines: it runs the third Sentinel |
| The machine in `glodrik_database` | Glodrik machines | 6379, 26379 | Two Glodrik machines |
| Workers on other machines | The machine in `glodrik_database` | 26379 | `glodrik_workers` and two Glodrik machines |
| Glodrik machines | Your PostgreSQL | Its port | `glodrik_database_url` |
| Glodrik machines, workers on other machines | Your Valkey or Sentinels | Their ports | `glodrik_valkey_url` |
| Workers | Gateways | 2222 | Gateways |
| Workers or gateways | Hosts | 22, or 5986 for Windows | Always |
| Workers | Container registry | 443 | Always |
| Workers without a zone | Git servers | 443 or 22 | Git projects |
| Workers | Glodrik machines, workers on other machines, gateways | 22 (SSH) | [Updates from the UI](/administration/backup-and-upgrade#update-from-the-ui) |
| Hosts | Glodrik | `glodrik_host_request_port` | [Host requests](/get-started/install#let-hosts-request-runs) |

Glodrik never opens a connection to a worker. Workers on other machines never connect to PostgreSQL.

The machine that runs the installer needs SSH to all of them.
