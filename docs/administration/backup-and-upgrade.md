---
title: Back up, restore, and update
description: Preserve the database and encryption key when moving or updating a Podman installation.
---

Run these commands as the `glodrik` OS user on a Podman installation. Set `XDG_RUNTIME_DIR=/run/user/$(id -u)` after switching to that account if its user systemd session is unavailable.

## Back up

Back up PostgreSQL, the Library's volume and the Glodrik configuration directory together. `secrets.env` contains the key needed to decrypt stored credentials; the volume `glodrik-library` holds the Library's collection tarballs, which the database refers to. Store the files somewhere protected and keep the restore procedure with them.

```sh
umask 077
podman exec glodrik-postgres pg_dump -U glodrik -Fc glodrik > glodrik.dump
tar -C ~/.config -czf glodrik-config.tar.gz glodrik
podman volume export glodrik-library > glodrik-library.tar
```

## Restore

Restore on a new host or during a maintenance window. Replacing the destination database destroys its current contents. Verify the destination and keep a separate backup before doing so.

Prepare the host and the `glodrik` account as in [Install with Podman](/get-started/install), and clone the repository as the `glodrik` user. Then unpack the configuration from the same backup as the dump, run the installer, and replace its new database with the dump:

```sh
mkdir -p ~/.config
tar -C ~/.config -xzf glodrik-config.tar.gz
~/glodrik/install/podman/setup.sh
systemctl --user stop glodrik-worker glodrik-proxy.socket glodrik-proxy glodrik-frontend glodrik-api
podman exec glodrik-postgres dropdb -U glodrik glodrik
podman exec glodrik-postgres createdb -U glodrik glodrik
podman exec -i glodrik-postgres pg_restore -U glodrik -d glodrik < glodrik.dump
podman volume import glodrik-library glodrik-library.tar
~/glodrik/install/podman/setup.sh
```

The second installer run starts the services again. Check sign-in, project and inventory visibility, and a test job that uses a restored credential.

## Update

Back up before pulling new images or migrating the database.

```sh
git -C ~/glodrik pull --ff-only
~/glodrik/install/podman/setup.sh
```

The installer regenerates the deployment configuration, preserving `secrets.env`, `ca`, and `tls`. Record any local service-file customizations before updating. Check the [release notes](/release-notes), then verify the instance with [service status and logs](/administration/operate).
