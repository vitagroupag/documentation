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

Since EHRbase 2.39.0 the [System API](https://specifications.openehr.org/releases/ITS-REST/latest/system.html) of the
openEHR REST API is available. It allows clients to discover the product, its version and the supported parts of the
API:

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
* The `Allow` response header lists the supported HTTP methods.
* With authentication enabled, the request requires the same permission as any other request to the openEHR API.
