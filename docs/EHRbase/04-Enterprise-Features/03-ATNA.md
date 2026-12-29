---
title: ATNA Logs
description: The IHE ATNA (Audit Trail and Node Authentication) Profile defines various measures on system security. HIP EHRbase implements the logging specification of the profile.
---

# ATNA Logs

EHRbase provides capabilities to log all accesses to its services based on the ATNA (Audit Trail and Node Authentication) specification.

The following services are covered by ATNA Logging:

- **Definition**
  - **Stored query**
    - List stored queries
    - Store a query
    - Get stored query and info/metadata
- **EHR**
  - **EHR**
    - Create EHR
    - Create EHR with ID
    - Get EHR summary by ID
    - Get EHR summary by Subject ID
  - **EHR Status**
    - Get EHR Status version by time
    - Get EHR Status by version ID
    - Update EHR Status
  - **Versioned EHR Status**
    - Get Versioned EHR Status
    - Get Versioned EHR Status revision history
    - Get Versioned EHR Status version by time
    - Get Versioned EHR Status version by ID
  - **Composition**
    - Create Composition
    - Update Composition
    - Delete Composition
    - Get Composition by version ID
    - Get Composition at time
    - Delete Composition
  - **Versioned Composition**
    - Get Versioned Composition
    - Get Versioned Composition revision history
    - Get Versioned Composition version by ID
    - Get Versioned Composition version at time
  - **Directory**
    - Create Directory
    - Update Directory
    - Delete Directory
    - Get Folder in Directory version
    - Get Folder in Directory version at time
  - **Contribution**
    - Create Contribution
    - Get Contribution by ID
- **Query**
  - Execute ad-hoc (non-stored) AQL Query
  - Execute Store Query
- **Admin**
  - **EHR**
    - Update EHR
    - Delete EHR
  - **Composition**
    - Delete Composition
  - **Directory**
    - Delete Directory
  - **Query**
    - Delete query

## ATNA Message Example and Mapping

The code listing shows an example ATNA message that is created whenever a user creates an electronic health record object (EHR) in EHRbase. The user information is either extracted from the Basic Auth credentials or from the OAuth2 JWT Token.

```xml title="EHR creation successful"
<?xml version="1.0" encoding="UTF-8"?>
<AuditMessage>
    <EventIdentification EventActionCode="C" EventDateTime="2023-09-21T10:13:50.289269153Z" EventOutcomeIndicator="0">
        <EventID csd-code="110110" codeSystemName="DCM" originalText="Patient Record" />
        <EventOutcomeDescription>Operation performed successfully</EventOutcomeDescription>
    </EventIdentification>
    <ActiveParticipant UserID="john doe " UserIsRequestor="true" NetworkAccessPointID="10.216.24.150"
        NetworkAccessPointTypeCode="2">
        <RoleIDCode csd-code="110153" codeSystemName="DCM" originalText="Source Role ID" />
    </ActiveParticipant>
    <ActiveParticipant UserID="ehrbase" UserIsRequestor="false" NetworkAccessPointID="10.42.23.77"
        NetworkAccessPointTypeCode="2">
        <RoleIDCode csd-code="110152" codeSystemName="DCM" originalText="Destination Role ID" />
    </ActiveParticipant>
    <AuditSourceIdentification AuditEnterpriseSiteID="1f332a66-0e57-11ed-861d-0242ac120002" AuditSourceID="ehrbase">
        <AuditSourceTypeCode csd-code="4" codeSystemName="DCM" originalText="Application Server Process or Thread" />
    </AuditSourceIdentification>
    <ParticipantObjectIdentification ParticipantObjectID="ae1d91f9-43c4-4ed9-bea0-51e2f1494e0b"
        ParticipantObjectTypeCode="1" ParticipantObjectTypeCodeRole="1" ParticipantObjectDataLifeCycle="1">
        <ParticipantObjectIDTypeCode csd-code="2" codeSystemName="RFC-3881" originalText="Patient Number" />
    </ParticipantObjectIdentification>
</AuditMessage>
```

| Field                                                      | Explanation                                                                   | Mapping                                                                                                                                                                                                                                                                                 |
|------------------------------------------------------------|-------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| EventActionCode                                            | Represents the action performed                                               | "Create("C"), Read("R"), Update("U"), Delete("D"), Execute("E")"                                                                                                                                                                                                                        |
| EventDateTime                                              | The Date of the Message                                                       | Use current datetime                                                                                                                                                                                                                                                                    |
| EventOutcomeIndicator                                      | status of the operation                                                       | "Success(0), MinorFailure(4), SeriousFailure(8), MajorFailure(12)"                                                                                                                                                                                                                      |
| EventID.csd-code and EventID.originalText                  | type of the entity                                                            | "a) In case of an EHR: csd-code="110110" and originalText="Patient Record" <br/> b) for data operations: always the originalText="composition" / "contribution" / "query" / "directory" <br/> c) for application activity: : csd-code="110100" and originalText="Application Activity"  |
| AuditEnterpriseSiteID                                      | ID of the audit producing system                                              | Tenant-ID of EHRbase                                                                                                                                                                                                                                                                    |
| ActiveParticipant.UserID                                   | The user identifier                                                           | "a) Basic Auth: username; b) OAuth2: sub claim from the token"                                                                                                                                                                                                                          |
| ParticipantObjectID [EHR]                                  | The EHR was affected by the transaction                                       | EHR and EHR Status: 1 x ParticipantObjectIdentification with ParticipantObjectTypeCode=1, ParticipantObjectIDTypeCode.originalText=URI, and ParticipantObjectID as the Patient Subject ID of the HER                                                                                    |
| ParticipantObjectID [Composition, Contribution, Directory] | Compositions, Contributions, or the Directory was affected by the transaction | "a) ParticipantObjectTypeCode=1, ParticipantObjectIDTypeCode.originalText=Patient Number, and ParticipantObjectID is the Patient Subject ID of the parent EHR; b) ParticipantObjectTypeCode=2, ParticipantObjectIDTypeCode.originalText=URI, and ParticipantObjectID in the form "      |
| ParticipantObjectID [Ad-hoc query execution]               | Ad-hoc queries are part of the transaction                                    | Ad-hoc query execution: 1 x ParticipantObjectIdentification with ParticipantObjectTypeCode=2, ParticipantObjectIDTypeCode.originalText=Search Criteria, and ParticipantObjectID set to UNKNOWN                                                                                          |
| ParticipantObjectID [Stored queries]                       | Creation and execution of stored queries are part of the transaction          | "a) ParticipantObjectTypeCode=2, ParticipantObjectIDTypeCode.originalText=URI, and ParticipantObjectID in the form  b) ParticipantObjectTypeCode=2, ParticipantObjectIDTypeCode.originalText=Search Criteria, and ParticipantObjectID as the qualified name of the query"               |
| ParticipantObjectID [Application Activity]                 | Application events like start up                                              | ActiveParticipant.UserId=The identity of the process started or stopped or the person or process starting or stopping the Application                                                                                                                                                   |
| NetworkAccessPointID                                       | Identification of the user device that creates the audit record               | The IP address of the requesting client                                                                                                                                                                                                                                                 |
