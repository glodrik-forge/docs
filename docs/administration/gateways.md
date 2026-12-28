---
title: Set up an SSH gateway
description: Reach inventory hosts that workers cannot access directly.
---

If only the other network may open connections to Glodrik's, use a [worker zone](/administration/worker-zones) instead. Put the gateway on a Linux host that can reach the target hosts over SSH or, for [Windows](/use/windows), WinRM, not on the Glodrik host: Glodrik's containers can't reach their own host's address. The installer sets it up: in the inventory you installed Glodrik with, uncomment the group `glodrik_gateways`, replace `gateway.example.com` with the host's address, and run the playbook again.

```sh
ansible-playbook -i inventory.yml playbook.yml
```

The playbook installs Podman there (unless the gateway runs with Docker), creates the `glodrik` account, copies the public key of Glodrik's user CA (never the private key), and starts the gateway on TCP 2222. If firewalld or ufw is active, only the Glodrik host may reach that port. Then it registers the gateway in Glodrik under **Topology → Gateways**, owned by the organization `Default`, so inventories can use it right away.

| Variable | Default | Meaning |
|---|---|---|
| `glodrik_gateway_container_engine` | `podman` | `podman` or `docker`, independent of Glodrik's own. [Install Docker](/get-started/install#use-docker-instead-of-podman) on the gateway's host first. |
| `glodrik_gateway_allow_from` | the Glodrik host's default IPv4 address | Addresses that may reach TCP 2222, as the gateway sees them |
| `glodrik_gateway_glodrik_host` | the first host in `glodrik` | The Glodrik host whose user CA the gateway trusts |
| `glodrik_gateway_user` | `glodrik` | The OS account that runs the gateway |
| `glodrik_gateway_pull` | `true` | Set `false` to use the image already on the host |
| `glodrik_gateway_register` | `true` | Set `false` to register the gateway yourself |
| `glodrik_gateway_name` | the inventory name | The gateway's name in Glodrik |
| `glodrik_gateway_address` | the host's default IPv4 address | The address the workers reach the gateway at |
| `glodrik_gateway_organization` | `Default` | The organization that owns the gateway |
| `glodrik_gateway_team` | empty: the whole organization | The team that owns the gateway |

With another firewall, allow inbound TCP 2222 from the Glodrik host only.

## Register and test it

1. Without the installer's registration, in **Topology → Gateways**, choose **New gateway**. Enter a name, the owner, the gateway's address as the workers reach it, and port `2222`. If the workers reach this gateway only through another one, choose that one under **Reached through**.
2. Assign it in the inventory where the target host's connection is configured, or set it in an inventory source with [`glodrik_gateway`](/use/inventories#credentials-and-gateways-from-a-source).
3. Launch a test limited to one host and inspect its output.

## Watch its state

Every 15 seconds, each worker that runs playbooks checks the gateways it connects to directly: it opens a TCP connection and waits for the SSH greeting, without logging in. The gateway's state in **Topology → Gateways** comes from these checks:

| State | Meaning |
|---|---|
| reachable | Every worker reaches it. |
| unreachable from some | Some workers can't reach it. Jobs go to the workers that can. |
| unreachable | No worker reaches it. |
| not checked | No worker checked it in the last 45 seconds. |

Hover over the state to see each worker's result, for example `connection refused`, `timed out` or `no SSH answer`. A gateway reached through another one has the state of that one. In the diagram, the line from a worker to a gateway is green when the worker reaches it and red when it doesn't.

A job doesn't start if its worker can't reach a gateway the job's hosts use. It ends with an error that names the gateway.

## Copy a gateway

*Since Glodrik 0.3.0.* In the gateway's row under **Topology → Gateways**, select **More actions**, then **Copy**, and enter a name. The copy has the same address, port, and **Reached through**, or a group's members, and its form opens to change them.

## Use a gateway group

A gateway group lets several gateways share the same hosts. If one gateway is down, jobs use another, and jobs are spread across the gateways.

1. Set up each gateway as above. They must reach the same target hosts.
2. In **Topology → Gateways**, choose **New gateway**, set **Type** to **Gateway group**, and add the gateways under **Members**.
3. Choose the group wherever you'd choose a gateway: on a host, a group, an inventory, or as **Reached through** of another gateway.

When a job starts, it gets one member of each gateway group it uses. Glodrik picks a member that the job's worker reached at its latest check. Of those, it picks the member with the fewest running jobs. A member that no worker has checked yet, or one reached through another gateway, counts as reachable. The job keeps its member until it ends. If that member goes down during the run, the job doesn't switch to another one: launch it again. If no member is reachable, the job doesn't start, and its error lists each member and why it couldn't be used.

The group's state shows how many members are reachable: **reachable** when all are, **unreachable from some** when some are down, **unreachable** when none can be used. Hover over the state to see each member's. A gateway can't be deleted while it's in a group. Remove it from the group first.

For your monitoring system, the workers send the checks as OpenTelemetry metrics, labelled with the gateway's ID:

- `glodrik.gateway.up`: 1 if the worker's latest check reached the gateway, 0 if not.
- `glodrik.gateway.check.duration`: how long the gateway took to answer, in seconds.

If a task reports an unreachable host, check the gateway's state first, then the gateway-to-target route (for Windows TCP 5986, and 88 for Kerberos) and the target's machine credential. For long-running jobs, check gateway certificate validity in **Settings** if a reconnect fails late in the run.
