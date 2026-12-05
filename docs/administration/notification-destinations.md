---
title: Configure notification destinations
description: Connect Glodrik to an SMTP server or a Slack or Microsoft Teams channel.
---

Create a destination under **Notifications → New notifier**. Test it before attaching it to jobs. Keep application secrets and webhook URLs private.

## Email

Choose **Email**, enter the SMTP server and port, and choose its transport security. Use the authentication and sender settings your SMTP server expects. Add recipients and send a test. Check both the notifier delivery history and the mail server if the test fails.

Job links in messages use **Public address** under **Settings → General**. Check that recipients can reach it.

## Slack

1. In the Slack workspace, create or select a Slack app and enable **Incoming Webhooks**.
2. Add a webhook for the destination channel and copy its URL.
3. In Glodrik, choose **Slack**, enter the URL, and send a test. If the channel is private, use an account with permission to add the app there.

## Microsoft Teams

1. From the destination channel, open **Workflows** and choose the workflow for sending webhook alerts to a channel.
2. Verify the team and channel and copy the workflow's webhook URL.
3. In Glodrik, choose **Microsoft Teams**, enter the URL, and send a test. If the workflow uses authenticated requests, create a **Microsoft Entra app** credential and select it on the notifier.

After a test arrives, [attach the notifier and choose events](/use/notifications). If a destination rejects a test, inspect the delivery error before changing job subscriptions.
