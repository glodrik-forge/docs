---
title: Inspect reported runs
description: Find callback results and see what the callback sends.
---

Select the run link printed by the callback, or open **Jobs** in the appropriate organization and choose **External runs** in the template filter.

The callback sends playbook and controller metadata, Git context when available, task and host events, and the final recap. It omits gathered facts and module invocation arguments. Ansible censors results for tasks marked `no_log`. Ordinary task output is reportable, so review playbooks before turning on reporting for jobs that handle secrets. Team failure notifications may also include external runs.

If a run does not appear, check the final callback message, the instance URL and CA trust, and that the token belongs to the intended team. A delivery problem does not stop the Ansible playbook. The callback stays inactive inside Glodrik's own jobs, which already record their results.
