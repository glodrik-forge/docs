---
title: Install Glodrik
description: Run the web UI, API, worker, database, and HTTPS proxy on one Linux host with Podman or Docker.
---

The installer uses the images of its own release.

See [Architecture](/concepts/architecture) for a diagram of what the installer runs.

## Prepare the host

- Use an x86_64 Linux machine with systemd and at least 2 CPUs, 4 GB of RAM and 20 GB of free disk space, plus room for execution environments and for the collections in the [Library](/use/library). See [Choose a size](#choose-a-size) for larger machines. It's tested on AlmaLinux 10, Red Hat Enterprise Linux 10, Debian 13 and Ubuntu 26.04 LTS.
- Choose the DNS name or IPv4 address that users will open. Users need to reach Glodrik's port on it: TCP 8443, unless you set another with `glodrik_port`.
- Run the installer from any machine with `ansible-core` 2.16 or newer, or on the host itself: `sudo apt install ansible-core` on Debian and Ubuntu, `sudo dnf install ansible-core` on AlmaLinux and Red Hat Enterprise Linux. It signs in over SSH as a user who can use sudo, or as root.
- The commands on this site run as the `glodrik` account through `sudo`. Debian doesn't install `sudo` when you set a root password during its setup: install it with `apt install sudo` as root, or run the commands as root without `sudo`.

The installer is an Ansible playbook. It installs Podman (unless you [use Docker](#use-docker-instead-of-podman)), creates the `glodrik` OS account with services that start at boot, opens Glodrik's port if firewalld or ufw is active, and starts Glodrik as that account. Dedicate the account to Glodrik.

### Choose a size

The worker runs several jobs at the same time. How many depends on the machine's CPUs and RAM:

| CPUs | RAM | Jobs at a time | Library jobs at a time |
|---|---|---|---|
| 4 | 4 GB | 2 | 1 |
| 4 | 8 GB | 2 | 1 |
| 8 | 16 GB | 4 | 2 |
| 16 | 32 GB | 8 | 4 |
| 32 | 64 GB | 16 | 8 |

Jobs are playbook runs, project syncs and inventory syncs. [Library](/use/library) imports and remote source syncs run beside them. Further jobs wait until one is done.

These numbers plan with 1.5 GB of RAM for the system and Glodrik's services and 512 MB per job. That fits playbooks with Ansible's default of 5 forks, whatever the number of hosts. Forks need more: with 20, a job took about 700 MB in our measurements. Choose more RAM if your playbooks use many forks or large variables.

Jobs that mostly wait for their hosts need little CPU. To run more of them at a time, [change the worker's settings](/administration/operate#set-how-many-jobs-run-at-a-time).

### Use Docker instead of Podman

Rootless Podman is the preferred way to run Glodrik: it's what Glodrik is tested with most, and on systems with SELinux it also separates Glodrik's containers from each other, which rootless Docker doesn't. Choose Docker if your hosts already run it.

Glodrik 0.2.1 and later also run with Docker. On Debian and Ubuntu, the installer installs Docker from their own repositories. On other systems it doesn't: install Docker Engine, the Compose plugin and the rootless extras first, from [Docker's repository](https://docs.docker.com/engine/install/) or your own mirror of it:

```sh
sudo dnf install docker-ce docker-compose-plugin docker-ce-rootless-extras
```

Then set the engine in `inventory.yml`, the file you create in the next step:

```yaml
glodrik_container_engine: docker
```

If something is missing, the playbook stops before it changes anything. Glodrik runs with rootless Docker: the `glodrik` account gets its own Docker daemon, and the system-wide one can stay off. Debian's and Ubuntu's packages start it; to turn it off:

```sh
sudo systemctl disable --now docker.service docker.socket
```

It's tested on AlmaLinux 10 and Ubuntu 26.04 LTS with Docker 29, and on Debian 13 with Docker 26. Before Docker 29, the audit log shows the container network's address instead of the users' addresses.

To move an existing installation to the other engine, see [Switch between Podman and Docker](/administration/backup-and-upgrade#switch-between-podman-and-docker).

## Install and sign in

Download the installer from [GitHub Releases](https://github.com/glodrik-forge/glodrik/releases): `glodrik-installer-<version>.tar.gz` and its `.sha256` file. It has the playbook, the Ansible collections it uses, and `images.txt`, the release's images. In the commands below, set `version` to the release you downloaded.

```sh
version=0.2.1
sha256sum -c "glodrik-installer-${version}.tar.gz.sha256"
tar -xzf "glodrik-installer-${version}.tar.gz"
cd "glodrik-installer-${version}"
cp inventory.yml.example inventory.yml
```

`inventory.yml` installs Glodrik on the machine you run the playbook on, under its full hostname. For another host, replace `localhost` with the address users will open and remove the two lines below it. The file also has the OS account, the port, the image registries (such as a local Harbor or Quay) and a gateway to uncomment. Then set a password of at least 12 characters for the initial `admin` account and run the playbook:

```sh
read -rsp "Password for admin: " GLODRIK_ADMIN_PASSWORD && export GLODRIK_ADMIN_PASSWORD
ansible-playbook -i inventory.yml playbook.yml
```

Open the address on Glodrik's port, such as `https://glodrik.example.com:8443`, and sign in.

| Variable | Default | Meaning |
|---|---|---|
| `glodrik_name` | the inventory name | The address users open, used on the first run only |
| `glodrik_admin_password` | `GLODRIK_ADMIN_PASSWORD` | The initial `admin` password, used on the first run only |
| `glodrik_port` | `8443` | Glodrik's HTTPS port |
| `glodrik_container_engine` | `podman` | `podman` or `docker` |
| `glodrik_user` | `glodrik` | The OS account that runs Glodrik |
| `glodrik_pull` | `true` | Set `false` to use the images already on the host |

If GHCR requires authentication, run `podman login ghcr.io --authfile ~/.config/containers/auth.json` as `glodrik` on the host before the playbook. Use a token with package read permission. With Docker, run `docker login ghcr.io` instead. The worker gets this login too.

## Install without internet access

The collections are in the installer, so the machine that runs it needs no internet access. The hosts need the packages of their distribution and the release's container images. Get the images from [your own registry](#use-your-own-registry), or [import them from files](#import-the-images-from-files).

### Use your own registry

If you have a registry such as Quay, Harbor, Satellite or Zot, mirror these repositories with these tags. `<version>` is Glodrik's version, such as `0.2.1`:

| Repository | Tag | Needed by |
|---|---|---|
| `ghcr.io/glodrik-forge/glodrik-api` | `<version>` | Glodrik |
| `ghcr.io/glodrik-forge/glodrik-worker` | `<version>` | Glodrik |
| `ghcr.io/glodrik-forge/glodrik-frontend` | `<version>` | Glodrik |
| `ghcr.io/glodrik-forge/glodrik-broker` | `<version>` | Glodrik's worker |
| `ghcr.io/glodrik-forge/glodrik-management-ee` | `<version>` | Glodrik's worker |
| `ghcr.io/glodrik-forge/glodrik-gateway` | `<version>` | Gateways |
| `ghcr.io/glodrik-forge/glodrik-debug` | `<version>` | `glodrikctl debug` on Glodrik's and the gateways' hosts, from 0.2.1 |
| `quay.io/hummingbird/postgresql` | `19` | Glodrik |
| `quay.io/hummingbird/valkey` | `9` | Glodrik |

The tags of `quay.io/hummingbird` get updates, so sync them regularly. The installer's `images.txt` has the same list for its release.

Then set where the images are in `inventory.yml`. The name and tag of each image stay the same:

```yaml
glodrik_image_ghcr_registry: registry.example.com/glodrik-forge
glodrik_image_hummingbird_registry: registry.example.com/hummingbird
glodrik_gateway_image_ghcr_registry: registry.example.com/glodrik-forge
```

The last one is for gateways.

### Import the images from files

1. On a machine with internet access and Podman, in the unpacked installer, download the images and save them:

   ```sh
   xargs -n 1 podman pull < images.txt
   podman save -m -o glodrik-images.tar $(grep -vE 'broker|management-ee|gateway' images.txt)
   podman save -m -o glodrik-worker-images.tar $(grep -E 'broker|management-ee' images.txt)
   podman save -o glodrik-gateway-image.tar $(grep gateway images.txt)
   ```

   The last file is only for gateways. With Docker, use `docker pull` and `docker save` without `-m`.

2. Copy the files to the Glodrik host, where the `glodrik` account can read them, and the gateway's file to the gateway hosts.
3. Set `glodrik_pull: false` in `inventory.yml`, and `glodrik_gateway_pull: false` for gateways. Run the playbook. On a new host, it sets up the `glodrik` account and stops with `Some required images are not present on the host.`
4. On the Glodrik host, import the images as `glodrik`:

   ```sh
   export XDG_RUNTIME_DIR=/run/user/$(id -u)
   podman load -i glodrik-images.tar
   ```

   With Docker, use `docker load` instead of `podman load`.

5. Run the playbook again. It starts Glodrik. On new gateway hosts, it then stops with the same message: import `glodrik-gateway-image.tar` there as in step 4 and run it once more.
6. The worker keeps its images in its own storage. On the Glodrik host, import them as `glodrik`:

   ```sh
   podman exec -i glodrik-worker podman load < glodrik-worker-images.tar
   ```

   With Docker, use `docker exec` instead of `podman exec`.

For an update, import the new release's files on all hosts before you run its playbook. Import the images of your own [execution environments](/use/environments) as in step 6 too, and set their pull policy to **If missing** or **Never**.

## Configure HTTPS trust

The installer generates a self-signed certificate, so browsers show a warning. To use a trusted certificate, replace `tls.crt` (including its certificate chain) and `tls.key` in `~/.config/glodrik/tls` as the `glodrik` user, then restart the proxy:

```sh
chmod 644 ~/.config/glodrik/tls/tls.crt ~/.config/glodrik/tls/tls.key
export XDG_RUNTIME_DIR=/run/user/$(id -u)
systemctl --user restart glodrik-proxy    # with Docker: docker restart glodrik-proxy
```

Run the playbook again afterwards: the worker gets a copy of the certificate, which jobs trust when they install collections and roles from the Library.

For clients using a private CA, configure the CA in the [CLI](/cli/setup) or [reporting callback](/collection/setup).

## Run behind a load balancer

From version 0.2.2. A load balancer in front of Glodrik (nginx, HAProxy, Traefik, NetScaler, …) holds Glodrik's address and forwards to Glodrik's port over HTTPS. Set `glodrik_url` in the inventory to the address users open.

So that the audit log shows the users' addresses instead of the load balancer's, list the load balancers' addresses or networks in `glodrik_proxy_trusted`. Glodrik then takes the client's address from their `X-Forwarded-For` header, and from nobody else:

```yaml
glodrik_url: https://glodrik.example.com
glodrik_proxy_trusted: [192.0.2.10, 192.0.2.11]
```

If the load balancer passes connections on as TCP with the PROXY protocol instead, so that TLS ends at Glodrik, also set `glodrik_proxy_protocol: true`. Glodrik's port then accepts only connections that start with the PROXY protocol, so browsers can no longer open it directly.

Updating an existing instance? Follow [Back up, restore, and update](/administration/backup-and-upgrade).

Continue with [your first job](/get-started/first-job). If a service fails to start, see [Operate a Glodrik instance](/administration/operate).
