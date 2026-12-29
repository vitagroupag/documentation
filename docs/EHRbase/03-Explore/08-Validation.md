# Composition Validation

EHRbase validates every composition against its template before it is stored. This page describes validation
features that can be configured. For the validation of coded values against external terminology servers see
[Terminology Validation](05-Terminology.md).

## Date and time patterns

Templates can constrain how precise a `DV_DATE`, `DV_TIME` or `DV_DATE_TIME` value has to be by defining a `pattern`:

```xml
<children xsi:type="C_PRIMITIVE_OBJECT">
    <rm_type_name>DATE</rm_type_name>
    <item xsi:type="C_DATE">
        <pattern>yyyy-mm-??</pattern>
    </item>
</children>
```

Since EHRbase 2.37.0 these patterns are enforced. A composition with a value that does not match the pattern is rejected
with `422 Unprocessable Entity`. The message contains the path of the value and the pattern:

```json
{
  "error": "Unprocessable Entity",
  "message": "/content[openEHR-EHR-OBSERVATION.example.v1]/data[at0001]/events[at0002]/data[at0003]/items[at0004]/value: The value 2024 does not match the pattern yyyy-mm-??"
}
```

### Pattern syntax

Each field of a pattern is either mandatory, optional or prohibited:

| Field in pattern               | Meaning                               |
|--------------------------------|---------------------------------------|
| Letters, e.g. `mm`, `dd`, `SS` | The field must be present.            |
| `??`                           | The field is optional.                |
| `XX`                           | The field must not be present.        |

| Type        | Format                | Examples                                       |
|-------------|-----------------------|------------------------------------------------|
| Date        | `yyyy-mm-dd`          | `yyyy-mm-dd`, `yyyy-mm-??`, `yyyy-??-XX`       |
| Time        | `HH:MM:SS`            | `HH:MM:SS`, `HH:MM:??`, `HH:??:XX`             |
| Date and time | `yyyy-mm-ddTHH:MM:SS` | `yyyy-mm-ddTHH:MM:SS`, `yyyy-mm-ddTHH:??:XX`   |

* Patterns are not case-sensitive.
* The year of a date and the hour of a time are always mandatory.
* An optional field can only be followed by optional or prohibited fields.
* A prohibited field can only be followed by prohibited fields.

Time and date-time patterns can end with a timezone suffix. The value then needs a timezone offset:

| Suffix               | Accepted offset                  |
|----------------------|----------------------------------|
| `Z`                  | UTC, e.g. `Z` or `+00:00`        |
| `+hh` or `-hh`       | Whole hours, e.g. `+02:00`       |
| `+hh:mm` or `+hhmm`  | Any offset, e.g. `+05:30`        |

Some examples for the pattern `yyyy-mm-??`:

| Value        | Result   |
|--------------|----------|
| `2024-05-17` | accepted |
| `2024-05`    | accepted |
| `2024`       | rejected |

### Templates with invalid patterns

EHRbase also checks the syntax of the patterns when a template is uploaded. A template with a pattern that does not
follow the rules above, e.g. `dd/mm/yyyy` or `yyyy-??-dd`, is rejected with `400 Bad Request`:

```json
{
  "error": "Bad Request",
  "message": "Invalid template: Unsupported DATE pattern 'yyyy-??-dd' at /content[openEHR-EHR-OBSERVATION.example.v1]/data[at0001]/events[at0002]/data[at0003]/items[at0004]/value/value"
}
```

### Configuration

| ENV                                                 | .yml                                                | Default | Description                                                             |
|-----------------------------------------------------|-----------------------------------------------------|---------|-------------------------------------------------------------------------|
| `EHRBASE_VALIDATION_VALIDATETEMPORALPATTERNS`       | `ehrbase.validation.validate-temporal-patterns`     | `true`  | Whether date and time values are validated against the pattern.         |
| `EHRBASE_TEMPLATE_REJECTINVALIDTEMPORALPATTERNS`    | `ehrbase.template.reject-invalid-temporal-patterns` | `true`  | Whether templates with an invalid pattern are rejected.                 |

:::info
When updating from a version before 2.37.0, existing templates may contain patterns that were never checked. Set
`ehrbase.template.reject-invalid-temporal-patterns` to `false` to keep accepting such templates, and
`ehrbase.validation.validate-temporal-patterns` to `false` to restore the previous validation behaviour.
:::

## Updating a composition with a newer template version

A composition can not be moved to a different template by updating it. The `template_id` of the new version has to be
the one of the existing composition, or a newer version of the same template.

Since EHRbase 2.29.0 template versions that follow [Semantic Versioning](https://semver.org/) are supported. EHRbase
splits a template id into the following parts:

```
<name>.<language>.v<major>.<minor>.<patch>
```

* The language, the minor and the patch version are optional. A template id can also have no version at all.
* The language can contain a region, e.g. `en` or `de-ch`.
* The version can be separated by `.`, `_` or a space, e.g. `vitals.v1`, `vitals_v1` or `vitals v1`.

When a composition is updated, the following rules apply:

* The name must be the same.
* The language is ignored.
* The version must not be older than the version of the existing composition. The major, minor and patch versions are
  compared as numbers.
* A missing version part counts as older than any given one. `vitals.v1` is older than `vitals.v1.0`.

| Existing template id | New template id  | Result                           |
|----------------------|------------------|----------------------------------|
| `vitals.v1`          | `vitals.v2`      | accepted                         |
| `vitals.v1.1.0`      | `vitals.v1.1.1`  | accepted                         |
| `vitals.v1`          | `vitals.v1.0`    | accepted                         |
| `vitals.en.v1`       | `vitals.de.v1`   | accepted                         |
| `vitals`             | `vitals.v1`      | accepted                         |
| `vitals.v2`          | `vitals.v1`      | rejected, older version          |
| `vitals.v1.1.1`      | `vitals.v1.1`    | rejected, older version          |
| `vitals.v1`          | `lab_report.v1`  | rejected, different template     |

A rejected update is answered with `400 Bad Request`:

```json
{
  "error": "Bad Request",
  "message": "Can't update composition with wrong template version bump."
}
```
