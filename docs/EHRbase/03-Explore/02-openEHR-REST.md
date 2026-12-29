# openEHR REST API

HIP EHRbase implements version 1.0.3 of the official openEHR REST API.

Please see the respective resources for details on the REST API specification:

* **DEFINITION API**: Uploading [Templates](/api/hip-ehrbase/openehr#tag/ADL-1.4-TEMPLATE) and defining [Stored Queries](/api/hip-ehrbase/openehr#tag/STORED_QUERY)
* **EHR API**: Managing the [Electronic Health Record](/api/hip-ehrbase/openehr#tag/EHR) of a patient by operating on [Compositions](/api/hip-ehrbase/openehr#tag/COMPOSITION), [Folders](/api/hip-ehrbase/openehr#tag/DIRECTORY) and [Contributions](/api/hip-ehrbase/openehr#tag/CONTRIBUTION)
* **QUERY API**: Execution of [Queries](/api/hip-ehrbase/openehr#tag/QUERY) using the Archetype Query Language (AQL)
* **SYSTEM API**: Retrieving the [options and conformance statement](/api/hip-ehrbase/openehr#tag/SYSTEM) of the server

:::note
HIP EHRbase supports all endpoints except ADL2 Templates, and it supports version 1.1.0 of the openEHR Reference Model.
:::

## System API

EHRbase provides the [System API](https://specifications.openehr.org/releases/ITS-REST/latest/system.html) of the
openEHR REST API. It allows clients to discover the product, its version and the supported parts of the API:

```bash
curl -X OPTIONS http://localhost:8080/ehrbase/rest/openehr/v1
```

```json
{
  "solution": "EHRbase",
  "solution_version": "v2.40.0",
  "vendor": "Vitagroup",
  "restapi_specs_version": "1.0.3",
  "conformance_profile": "STANDARD",
  "endpoints": [
    "/ehr",
    "/definition",
    "/query",
    "/admin"
  ]
}
```

* `endpoints` only contains `/admin` if the [Admin API](03-Admin-REST.md) is activated.
* With authentication enabled, the request requires the same permission as any other request to the openEHR API.

## Request and response headers

EHRbase supports the [HTTP headers](https://specifications.openehr.org/releases/ITS-REST/latest/overview.html#tag/Requests_and_responses/HTTP-headers) of the openEHR REST API. This section describes what is specific
to EHRbase.

### ETag

The [ETag](https://specifications.openehr.org/releases/ITS-REST/latest/overview.html#tag/Requests_and_responses/HTTP-headers/ETag-and-Last-Modified) response header is a weak validator, marked by the prefix `W/`:

```
ETag: W/"8849182c-82ad-4088-a07f-48ead4180515::local.ehrbase.org::1"
```

A client that reuses the value for an `If-Match` header has to remove the `W/` prefix, see [If-Match](#if-match).

EHRbase also sends the `ETag` with:

* `412 Precondition Failed` and `409 Conflict`, containing the `version_uid` of the latest version.
* The response to the deletion of a composition, containing the `version_uid` of the version created by the deletion.

### Location

EHRbase sends the [Location](https://specifications.openehr.org/releases/ITS-REST/latest/overview.html#tag/Requests_and_responses/HTTP-headers/Location) response header only when a resource has been created or
updated. Responses to read and delete requests do not contain it. The identifier of the version is part of the `ETag`
header.

### Prefer

The [Prefer](https://specifications.openehr.org/releases/ITS-REST/latest/overview.html#tag/Requests_and_responses/HTTP-headers/Prefer) request header is supported when creating or updating an EHR, an `EHR_STATUS`,
a composition, a directory or a contribution, with the values `return=minimal`, `return=identifier` and
`return=representation`.

* EHRbase confirms the applied preference with the `Preference-Applied` response header.
* A request without the header, or with an unknown `return` value, is handled like `return=minimal`.

### If-Match

The [If-Match](https://specifications.openehr.org/releases/ITS-REST/latest/overview.html#tag/Requests_and_responses/HTTP-headers/If-Match-and-accidental-overwrites) request header can be sent with or without double
quotes:

```
If-Match: "8849182c-82ad-4088-a07f-48ead4180515::local.ehrbase.org::1"
If-Match: 8849182c-82ad-4088-a07f-48ead4180515::local.ehrbase.org::1
```

Values that do not identify a single version are rejected with `400 Bad Request`:

* Weak validators, e.g. `W/"8849182c-...::1"`
* The wildcard `*`
* Improperly quoted values, e.g. `"8849182c-...::1`
* Values that are not shaped like `object_id::creating_system_id::version_tree_id`

If the `version_uid` is not the one of the latest version, the request is answered with `412 Precondition Failed`. The
`ETag` response header contains the latest version. This also applies to concurrent requests:

* If several updates with the same `If-Match` are sent at the same time, one succeeds and the others are answered
  with `412 Precondition Failed`.
* A deletion that competes with another update or deletion of the same version is answered with `409 Conflict`,
  like any deletion of a version that is no longer the latest one.

### Commit audit headers

The request headers [openehr-version and openehr-audit-details](https://specifications.openehr.org/releases/ITS-REST/latest/overview.html#tag/Requests_and_responses/HTTP-headers/openehr-version-and-openehr-audit-details)
are supported when creating an EHR, updating an `EHR_STATUS` and when creating, updating or deleting a composition or a
directory:

```bash
curl -X PUT http://localhost:8080/ehrbase/rest/openehr/v1/ehr/{ehr_id}/composition/{versioned_object_uid} \
  -H "Content-Type: application/json" \
  -H "If-Match: \"d2ea7ee7-76e0-47df-957e-2fa852d22453::local.ehrbase.org::1\"" \
  -H "openehr-version: lifecycle_state.code_string=\"532\"" \
  -H "openehr-audit-details: change_type.code_string=\"250\", description.value=\"Corrected value\", committer.name=\"Dr. Jane Doe\"" \
  -d @composition.json
```

EHRbase applies the following restrictions:

* `lifecycle_state.code_string` only supports `532` (complete).
* `change_type.code_string` has to be the code of the operation, or `250` (amendment) for an update.
* `committer.external_ref` requires `id`, `namespace` and `type` together.
* `system_id` has to match the system id of the server.
* Unsupported values, malformed headers, empty values and duplicate keys are rejected with `400 Bad Request`.

The deprecated header names of the specification are also accepted.

#### System id validation

A `system_id` sent for an audit, in the `openehr-audit-details` header or in a contribution, that does not match the
system id of the server is rejected with `400 Bad Request`:

```json
{
  "error": "Bad Request",
  "message": "system_id [other.system] does not match the system id of this server [local.ehrbase.org]"
}
```

| ENV                                        | .yml                                           | Default | Description                                             |
|--------------------------------------------|------------------------------------------------|---------|---------------------------------------------------------|
| `EHRBASE_VALIDATION_VALIDATEAUDITSYSTEMID` | `ehrbase.validation.validate-audit-system-id`  | `true`  | If set to `false`, a sent `system_id` is ignored.       |
