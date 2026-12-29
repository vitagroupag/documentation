# Composition Validation

EHRbase validates every composition against its template before it is stored. This page describes validation
features that can be configured. For the validation of coded values against external terminology servers see
[Terminology Validation](05-Terminology.md).

## Date and time patterns

Templates can constrain how precise a `DV_DATE`, `DV_TIME` or `DV_DATE_TIME` value has to be by defining a pattern,
e.g. `yyyy-mm-??` for a date with an optional day. The syntax of these patterns is defined in the
[openEHR ADL specification](https://specifications.openehr.org/releases/AM/latest/ADL1.4.html#date_time_constraint_patterns).

EHRbase enforces these patterns. A composition with a value that does not match the pattern is rejected with
`422 Unprocessable Entity`. The message contains the path of the value and the pattern:

```json
{
  "error": "Unprocessable Entity",
  "message": "/content[openEHR-EHR-OBSERVATION.example.v1]/data[at0001]/events[at0002]/data[at0003]/items[at0004]/value: The value 2024 does not match the pattern yyyy-mm-??"
}
```

EHRbase also checks the patterns when a template is uploaded. A template with an invalid pattern, e.g. `yyyy-??-dd`,
is rejected with `400 Bad Request`:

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

## Template versions

When a composition is updated, its `template_id` has to be the one of the existing composition or a newer version of
the same template. EHRbase supports [Semantic Versioning](https://semver.org/) for template versions, e.g. an update
from `vitals.v1.1.0` to `vitals.v1.2.0`.
