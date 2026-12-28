---
title: Resource endpoints
description: Find the REST endpoint for common operations.
---

Paths are relative to the instance's base URL. Use the same instance's `/api/docs` for supported filters and request schemas.

| Task | Method and path |
| --- | --- |
| Identify the signed-in user | `GET /api/me` |
| Search visible resources | `GET /api/search?q=patch` |
| List projects | `GET /api/projects` |
| Start a project sync | `POST /api/projects/{id}/sync` |
| Browse discovered project content | `GET /api/projects/{id}/content` |
| List inventories, hosts, and sources | `GET /api/inventories`, `GET /api/inventories/{id}/hosts`, `GET /api/inventories/{id}/sources` |
| Switch hosts on or off | `POST /api/inventories/{id}/hosts/enabled` with `{"ids": [...], "enabled": false}` |
| Sync an inventory source | `POST /api/inventories/{inventory_id}/sources/{source_id}/sync` |
| List available execution environments | `GET /api/execution-environments` |
| List templates and launch one | `GET /api/templates`, `POST /api/templates/{id}/launch` |
| Run commands on hosts with a team's Run commands | `GET /api/templates?built_in=run_commands&team={id}`, then `POST /api/templates/{id}/launch` with `{"inventory_id": "<id>", "limit": "web1", "survey": {"run_module": "shell", "run_arguments": "uptime"}}` (`run_module`: `ping`, `setup` with `run_filter`, `command` or `shell`) |
| Take Run away from a group on a template | `POST /api/grants` with `{"group_id": "<id>", "role": "removal", "removes": ["run"], "scope_type": "template", "scope_id": "<id>"}` (`removes`: `view`, `use`, `run`, `test`, `edit`); change it with `PATCH /api/grants/{id}` and `{"removes": [...]}`, undo it with `DELETE` |
| Restrict permissions on a direct role | `PATCH /api/grants/{id}` with `{"removes": ["run"]}`. Send `{"removes": []}` to clear the restriction. |
| See which machine credentials ask for secrets at a launch or relaunch | `POST /api/templates/{id}/asked-credentials` with the launch's choices, `GET /api/jobs/{id}/asked-credentials` |
| Launch or relaunch with secrets asked at launch | `POST /api/templates/{id}/launch` or `POST /api/jobs/{id}/relaunch` with `{"credential_secrets": {"<credential id>": {"password": "<value>"}}}` |
| Read or clear a host's facts, and what jobs changed in them | `GET` or `DELETE /api/inventories/{id}/hosts/{id}/facts`, `GET /api/inventories/{id}/hosts/{id}/fact-changes` |
| Launch a template by webhook, with its webhook secret | `POST /api/webhooks/templates/{id}` with `Authorization: Bearer <secret>` |
| Request a run of a template on a host, from the host, on the host request port | `POST /api/host-requests/templates/{id}` with `{"host": "<name>"}` and the host's token or client certificate |
| Make a host's host request token, shown once | `POST /api/inventories/{id}/hosts/{id}/host-request-token` |
| Set how hosts prove who they are for a template's host requests | `PATCH /api/templates/{id}/host-requests` |
| Validate a survey definition | `POST /api/surveys/check` |
| See Glodrik's version and level (the oldest release among its hosts, whose features all of them have) | `GET /api/about`; every answer names the version in `X-Glodrik-Version` |
| List Glodrik's machines, the available versions and the last update | `GET /api/machines` |
| Update Glodrik's machines, or stop after the current one | `POST /api/machines/update`, `POST /api/updates/{id}/stop` |
| Forget an API host that's gone for good, during a rolling update | `DELETE /api/api-hosts/{name}` (the names are in `GET /api/topology`'s `hosts`) |
| Turn a template's survey on or off | `PATCH /api/templates/{id}` with `{"survey_enabled": false}` |
| Set or remove defaults of a survey's password questions | `PATCH /api/templates/{id}/survey/password-defaults` with `{"defaults": {"<variable>": "<value>"}}`, `null` removes one |
| Query job history | `GET /api/job-runs` |
| Read job details and stored output | `GET /api/jobs/{id}`, `GET /api/jobs/{id}/events` |
| List schedules or preview their recurrence | `GET /api/schedules`, `POST /api/schedules/preview` |
| Review audit events | `GET /api/audit` |

Job launches and syncs return a job record. Poll or stream that job to determine the outcome. A successful response from the launch endpoint means the API accepted the request.
