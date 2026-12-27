---
title: Install a worker on its own machine
description: Run jobs on a machine of its own, in another network such as a DMZ or beside Glodrik.
---

From version 0.3.0. The installer puts a worker on a machine of its own, to run the jobs of a [worker zone](/administration/worker-zones) such as a DMZ. The worker connects to Glodrik, and Glodrik never connects to the worker.

Without a zone, the worker runs jobs beside the ones on the Glodrik machines: see [Machines for jobs only](/get-started/choose-a-setup#machines-for-jobs-only). Leave out `glodrik_worker_zone` then.

## Open the firewall

The worker's machine connects to the Glodrik machines on these ports:

| Port | For |
|---|---|
| `glodrik_worker_port`, such as 8445 | The API, over HTTPS. This port serves only the workers' endpoints. |
| 6380 | Valkey with TLS, when Glodrik runs on one machine |
| 6379 and 26379 | Valkey and the Sentinels with TLS, when Glodrik runs on [several machines](/get-started/install-several-machines). With two Glodrik machines, 26379 on the database's machine too. |

With your own Valkey (`glodrik_valkey_url`), open its ports instead. If the machines run firewalld or ufw, the playbook opens the ports there, only for the workers' machines. Firewalls between the networks are yours to open.

The machine you run the playbook on needs SSH to all of them, including the worker's.

## Install

1. Prepare the machine as in [Install with Podman or Docker](/get-started/install#prepare-the-host).
2. In the inventory, set the worker port for the Glodrik machines and add the worker's machine to the group `glodrik_workers`:

   ```yaml
   glodrik:
     hosts:
       glodrik.example.com:
     vars:
       glodrik_worker_port: 8445
   glodrik_workers:
     hosts:
       worker-dmz.example.com:
         glodrik_worker_zone: dmz
   ```

   If you set `glodrik_container_engine`, `glodrik_user`, image registries or `glodrik_valkey_url` for `glodrik`, set them for `glodrik_workers` too.
3. Run the playbook. It installs the workers after the Glodrik machines:

   ```sh
   ansible-playbook playbook.yml
   ```

The worker shows on the **Topology** page under **Workers**, with its zone. To run the playbook for the worker alone, include a Glodrik machine, which it takes its secrets from: `--limit glodrik.example.com,worker-dmz.example.com`.

The machine gets only what the worker needs: the workers' token, Valkey's address and password, and the certificates to check Glodrik with. It gets no database password, secret key or signing key.

## Behind a load balancer

Forward `glodrik_worker_port` to each Glodrik machine, as you do `glodrik_port`. The workers use the host name of `glodrik_url` with the worker port. If they reach the load balancer by another address, set it for `glodrik_workers`:

```yaml
glodrik_worker_api_url: https://glodrik-workers.example.com:8445
```

By default, the worker port accepts only the machines in `glodrik_workers`. If the load balancer connects with its own address, list it in `glodrik_worker_sources` for the Glodrik machines.
