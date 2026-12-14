---
title: Run your first job
description: Load the example templates, launch one, and follow its output.
---

Use the demo data on an evaluation instance. Its playbooks target `localhost` inside the execution environment.

## Load the demo

On the Glodrik host, run this as the `glodrik` OS user:

```sh
podman exec glodrik-api python -m glodrik_api demo-data
```

With Docker, use `docker exec` instead of `podman exec`.

This loads demo resources into **Default**. Use `--organization` and `--team` to choose a different location. In the web UI, select that organization. If the demo project is still syncing, wait for the sync to finish under **Projects** before trying a launch.

## Launch and review

1. Open **Templates** and select **Demo Template**.
2. Select **Launch** and complete any prompts shown.
3. On the job page, follow the playbook output and check the final status. Inspect host results to see what happened on each host.

For a second run, open **Demo Deployment**. Use **Survey → Preview launch** to explore how earlier answers affect later questions. Launch from the template when you are ready to run it.

To remove the demo resources and their job history, run `podman exec glodrik-api python -m glodrik_api demo-data --remove`. Pass the same organization and team options if you used them during setup.

To automate your own playbook, [sync a project](/use/projects), [prepare an inventory](/use/inventories), and [create a job template](/use/templates).
