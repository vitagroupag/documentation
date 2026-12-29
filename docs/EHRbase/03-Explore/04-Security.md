# Security

This page describes how to set up different security mechanisms in EHRbase and also provides some basic information
on how to configure your external security servers.

## Introduction

The EHRbase Spring-Boot application can be configured to use different security mechanisms. They
are used to allow access to all resources only to authenticated users to protect stored data from
unauthenticated access.

A basic role system also defines permissions on different resources, e.g. the additional admin
endpoints are only accessible by users with the role `admin` configured.

By default, EHRbase is started without security enabled (`NONE`) which will be reported by a message during
boot.

To enable authentication start the EHRbase application with environment variable `AUTH_TYPE` set
to the appropriate value or set the necessary data at one of the .yml files inside 
`{projectRoot}/application/src/main/resources/`.

### Supported security mechanisms

* None
* Basic Auth
* Oauth2

## Basic Auth

The basic auth mechanism uses a predefined set of users and roles that will be configured during
start of EHRbase by setting the data inside the environment variables or inside the .yml file as
follows:

| ENV                          | .yml                         | Value to set        | Default                  |
|------------------------------|------------------------------|---------------------|--------------------------|
| `SECURITY_AUTHTYPE`          | `security.authType`          | `BASIC`             | `NONE`                   |
| `SECURITY_AUTHUSER`          | `security.authUser`          | your username       | `ehrbase-user`           |
| `SECURITY_AUTHPASSWORD`      | `security.authPassword`      | Your password       | `SuperSecretPassword`    |
| `SECURITY_AUTHADMINUSER`     | `security.authAdminUser`     | Your admin username | `ehrbase-admin`          |
| `SECURITY_AUTHADMINPASSWORD` | `security.authAdminPassword` | Your admin password | `EvenMoreSecretPassword` |

To access a resource from a client generate the Base64 encoded string of `{username}:{password}` 
and add it in the Authorization header with `Basic {Base64 encoded string}`.

## OAuth2

OAuth2 uses an external authentication server realm to authenticate a user and provide additional
information about the roles of each user.

To start EHRbase with OAuth2 support and configure the external server use one of the following
configuration methods:

| ENV                                                   | .yml                                                   | Value to set        | Default                                     |
|-------------------------------------------------------|--------------------------------------------------------|---------------------|---------------------------------------------|
| `SECURITY_AUTHTYPE`                                   | `security.authType`                                    | `OAUTH`             | `NONE`                                      |
| `SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_ISSUERURI` | `spring.security.oauth2.resourceserver.jwt.issuer-uri` | Your realm base url | `http://localhost:8081/auth/realms/ehrbase` |

The realm, client and all other settings must be done inside the corresponding authentication
server.

The clients must be implemented / configured to use the external authentication server as well.
There are multiple libraries for many frameworks available that can be used for this.

### Roles

EHRbase reads the roles of a user from the `realm_access.roles` claim of the JWT. Role names are compared
case-insensitively.

:::warning
Since EHRbase 2.39.0 the `scope` claim is no longer evaluated. A scope such as `profile` does not grant any permission.
Users that got their roles through scopes need them assigned in `realm_access.roles`.
:::

Each permission can be bound to a list of roles:

| Permission                                  | ENV                              | .yml                             | Default                         |
|---------------------------------------------|----------------------------------|----------------------------------|---------------------------------|
| openEHR API, Item Tag API and EHRscape API  | `SECURITY_OAUTH2OPENEHRROLES`    | `security.oauth2OpenehrRoles`    | `USER`, `ADMIN`                 |
| Admin API                                   | `SECURITY_OAUTH2ADMINROLES`      | `security.oauth2AdminRoles`      | `ADMIN`                         |
| Management endpoints                        | `SECURITY_OAUTH2MANAGEMENTROLES` | `security.oauth2ManagementRoles` | Value of the Admin API roles    |
| Basic access only                           | `SECURITY_OAUTH2ACCESSONLYROLES` | `security.oauth2AccessOnlyRoles` | none                            |

* Several roles are set as a comma separated list, e.g. `SECURITY_OAUTH2OPENEHRROLES=CLINICIAN,NURSE`.
* Basic access covers every resource that is not part of an API listed above, e.g. the Swagger UI or the status
  endpoint. The openEHR and admin roles include basic access.
