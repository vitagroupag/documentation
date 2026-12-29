# EHRbase documentation

Docusaurus site for EHRbase and HIP EHRbase, published at https://docs.ehrbase.org. Pages live in `docs/EHRbase`,
the API references are rendered from the OpenAPI files in `api/`.

## Writing rules

- **Describe the current behaviour only.** Do not write since which EHRbase version a feature exists or changed
  ("Since EHRbase 2.39.0 ..."). The EHRbase changelog covers that.
- **No upgrade notes.** Do not explain what a default or behaviour used to be. State what it is now.
- **Do not repeat a table in prose.** If a default or value is in a table on the page, do not mention it again in the
  text around it.
- **Link to the specification, do not restate it.** For anything defined elsewhere (openEHR, FHIR, Spring, SemVer,
  RFCs) link to the relevant section. Document only what is specific to EHRbase: configuration, defaults, error
  responses and deviations from the specification.
- **Keep it short.** If EHRbase supports a standard, one sentence that says so is enough. No lists of parsing rules or
  tables of edge cases.
- **Do not promote deprecated features.** EHRbase plugins are deprecated: do not mention them and do not use them in
  examples.
- **Enterprise features stay high level.** The pages in `docs/EHRbase/04-Enterprise-Features` say what a feature does
  and show example payloads. They contain no configuration settings, no setup instructions and no details on how the
  feature interacts with other systems.

## Conventions

- Configuration options of the open source EHRbase are documented as a table with the columns `ENV`, `.yml` and
  `Default`.
- Examples of requests, responses and error messages come from a running EHRbase instance, not from reading the code.
- Relative links between pages use the file name, e.g. `[Security](04-Security.md#management)`.

## API references

- The API references are rendered with [Scalar](https://github.com/scalar/scalar). Each OpenAPI file has a page in
  `src/pages/api/hip-ehrbase` that passes it to the `ApiReference` component.
- Links to a section of an API reference use the anchors `#tag/<tag>` and `#tag/<tag>/operation/<operationId>`. In
  the tag name every run of characters other than letters, digits, `_` and `.` becomes a `-`, e.g.
  `/api/hip-ehrbase/openehr#tag/ADL-1.4-TEMPLATE`.
- The files in `api/` are exports of `/ehrbase/v3/api-docs/<group>` of a running EHRbase, stored pretty-printed with
  the server URL `http://localhost:8080/ehrbase`.
- `api/ehrbase-admin.json` also contains the EHR merge endpoints of HIP EHRbase. An export of the open source version
  does not have them, so keep them when the file is regenerated.
- `api/ehrbase-admin.json` leaves out `DELETE /rest/admin/ehr/{ehr_id}/contribution/{contribution_id}`. EHRbase always
  answers it with `501 Not Implemented`, so remove it again when the file is regenerated.
- `api/ehrbase-tags-experimental.json` and `api/hip-ehrbase-enterprise.yml` are maintained by hand.

## Build

- Node 22 or newer.
- Run `npm run build` before committing. It fails on broken links and anchors.
- `npm run typecheck` checks the TypeScript sources.
- `.github/workflows/build.yml` runs install, typecheck and build for every pull request and for `main`.
