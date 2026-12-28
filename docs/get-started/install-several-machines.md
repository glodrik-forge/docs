---
title: Install on several machines
description: Run Glodrik on two or more machines behind a load balancer, and update them one at a time.
---

From version 0.3.0. The installer puts Glodrik on several machines with Podman or Docker, the same way as [on one](/get-started/install). Users reach them through a load balancer, which takes a machine out while it's down or being updated.

- **Each Glodrik machine** runs the proxy, web UI, API and worker, and a Valkey and a Sentinel for the job queue. One Valkey is the primary, the others are its replicas. When the primary's machine goes down, the Sentinels make another one the primary.
- **Jobs** go to the least busy worker. After each project sync, the worker that ran it sends the commit to the API, so the workers on all machines can run the project's jobs, also when that one is down.
- **PostgreSQL** is either your own, ideally with failover, or the installer's on a machine in the group `glodrik_database`. That can be one of the Glodrik machines or one of its own. The installer's PostgreSQL runs on one machine only, without failover.
- **With two Glodrik machines**, the job queue's failover needs a third Sentinel: the database's machine runs it, so that machine must be one of its own. Alternatively, use an external Valkey.

## Prepare the machines

- Prepare each machine as in [Install with Podman or Docker](/get-started/install#prepare-the-host). Use the same container engine on all of them.
- The machines reach each other at their default IPv4 addresses. The installer gives Glodrik's containers each machine's name from the inventory (or `glodrik_name` if you set it) with that address, so the names don't need DNS.
- Shared storage for the [Library](/use/library): a directory that all Glodrik machines mount, such as an NFS share, or an S3 bucket ([The Library in an S3 bucket](https://github.com/glodrik-forge/glodrik/blob/main/install/ansible/README.md#the-library-in-an-s3-bucket)). The directory must belong to the `glodrik` account (with Docker, to the API container's user ID on the host), with the same user ID on all machines: where it would differ, create the account with that ID before the first run. The playbook stops if the owner doesn't match. With SELinux, an NFS share needs the containers' label. Mounted from `/etc/fstab`, it's there before Glodrik starts at boot:

  ```text
  nfs.example.com:/export/glodrik-library /srv/glodrik-library nfs context="system_u:object_r:container_file_t:s0",_netdev 0 0
  ```
- A load balancer in front of the Glodrik machines, which the installer doesn't set up. See [Set up the load balancer](#set-up-the-load-balancer).

## Install

List all Glodrik machines in the group `glodrik`, and set `glodrik_url` to the load balancer's address:

```yaml
glodrik:
  hosts:
    glodrik-1.example.com:
    glodrik-2.example.com:
    glodrik-3.example.com:
  vars:
    glodrik_url: https://glodrik.example.com
    glodrik_proxy_trusted: [192.0.2.10, 192.0.2.11]
    glodrik_library_dir: /srv/glodrik-library
glodrik_database:
  hosts:
    glodrik-db.example.com:
```

For your own PostgreSQL, set `glodrik_database_url` and leave out `glodrik_database`. With several servers, libpq picks the one that takes writes:

```yaml
glodrik_database_url: postgresql+psycopg://glodrik:{{ vault_db_password }}@/glodrik?host=db1.example.com:5432&host=db2.example.com:5432&target_session_attrs=read-write&sslmode=verify-full
glodrik_database_ca: /etc/pki/ca-trust/source/anchors/example-ca.pem
```

`sslmode=verify-full` encrypts the connection and checks the servers' certificates and names. `glodrik_database_ca` is a PEM file on the Glodrik machines with the CA that signed them. If the password has special characters, percent-encode them.

Its user must own the database and needs the right to create roles (`CREATEROLE`), or the database's setup fails:

```sh
createuser --createrole --pwprompt glodrik
createdb --owner=glodrik glodrik
```

For your own Valkey or Sentinels, set `glodrik_valkey_url`, as described in [Environment variables](/administration/environment-variables). The installer then runs neither.

If the database's machine uses other settings than the defaults, such as Docker or another account, give it the same `glodrik_container_engine`, `glodrik_user` and image registries in its own group's `vars`.

Then run the playbook as for one machine:

```sh
ansible-playbook playbook.yml
```

It installs the database's machine first, then the Glodrik machines one after the other. The first run makes the secrets, the HTTPS certificate and a CA for the connections between the machines on the first Glodrik machine, and copies them to the others. The HTTPS certificate has the load balancer's name and each machine's.

Valkey, the Sentinels and the installer's PostgreSQL use TLS between the machines, with certificates from that CA. Their ports are open only to the other machines: 6379 (Valkey), 26379 (Sentinel) and 5432 (PostgreSQL).

## Set up the load balancer

Forward HTTPS to `glodrik_port` (8443) on each Glodrik machine, as in [Run behind a load balancer](/get-started/install#run-behind-a-load-balancer):

- Health check: `GET /api/health` on each machine, over HTTPS. It answers 200 while the machine works, and 503 while it's being updated.
- Keep each browser on one machine, such as with a cookie or by the client's address. During an update, machines run different releases, and a page of one release may send requests that the other doesn't understand. When the page notices another release, it offers to reload.

HAProxy, for example:

```text
backend glodrik
    balance roundrobin
    cookie GLODRIK_SERVER insert indirect nocache
    option httpchk GET /api/health
    http-check expect status 200
    server glodrik-1 glodrik-1.example.com:8443 ssl verify none check cookie g1
    server glodrik-2 glodrik-2.example.com:8443 ssl verify none check cookie g2
    server glodrik-3 glodrik-3.example.com:8443 ssl verify none check cookie g3
```

## Update

Updates go one machine at a time. Meanwhile, the other machines keep Glodrik running.

- Run the playbook with the new release's installer, as in [Back up, restore, and update](/administration/backup-and-upgrade). It updates the database's machine first, then each Glodrik machine. On each one, it shows the maintenance page, gives running jobs 5 minutes to finish, and starts the new release. The first updated machine updates the database.
- To update one machine per run, such as one a day, limit the run to it:

  ```sh
  ansible-playbook playbook.yml --limit glodrik-2.example.com
  ```

- Later releases can also be installed [from the UI](/administration/backup-and-upgrade#update-from-the-ui), except on the database's machine.

Until all machines run the new release, Glodrik works with the features of the oldest one. Features new in the update show as unavailable until then, and the **Topology** page names the update under way. Workers of the previous release keep running jobs.

A release works beside the previous one only. The installer doesn't update a machine while another one runs an older release: update that one first. If a machine is gone for good, remove it on the **Topology** page.

From 0.2.2, update all machines to 0.3.0 together: 0.3.0 is the first release that works beside another one.

## Add or remove a machine

To add a Glodrik machine, add it to the inventory and run the playbook with it and one that has Glodrik already, which it takes the secrets from:

```sh
ansible-playbook playbook.yml --limit glodrik-1.example.com,glodrik-4.example.com
```

To remove one, stop Glodrik there with `glodrikctl stop --all`, and remove it from the inventory and from the load balancer. Then run the playbook, which makes the Sentinels forget it, and remove the machine on the **Topology** page.
