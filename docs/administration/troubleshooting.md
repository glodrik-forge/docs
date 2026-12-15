---
title: Troubleshoot an instance
description: Check the services, read their logs, and look into a running container with glodrikctl debug.
---

From version 0.2.1, `glodrikctl` shows the state of all of Glodrik's containers and opens a shell beside one of them. Run it as root or as the `glodrik` user. On a gateway's machine, it does the same for the gateway.

## Check the services

```sh
sudo glodrikctl status
```

It shows one line per container, socket, network and volume:

```
container  glodrik-api       running
container  glodrik-frontend  running
container  glodrik-postgres  running (healthy)
container  glodrik-proxy     running
container  glodrik-valkey    running
container  glodrik-worker    running
socket     glodrik-proxy     listening
network    glodrik-api       present
...
volume     glodrik-postgres  present
           maintenance-mode  off
```

The socket is Podman's only. With Docker, the first line is the Docker daemon of the `glodrik` user. The last line, `maintenance-mode`, is `on` while the proxy shows the maintenance page (after `glodrikctl stop`, or during an update). The exit status is 3 if something isn't running or is missing, or while `maintenance-mode` is `on`, so scripts and monitoring can use it. `sudo glodrikctl start` starts what is stopped; see [Start and stop the services](/administration/operate#start-and-stop-the-services).

## Read the logs

As `glodrik`, after `sudo -iu glodrik` and `export XDG_RUNTIME_DIR=/run/user/$(id -u)`:

```sh
podman logs --tail 100 glodrik-api      # with Docker: docker logs
podman logs --tail 100 glodrik-worker
```

The other containers are `glodrik-frontend`, `glodrik-proxy`, `glodrik-postgres` and `glodrik-valkey`. Start with the API and the worker: they log their errors.

## Look into a container

Glodrik's images are minimal: they have no shell, `ps` or network tools. `glodrikctl debug` starts a troubleshooting container beside one of them, in its process and network namespaces:

```sh
sudo glodrikctl debug glodrik-api
```

The shell starts in the container's files (`/proc/1/root`). `ps` and `top` show its processes, `ss` and `ip` its network. `exit` removes the troubleshooting container again. It has `curl`, `dig`, `ping`, `nc`, `traceroute`, `tcpdump`, `strace`, `lsof`, `psql` and `valkey-cli` too.

Give a command to run just that:

```sh
sudo glodrikctl debug glodrik-proxy ss -tln                                   # is nginx listening?
sudo glodrikctl debug glodrik-frontend curl -s http://glodrik-api:8000/api/health
sudo glodrikctl debug glodrik-worker nc -zv -w3 host.example.com 22           # does the worker reach a host?
```

The troubleshooting image is `ghcr.io/glodrik-forge/glodrik-debug`. The installer downloads it with the others; without internet access, [mirror it](/get-started/install#use-your-own-registry) too.

To query the database, use the client in its own container instead, as `glodrik`:

```sh
podman exec -it glodrik-postgres psql -U glodrik glodrik   # with Docker: docker exec
```

The containers of running jobs are inside the worker: `podman exec glodrik-worker podman ps` (with Docker: `docker exec`) lists them.

## Common problems

### The web page doesn't open

Run `sudo glodrikctl status`. The proxy and, with Podman, its socket must be up. `sudo glodrikctl debug glodrik-proxy ss -tln` shows whether it listens on Glodrik's port (8443 unless you set `glodrik_port`). If it does, check the firewall between you and the host. An error page from the proxy points to the frontend or the API: check that they run and read their logs.

### A job stays pending

Open the job. Until its output starts, the job page says what it waits for: a worker with a free slot ("Queued on the worker"), the sync of its project or inventory, with a link to that job, or what the worker does, such as pulling the execution environment. A pull of a large image can take minutes the first time.

If no worker can take it, open **Topology** and check that a worker is online and how many jobs it runs at a time. Then read the worker's log.

### A job fails before its output starts

The job's error says why, such as a message of Podman when the execution environment can't be pulled. Check the image's name and the registry credential of the [execution environment](/use/environments), and that the worker reaches the registry: `sudo glodrikctl debug glodrik-worker curl -sI https://registry.example.com/v2/`.

### Hosts are unreachable

The job's output shows the unreachable host and the connection's error. Check the address, the credential, and for hosts behind a gateway the [gateway](/administration/gateways). `glodrikctl debug glodrik-worker` with `nc`, `dig` or `ping` shows what the worker's network reaches; on a gateway's machine, `glodrikctl debug glodrik-gateway` does the same from the gateway.
