# Folder History Retention

The directory of an EHR is a versioned object. Each time it is updated or deleted, EHRbase keeps the previous version
in its history. For directories that are large or change often, this history can take up a lot of storage.

Since EHRbase 2.32.0 it is possible to configure how much of the folder data is kept in the history.

## Configuration

| ENV                                           | .yml                                           | Default    |
|-----------------------------------------------|------------------------------------------------|------------|
| `EHRBASE_VERSIONING_EHRFOLDER_DATARETENTION`  | `ehrbase.versioning.ehr-folder.data-retention` | `KEEP_ALL` |

The following values are supported:

| Value             | Data of a version replaced by an update | Data of a deleted version |
|-------------------|-----------------------------------------|---------------------------|
| `KEEP_ALL`        | kept                                    | kept                      |
| `KEEP_DELETED`    | discarded                               | kept                      |
| `DISCARD_DELETED` | kept                                    | discarded                 |
| `DISCARD_ALL`     | discarded                               | discarded                 |

```yaml
ehrbase:
  versioning:
    ehr-folder:
      data-retention: KEEP_DELETED
```

## Behaviour

* Only the folder data of a past version is discarded. The version entry itself stays part of the history.
* Reading a past version whose data has been discarded is answered with `410 Gone`:

  ```json
  {
    "error": "Gone",
    "message": "Data for EHR_FOLDER (id: 14a6894d-13c9-4a61-bbe2-6cbeccf2e081, version: 1) gone"
  }
  ```
* The current version of a directory is never affected.
* The setting is applied when a version is moved to the history. Changing it does not restore data that has already
  been discarded, and it does not remove data that has already been kept.

:::warning
Discarded folder data can not be recovered. Only discard data if previous versions of the directory are not needed,
e.g. for audit or legal reasons.
:::

:::info
The setting only applies to the directory (`FOLDER`). The history of compositions and of the `EHR_STATUS` is always
kept.
:::
