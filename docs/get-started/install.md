---
title: Install with Podman
description: Run the web UI, API, worker, database, and HTTPS proxy on one Linux host.
---

The installer uses development images, including pre-releases. Use it for evaluation and testing.

See [Architecture](/concepts/architecture) for a diagram of what the installer runs.

## Prepare the host

- Use an x86_64 Linux machine with systemd and at least 2 CPUs, 4 GB of RAM and 20 GB of free disk space, plus room for execution environments and for the collections in the [Library](/use/library). See [Choose a size](#choose-a-size) for larger machines. It's tested on AlmaLinux 10 and Red Hat Enterprise Linux 10.
- Choose the DNS name or IPv4 address that users will open. Users need to reach TCP 8443 on it.
- Run the installer from any machine with `ansible-core` 2.17 or newer, or on the host itself. It signs in over SSH as a user who can use sudo, or as root.

The installer is an Ansible playbook. It installs Podman, creates the `glodrik` OS account with services that start at boot, opens port 8443 if firewalld runs, and starts Glodrik as that account. Dedicate the account to Glodrik.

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

## Install and sign in

Download the installer from [GitHub Releases](https://github.com/glodrik-forge/glodrik/releases): `glodrik-installer-<version>.tar.gz` and its `.sha256` file. It has the playbook, the Ansible collections it uses, and `images.txt`, the release's images. In the commands below, set `version` to the release you downloaded.

```sh
version=0.2.0rc2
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

Open the address on port 8443, such as `https://glodrik.example.com:8443`, and sign in.

| Variable | Default | Meaning |
|---|---|---|
| `glodrik_name` | the inventory name | The address users open, used on the first run only |
| `glodrik_admin_password` | `GLODRIK_ADMIN_PASSWORD` | The initial `admin` password, used on the first run only |
| `glodrik_user` | `glodrik` | The OS account that runs Glodrik |
| `glodrik_pull` | `true` | Set `false` to use the images already on the host |

If GHCR requires authentication, run `podman login ghcr.io --authfile ~/.config/containers/auth.json` as `glodrik` on the host before the playbook. Use a token with package read permission. The worker gets this login too.

## Install without internet access

The hosts download the images in `images.txt`. Copy them into your own registry, keeping their paths, for example with `skopeo`:

```sh
while read -r image; do
  skopeo copy --all "docker://$image" "docker://registry.example.com/${image#*/}"
done < images.txt
```

Then set `glodrik_image_ghcr_registry: registry.example.com/glodrik-forge` and `glodrik_image_hummingbird_registry: registry.example.com/hummingbird` in `inventory.yml`, and `glodrik_gateway_image_ghcr_registry` for gateways. The machine that runs the installer needs nothing else from the internet: the collections are in the installer.

## Configure HTTPS trust

The installer generates a self-signed certificate, so browsers show a warning. To use a trusted certificate, replace `tls.crt` (including its certificate chain) and `tls.key` in `~/.config/glodrik/tls` as the `glodrik` user, then restart the proxy:

```sh
chmod 644 ~/.config/glodrik/tls/tls.crt ~/.config/glodrik/tls/tls.key
export XDG_RUNTIME_DIR=/run/user/$(id -u)
systemctl --user restart glodrik-proxy
```

For clients using a private CA, configure the CA in the [CLI](/cli/setup) or [reporting callback](/collection/setup).

Updating an existing instance? Follow [Back up, restore, and update](/administration/backup-and-upgrade).

Continue with [your first job](/get-started/first-job). If a service fails to start, see [Operate a Glodrik instance](/administration/operate).