* The management roles apply when `management.endpoints.web.access` is set to `PRIVATE`, see [Management](#management).
* The welcome page is available without authentication.

A configuration that separates clinical users, administrators and a monitoring system could look like this:

```yaml
security:
  authType: OAUTH
  oauth2OpenehrRoles:
    - CLINICIAN
    - EHRBASE_ADMIN
  oauth2AdminRoles:
    - EHRBASE_ADMIN
  oauth2ManagementRoles:
    - EHRBASE_ADMIN
    - MONITORING
```

:::note
The former single role properties `security.oauth2UserRole` (`SECURITY_OAUTH2USERROLE`) and `security.oauth2AdminRole`
(`SECURITY_OAUTH2ADMINROLE`) are still supported. They are used as fallback for `security.oauth2OpenehrRoles` and
`security.oauth2AdminRoles` as long as these are not configured.
:::

## Additional endpoint authorizations

Since EHRbase 2.35.0 further endpoints, e.g. the ones provided by a plugin, can be bound to roles using
`security.additional-authorizations`. Each entry supports the following properties:

| Property       | Description                                                                                                                                                          |
|----------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `auth-type`    | Authentication type the rule applies to: `BASIC` or `OAUTH`. If omitted, the rule applies to both.                                                                    |
| `path-pattern` | Request path to secure, relative to the context path of EHRbase (`/ehrbase`).                                                                                         |
| `roles`        | Roles that are allowed to access the path. The keywords `ADMIN` and `USER` stand for the configured admin roles and openEHR roles. Other values are used as role names. |

```yaml
security:
  additional-authorizations:
    - auth-type: OAUTH
      path-pattern: /plugin/reports/**
      roles:
        - ADMIN
        - REPORTING
    - path-pattern: /plugin/export/{id}
      roles:
        - USER
```

* The rules are evaluated after the rules for the openEHR API, the Admin API, the Item Tag API and the EHRscape API.
  Requests to these APIs can not be reconfigured.
* The rules are evaluated before the rules for the management endpoints.
* Role names other than the keywords must be written in upper case when using OAuth2.
* Basic Auth only knows the roles `ADMIN` and `USER`.

Since EHRbase 2.36.0 the `path-pattern` is parsed as a Spring `PathPattern`. An invalid pattern prevents EHRbase from
starting.

* The pattern must start with `/`.
* `**` is only accepted at the end of a pattern.
* Path segments can be captured with `{segment}`, the remaining path with `{*path}`.

## Management

Access to the management(actuator) endpoints can be configured through the `management.endpoints.web.access` property:

| Value        | Access                                                                                                                       |
|--------------|------------------------------------------------------------------------------------------------------------------------------|
| `PRIVATE`    | (default) Authenticated users with a management role.                                                                         |
| `ADMIN_ONLY` | (deprecated) Authenticated users with an admin role.                                                                          |
| `PUBLIC`     | No authentication needed. The `shutdown` endpoint is excluded and stays protected.                                            |

The management role depends on the authentication type:

* Basic Auth: both the user and the admin user have access.
* OAuth2: users with one of the `security.oauth2ManagementRoles`. If these are not configured, the admin roles are used.

:::warning
Since EHRbase 2.39.0 the default is `PRIVATE` instead of `ADMIN_ONLY`, and `PRIVATE` no longer grants access to any
authenticated user. With OAuth2, configure `security.oauth2ManagementRoles` if not only administrators need access.
:::

In addition, write-access to all management endpoints is protected against CSRF by default. This protection can be
disabled using `ehrbase.security.management.endpoints.web.csrf-validation-enabled=false`.

All EHRbase management configurations:

| ENV                                                               | .yml                                                                | Default   |
|-------------------------------------------------------------------|---------------------------------------------------------------------|-----------|
| `MANAGEMENT_ENDPOINTS_WEB_ACCESS`                                 | `management.endpoints.web.access`                                   | `PRIVATE` |
| `EHRBASE_SECURITY_MANAGEMENT_ENDPOINTS_WEB_CSRFVALIDATIONENABLED` | `ehrbase.security.management.endpoints.web.csrf-validation-enabled` | `true`    |
