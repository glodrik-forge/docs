---
title: Run jobs in other networks
description: Reach hosts in a DMZ or another network with a gateway or a worker zone.
---

*Since Glodrik 0.3.0.* Hosts that Glodrik's workers can't reach directly, such as hosts in a DMZ, are reached in one of two ways:

| | Gateway | Worker zone |
|---|---|---|
| What runs in the other network | An SSH [gateway](/administration/gateways) | A worker |
| Who opens the connection | The worker, to the gateway | The zone's worker, to Glodrik |
| Hosts of several networks in one job | Yes | No: a job runs in one zone |
| Use it when | Glodrik's network may connect into the other network | Only the other network may connect to Glodrik's |

If your firewall allows connections from Glodrik's network into the DMZ, use a gateway or a [gateway group](/administration/gateways#use-a-gateway-group) in the DMZ. If it allows connections only from the DMZ to Glodrik's network, use a worker zone. [Choose a setup](/get-started/choose-a-setup#connections) lists the ports.

## Set up a zone

1. In **Topology → Zones**, choose **New zone**, enter a name such as `dmz` and a description, and choose **Add zone**.
2. [Install a worker](/get-started/install-worker) on a machine in that network, with `glodrik_worker_zone: dmz`. It registers with its first heartbeat and shows the zone in **Topology → Workers**. A worker naming a zone that doesn't exist yet makes it.
3. Set the zone on the hosts there, as described below.

The zone's worker connects to Glodrik's worker port and to Valkey; Glodrik never connects to it. A worker in a zone runs only that zone's jobs; the workers without a zone run only the jobs of the main zone. If no worker of a zone is online, its jobs wait: the job's page says `no online worker in zone dmz`.

The zone's worker needs no access to your git servers and copies no clones from other workers. It gets each job's project commit from the API: the worker that synced the commit sends it to the API when the first job in a zone needs it, and the job waits until then (`waiting for commit … for the zone's workers`). With several workers in the main zone, it's usually there already. The API keeps these copies in the Library's storage and removes them with the commit retention (`GLODRIK_COMMIT_RETENTION_DAYS`, see [environment variables](/administration/environment-variables)).

You can rename a zone, but its workers must get the new name (`glodrik_worker_zone`, then run the playbook): with the old one, their next heartbeat makes the old zone again. You can delete a zone only when no worker is in it and nothing is set to it.

## Set hosts to a zone

Set **Worker zone** under **Connection** on a host, a group, or the inventory. The field shows only when there are zones. A host's zone comes from the first that sets one:

1. the host,
2. its groups, the last in Ansible's order (by depth, then `ansible_group_priority`, then name), as Ansible applies group variables,
3. the inventory,
4. else the main zone.

An inventory source sets the zone by name with `glodrik_zone`, as it sets [gateways](/use/inventories#credentials-and-gateways-from-a-source):

```yaml
# group_vars/dmz.yml
glodrik_zone: dmz
```

The source's value beats the one set by hand, and in the source's `group_vars/all` it applies to the whole inventory.

## Which zone a job runs in

A job runs in the zone of the hosts its limit picks. If they are in several zones, the job ends with an error at the start that names the hosts of each zone. Set a limit that picks the hosts of one zone, launch the template once per zone, or use gateways, which mix networks in one job.

Glodrik works out the limit as Ansible does: host and group names, `*` and `?` patterns, `~regex`, lists with `,` or `:`, and `&` and `!`. A limit with ranges such as `web[0:2]` can't be worked out, and the job ends with an error once any zone exists. With the limit `all`, a job's hosts are every host of the inventory: if your playbook's `hosts:` picks only some of them, set the limit to match.

## Sync sources in a zone

An inventory source, such as a NetBox in the DMZ, or a [Library remote source](/use/library) that only a zone reaches syncs there: set **Worker zone** in the source's form. That zone is where its syncs run, not the zone of the hosts it reports: those come from `glodrik_zone`. Project syncs and Library imports run in the main zone.
