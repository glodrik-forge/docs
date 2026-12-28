---
title: Environment variables
description: The API service's settings that can be set in its environment, and what they lock.
---

Most settings are also on the **Settings** page. A value set in the API service's environment wins and locks its field there. The other variables can only be set in the environment.

The installer writes the API's environment into its container definition on every run, so changes there are lost. If you used the installer, use the **Settings** page.

From version 0.2.1, secrets can also come from files, such as those a container platform mounts: `GLODRIK_DATABASE_URL_FILE` names a file with the value of `GLODRIK_DATABASE_URL`. The same goes for `GLODRIK_VALKEY_URL`, `GLODRIK_WORKER_TOKEN`, `GLODRIK_SECRET_KEY`, `GLODRIK_METRICS_DATABASE_URL` and `GLODRIK_OIDC_CLIENT_SECRET`, from version 0.2.2 `GLODRIK_LIBRARY_S3_ACCESS_KEY` and `GLODRIK_LIBRARY_S3_SECRET_KEY`, and from version 0.3.0 `GLODRIK_HOST_REQUEST_SECRET`. Set either the variable or its file, not both.

## Also on the Settings page

| Variable | Setting |
| --- | --- |
| `GLODRIK_URL` | Public address, for example `https://glodrik.example.com:8443`. Notification links and the single sign-on callback (`<address>/api/oidc/callback`) use it. |
| `GLODRIK_DATE_FORMAT` | Date format: `iso` (default), `eu`, `uk` or `us`. |
| `GLODRIK_OIDC_ISSUER` | The OpenID Connect provider's issuer. Single sign-on is on when it's set. HTTPS only. |
| `GLODRIK_OIDC_CLIENT_ID`, `GLODRIK_OIDC_CLIENT_SECRET` | The confidential client at the provider. |
| `GLODRIK_OIDC_NAME` | The sign-in button's name, default "Single sign-on". |
| `GLODRIK_OIDC_SCOPES` | Default `openid profile email`. |
| `GLODRIK_OIDC_USERNAME_CLAIM` | The claim that names a new user, default `preferred_username`. |
| `GLODRIK_OIDC_GROUPS_CLAIM` | The claim with the user's groups, default `groups`. A dotted name reads a nested claim, such as `realm_access.roles`. |
| `GLODRIK_OIDC_ADMIN_GROUPS` | Provider groups whose members are system administrators, comma-separated, set at each sign-in. Without it, administrators are set in Glodrik. |
| `GLODRIK_OIDC_LINK_BY_NAME` | `true`: a first sign-in may take over a local user of the same name, never a system administrator, and removes its password. Default off: such a sign-in is refused. |
| `GLODRIK_OIDC_CA_FILE` | The provider's CA certificates (PEM), in addition to the system's. |
| `GLODRIK_CERT_VALIDITY_HOURS` | How long a job's gateway certificate is valid, default 8. Open connections outlive it; only reconnects after that fail. |
| `GLODRIK_WORKER_OFFLINE_SECONDS` | A worker without a heartbeat for this long is offline and gets no new jobs, default 60. |
| `GLODRIK_NO_WORKER_TIMEOUT_SECONDS` | A job that no worker could take for this long ends with an error, default 3600. 0 waits forever. |
| `GLODRIK_HOST_REQUEST_URL` | From version 0.3.0: where hosts send [host requests](/use/templates#let-hosts-request-runs), the proxy's host request port, for example `https://glodrik.example.com:8444`. |
| `GLODRIK_FACT_CACHE_HOURS` | From version 0.3.0: how long jobs of templates with the [fact cache](/use/templates#keep-facts-between-jobs) get a host's facts after they were gathered, default 4. 0 gives them always. |
| `GLODRIK_TEST_RUN_MAX_MB` | The largest compressed upload of a CLI test run, default 50. |
| `GLODRIK_LIBRARY_MAX_MB` | The largest collection tarball published or uploaded to the [Library](/use/library), default 100. |
| `GLODRIK_MASK_PATTERNS` | Python regular expressions, one per line, that workers mask in job output in addition to the built-in detectors. With a group, only the group's text is masked. At most 50. |
| `OTEL_EXPORTER_OTLP_ENDPOINT`, `OTEL_EXPORTER_OTLP_HEADERS` | An OpenTelemetry collector (OTLP over HTTP) for traces, metrics and logs. Nothing is sent without an endpoint. The other standard `OTEL_*` variables apply as well. |
| `GLODRIK_EVENT_RETENTION_DAYS` | Days after a job finished until its output is deleted, default 90. Summaries stay. 0 keeps everything. |
| `GLODRIK_COMMIT_RETENTION_DAYS` | Days workers keep the commits of finished jobs, default 90. 0 keeps everything. |
| `GLODRIK_METRICS_RETENTION_15S_DAYS`, `GLODRIK_METRICS_RETENTION_1M_DAYS`, `GLODRIK_METRICS_RETENTION_1H_DAYS` | Days the performance figures are kept per 15 seconds (default 3), per minute (7) and per hour (90). |

## Environment only

| Variable | Setting |
| --- | --- |
| `GLODRIK_DATABASE_URL` | The PostgreSQL database, `postgresql+psycopg://…`. Several servers with failover: `postgresql+psycopg://<user>:<password>@/glodrik?host=db1:5432&host=db2:5432&target_session_attrs=read-write`. |
| `PGSSLROOTCERT` | A file with the database's CA certificates (PEM), for `sslmode=verify-full` in the URL. The installer sets it with `glodrik_database_ca`, the Helm chart with `postgresql.ca`. |
| `GLODRIK_VALKEY_URL` | Valkey, `redis://:<password>@host:port/0` (`rediss://` with TLS). From version 0.3.0 also with Sentinel, `valkey+sentinel://:<password>@host:port,host:port/<primary name>/0` (`valkeys+sentinel://` with TLS, port 26379 by default). The Sentinels get the same password, unless `?sentinel_password=` sets theirs, empty for none. |
| `GLODRIK_SECRET_KEY` | 32 bytes, base64. Encrypts stored credentials. Without it, they can't be read: keep it with your backups. |
| `GLODRIK_WORKER_TOKEN` | The token workers use, at least 32 characters. |
| `GLODRIK_HOST_REQUEST_SECRET` | From version 0.3.0: what the proxy's host request port adds to each request, at least 32 characters. Without it, [host requests](/use/templates#let-hosts-request-runs) are refused. The installer and the Helm chart generate it. |
| `GLODRIK_CA_KEY` | The SSH user CA's private key, which signs gateway certificates. |
| `GLODRIK_MANAGEMENT_EE` | The image of Glodrik's management execution environment. Every organization gets it as a built-in execution environment. |
| `GLODRIK_API_NAME` | The API's name in **Topology**, default the host name. |
| `GLODRIK_METRICS_DATABASE_URL` | A separate database for the performance figures. Default: the `metrics` schema in Glodrik's database. |
| `GLODRIK_LIBRARY_DIR` | The directory for the [Library's](/use/library) collection tarballs. Several API instances need the same shared directory, or a bucket instead (`GLODRIK_LIBRARY_S3_BUCKET`). Without either, the Library can't take uploads and workers in [zones](/administration/worker-zones) can't get project commits. The installer uses the volume `glodrik-library`. |
| `GLODRIK_LIBRARY_S3_BUCKET` | From version 0.2.2: an S3-compatible bucket for the Library's tarballs (AWS S3, Ceph, OpenShift Data Foundation, …), which several API instances share without a shared directory. The names in the bucket are those in the directory, below `GLODRIK_LIBRARY_S3_PREFIX` if set, so `aws s3 sync <directory> s3://<bucket>/<prefix>` moves the files of an installation. Uploads are checked in the system's temporary directory first, or in `GLODRIK_LIBRARY_DIR` if set: it needs room for the largest tarball. |
| `GLODRIK_LIBRARY_S3_ENDPOINT` | The S3 server's address, such as `https://s3.example.com`. Without it, AWS S3. |
| `GLODRIK_LIBRARY_S3_REGION` | The bucket's region. |
| `GLODRIK_LIBRARY_S3_ACCESS_KEY`, `GLODRIK_LIBRARY_S3_SECRET_KEY` | The bucket's keys. Without them, the usual AWS sources: `AWS_*` variables, an instance or pod role. |
| `GLODRIK_LIBRARY_S3_CA_FILE` | The S3 server's CA certificates (PEM), instead of the system's. |
