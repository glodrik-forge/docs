---
title: Back up, restore, and update
description: Preserve the database and encryption key when moving or updating an installation.
---

Run the commands on the host as the `glodrik` OS user, and the playbook as in [Install with Podman or Docker](/get-started/install). Set `XDG_RUNTIME_DIR=/run/user/$(id -u)` after switching to that account if its user systemd session is unavailable.

## Back up

Back up PostgreSQL, the Library's volume, the Glodrik configuration directory and the installation's secrets together. The secret `glodrik-secret-key` holds the key needed to decrypt stored credentials; the volume `glodrik-library` holds the Library's collection tarballs, which the database refers to. Store the files somewhere protected and keep the restore procedure with them.

With Podman:

```sh
umask 077
podman exec glodrik-postgres pg_dump -U glodrik -Fc glodrik > glodrik.dump
tar -C ~/.config -czf glodrik-config.tar.gz glodrik
if podman volume exists glodrik-library; then
  podman volume export glodrik-library > glodrik-library.tar
fi
for s in POSTGRES_PASSWORD=glodrik-postgres-password VALKEY_PASSWORD=glodrik-valkey-password \
  GLODRIK_WORKER_TOKEN=glodrik-worker-token GLODRIK_SECRET_KEY=glodrik-secret-key; do
  echo "${s%%=*}=$(podman secret inspect --showsecret --format '{{.SecretData}}' "${s#*=}")"
done > glodrik-secrets.env
```

With Docker:

```sh
umask 077
docker exec glodrik-postgres pg_dump -U glodrik -Fc glodrik > glodrik.dump
tar -C ~/.config --exclude=glodrik/secrets --exclude=glodrik/user_ca --exclude=glodrik/compose.yml \
  -czf glodrik-config.tar.gz glodrik
docker cp -q glodrik-api:/var/lib/glodrik/library/. - > glodrik-library.tar
for s in POSTGRES_PASSWORD=glodrik-postgres-password VALKEY_PASSWORD=glodrik-valkey-password \
  GLODRIK_WORKER_TOKEN=glodrik-worker-token GLODRIK_SECRET_KEY=glodrik-secret-key; do
  echo "${s%%=*}=$(rootlesskit cat ~/.config/glodrik/secrets/"${s#*=}")"
done > glodrik-secrets.env
```

## Restore

Restore on a new host or during a maintenance window. Replacing the destination database destroys its current contents. Verify the destination and keep a separate backup before doing so.

1. On the new host, as root, create the account: `useradd -m glodrik`.
2. As `glodrik`, unpack the configuration from the same backup as the dump and put the secrets in it:

   ```sh
   mkdir -p ~/.config
   tar -C ~/.config -xpzf glodrik-config.tar.gz
   install -m 600 glodrik-secrets.env ~/.config/glodrik/secrets.env
   ```

3. Run the playbook with the new host in the inventory. It takes over the secrets from `secrets.env` and removes the file.
4. As `glodrik`, replace the new database with the dump. With Podman:

   ```sh
   systemctl --user stop glodrik-worker glodrik-proxy.socket glodrik-proxy glodrik-frontend glodrik-api
   podman exec glodrik-postgres dropdb -U glodrik glodrik
   podman exec glodrik-postgres createdb -U glodrik glodrik
   podman exec -i glodrik-postgres pg_restore -U glodrik -d glodrik < glodrik.dump
   if test -f glodrik-library.tar; then
     podman volume import glodrik-library glodrik-library.tar
   fi
   ```

   With Docker:

   ```sh
   docker stop glodrik-worker glodrik-proxy glodrik-frontend glodrik-api
   docker exec glodrik-postgres dropdb -U glodrik glodrik
   docker exec glodrik-postgres createdb -U glodrik glodrik
   docker exec -i glodrik-postgres pg_restore -U glodrik -d glodrik < glodrik.dump
   docker cp - glodrik-api:/var/lib/glodrik/library < glodrik-library.tar
   rootlesskit chown -R 65532:65532 ~/.local/share/docker/volumes/glodrik-library/_data
   ```

5. Run the playbook again. It updates the database if the dump is from an older version and starts the services.
6. Sync the projects: the workers' copies aren't in the backup. Check sign-in, project and inventory visibility, and a test job that uses a restored credential.

## Switch between Podman and Docker

A backup restores with either engine, so an installation moves from one to the other this way. The installer refuses to change the engine of an existing installation. Plan a maintenance window:

