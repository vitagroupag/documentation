---
title: Overview
---

# Overview

While EHRbase provides a comprehensive implementation of the openEHR specifications, [HIP EHRbase](https://hip.vitagroup.ag/en/products/hip-ehrbase/) offers additional enterprise capabilities along with professional services and service level agreements.

HIP EHRbase enhances the open source version of EHRbase by providing additional functionalities in the following areas:
- **[Yugabyte](02-Yugabyte.md)**: Yugabyte provides a PostgreSQL-compatible highly scalable, distributed SQL database that delivers strong consistency and resilience for mission-critical applications across global deployments.
- **[ATNA Logging](03-ATNA.md)**: The IHE ATNA (Audit Trail and Node Authentication) Profile defines various measures on system security. HIP EHRbase implements the logging specification of the profile.
- **[Event Trigger](04-Event-Trigger.md)**: The Event Trigger feature allows to define criteria using the Archetype Query Language to extract and forward information to internal and external services whenever storing openEHR compositions. Protocols supported are HTTP and AMQP (RabbitMQ and Kafka).
- **[Transaction Compensation](05-Transaction-Compensation.md)**: To ensure data integrity across services, HIP implements the Saga Pattern for distributed transactions. The Transaction Compensation feature allows rolling back transactions.
- **[Multi-Tenancy](06-Multi-Tenancy.md)**: HIP is designed as Software as a Service (SaaS) and provides multi-tenancy capabilities across its services. The Multi-Tenancy feature allows to create, update, and delete tenants in EHRbase.
- **[Merge-EHR](07-Merge-EHR.md)**: HIP EHRbase provides additional Admin API capabilities, like Merge EHR. The process of merging EHRs involves moving all contributions, compositions, and item tags from the source EHR to the target EHR. In the basic implementation, folders are discarded.
- **[Cloud Events](08-Cloud-Events.md)**: HIP EHRbase publishes an event whenever an EHR or a composition is created, updated or deleted. The events follow the CloudEvents specification.

