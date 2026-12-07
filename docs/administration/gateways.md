---
title: Set up an SSH gateway
description: Reach inventory hosts that workers cannot access directly.
---

Put the gateway on a Linux host that can reach the target SSH hosts. Allow inbound TCP 2222 from the Glodrik host only. On the gateway host, install Podman, create the dedicated `glodrik` account, and enable its lingering user services.

## Start the gateway

As the gateway's `glodrik` user, create the destination directories:

```sh
mkdir -p ~/.config/glodrik-gateway ~/.config/containers/systemd
```

Copy `~/.config/glodrik/ca/user_ca.pub` from the Glodrik host to `~/.config/glodrik-gateway/user_ca.pub` on the gateway. Never copy `user_ca`, the CA's private key. Then create the service:

```sh
cat > ~/.config/containers/systemd/glodrik-gateway.container <<'END'
[Unit]
Description=Glodrik gateway

[Container]
Image=ghcr.io/glodrik-forge/glodrik-gateway:latest
ContainerName=glodrik-gateway
Network=host
UserNS=keep-id:uid=65532,gid=65532
Volume=%h/.config/glodrik-gateway:/etc/glodrik-gateway:Z

[Service]
TimeoutStartSec=900
Restart=always

[Install]
WantedBy=default.target
END
```

The first start with a new image can take minutes while Podman prepares it for the user mapping.

```sh
export XDG_RUNTIME_DIR=/run/user/$(id -u)
systemctl --user daemon-reload
systemctl --user start glodrik-gateway
```

## Register and test it

1. In **Topology → Gateways**, choose **New gateway**. Enter a name, the owner, the gateway's address as the workers reach it, and port `2222`. If the workers reach this gateway only through another one, choose that one under **Reached through**.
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

If a task reports an unreachable host, check the gateway's state first, then the gateway-to-target route and the target's machine credential. For long-running jobs, check gateway certificate validity in **Settings** if a reconnect fails late in the run.
