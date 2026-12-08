---
title: Install with Podman
description: Run the web UI, API, worker, database, and HTTPS proxy on one Linux host.
---

The installer uses development images, including pre-releases. Use it for evaluation and testing.

See [Architecture](/concepts/architecture) for a diagram of what the installer runs.

## Prepare the host

- Use an x86_64 Linux machine with systemd, Podman 5.6 or newer, and at least 3 GB of RAM and 20 GB of free disk space, plus room for the collections in the [Library](/use/library).
- Install Git, OpenSSL, curl, and `ssh-keygen`.
- Choose the DNS name or IPv4 address that users will open. Allow inbound TCP 8443 from those users.
- Dedicate the `glodrik` OS account to Glodrik. Its Podman socket starts job containers and has the privileges of that account.

Run as root, or with sudo:

```sh
useradd -m glodrik
loginctl enable-linger glodrik
```

If you use firewalld, allow the HTTPS port:

```sh
firewall-cmd --permanent --add-port=8443/tcp
firewall-cmd --reload
```

## Install and sign in

```sh
sudo -iu glodrik
git clone https://github.com/glodrik-forge/glodrik.git
glodrik/install/podman/setup.sh glodrik.example.com
```

Replace `glodrik.example.com` with your instance's address. When prompted, set a password of at least 12 characters for the initial `admin` account. Open `https://glodrik.example.com:8443` and sign in.

If GHCR requires authentication, run `podman login ghcr.io --authfile ~/.config/containers/auth.json` as `glodrik` before the installer. Use a token with package read permission.

## Configure HTTPS trust

The installer generates a self-signed certificate, so browsers show a warning. To use a trusted certificate, replace `tls.crt` (including its certificate chain) and `tls.key` in `~/.config/glodrik/tls` as the `glodrik` user, then restart the proxy:

```sh
chmod 644 ~/.config/glodrik/tls/tls.crt ~/.config/glodrik/tls/tls.key
export XDG_RUNTIME_DIR=/run/user/$(id -u)
systemctl --user restart glodrik-proxy
```

For clients using a private CA, configure the CA in the [CLI](/cli/setup) or [reporting callback](/collection/setup).

Continue with [your first job](/get-started/first-job). If a service fails to start, see [Operate a Glodrik instance](/administration/operate).
