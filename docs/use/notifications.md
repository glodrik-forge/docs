---
title: Notifications
description: Send job and sync results by email, Microsoft Teams, or Slack.
---

## Create and attach a notifier

1. In the correct organization, open **Notifications** and create a notifier. Select Email, Microsoft Teams, or Slack and enter the destination details. See [Configure notification destinations](/administration/notification-destinations).
2. Open the **Notifications** tab at the scope you want to cover, such as a template, project, inventory, or the organization.
3. Attach the notifier and choose the events you want at that scope. Available events depend on what the resource runs.
4. Check the notifier's delivery history after a run. Inspect the error there if the destination rejected the message.

A notification can disclose task names, hostnames, and failure output to recipients. Choose destinations that are appropriate for the jobs they cover, and keep webhook URLs and mail credentials private.

## Copy a notifier

*Since Glodrik 0.2.3.* In the notifier's row of the **Notifications** list, or on its page, select **More actions**, then **Copy**, and enter a name. The copy has the same owner, settings, recipients, and webhook URL. Copying needs permission to edit the notifier, as its webhook URL goes along. The copy isn't attached anywhere yet: attach it where it should send.
