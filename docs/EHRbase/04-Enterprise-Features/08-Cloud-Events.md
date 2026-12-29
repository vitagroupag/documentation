---
title: Cloud Events
description: HIP EHRbase publishes an event whenever an EHR or a composition is created, updated or deleted. The events follow the CloudEvents specification.
---

# Cloud Events

HIP EHRbase publishes an event whenever an EHR or a composition is created, updated or deleted. The events follow the
[CloudEvents](https://github.com/cloudevents/spec/blob/v1.0.2/cloudevents/spec.md) specification.

In contrast to an [Event Trigger](04-Event-Trigger.md), no rules have to be defined. The events only contain
identifiers and metadata, no clinical data.

## Events

| Type                                        | Published when                                                                 |
|---------------------------------------------|--------------------------------------------------------------------------------|
| `ag.vitagroup.hip.composition.created`      | A composition is created.                                                      |
| `ag.vitagroup.hip.composition.updated`      | A composition is updated.                                                      |
| `ag.vitagroup.hip.composition.deleted`      | A composition is deleted.                                                      |
| `ag.vitagroup.hip.composition.hard_deleted` | A composition is physically deleted using the [Admin API](../03-Explore/03-Admin-REST.md). |
| `ag.vitagroup.hip.ehr.created`              | An EHR is created.                                                             |
| `ag.vitagroup.hip.ehr.updated`              | The `EHR_STATUS` of an EHR is updated.                                         |
| `ag.vitagroup.hip.ehr.deleted`              | An EHR is deleted.                                                             |
| `ag.vitagroup.hip.ehr.hard_deleted`         | An EHR is physically deleted using the [Admin API](../03-Explore/03-Admin-REST.md). |

## Message

A message is a CloudEvent in the
[JSON format](https://github.com/cloudevents/spec/blob/v1.0.2/cloudevents/formats/json-format.md).

```json
{
  "specversion": "1.0",
  "id": "8828a001-00ae-4862-aefb-e81cf39b854f",
  "source": "urn:ag.vitagroup.hip:ehrbase",
  "type": "ag.vitagroup.hip.composition.created",
  "datacontenttype": "application/cloudevents+json",
  "subject": "ehrbase-composition-events:<none>",
  "time": "2026-12-29T12:34:39.123488121Z",
  "org": "default-org",
  "tnt": "<none>",
  "data": {
    "eventId": "12b31e87-dfc0-49b2-84c7-cf030443495a",
    "eventType": "ag.vitagroup.hip.composition.created",
    "timestamp": "2026-12-29T12:34:39.120759711Z",
    "tenantId": "<none>",
    "systemId": "local.ehrbase.org",
    "ehrId": "07d1ac8e-9c84-4dda-a36e-b93875690d14",
    "compositionId": "1033d8cd-6cb4-491b-85af-20487fb7a5f5",
    "version": 1,
    "templateId": "test_all_types.en.v1",
    "compositionCategory": "event",
    "archetypeNodeId": "openEHR-EHR-COMPOSITION.test_all_types.v1",
    "contextSetting": "home",
    "composerType": null,
    "contentTypes": "EVALUATION,OBSERVATION,SECTION"
  }
}
```

The extension attributes `tnt` and `org` contain the tenant and the organisation the change belongs to. Without
[multi-tenancy](06-Multi-Tenancy.md) the tenant is `<none>`.

The `data` of an event has the following fields:

| Field                 | Events      | Description                                                                 |
|-----------------------|-------------|-----------------------------------------------------------------------------|
| `eventId`             | all         | Identifier of the event.                                                    |
| `eventType`           | all         | Type of the event.                                                          |
| `timestamp`           | all         | Time the event was created.                                                 |
| `tenantId`            | all         | Identifier of the tenant.                                                   |
| `systemId`            | all         | System id of the EHRbase instance.                                          |
| `ehrId`               | all         | Identifier of the EHR.                                                      |
| `version`             | all         | Version of the composition or of the `EHR_STATUS`.                          |
| `ehrStatusId`         | EHR         | Identifier of the `EHR_STATUS`.                                             |
| `compositionId`       | composition | Identifier of the composition.                                              |
| `templateId`          | composition | Template of the composition.                                                |
| `archetypeNodeId`     | composition | Archetype of the composition.                                               |
| `compositionCategory` | composition | Category of the composition, e.g. `event`.                                  |
| `contextSetting`      | composition | Setting of the composition context, e.g. `home`.                            |
| `composerType`        | composition | Type of the party the composer refers to, e.g. `PERSON`.                    |
| `contentTypes`        | composition | Types of the content entries, e.g. `EVALUATION,OBSERVATION`.                |

For the deletion of a composition, `version` is the version that has been deleted, and the fields from `templateId` to
`contentTypes` are `null`.