1. [Back up](#back-up) and copy the files off the host.
2. [Remove the installation](/administration/operate#remove-an-installation) with the commands of its current engine.
3. Set `glodrik_container_engine` in `inventory.yml`. For Docker, [install it](/get-started/install#use-docker-instead-of-podman) first.
4. [Restore](#restore) on the same host, from step 2 on, with the commands of the new engine.

## Update

Read the [release notes](/release-notes) and [back up](#back-up) before updating. For Glodrik 0.1.0 to 0.2.0, follow the [PostgreSQL upgrade](#upgrade-from-glodrik-010-to-020) below.

For releases that keep the same PostgreSQL major version, download and unpack the new installer as in [Install with Podman or Docker](/get-started/install). Copy your existing `inventory.yml` into the new installer directory and run:

```sh
ansible-playbook -i inventory.yml playbook.yml
```

The playbook pulls the release's images ([mirror or import them](/get-started/install#install-without-internet-access) first without internet access) and regenerates the deployment configuration, preserving `ca` and `tls`. It restarts Glodrik only if an image, a setting, or the database version changed; running jobs get 5 minutes to finish and are then stopped. From 0.2.1, a maintenance page is shown meanwhile. Gateways in the inventory are updated too. An installer older than the installed Glodrik stops before it changes anything, as the database can't go back. If a run stops on its way, the next one finishes the restart. Record any local service-file customizations before updating. Check the [release notes](/release-notes), then verify the instance with [service status and logs](/administration/operate).

On several machines, the playbook updates one machine after the other while the others keep Glodrik running: see [Install on several machines](/get-started/install-several-machines#update).

### Update from the UI

From version 0.3.0, a system administrator can update an installation on several machines in **Topology → Machines**, without the installer's machine. A worker connects to the machine to update over SSH and runs the new release's installer there, so Glodrik keeps running on the others.

You still need the installer for:

- the machine with the database
- the machine that runs Glodrik, if it's the only one
- the only worker of a [worker zone](/administration/worker-zones)
- a machine whose image or version variables are set in the inventory, or that the installer runs on itself

The **Machines** tab names the reason for each. It's shown once the installer of 0.3.0 or newer has run on all machines.

#### Prepare it

1. Allow SSH from the workers to the machines.
2. In **Templates**, open **Update Glodrik** in the team **Glodrik**, which only system administrators see. Set its credential to a [machine credential](/use/credentials) whose user may use sudo, as the installer's does. If a machine needs another one, set it on its host in the inventory **Glodrik machines**.

#### Update the machines

1. [Back up](#back-up) and read the [release notes](/release-notes).
2. In **Topology → Machines**, choose **Update** for one machine, or **Update all**.
3. Choose the version. Glodrik looks for new ones once a day; **Check for updates** looks at once. A release works beside the previous minor version only, so don't skip one.
4. Start the update. The machines are updated in this order: Glodrik, other workers, gateways. Each one has a job with the installer's output.

An update ends at the first machine that fails, and the others keep their version. Fix the cause and update again: the next run finishes what is left. **Stop after this machine** ends an update early.

Jobs running on the machine get 5 minutes to finish and are then stopped. A gateway is updated once no job uses it, or after 5 minutes at the latest; jobs using it then fail. In a [gateway group](/administration/gateways), new jobs use another gateway meanwhile.

To update at night, add a [schedule](/use/schedules) to the template **Update Glodrik**. Its limit names the machines, and its survey the version, such as the newest of the installed minor version.

#### After a change of the inventory

Updates from the UI use the settings of the installer's last run, which each machine keeps in `/etc/glodrik-installer`, readable by root only. After a change of the inventory, run the playbook.

### Upgrade from Glodrik 0.1.0 to 0.2.0

Glodrik 0.2.0 uses PostgreSQL 19. It cannot open the PostgreSQL 18 data directory. Plan a maintenance window to save a database dump with PostgreSQL 18, then restore it into an empty PostgreSQL 19 database. See [PostgreSQL's major upgrade guide](https://www.postgresql.org/docs/19/upgrading.html).

1. Download and unpack the new installer. If you installed with `setup.sh`, copy the new installer's `inventory.yml.example` to `inventory.yml` and set it to the existing host and installation settings. Keep the same Glodrik OS account. [Back up the existing installation](#back-up), including its encryption key, and keep the backup outside Podman.
2. Let active jobs finish. As the Glodrik OS user, stop the application services and take the final database dump while PostgreSQL 18 is still running:

   ```sh
   systemctl --user stop glodrik-worker glodrik-proxy.socket glodrik-proxy glodrik-frontend glodrik-api
   umask 077
   podman exec glodrik-postgres pg_dump -U glodrik -Fc glodrik > glodrik-final.dump
   podman exec -i glodrik-postgres pg_restore --list < glodrik-final.dump
   ```

3. Confirm that the dump succeeded and the archive lists its entries. Keep a copy with your backup before removing the old database volume. The following commands delete the PostgreSQL 18 data from the host:

   ```sh
   systemctl --user stop glodrik-postgres
   podman volume rm glodrik-postgres
   ```

4. Run the new installer with `ansible-playbook -i inventory.yml playbook.yml`. It initializes PostgreSQL 19. Keep the instance in maintenance until the restore is complete.
5. As the Glodrik OS user, stop the application services, replace the empty database and restore the final dump:

   ```sh
   systemctl --user stop glodrik-worker glodrik-proxy.socket glodrik-proxy glodrik-frontend glodrik-api
   podman exec glodrik-postgres dropdb -U glodrik glodrik
   podman exec glodrik-postgres createdb -U glodrik glodrik
   podman exec -i glodrik-postgres pg_restore --exit-on-error -U glodrik -d glodrik < glodrik-final.dump
   ```

6. After a successful restore, run the new installer again to apply the database migrations and start Glodrik. Sign in, check your projects and inventories, and run a test job with an existing credential before ending maintenance.
