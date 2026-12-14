---
title: Set up an SSH gateway
description: Reach inventory hosts that workers cannot access directly.
---

Put the gateway on a Linux host that can reach the target hosts over SSH or, for [Windows](/use/windows), WinRM, not on the Glodrik host: Glodrik's containers can't reach their own host's address. The installer sets it up: in the inventory you installed Glodrik with, uncomment the group `glodrik_gateways`, replace `gateway.example.com` with the host's address, and run the playbook again.

```sh
ansible-playbook -i inventory.yml playbook.yml
```

The playbook installs Podman there (unless the gateway runs with Docker), creates the `glodrik` account, copies the public key of Glodrik's user CA (never the private key), and starts the gateway on TCP 2222. If firewalld runs, only the Glodrik host may reach that port. Then it registers the gateway in Glodrik under **Topology → Gateways**, owned by the organization `Default`, so inventories can use it right away.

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

Without firewalld, allow inbound TCP 2222 from the Glodrik host only in your own firewall.

## Register and test it

1. Without the installer's registration, in **Topology → Gateways**, choose **New gateway**. Enter a name, the owner, the gateway's address as the workers reach it, and port `2222`. If the workers reach this gateway only through another one, choose that one under **Reached through**.
2. Assign it in the inventory where the target host's connection is configured.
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

For your monitoring system, the workers send the checks as OpenTelemetry metrics, labelled with the gateway's ID:

- `glodrik.gateway.up`: 1 if the worker's latest check reached the gateway, 0 if not.
- `glodrik.gateway.check.duration`: how long the gateway took to answer, in seconds.

If a task reports an unreachable host, check the gateway's state first, then the gateway-to-target route (for Windows TCP 5986, and 88 for Kerberos) and the target's machine credential. For long-running jobs, check gateway certificate validity in **Settings** if a reconnect fails late in the run.
