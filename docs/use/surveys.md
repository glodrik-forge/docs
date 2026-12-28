---
title: Surveys
description: Ask for launch inputs and use earlier answers to show related questions.
---

Open a template's **Survey** tab. The map shows visibility conditions and the list gives you an ordered view of questions. Select **Edit survey** to change the survey. **Visual** and **YAML** edit the same draft. Use **Preview launch** to test branches without starting a job; it also shows the template's [prompts](/use/templates#prompt-on-launch).

In the **Demo Deployment** survey, choosing production reveals the **Production** section. Other environments go straight to **Rollout**. The rollout strategy also controls whether the survey asks how many servers to update per batch.

[![Survey visibility map showing the Production section only for production and the Servers per batch question only for a rolling rollout.](/media/screenshots/survey.webp)](/media/screenshots/survey.webp)

## Write a conditional survey

```yaml
pages:
  - title: Deployment
    questions:
      - variable: platform
        label: Where should the server run?
        type: choice
        required: true
        choices:
          - { value: aws, label: AWS }
          - { value: vmware, label: VMware }
  - title: AWS
    when: platform == "aws"
    questions:
      - variable: region
        type: choice
        choices: [eu-central-1, us-east-1]
        default: eu-central-1
  - title: VMware
    when: platform == "vmware"
    questions:
      - variable: datastore
        label: Datastore
        required: true
```

For a single page, you can start with `questions:` instead of `pages:`. Use ordinary Ansible variable names. Glodrik reserves names beginning with `ansible_` and `glodrik_`.

| Key | Where it applies | What it controls |
| --- | --- | --- |
| `title`, `description` | Page | Heading and guidance shown at launch. |
| `variable`, `label`, `help` | Question | Variable name and text shown to the user. |
| `type` | Question | `text`, `textarea`, `password`, `integer`, `float`, `boolean`, `choice`, or `multichoice`. The default is `text`. |
| `required`, `default` | Question | Whether an answer is needed and what value is filled in. A password question's default isn't in the survey: see [Defaults for passwords](#defaults-for-passwords). |
| `min`, `max`, `pattern` | Question | Bounds for supported types and a whole-value text pattern. |
| `choices` | Choice questions | Values, or objects with `value`, `label`, and optional `when`. |
| `when` | Page, question, choice | Whether it is visible based on earlier answers. |

Conditions support comparisons, `and`, `or`, `not`, `in`, `not in`, `is defined`, `is not defined`, and parentheses. Use earlier, non-password answers. Write booleans as `true` or `false`. Filters and function calls are unavailable.

Hidden questions contribute no survey answer. Visible answers override template extra variables of the same name. Two simultaneously visible questions cannot set the same variable. Password answers are stored encrypted and enter the playbook as variables. Keep them out of explicit task output.

## Defaults for passwords

*Since Glodrik 0.3.0.* A password question can have a default, so the person launching doesn't need to know the password. Select **Edit survey**, then the question, and enter it in **Default answer** in the **Visual** view; it's saved with the survey. Glodrik stores it encrypted and never shows it again: the field stays empty, and its question's details on the **Survey** tab say **Set**. Leave the field empty to keep the default, enter another to replace it, or select **Remove default**. A launch that leaves the question empty gets the default, and an answer wins over it. Schedules, webhooks, and host requests that don't answer the question get it too. Setting one needs edit on the template.

Saving the survey without the question removes its default.

## Turn a survey off

*Since Glodrik 0.3.0.* The **Survey enabled** switch on the **Survey** tab turns the survey off without deleting it. While it's off, launches, schedules, webhooks, and host requests don't ask it, and an API launch that sends answers is refused. Schedules keep their answers for when it's on again. Turning it on or off needs edit on the template.
