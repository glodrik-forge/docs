---
title: Schedules
description: Launch templates or sync projects and inventory sources at regular times.
---

1. Open **Schedules → New schedule**. From a resource's **Schedules** tab, its target is already selected.
2. Choose a template, Git project, or inventory source. For a template, change the settings it [prompts for](/use/templates#prompt-on-launch), and answer its survey.
3. Set a time zone and recurrence. Review the preview of upcoming runs before saving.
4. Check the next run and the last job in the schedules list. Use the active switch to pause or resume a schedule.

Daily, weekly, and monthly rules use local times in the selected time zone. Minute and hour intervals use elapsed time. A monthly rule for day 31 skips shorter months. Choose the last day option if it should run every month.

**Skip overlapping runs** is on by default. Glodrik records when a run did not start, including permission failures and missed or overlapping runs.

Schedules run with the rights of the person who last saved them. If that user loses access, a saved survey answer becomes invalid, or the template no longer prompts for a setting the schedule changes, review the error on the schedule, update its inputs if needed, and have someone with permission save it again.
