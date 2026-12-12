---
title: Back up, restore, and update
description: Preserve the database and encryption key when moving or updating a Podman installation.
---

Run the commands on the host as the `glodrik` OS user, and the playbook as in [Install with Podman](/get-started/install). Set `XDG_RUNTIME_DIR=/run/user/$(id -u)` after switching to that account if its user systemd session is unavailable.

## Back up

Back up PostgreSQL, the Library's volume, the Glodrik configuration directory and the installation's Podman secrets together. The secret `glodrik-secret-key` holds the key needed to decrypt stored credentials; the volume `glodrik-library` holds the Library's collection tarballs, which the database refers to. Store the files somewhere protected and keep the restore procedure with them.

```sh
umask 077
podman exec glodrik-postgres pg_dump -U glodrik -Fc glodrik > glodrik.dump
tar -C ~/.config -czf glodrik-config.tar.gz glodrik
podman volume export glodrik-library > glodrik-library.tar
for s in POSTGRES_PASSWORD=glodrik-postgres-password VALKEY_PASSWORD=glodrik-valkey-password \
  GLODRIK_WORKER_TOKEN=glodrik-worker-token GLODRIK_SECRET_KEY=glodrik-secret-key; do
  echo "${s%%=*}=$(podman secret inspect --showsecret --format '{{.SecretData}}' "${s#*=}")"
done > glodrik-secrets.env
```

## Restore

Restore on a new host or during a maintenance window. Replacing the destination database destroys its current contents. Verify the destination and keep a separate backup before doing so.

1. On the new host, as root, create the account: `useradd -m glodrik`.
2. As `glodrik`, unpack the configuration from the same backup as the dump and put the secrets in it:

   ```sh
   mkdir -p ~/.config
   tar -C ~/.config -xzf glodrik-config.tar.gz
   install -m 600 glodrik-secrets.env ~/.config/glodrik/secrets.env
   ```

3. Run the playbook with the new host in the inventory. It stores the secrets from `secrets.env` as Podman secrets and removes the file.
4. As `glodrik`, replace the new database with the dump:

   ```sh
   systemctl --user stop glodrik-worker glodrik-proxy.socket glodrik-proxy glodrik-frontend glodrik-api
   podman exec glodrik-postgres dropdb -U glodrik glodrik
   podman exec glodrik-postgres createdb -U glodrik glodrik
   podman exec -i glodrik-postgres pg_restore -U glodrik -d glodrik < glodrik.dump
   podman volume import glodrik-library glodrik-library.tar
   ```

5. Run the playbook again. It updates the database if the dump is from an older version and starts the services. Check sign-in, project and inventory visibility, and a test job that uses a restored credential.

## Update

Back up before pulling new images or migrating the database. Then download and unpack the new release's installer as in [Install with Podman](/get-started/install), take your inventory along, and run the playbook:

```sh
cd glodrik-installer-0.2.0
cp ../glodrik-installer-0.1.0/inventory.yml .
ansible-playbook playbook.yml
```

The playbook pulls the release's images (mirror them first without internet access) and regenerates the deployment configuration, preserving `ca` and `tls`. It restarts Glodrik only if an image, a setting, or the database version changed; a running job finishes first. Gateways in the inventory are updated too. An installer older than the installed Glodrik stops before it changes anything, as the database can't go back. Record any local service-file customizations before updating. Check the [release notes](/release-notes), then verify the instance with [service status and logs](/administration/operate).
