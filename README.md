# Learn MongoDB 🍃

<div align="center">

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![MongoDB Version](https://img.shields.io/badge/MongoDB-8.0+-47A248.svg?logo=mongodb)](https://www.mongodb.com/)
[![CI](https://github.com/TheLearningHubOrg/learn-mongodb/actions/workflows/ci.yml/badge.svg)](https://github.com/TheLearningHubOrg/learn-mongodb/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/TheLearningHubOrg/learn-mongodb)](https://github.com/TheLearningHubOrg/learn-mongodb/releases)
[![mongosh](https://img.shields.io/badge/mongosh-2.x-13AA52.svg?logo=mongodb)](https://www.mongodb.com/docs/mongodb-shell/)
[![Mongoose](https://img.shields.io/badge/Mongoose-8.x-880000.svg?logo=mongoose)](https://mongoosejs.com/)

**From your first `insertOne` to running sharded MongoDB clusters in production, with self-checking examples for every stage.**  
Document modelling, BSON, mongosh, schema validation, the aggregation framework, indexing and `explain()`, WiredTiger, transactions, replication, sharding, security and operations.

[Getting Started](#1-stage-1-foundations-the-document-model-bson--mongosh) • [Schema Design](#2-stage-2-schema-design-update-operators--validation) • [Aggregation & Indexing](#3-stage-3-the-aggregation-framework--indexing) • [Transactions](#4-stage-4-wiredtiger-transactions--consistency) • [Drivers & Security](#5-stage-5-drivers-mongoose-security--backup) • [Replication & Sharding](#6-stage-6-replication-sharding--observability) • [Interview Prep](#7-stage-7-staff-mongodb-engineer-interview-handbook--cheatsheet)

<br/>

<a href="https://www.buymeacoffee.com/manthanank">
  <img src="public/bmc-button.svg" alt="Buy Me A Coffee" width="180">
</a>

</div>

### Which language the examples use, and why

MongoDB is language-neutral, so this guide teaches it through its own interface first: the **MongoDB Shell (`mongosh`)**, whose query language is JavaScript object syntax. Every shell example in Stages 1-3 comes from a script in [`examples/mongosh`](examples/mongosh) that runs against a real MongoDB 8 server and asserts on its own output. CI runs all of them on every push.

Application code is **TypeScript on Node.js** with the official driver (through Mongoose). Two reasons: the shell and the Node.js driver share the same document syntax, so a filter you test in `mongosh` pastes into application code unchanged, and Node.js is the most widely used MongoDB driver ecosystem. Where a later section compares drivers, it shows the Java, Go and Python equivalents next to each other.

| You want to | Run |
| --- | --- |
| Try every shell example | `docker run -d --name mongo -p 27017:27017 mongo:8` then `MONGODB_URI=mongodb://localhost:27017 bash examples/run-mongosh.sh` (needs `mongosh` 2.x), or run it inside the image as shown in [1.2](#12-installing-mongodb-8-and-mongosh) |
| Run the starter API | `npm ci && npm run build && npm start` (in-memory fallback), or set `MONGODB_URI` first |
| Run the tests | `npm test`; add `MONGODB_TEST_URI=mongodb://localhost:27017/learn_mongodb_test` to include the live-server suite |

---

## 🗺️ 7-Stage Pedagogical Roadmap

```mermaid
flowchart LR
    S1["Stage 1: Documents, BSON & mongosh"] --> S2["Stage 2: Schema Design & Validation"]
    S2 --> S3["Stage 3: Aggregation & Indexing"]
    S3 --> S4["Stage 4: Transactions & Consistency"]
    S4 --> S5["Stage 5: Drivers, Security & Backup"]
    S5 --> S6["Stage 6: Replication & Sharding"]
    S6 --> M["Masterclasses M1-M6"]
    M --> S7["Stage 7: Staff Interview Handbook"]
```

| Stage | Focus Domain | Core Concepts & Engineering Outcomes |
| :--- | :--- | :--- |
| **Stage 1** | **Foundations: the document model, BSON and mongosh** | Run `mongod` 8 in Docker, connect with `mongosh` and a connection string, `insertOne`/`insertMany` (ordered vs unordered), `find` with `$gte`, `$in`, `$or`, `$elemMatch`, `$exists`, `$type`, projections, `sort`/`skip`/`limit`, keyset pagination, cursors and `getMore`, BSON types (`Decimal128`, `Long`, `Date`, `UUID`), `ObjectId` anatomy. Outcome: you can model and query a collection by hand and read the starter API's data layer. |
| **Stage 2** | **Schema design, update operators and validation** | Access-pattern-first design, embed vs reference, one-to-few/many/squillions, extended reference, subset, bucket, outlier, computed and schema-versioning patterns, `$set`/`$inc`/`$min`/`$rename`, `$push` with `$each`/`$slice`, `$addToSet`, `$pull`, `$`, `$[]`, `$[id]` with `arrayFilters`, upserts, `findOneAndUpdate`, `bulkWrite`, `$jsonSchema` validators (code 121), unique and collated indexes (E11000), operator-injection defence. |
| **Stage 3** | **The aggregation framework and indexing** | `$match`, `$project`, `$group`, `$unwind`, `$lookup` (equality and correlated), `$facet`, `$bucket`, `$setWindowFields`, `$merge` vs `$out`, pipeline optimisation and the 100 MB stage limit; B-tree indexes, compound indexes and the ESR rule, `explain("executionStats")`, covered queries, multikey/partial/sparse/TTL/text/2dsphere/wildcard indexes, `$indexStats`, hidden indexes. |
| **Stage 4** | **WiredTiger, transactions and consistency** | Cache sizing and eviction thresholds, checkpoints and the journal, document-level concurrency, write concern (`w`, `j`, `wtimeout`), read concern (`local`, `majority`, `snapshot`, `linearizable`), read preference, multi-document transactions with `withTransaction` and retryable writes. |
| **Stage 5** | **Drivers, Mongoose, security and backup** | Connection pools and `MongoClient` lifecycle, Mongoose schemas, middleware, `populate` vs `$lookup`, SCRAM and x.509, RBAC with custom roles, TLS, CSFLE and Queryable Encryption, `mongodump`/`mongorestore`, point-in-time recovery, online schema migrations. |
| **Stage 6** | **Replication, sharding and observability** | Replica set elections, oplog and rollback, `rs.status()`, sharded clusters (`mongos`, config servers, shards), shard key selection, hashed vs ranged sharding, zones, multi-region topologies, `serverStatus`, `currentOp`, the profiler and slow query logs. |
| **Masterclasses** | **WiredTiger internals, sharding internals, change streams, time series, search, flagship blueprint** | MVCC and eviction, chunk migration and the balancer, resumable change streams, time series buckets, Lucene-backed search and vector search, and an end-to-end commerce platform design. |
| **Stage 7** | **Staff Interview Handbook** | 48 interview Q&As in four groups (concepts, internals, architecture, scenarios) and a one-page cheatsheet. |

---

## 🆕 MongoDB Versions, What's New & Migration

### V.1 Release Timeline

```mermaid
timeline
    title MongoDB releases that shaped this guide
    section 3.x (2015-2017)
      3.2 WiredTiger default : document-level concurrency and compression
      3.6 Change streams and $jsonSchema : retryable writes, sessions
    section 4.x (2018-2020)
      4.0 Replica set transactions : multi-document ACID
      4.2 Distributed transactions : $merge, update pipelines, wildcard indexes
      4.4 Refinable shard keys : hedged reads, mirrored reads
    section 5.0 to 7.0 (2021-2023)
      5.0 Time series collections : live resharding, $setWindowFields
      6.0 Queryable Encryption preview : change stream pre-images
      7.0 Queryable Encryption GA : compound wildcard indexes, analyzeShardKey
    section 8.x (2024 onward)
      8.0 Faster reads and writes : Queryable Encryption range, client bulkWrite
      8.x minor releases : current stable, the mongo 8 image tracks the newest
```

### V.2 Compatibility Matrix

| MongoDB | Released | Support status | Headline features | `mongosh` | Node.js driver / Mongoose | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 8.x | October 2024 (8.0), minors since | Current stable | QE range queries, `bulkWrite` command, `updateOne` with `sort`, persistent query settings, config shards | 2.x | driver 6.x (current stable), Mongoose 8.x or newer | Target of this guide. The `mongo:8` image resolved to 8.3 when this was written. |
| 7.0 | August 2023 | Supported; check the lifecycle page for the end date | QE equality GA, compound wildcard indexes, `analyzeShardKey` | 2.x | driver 5.x/6.x | Upgrade path to 8.0 is direct. |
| 6.0 | July 2022 | End of life (2025) | QE preview, change stream pre/post images, legacy `mongo` shell removed | 1.x/2.x | driver 4.x+ | Upgrade through 7.0. |
| 5.0 | July 2021 | End of life (2024) | Time series, live resharding, Stable API | 1.x | driver 4.x+ | Upgrade 5.0 → 6.0 → 7.0 → 8.0, one major at a time. |
| 4.4 and older | 2020 and earlier | End of life | | legacy `mongo` shell | | Unsupported; plan a stepped upgrade. |

The supported upgrade path moves one major release at a time (5.0 → 6.0 → 7.0 → 8.0), and each step needs the feature compatibility version (FCV) set to the old release before you replace the binaries.

### V.3 What's New in MongoDB 8.0

#### `updateOne` and `replaceOne` accept `sort`

Before 8.0, "update the newest pending job" needed `findOneAndUpdate` or a read followed by a write by `_id`. Now the update itself picks the document.

```javascript
// Before 8.0: findOneAndUpdate was the only single-call way to pick by order
db.jobs.findOneAndUpdate({ status: 'PENDING' }, { $set: { status: 'RUNNING' } }, { sort: { createdAt: 1 } });

// 8.0: updateOne takes the same sort option and returns an UpdateResult
db.jobs.updateOne({ status: 'PENDING' }, { $set: { status: 'RUNNING' } }, { sort: { createdAt: 1 } });
```

#### One `bulkWrite` across several collections

The new `bulkWrite` command runs against the `admin` database and sends inserts, updates and deletes for different namespaces in one request. Each operation names its namespace by index into `nsInfo`. Drivers wrap it as a client-level bulk write (`MongoClient.bulkWrite()` in the Node.js driver 6.10 and later).

```javascript
// Before: one call per collection
db.getSiblingDB('shop').orders.insertOne({ _id: 7, sku: 'KB', qty: 1 });
db.getSiblingDB('shop').inventory.updateOne({ sku: 'KB' }, { $inc: { stock: -1 } });

// 8.0: one round trip, two namespaces
db.adminCommand({
  bulkWrite: 1,
  ops: [
    { insert: 0, document: { _id: 7, sku: 'KB', qty: 1 } },
    { update: 1, filter: { sku: 'KB' }, updateMods: { $inc: { stock: -1 } } }
  ],
  nsInfo: [{ ns: 'shop.orders' }, { ns: 'shop.inventory' }]
});
```

It is not a transaction. Use `withTransaction` (Stage 4) when both writes must commit together.

#### Persistent query settings replace index filters

```javascript
// Before: index filters, lost on restart and per node
db.runCommand({ planCacheSetFilter: 'orders', query: { status: 'PAID' }, indexes: [{ status: 1, at: -1 }] });

// 8.0: setQuerySettings persists cluster-wide and matches the query shape
// (replica sets and sharded clusters only; a standalone server rejects it)
db.adminCommand({
  setQuerySettings: { find: 'orders', filter: { status: 'PAID' }, $db: 'shop' },
  settings: { indexHints: { ns: { db: 'shop', coll: 'orders' }, allowedIndexes: [{ status: 1, at: -1 }] } }
});
```

#### Queryable Encryption range queries

7.0 made equality queries on encrypted fields generally available; 8.0 adds `$gt`, `$gte`, `$lt` and `$lte` on fields configured with the `range` query type. The server still never sees plaintext. Stage 5 shows the client-side configuration.

#### Moving and unsharding collections

`moveCollection` relocates an unsharded collection to another shard and `unshardCollection` turns a sharded collection back into an unsharded one, both online. Before 8.0, the only way off a bad sharding decision was a dump-and-reload or a custom copy job.

### V.4 Migration Guide (7.0 → 8.0)

```bash
# 1. Confirm every member runs 7.0 with FCV 7.0
mongosh "$URI" --eval 'db.adminCommand({ getParameter: 1, featureCompatibilityVersion: 1 })'

# 2. Upgrade drivers first: they must support 8.0 before the server does.
npm install mongodb@latest mongoose@latest   # then run your test suite against a mongo:8 container

# 3. Replica set: replace binaries one secondary at a time, then step the primary down
mongosh "$URI" --eval 'rs.stepDown()'        # after all secondaries run 8.0, upgrade the old primary

# 4. Sharded cluster: stop the balancer, upgrade config servers, then shards, then mongos
mongosh "$MONGOS_URI" --eval 'sh.stopBalancer()'

# 5. When every member runs 8.0 and you are confident, raise FCV (confirm is required since 7.0)
mongosh "$URI" --eval 'db.adminCommand({ setFeatureCompatibilityVersion: "8.0", confirm: true })'
mongosh "$MONGOS_URI" --eval 'sh.startBalancer()'
```

Keep FCV at 7.0 for a soak period: while it stays there you can still downgrade the binaries. Raising it enables 8.0-only on-disk formats, and going back then requires an FCV downgrade first.

### V.5 Deprecations & Breaking Changes

| Version | Deprecated / removed | Replacement | What breaks and how to fix it |
| --- | --- | --- | --- |
| 8.0 | Server-side JavaScript: `$where`, `$function`, `$accumulator` deprecated | `$expr` with aggregation operators | Filters with `$where: 'this.a > this.b'` still run but are slow and unsupported long term. Rewrite as `{ $expr: { $gt: ['$a', '$b'] } }`. |
| 8.0 | Index filters (`planCacheSetFilter`) deprecated | `setQuerySettings` | Filters vanish on restart; move them to query settings. |
| 6.0 | Legacy `mongo` shell removed | `mongosh` | Scripts using `printjson` still work; `load()` and `cat()` exist, but some legacy helpers differ. Run scripts with `mongosh --file`. |
| 5.0 | `mapReduce` deprecated | Aggregation pipeline with `$group`, `$merge` | Port the map and reduce functions to `$group` accumulators. |
| Drivers 4.x+ | `count()` and `cursor.count()` deprecated | `countDocuments(filter)` or `estimatedDocumentCount()` | `count()` could be wrong on sharded clusters after unclean shutdowns. |
| Drivers 4.x+ | `insert`, `update`, `remove` | `insertOne/Many`, `updateOne/Many`, `replaceOne`, `deleteOne/Many` | The old methods are gone from current drivers. |
| Mongoose 7+ | Callback APIs removed | `async`/`await` on queries | `Model.find({}, (err, docs) => …)` throws. Await the query instead. |

---

## 📋 Table of Contents

- [🆕 MongoDB Versions, What's New & Migration](#-mongodb-versions-whats-new--migration)
- [1. Stage 1: Foundations: the Document Model, BSON & mongosh](#1-stage-1-foundations-the-document-model-bson--mongosh)
  - [1.1 What MongoDB Is and When to Use It](#11-what-mongodb-is-and-when-to-use-it)
  - [1.2 Installing MongoDB 8 and mongosh](#12-installing-mongodb-8-and-mongosh)
  - [1.3 The Server Architecture at a Glance](#13-the-server-architecture-at-a-glance)
  - [1.4 Databases, Collections and Documents](#14-databases-collections-and-documents)
  - [1.5 BSON: Types, Size and Ordering](#15-bson-types-size-and-ordering)
  - [1.6 The `_id` Field and `ObjectId` Anatomy](#16-the-_id-field-and-objectid-anatomy)
  - [1.7 CRUD in mongosh](#17-crud-in-mongosh)
  - [1.8 Query Operators and Filtering](#18-query-operators-and-filtering)
  - [1.9 Projections, Sorting and Pagination](#19-projections-sorting-and-pagination)
  - [1.10 Cursors: Batches, Timeouts and Iteration](#110-cursors-batches-timeouts-and-iteration)
  - [1.11 Walking Through the Starter Project](#111-walking-through-the-starter-project)
  - [1.12 Pitfalls](#112-pitfalls)
  - [1.13 Best Practices](#113-best-practices)
  - [1.14 Hands-on Exercise](#114-hands-on-exercise)
- [2. Stage 2: Schema Design, Update Operators & Validation](#2-stage-2-schema-design-update-operators--validation)
  - [2.1 Thinking in Access Patterns](#21-thinking-in-access-patterns)
  - [2.2 Embedding vs Referencing](#22-embedding-vs-referencing)
  - [2.3 Relationship Cardinality: One-to-Few, One-to-Many, One-to-Squillions](#23-relationship-cardinality-one-to-few-one-to-many-one-to-squillions)
  - [2.4 Schema Design Patterns](#24-schema-design-patterns)
  - [2.5 Update Operators in Depth](#25-update-operators-in-depth)
  - [2.6 Array Updates: Positional Operators and `arrayFilters`](#26-array-updates-positional-operators-and-arrayfilters)
  - [2.7 Upserts, `findOneAndUpdate` and Write Results](#27-upserts-findoneandupdate-and-write-results)
  - [2.8 Bulk Writes and Ordered vs Unordered](#28-bulk-writes-and-ordered-vs-unordered)
  - [2.9 Schema Validation with `$jsonSchema`](#29-schema-validation-with-jsonschema)
  - [2.10 Uniqueness, Collations and the Constraints MongoDB Does Not Have](#210-uniqueness-collations-and-the-constraints-mongodb-does-not-have)
  - [2.11 Mongoose Schemas and Input Hygiene in the Starter](#211-mongoose-schemas-and-input-hygiene-in-the-starter)
  - [2.12 Pitfalls](#212-pitfalls)
  - [2.13 Best Practices](#213-best-practices)
  - [2.14 Hands-on Exercise](#214-hands-on-exercise)
- [3. Stage 3: The Aggregation Framework & Indexing](#3-stage-3-the-aggregation-framework--indexing)
  - [3.1 How a Pipeline Executes](#31-how-a-pipeline-executes)
  - [3.2 `$match`, `$project` and `$set`](#32-match-project-and-set)
  - [3.3 `$group` and Accumulators](#33-group-and-accumulators)
  - [3.4 `$unwind` and Array Expressions](#34-unwind-and-array-expressions)
  - [3.5 `$lookup`: Equality and Correlated Joins](#35-lookup-equality-and-correlated-joins)
  - [3.6 `$facet`, `$bucket` and Faceted Search](#36-facet-bucket-and-faceted-search)
  - [3.7 Window Functions with `$setWindowFields`](#37-window-functions-with-setwindowfields)
  - [3.8 Writing Results: `$out` vs `$merge`](#38-writing-results-out-vs-merge)
  - [3.9 Pipeline Optimisation](#39-pipeline-optimisation)
  - [3.10 B-Tree Indexes and How a Query Uses Them](#310-b-tree-indexes-and-how-a-query-uses-them)
  - [3.11 Compound Indexes and the ESR Rule](#311-compound-indexes-and-the-esr-rule)
  - [3.12 Reading `explain()` Output](#312-reading-explain-output)
  - [3.13 Covered Queries](#313-covered-queries)
  - [3.14 Specialised Index Types](#314-specialised-index-types)
  - [3.15 Index Builds, Size and Maintenance](#315-index-builds-size-and-maintenance)
  - [3.16 The Starter's ESR Analyzer and Aggregation Sandbox](#316-the-starters-esr-analyzer-and-aggregation-sandbox)
  - [3.17 Pitfalls](#317-pitfalls)
  - [3.18 Best Practices](#318-best-practices)
  - [3.19 Hands-on Exercise](#319-hands-on-exercise)
- [4. Stage 4: WiredTiger, Transactions & Consistency](#4-stage-4-wiredtiger-transactions--consistency)
  - [4.1 The WiredTiger Storage Engine](#41-the-wiredtiger-storage-engine)
  - [4.2 Cache Sizing and Eviction](#42-cache-sizing-and-eviction)
  - [4.3 Checkpoints and the Journal](#43-checkpoints-and-the-journal)
  - [4.4 Atomicity Without Transactions](#44-atomicity-without-transactions)
  - [4.5 Write Concern](#45-write-concern)
  - [4.6 Read Concern and Read Preference](#46-read-concern-and-read-preference)
  - [4.7 Multi-Document Transactions](#47-multi-document-transactions)
  - [4.8 Pitfalls](#48-pitfalls)
  - [4.9 Best Practices](#49-best-practices)
  - [4.10 Hands-on Exercise](#410-hands-on-exercise)
- [5. Stage 5: Drivers, Mongoose, Security & Backup](#5-stage-5-drivers-mongoose-security--backup)
  - [5.1 Driver Connection Pools and Client Lifecycle](#51-driver-connection-pools-and-client-lifecycle)
  - [5.2 Mongoose with TypeScript](#52-mongoose-with-typescript)
  - [5.3 Middleware, `populate()` and When to Drop Down to the Driver](#53-middleware-populate-and-when-to-drop-down-to-the-driver)
  - [5.4 Authentication and Authorisation](#54-authentication-and-authorisation)
  - [5.5 Encryption In Transit, At Rest and In Use](#55-encryption-in-transit-at-rest-and-in-use)
  - [5.6 Backup and Restore](#56-backup-and-restore)
  - [5.7 Online Schema Migrations](#57-online-schema-migrations)
  - [5.8 Pitfalls](#58-pitfalls)
  - [5.9 Best Practices](#59-best-practices)
  - [5.10 Hands-on Exercise](#510-hands-on-exercise)
- [6. Stage 6: Replication, Sharding & Observability](#6-stage-6-replication-sharding--observability)
  - [6.1 Replica Set Architecture](#61-replica-set-architecture)
  - [6.2 Elections and Failover](#62-elections-and-failover)
  - [6.3 The Oplog and Rollback](#63-the-oplog-and-rollback)
  - [6.4 Sharded Clusters](#64-sharded-clusters)
  - [6.5 Choosing a Shard Key](#65-choosing-a-shard-key)
  - [6.6 Multi-Region Topologies](#66-multi-region-topologies)
  - [6.7 Monitoring and Diagnostics](#67-monitoring-and-diagnostics)
  - [6.8 Pitfalls](#68-pitfalls)
  - [6.9 Best Practices](#69-best-practices)
  - [6.10 Hands-on Exercise](#610-hands-on-exercise)
- [M1. Masterclass: WiredTiger Internals: MVCC, Eviction & Checkpoints](#m1-masterclass-wiredtiger-internals-mvcc-eviction--checkpoints)
  - [M1.1 How It Works Internally](#m11-how-it-works-internally)
  - [M1.2 Worked Example: Reading Cache Health in mongosh](#m12-worked-example-reading-cache-health-in-mongosh)
  - [M1.3 Trade-offs: Storage Configuration Options](#m13-trade-offs-storage-configuration-options)
  - [M1.4 Production Checklist](#m14-production-checklist)
- [M2. Masterclass: Sharding Internals: Chunks, the Balancer & Resharding](#m2-masterclass-sharding-internals-chunks-the-balancer--resharding)
  - [M2.1 How Chunk Migration Works](#m21-how-chunk-migration-works)
  - [M2.2 Worked Example: Analyse, Shard and Reshard](#m22-worked-example-analyse-shard-and-reshard)
  - [M2.3 Trade-offs: Ways to Change Distribution](#m23-trade-offs-ways-to-change-distribution)
  - [M2.4 Production Checklist](#m24-production-checklist)
- [M3. Masterclass: Change Streams & Event-Driven Architecture](#m3-masterclass-change-streams--event-driven-architecture)
  - [M3.1 How Change Streams Work](#m31-how-change-streams-work)
  - [M3.2 Worked Example: A Resumable Consumer in Node.js](#m32-worked-example-a-resumable-consumer-in-nodejs)
  - [M3.3 Trade-offs: Ways to React to Changes](#m33-trade-offs-ways-to-react-to-changes)
  - [M3.4 Production Checklist](#m34-production-checklist)
- [M4. Masterclass: Time Series Collections](#m4-masterclass-time-series-collections)
  - [M4.1 How Time Series Storage Works](#m41-how-time-series-storage-works)
  - [M4.2 Worked Example: Sensor Readings](#m42-worked-example-sensor-readings)
  - [M4.3 Trade-offs: Time Series Options](#m43-trade-offs-time-series-options)
  - [M4.4 Production Checklist](#m44-production-checklist)
- [M5. Masterclass: Full-Text Search & Vector Search](#m5-masterclass-full-text-search--vector-search)
  - [M5.1 How Search Indexes Work](#m51-how-search-indexes-work)
  - [M5.2 Worked Example: Keyword and Semantic Search on Products](#m52-worked-example-keyword-and-semantic-search-on-products)
  - [M5.3 Trade-offs: Search Options](#m53-trade-offs-search-options)
  - [M5.4 Production Checklist](#m54-production-checklist)
- [M6. Masterclass: Flagship Blueprint: a Multi-Tenant Commerce Platform](#m6-masterclass-flagship-blueprint-a-multi-tenant-commerce-platform)
  - [M6.1 Architecture](#m61-architecture)
  - [M6.2 Where Each Piece Comes From](#m62-where-each-piece-comes-from)
  - [M6.3 Trade-offs in This Design](#m63-trade-offs-in-this-design)
  - [M6.4 Production Checklist](#m64-production-checklist)
- [7. Stage 7: Staff MongoDB Engineer Interview Handbook & Cheatsheet](#7-stage-7-staff-mongodb-engineer-interview-handbook--cheatsheet)
  - [7.1 Core Concepts (Q1-Q12)](#71-core-concepts-q1-q12)
  - [7.2 Internals & Performance (Q13-Q24)](#72-internals--performance-q13-q24)
  - [7.3 Architecture & Design (Q25-Q36)](#73-architecture--design-q25-q36)
  - [7.4 Scenario & Debugging Questions (Q37-Q48)](#74-scenario--debugging-questions-q37-q48)
  - [7.5 Staff Cheatsheet](#75-staff-cheatsheet)
- [🧪 Example Projects](#-example-projects)
- [📝 Cheat Sheets](#-cheat-sheets)
- [📚 Resources](#-resources)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)
- [🙏 Acknowledgments](#-acknowledgments)
- [🌐 Connect with me](#-connect-with-me)
- [☕ Support](#-support)

---

## 1. Stage 1: Foundations: the Document Model, BSON & mongosh

This stage takes you from nothing installed to writing correct queries by hand. You need a terminal and Docker (or a native MongoDB install); no prior NoSQL knowledge is assumed. By the end you can run MongoDB 8 locally, explain how a document is stored as BSON, perform every CRUD operation in `mongosh`, write filters with comparison, logical, array and element operators, page through results without `skip()` and read the data layer of the starter API.

```mermaid
flowchart LR
    App["Your code or mongosh"] -->|"MongoDB wire protocol (BSON over TCP)"| D["mongod"]
    D --> DB["Database: shop"]
    DB --> C1["Collection: products"]
    DB --> C2["Collection: orders"]
    C1 --> Doc1["Document { _id, sku, price, tags[] }"]
    C2 --> Doc2["Document { _id, lines[], shipTo{} }"]
    D --> WT["WiredTiger storage engine"]
```

### 1.1 What MongoDB Is and When to Use It

MongoDB is a document database. A record is a **document**: a set of field/value pairs where a value can itself be an array or another document. Documents live in **collections**, collections live in **databases**, and one `mongod` server process hosts many databases. Because a document can hold its own nested structure, an order and its line items can be one record instead of rows in two tables joined at read time.

| Relational concept | MongoDB concept | Difference that matters |
| --- | --- | --- |
| Database / schema | Database | Created lazily on first write; no `CREATE DATABASE`. |
| Table | Collection | No fixed columns. Structure is enforced only if you add a validator (Stage 2). |
| Row | Document (BSON) | Can nest arrays and subdocuments. Maximum size 16 MiB. |
| Column | Field | Two documents in one collection may have different fields or types for the same name. |
| Primary key | `_id` | Always present, unique, immutable; defaults to an `ObjectId`. |
| Foreign key | A stored reference (`customerId`) | Not enforced. The database will not stop you deleting a referenced customer. |
| JOIN | Embedding, or `$lookup` in a pipeline | Embedding is the default; `$lookup` exists but is not free. |
| `ALTER TABLE` migration | Write new shape, migrate lazily or in batches | No table lock; old and new shapes can coexist (schema versioning, 2.4). |
| Transaction | Single-document atomic write; multi-document transactions since 4.0 | Most writes need no transaction because related data is in one document. |

MongoDB fits when the data has a natural aggregate shape (an order, a user profile, a product with variants), when the shape varies between records (catalogues, event payloads, CMS content), when one application team owns the schema and evolves it often, and when you need to scale writes horizontally with sharding. It is a weaker fit when the core workload is ad hoc joins across many independent entities, when the business requires strong cross-entity constraints the database must enforce (foreign keys, check constraints spanning tables), or when analysts expect to query everything with SQL.

The rule that drives every later stage: **design the documents around how the application reads and writes them.** A relational schema is designed from the entities; a MongoDB schema is designed from the queries.

### 1.2 Installing MongoDB 8 and mongosh

The quickest reproducible setup is the official image. It bundles `mongod` and `mongosh`, which is also how CI runs the examples in this repo.

```bash
# Start MongoDB 8 in the background with a named volume so data survives restarts
docker run -d --name mongo -p 27017:27017 -v mongo-data:/data/db mongo:8

# Open a shell inside the container (no local install needed)
docker exec -it mongo mongosh

# Run every self-checking example in this repo with the image's own mongosh
docker run --rm --network host -v "$PWD/examples:/examples:ro" mongo:8 \
  bash /examples/run-mongosh.sh
```

On Docker Desktop for Windows and macOS, `--network host` reaches the host only if host networking is enabled in Docker Desktop's settings. Without it, put both containers on a user-defined network and use the container name as the host (`mongodb://mongo:27017`).

Native installs, when you want `mongod` as a service:

```bash
# macOS (Homebrew tap maintained by MongoDB)
brew tap mongodb/brew
brew install mongodb-community mongosh
brew services start mongodb-community

# Ubuntu/Debian: add the repository for the 8.0 series from the official install page,
# then install the meta-package that pulls in mongod, mongos and the tools
sudo apt-get install -y mongodb-org
sudo systemctl enable --now mongod

# Any OS: check versions
mongod --version
mongosh --version
```

Windows has an MSI installer for the server and a separate one for `mongosh`. For a hosted cluster, MongoDB Atlas offers a free tier; you connect to it with a `mongodb+srv://` string.

#### Connection strings

```text
mongodb://appUser:s3cr%40t@db1.internal:27017,db2.internal:27017,db3.internal:27017/shop?replicaSet=rs0&authSource=admin&retryWrites=true&w=majority
mongodb+srv://appUser:s3cr%40t@cluster0.example.mongodb.net/shop?retryWrites=true&w=majority
```

| Part | Meaning |
| --- | --- |
| `mongodb://` | Standard format: you list the hosts yourself. |
| `mongodb+srv://` | DNS seed list: the driver looks up SRV records for the hosts and a TXT record for default options. TLS is on by default. |
| `appUser:s3cr%40t@` | Credentials. Percent-encode reserved characters (`@` is `%40`, `:` is `%3A`). |
| `/shop` | Default database for the connection and, unless `authSource` says otherwise, the auth database. |
| `replicaSet=rs0` | Name of the replica set; the driver discovers the rest of the members. |
| `authSource=admin` | Database where the user was created. Wrong value: `Authentication failed`. |
| `retryWrites=true` | Retry a write once on a transient network error or failover (default in current drivers). |
| `w=majority` | Default write concern for this client (Stage 4). |

```bash
mongosh "mongodb://localhost:27017/shop"               # local, no auth
mongosh "$MONGODB_URI" --quiet --eval 'db.runCommand({ ping: 1 })'   # health check one-liner
mongosh "$MONGODB_URI" --file examples/mongosh/01-crud.js            # run a script
```

### 1.3 The Server Architecture at a Glance

Every client, whether `mongosh`, Compass or your service, talks to the server over the MongoDB wire protocol: BSON messages over TCP, usually TLS. A driver keeps a pool of connections, monitors each server it knows about, and picks one for each operation according to the read preference.

```mermaid
flowchart TB
    subgraph Client["Application process"]
        Code["Express route"] --> M["Mongoose / Node.js driver"]
        M --> Pool["Connection pool + server monitoring"]
    end
    Pool -->|"OP_MSG (BSON) over TLS"| P["mongod: query parser and planner"]
    P --> Exec["Execution engine (classic or slot-based)"]
    Exec --> WTC["WiredTiger cache (uncompressed pages)"]
    WTC -->|"checkpoint every 60 s"| Files["Data and index files (compressed)"]
    WTC -->|"write-ahead"| J["Journal"]
```

| Component | What it does |
| --- | --- |
| `mongod` | The database server. Parses commands, plans queries, enforces auth, owns the storage engine. |
| `mongos` | Query router for sharded clusters (Stage 6). Holds no data. |
| `mongosh` | Interactive shell and script runner. A Node.js REPL with MongoDB helpers (`db`, `rs`, `sh`). |
| Driver | Library per language (Node.js, Java, Go, Python, C#, Rust…) that speaks the wire protocol. |
| WiredTiger | Default storage engine since 3.2: compressed B-tree files, a cache, a journal, document-level concurrency. Stage 4 and M1 go inside it. |
| Database tools | `mongodump`, `mongorestore`, `mongoexport`, `mongoimport`, `mongostat`, `mongotop`, shipped separately from the server. |

### 1.4 Databases, Collections and Documents

Databases and collections spring into existence on the first write. `use shop` in the interactive shell only switches the `db` variable; nothing is created until you insert.

```javascript
// Interactive mongosh session
show dbs                     // databases with data
use shop                     // switch; created on first write
show collections
db.products.insertOne({ sku: 'KB-001' })   // creates shop.products
db.getCollectionNames()
db.products.stats().size     // bytes of uncompressed BSON in the collection
```

Inside a script, `use` is not valid JavaScript, so the examples write `db = db.getSiblingDB('learn_01_crud')` instead.

Rules you will hit:

- A **namespace** is `database.collection`. Database names cannot contain `/\. "$` and are case-insensitive for uniqueness on most platforms (you cannot have both `Shop` and `shop`).
- Field names may contain `.` and start with `$` since 5.0, but you then need `$getField` to read them in a pipeline. Avoid both.
- `_id` is always the first field and cannot be an array.
- A document is at most **16 MiB** of BSON. Nesting depth is limited to 100 levels.
- `db.createCollection()` is only needed for options: validators (2.9), capped size, time series (M4), clustered indexes, collation defaults.

### 1.5 BSON: Types, Size and Ordering

Clients send and the server stores **BSON**, a binary encoding of documents. Every element carries a one-byte type tag and its field name, and strings and subdocuments carry their length, so the server can skip a subdocument without parsing it. BSON has more types than JSON, and they matter for correctness.

| Type | `mongosh` constructor | `$type` alias | Use it for | Trap |
| --- | --- | --- | --- | --- |
| Double | `5.5` | `double` | Measurements, ratios | `0.1 + 0.2 !== 0.3`. Never for money. |
| 32-bit int | `5` (an integer literal that fits) | `int` | Counters, small quantities | Drivers in other languages may send `5` as int64. |
| 64-bit int | `Long('9007199254740993')` | `long` | IDs and counters past 2^31 | A JS number loses precision above 2^53. |
| Decimal128 | `Decimal128('19.99')` | `decimal` | Money, exact base-10 | Arithmetic mixing decimal and double returns decimal, but precision of the double input is already gone. |
| Date | `new Date()`, `ISODate('2026-01-15')` | `date` | Timestamps (ms since epoch, UTC) | `Date()` without `new` returns a **string**. |
| ObjectId | `ObjectId()` | `objectId` | Default `_id` | Sorts roughly by creation second, not exactly. |
| Binary / UUID | `UUID('…')` | `binData` | UUIDs (subtype 4), hashes, small blobs | Legacy UUID subtype 3 has driver-specific byte order. |
| String | `'text'` | `string` | Text (UTF-8) | Comparison is binary unless a collation is set. |
| Boolean, Null, Array, Object | literals | `bool`, `null`, `array`, `object` | | `null` in a filter also matches missing fields (1.8). |

The script [`examples/mongosh/03-bson-types.js`](examples/mongosh/03-bson-types.js) proves each claim against a live server:

```javascript
db.samples.insertOne({
  _id: 'types',
  small: 5,                            // a JS integer that fits in 32 bits is sent as int32
  fraction: 5.5,                       // double
  big: Long('9007199254740993'),       // int64, beyond the 2^53 safe range of a double
  money: Decimal128('19.99'),          // decimal128, exact base-10
  created: new Date('2026-01-15T09:30:00Z'),
  createdText: Date(),                 // pitfall: a string, not a date
  key: UUID('3b241101-e2bb-4255-8caf-4136c566a962'),
  flags: [true, false]
});

// Ask the server what it stored
db.samples.aggregate([{ $project: { _id: 0, small: { $type: '$small' }, createdText: { $type: '$createdText' } } }]);
// [ { small: 'int', createdText: 'string' } ]

// Doubles vs decimals
db.money.insertMany([
  { _id: 'double', a: 0.1, b: 0.2 },
  { _id: 'decimal', a: Decimal128('0.1'), b: Decimal128('0.2') }
]);
db.money.aggregate([{ $project: { total: { $add: ['$a', '$b'] } } }]);
// decimal -> Decimal128('0.3'), double -> 0.30000000000000004
```

Three ordering rules explain most "my query returns nothing" bugs:

1. **Numbers compare by value across numeric types.** `{ small: 5.0 }` matches an int32 `5`; a `Decimal128('5')` matches too.
2. **Type bracketing.** Comparison operators only match values of the same BSON type class. `{ v: { $gt: 5 } }` never matches the string `'20'`. When types do get compared, as in a sort over mixed values, the order is MinKey < null < numbers < strings < objects < arrays < binary < ObjectId < boolean < date < timestamp < regex < MaxKey.
3. **Subdocument equality is byte-wise.** `{ dims: { w: 10, h: 20 } }` does not match a stored `{ h: 20, w: 10 }`. Query nested fields with dot notation instead (`'dims.w': 10`).

```mermaid
flowchart LR
    Doc["{ name: 'KB', price: 19.99 }"] --> Hdr["int32 total length"]
    Hdr --> E1["0x02 'name' int32 len 'KB'"]
    E1 --> E2["0x01 'price' 8-byte IEEE 754"]
    E2 --> End["0x00 terminator"]
```

The diagram shows the layout of a two-field document: a length prefix, then each element as type byte, field name, value, and a trailing zero byte. Field names are stored in every document, which is why short names reduce storage on billion-document collections (WiredTiger's compression recovers much of it, but not in the cache).

### 1.6 The `_id` Field and `ObjectId` Anatomy

Every document has a unique, immutable `_id`. If you omit it, the driver (not the server) generates a 12-byte `ObjectId`:

| Bytes | Content | Consequence |
| --- | --- | --- |
| 0-3 | Seconds since the Unix epoch, big-endian | Sorting by `_id` approximates insertion order; `getTimestamp()` recovers the second. |
| 4-8 | Random value generated once per client process | Two processes never collide without coordination. |
| 9-11 | Counter starting at a random value | Up to 16.7 million IDs per process per second. |

```javascript
const id = ObjectId('65e8b4e72a88437f191b2c4e');
id.getTimestamp();             // ISODate('2024-03-06T18:24:39.000Z'): 0x65e8b4e7 seconds

// Range-scan by creation time without a createdAt field
const from = ObjectId.createFromTime(Date.UTC(2026, 0, 1) / 1000);
db.orders.find({ _id: { $gte: from } });
```

Choosing an `_id`:

| Option | Pros | Cons |
| --- | --- | --- |
| `ObjectId` (default) | Generated client-side, compact (12 bytes), time-ordered | Leaks creation time; monotonically increasing, which concentrates inserts on one shard with a ranged shard key (Stage 6). |
| Natural key (`sku`, email) | Lookups by that key need no extra index; enforces uniqueness for free | Immutable: renaming the key means delete + insert. |
| UUID v4 | Random, safe to expose | 16 bytes, random inserts spread across the index (more cache misses). |
| UUID v7 | Time-ordered and globally unique | Same hot-spot behaviour as ObjectId under ranged sharding. |
| Compound document (`{ tenant, n }`) | Expresses ownership | Order of fields is part of equality; every lookup must match exactly. |

### 1.7 CRUD in mongosh

The script [`examples/mongosh/01-crud.js`](examples/mongosh/01-crud.js) runs each step below and asserts the result. The interesting part is what each call returns and what it refuses to do.

```javascript
// Create
const created = db.products.insertOne({
  sku: 'KB-001', title: 'Mechanical Keyboard', price: 129.99, stock: 50, tags: ['hardware', 'peripherals']
});
// { acknowledged: true, insertedId: ObjectId('…') }

db.products.insertMany([
  { sku: 'MS-001', title: 'Wireless Mouse', price: 39.5, stock: 0, tags: ['hardware'] },
  { sku: 'MN-001', title: '4K Monitor', price: 399, stock: 12, tags: ['hardware', 'display'] }
]);

// Read
db.products.findOne({ sku: 'KB-001' });
db.products.find({ stock: { $gt: 0 } }).toArray();

// Update: operators change fields in place
db.products.updateOne({ sku: 'KB-001' }, { $set: { price: 119.99 }, $inc: { stock: -1 } });
// { matchedCount: 1, modifiedCount: 1, upsertedCount: 0 }

// Replace: the whole body changes, the _id stays
db.products.replaceOne({ sku: 'MS-001' }, { sku: 'MS-001', title: 'Wireless Mouse v2', price: 45 });

// Upsert: update if found, insert otherwise
db.products.updateOne(
  { sku: 'HS-001' },
  { $set: { title: 'Headset', price: 89 }, $setOnInsert: { stock: 5, createdAt: new Date() } },
  { upsert: true }
);

// Read-modify-write in one atomic step, returning the new version
db.products.findOneAndUpdate(
  { sku: 'HS-001', stock: { $gte: 1 } },
  { $inc: { stock: -1 } },
  { returnDocument: 'after' }
);

// Delete
db.products.deleteOne({ sku: 'HS-001' });          // { deletedCount: 1 }
db.products.deleteMany({ price: { $gt: 1000 } });  // { deletedCount: 0 }
```

| Line / API | Role | What happens at runtime |
| --- | --- | --- |
| `insertOne(doc)` | Insert one document | The driver adds `_id` if missing, the server writes the document and every index entry, then journals it according to the write concern. |
| `insertMany(docs, { ordered })` | Batch insert | Sent as one command (split into 100,000-operation or 48 MB batches). `ordered: true` (default) stops at the first error; `ordered: false` attempts every document and reports all errors together. |
| `findOne(filter)` | Return the first match or `null` | A `find` with `limit: 1`. Without a sort, "first" means whatever order the plan produces. |
| `find(filter)` | Return a cursor | Nothing is fetched until you iterate. `toArray()` drains the cursor into memory. |
| `updateOne(filter, update)` | Change the first match | `matchedCount` counts documents found, `modifiedCount` those actually changed. Setting a field to its current value is a no-op (`modifiedCount: 0`) and writes nothing to the oplog. |
| `updateOne(filter, { price: 1 })` | Mistake | Rejected with "Update document requires atomic operators". In older shells this silently replaced the document. |
| `replaceOne` | Whole-document replacement | Fields not in the replacement disappear. Use it deliberately, never as an update. |
| `upsert: true` | Insert on no match | Equality conditions from the filter (`sku: 'HS-001'`) are copied into the new document; `$setOnInsert` fields apply only on insert. |
| `findOneAndUpdate` | Atomic read-modify-write | Returns the document (before or `returnDocument: 'after'`), which is what you need for "claim a job" or "decrement stock and return the remainder". |
| `deleteOne` / `deleteMany` | Remove | Each deleted document also removes its index entries. Deleting everything is faster with `drop()`, which also drops indexes. |

Ordered versus unordered batches, from the same script:

```javascript
db.dupes.insertMany([{ _id: 1 }, { _id: 1 }, { _id: 2 }], { ordered: true });
// MongoBulkWriteError E11000 ... countDocuments() -> 1 (stopped at the duplicate)

db.dupes.insertMany([{ _id: 1 }, { _id: 1 }, { _id: 2 }], { ordered: false });
// MongoBulkWriteError E11000 ... countDocuments() -> 2 (_id 2 still inserted)
```

```mermaid
sequenceDiagram
    participant C as mongosh / driver
    participant S as mongod
    C->>S: insert products [3 docs], ordered: false
    S->>S: write doc 1, index entries
    S->>S: doc 2 duplicates _id: record error, continue
    S->>S: write doc 3
    S-->>C: { n: 2, writeErrors: [ { index: 1, code: 11000 } ] }
    Note over C: The driver throws MongoBulkWriteError,<br/>but result.insertedCount is still 2
```

### 1.8 Query Operators and Filtering

A filter is a document. Field/value pairs are ANDed; operator documents (`{ $gte: 50 }`) express anything other than equality. The data set in [`examples/mongosh/02-queries.js`](examples/mongosh/02-queries.js) is five employees with nested addresses, tag arrays and an array of certification subdocuments.

| Category | Operators | Example |
| --- | --- | --- |
| Comparison | `$eq`, `$ne`, `$gt`, `$gte`, `$lt`, `$lte`, `$in`, `$nin` | `{ salary: { $gte: 130000, $lte: 160000 } }` |
| Logical | `$and`, `$or`, `$nor`, `$not` | `{ $or: [{ age: { $lt: 27 } }, { salary: { $gt: 160000 } }] }` |
| Element | `$exists`, `$type` | `{ phone: { $exists: true } }`, `{ age: { $type: 'int' } }` |
| Evaluation | `$regex`, `$expr`, `$mod`, `$jsonSchema`, `$text` | `{ $expr: { $gt: ['$salary', '$budget'] } }` |
| Array | `$all`, `$elemMatch`, `$size` | `{ certs: { $elemMatch: { name: 'DBA', year: 2024 } } }` |
| Geospatial | `$near`, `$geoWithin`, `$geoIntersects` | Stage 3.14 |

```javascript
// Two operators on one field are ANDed
db.users.find({ salary: { $gte: 130000, $lte: 160000 } });

// Membership and disjunction
db.users.find({ dept: { $in: ['Data', 'DevOps'] } });
db.users.find({ $or: [{ age: { $lt: 27 } }, { salary: { $gt: 160000 } }] });

// Nested fields: dot notation, not subdocument equality
db.users.find({ 'address.city': 'Seattle' });          // 2 documents
db.users.find({ address: { city: 'Seattle' } });       // 0: would need the whole subdocument

// Arrays: a scalar matches any element
db.users.find({ tags: 'mongodb' });
db.users.find({ tags: { $all: ['mongodb', 'go'] } });
db.users.find({ tags: { $size: 3 } });

// Arrays of subdocuments: $elemMatch keeps conditions on the same element
db.users.find({ 'certs.name': 'DBA', 'certs.year': 2024 });              // 2: may match different elements
db.users.find({ certs: { $elemMatch: { name: 'DBA', year: 2024 } } });  // 1: same element

// null vs missing
db.users.find({ phone: null });                 // null OR missing
db.users.find({ phone: { $type: 'null' } });    // only explicit null
db.users.find({ phone: { $exists: true } });    // present, any value

// Anchored regex can use an index; unanchored or case-insensitive scans every key
db.users.find({ name: { $regex: '^D' } });

// Compare two fields of the same document
db.users.find({ $expr: { $gt: ['$salary', '$budget'] } });
```

```mermaid
flowchart TD
    Q["{ 'certs.name': 'DBA', 'certs.year': 2024 }"] --> A{"Any element with name DBA?"}
    A -->|yes| B{"Any element with year 2024?"}
    B -->|"yes, maybe a different one"| M1["match"]
    Q2["{ certs: { $elemMatch: { name: 'DBA', year: 2024 } } }"] --> C{"One element with both?"}
    C -->|yes| M2["match"]
    C -->|no| N["no match"]
```

One JavaScript trap deserves its own line. An object literal with a repeated key keeps only the last value, so `{ age: { $gt: 30 }, age: { $lt: 40 } }` sends `{ age: { $lt: 40 } }`. The script shows it returning 4 documents instead of 2. Combine the operators in one object.

### 1.9 Projections, Sorting and Pagination

```javascript
// Projection: 1 includes, 0 excludes; _id is included unless you exclude it.
db.users.findOne({ _id: 1 }, { name: 1, 'address.city': 1, _id: 0 });
// { name: 'Alex', address: { city: 'Seattle' } }

// Offset pagination
db.users.find({}, { name: 1 }).sort({ salary: -1 }).skip(2).limit(2);

// Keyset (range) pagination: remember the last sort key of the previous page
const first = db.users.find({}).sort({ salary: -1, _id: 1 }).limit(2).toArray();
const last = first[first.length - 1];
db.users
  .find({ $or: [{ salary: { $lt: last.salary } }, { salary: last.salary, _id: { $gt: last._id } }] })
  .sort({ salary: -1, _id: 1 })
  .limit(2);
```

| Technique | Cost of page N | Stable under concurrent inserts | Supports "jump to page 50" |
| --- | --- | --- | --- |
| `skip((n-1)*size).limit(size)` | Reads and discards every skipped entry: grows linearly with N | No: inserts shift rows between pages | Yes |
| Keyset (`sortKey < last`) | One index seek, then `size` entries | Yes | No, only next/previous |
| `$facet` with `$skip` (3.6) | Same as skip, plus a count | No | Yes, with a total |

Rules for projection: you cannot mix inclusion and exclusion in one projection except for `_id`. Projection operators `$slice` (`{ comments: { $slice: -5 } }`) and `$elemMatch` trim arrays server-side. Always add a unique tie-breaker (`_id`) to the sort used for pagination: with only `salary`, two employees with equal salaries can swap between pages.

### 1.10 Cursors: Batches, Timeouts and Iteration

`find()` returns a cursor. The server sends the first batch with the reply (by default up to 101 documents), and the driver fetches the rest with `getMore` commands of up to 16 MiB each while you iterate.

```mermaid
sequenceDiagram
    participant App
    participant Driver
    participant mongod
    App->>Driver: for await (const doc of coll.find(filter))
    Driver->>mongod: find { filter, batchSize }
    mongod-->>Driver: firstBatch [101 docs], cursorId 7731
    loop while cursorId != 0
        Driver->>mongod: getMore 7731
        mongod-->>Driver: nextBatch [...], cursorId 7731 or 0
    end
    Note over mongod: Idle cursors are killed after 10 minutes<br/>(cursorTimeoutMillis)
```

```javascript
// mongosh: iterate without loading everything into memory
const cursor = db.users.find({ dept: 'Engineering' }).batchSize(500);
while (cursor.hasNext()) {
  const doc = cursor.next();
  // process doc
}

// Counting
db.users.countDocuments({ dept: 'Engineering' }); // exact, runs an aggregation
db.users.estimatedDocumentCount();                 // from collection metadata, instant
```

```typescript
// Node.js driver: the same cursor as an async iterator
import { MongoClient } from 'mongodb';

const client = new MongoClient(process.env.MONGODB_URI ?? 'mongodb://localhost:27017');
const users = client.db('learn_02_queries').collection('users');
for await (const doc of users.find({ dept: 'Engineering' }).batchSize(500)) {
  console.log(doc.name);
}
await client.close();
```

A cursor that sits idle longer than ten minutes is closed by the server and the next `getMore` fails with `CursorNotFound`. Process long batches with a smaller `batchSize`, or restart from the last seen key (keyset again) instead of reaching for `noCursorTimeout`, which leaks cursors if the client dies.

### 1.11 Walking Through the Starter Project

The repo root is a small Express 5 + Mongoose API over a `users` collection. It runs in two modes: with `MONGODB_URI` set it uses MongoDB; without it, an in-memory store answers the same routes so the API and its tests work with no database.

```text
src/
  server.ts                 Express app, routes, error mapping, /health, listen on 0.0.0.0:8080
  db.ts                     seed data, in-memory fallback store, connectDatabase()
  sanitize.ts               regex escaping, update allow-list, pipeline guard (Stage 2 and 3)
  models/userModel.ts       Mongoose schema, validators, virtual, indexes
  controllers/
    userController.ts       CRUD, filtering, pagination, $facet
    aggregationController.ts  aggregation sandbox
    indexAnalyzerController.ts ESR index recommender (Stage 3.16)
test/
  server.test.ts            API tests against the fallback store
  sanitize.test.ts          unit tests for input hygiene
  live.test.ts              same API against a real server (runs when MONGODB_TEST_URI is set)
examples/mongosh/           the self-checking shell scripts used throughout this guide
```

Connecting, from `src/db.ts`:

```typescript
export async function connectDatabase(
  uri: string | undefined = process.env.MONGODB_URI
): Promise<{ isLive: boolean }> {
  if (!uri) {
    return { isLive: false };
  }

  try {
    await mongoose.connect(uri, {
      appName: 'learn-mongodb', // shows up in server logs and currentOp
      serverSelectionTimeoutMS: 2000, // fail fast at startup instead of the 30s default
      maxPoolSize: 20 // per process; size it against the server's connection limit
    });
    return { isLive: true };
  } catch (err) {
    console.error('MongoDB connection failed:', (err as Error).message);
    return { isLive: false };
  }
}
```

| Line / API | Role | What happens at runtime |
| --- | --- | --- |
| `mongoose.connect(uri, …)` | Create the connection pool | The driver parses the URI, starts monitoring each host, and resolves once it can select a server. |
| `appName` | Identify the client | Appears in the server log and `db.currentOp()`, so you can tell which service is running a slow query. |
| `serverSelectionTimeoutMS: 2000` | Bound the wait for a usable server | The default is 30 s. Here a wrong URI fails in 2 s and the app falls back to the in-memory store. |
| `maxPoolSize: 20` | Cap connections per process | Each connection costs the server roughly 1 MB. Ten replicas of this service open up to 200. |
| The URI is never logged | Secret hygiene | Connection strings carry passwords; the old version of this file printed it. |

Listing users, from `src/controllers/userController.ts`, is the Stage 1 material in application form: an equality filter, an escaped regex inside `$or`, `countDocuments`, and a sort with a unique tie-breaker.

```typescript
const filter: Record<string, unknown> = {};
if (department) filter.department = department;
if (search) {
  // Escape user text so it is matched literally, never run as a pattern.
  const pattern = escapeRegex(search);
  filter.$or = [
    { firstName: { $regex: pattern, $options: 'i' } },
    { lastName: { $regex: pattern, $options: 'i' } },
    { email: { $regex: pattern, $options: 'i' } }
  ];
}

const total = await UserModel.countDocuments(filter);
const data = await UserModel.find(filter)
  .skip((page - 1) * pageSize)
  .limit(pageSize)
  .sort({ registrationDate: -1, _id: 1 }); // _id breaks ties so pages never overlap
```

Run it:

```bash
npm ci
npm run build && npm start                         # fallback mode on http://localhost:8080
curl -s localhost:8080/health                      # {"status":"ok","mode":"mock-engine-fallback",...}

docker run -d --name mongo -p 27017:27017 mongo:8
MONGODB_URI=mongodb://localhost:27017/learn_mongodb npm start
curl -s 'localhost:8080/api/users?department=Engineering&page=1&pageSize=2'

MONGODB_TEST_URI=mongodb://localhost:27017/learn_mongodb_test npm test   # 33 tests, live suite included
```

### 1.12 Pitfalls

| Pitfall | Symptom | Fix |
| --- | --- | --- |
| Update without operators | `MongoInvalidArgumentError: Update document requires atomic operators` (old shells silently replaced the document) | Use `$set`/`$inc`; use `replaceOne` only for deliberate replacement. |
| `Date()` instead of `new Date()` | Date range queries return nothing; `$type` reports `string` | Always `new Date()` or `ISODate()`; validate `bsonType: 'date'` (2.9). |
| Money as double | Totals like `0.30000000000000004`, cents drift in reports | Store `Decimal128` or integer cents. |
| Repeated key in a JS filter | `{ age: {$gt:30}, age: {$lt:40} }` returns too many documents | One operator object per field: `{ age: { $gt: 30, $lt: 40 } }`. |
| Subdocument equality | `{ address: { city: 'Seattle' } }` matches nothing | Dot notation: `{ 'address.city': 'Seattle' }`. |
| Conditions on array elements without `$elemMatch` | Matches documents where different elements satisfy different conditions | `$elemMatch` for multi-condition element matches. |
| `{ field: null }` | Also returns documents where the field is missing | `{ field: { $type: 'null' } }` for explicit null only. |
| Deep `skip()` | Page 5,000 takes seconds; `totalKeysExamined` grows with the page | Keyset pagination on an indexed sort key plus `_id`. |
| Unescaped user input in `$regex` | `?search=.*` returns everything; a crafted pattern pins a CPU | Escape metacharacters (`src/sanitize.ts`) or use a prefix match on a normalised field. |
| Password with `@` or `:` in the URI | `MongoParseError: URI malformed` or `Authentication failed` | Percent-encode the credentials. |
| Logging the connection string | Credentials in log aggregation | Log the host only, or nothing. |
| Idle cursor | `CursorNotFound` after a long processing pause | Smaller batches, or resume from the last key. |

### 1.13 Best Practices

- Run the same major version locally, in CI and in production (`mongo:8` here): query planner and operator behaviour change between majors.
- Use `mongosh` scripts with assertions for anything you will run twice: they double as documentation and as regression tests.
- Pick the `_id` deliberately (1.6): it is the one index you always have, and you cannot change it later.
- Store dates as BSON dates in UTC and convert at the edge: date operators and TTL indexes need real dates.
- Store money as `Decimal128` or integer minor units: doubles cannot represent most decimal fractions.
- Sort on a unique key combination when paginating: otherwise pages can repeat or skip documents.
- Use `countDocuments` for exact counts and `estimatedDocumentCount` for dashboards: the first runs a query, the second reads metadata.
- Set `appName` and a short `serverSelectionTimeoutMS` in every client: slow queries become attributable and misconfiguration fails fast.

### 1.14 Hands-on Exercise

Extend [`examples/mongosh/02-queries.js`](examples/mongosh/02-queries.js):

1. Add a sixth employee whose `certs` contain `{ name: 'DBA', year: 2021 }` and `{ name: 'CKA', year: 2024 }`.
2. Write a filter returning employees who hold a DBA certificate obtained in 2024 **or later**, and another returning employees who have *any* certificate from 2024 while also holding *some* DBA certificate.
3. Implement keyset pagination over `{ age: 1, _id: 1 }` with a page size of 2 and assert that walking all pages returns every `_id` exactly once.

Expected output: the first filter returns `[2]` (Sarah); the second returns `[1, 2, 6]`; the pagination loop prints three pages and a final assertion `ok   keyset pages cover every document once`. Run it with `bash examples/run-mongosh.sh`. The existing keyset block at the end of `02-queries.js` is the template for step 3.

[Back to top ⤴️](#-table-of-contents)

---

## 2. Stage 2: Schema Design, Update Operators & Validation

A flexible schema still needs a design; it is just driven by the workload instead of by normal forms. This stage covers how to choose between embedding and referencing, the named design patterns, every update operator you will use in production, and how to make the server reject bad data with `$jsonSchema` validators and unique indexes. Prerequisite: Stage 1. Afterwards you can design the collections for a typical application, write updates that stay correct under concurrency, and lock the shape down.

```mermaid
flowchart TD
    W["List the operations: reads and writes, with frequency and latency targets"] --> E["Identify entities and relationships"]
    E --> R{"Read together? Bounded size? Same lifecycle?"}
    R -->|"yes"| Emb["Embed"]
    R -->|"no"| Ref["Reference by _id"]
    Emb --> P["Apply patterns: subset, bucket, computed, outlier"]
    Ref --> P
    P --> V["Add validators and unique indexes"]
    V --> T["Load test with real document sizes"]
    T -->|"a query is slow or a document grows"| W
```

### 2.1 Thinking in Access Patterns

Start from a table of operations, not from entities. For a small store:

| Operation | Frequency | Latency target | Data touched |
| --- | --- | --- | --- |
| Show product page | 2,000/s | p99 < 20 ms | product, price, stock, 10 newest reviews, rating summary |
| Place order | 50/s | p99 < 100 ms | order with lines, stock decrement, customer snapshot |
| Customer's order history | 100/s | p99 < 50 ms | orders by customer, newest first, paginated |
| Write a review | 5/s | p99 < 200 ms | review, product rating summary |
| Monthly revenue report | 1/day | minutes are fine | all orders in a month |

The table makes the decisions for you. The product page is read 400 times more often than reviews are written, so the newest reviews and the rating summary belong *inside* the product document (subset and computed patterns); the full review history lives in its own collection. Order lines are always read with the order and never alone, so they are embedded. Customers change independently of their orders, so orders reference them, keeping a copy of the name and address that applied at purchase time (extended reference). The monthly report reads everything once a day, so it runs as an aggregation into a summary collection (`$merge`, Stage 3) instead of shaping the main schema around it.

Questions to ask about each relationship:

1. Is the related data read together with the parent in most operations?
2. Is its size bounded, and what is the bound? ("A user has at most 5 addresses" versus "a user has a login history".)
3. Does it change independently, or is it owned by the parent?
4. Is it queried on its own, across parents? ("All reviews with 1 star this week".)
5. Must a change to it and to the parent be atomic?

### 2.2 Embedding vs Referencing

| Criterion | Embed subdocuments | Reference by `_id` |
| --- | --- | --- |
| Cardinality | One-to-one, one-to-few (addresses, order lines) | One-to-many with large or unbounded N, many-to-many |
| Access pattern | Read and written with the parent | Read independently or across parents |
| Document size | Must stay well under 16 MiB, ideally a few KB to a few hundred KB | Keeps each document small and stable |
| Atomicity | One write updates parent and children atomically, no transaction | Changing both needs a transaction or an idempotent two-step |
| Duplication | None | None, unless you add an extended reference copy |
| Write amplification | Growing arrays rewrite the whole document in the cache | Each child is its own small write |

From [`examples/mongosh/06-modeling.js`](examples/mongosh/06-modeling.js):

```javascript
// Embed: the order owns its lines and shipping address
db.orders.insertOne({
  _id: 'o-1001',
  customerId: 'c-1',
  placedAt: ISODate('2026-05-01T10:00:00Z'),
  status: 'PAID',
  shipTo: { line1: '1 Main St', city: 'Austin', country: 'US' },
  lines: [
    { sku: 'KB-001', qty: 1, unitPrice: Decimal128('119.99') },
    { sku: 'MS-001', qty: 2, unitPrice: Decimal128('39.50') }
  ]
});

// One atomic write changes a line and the parent status: no transaction needed
db.orders.updateOne(
  { _id: 'o-1001', 'lines.sku': 'MS-001' },
  { $set: { 'lines.$.qty': 1, status: 'AMENDED' } }
);

// Reference: customers are shared by many orders
db.customers.insertOne({ _id: 'c-1', name: 'Acme', email: 'ops@acme.test' });
db.customers.aggregate([
  { $match: { _id: 'c-1' } },
  { $lookup: { from: 'orders', localField: '_id', foreignField: 'customerId', as: 'orders' } },
  { $project: { name: 1, orderCount: { $size: '$orders' } } }
]);
```

The second write is the strongest argument for embedding: MongoDB guarantees that a single-document write is atomic and isolated, including every array element and subdocument in it. If the lines were in a separate collection, the same change would need a multi-document transaction (Stage 4).

### 2.3 Relationship Cardinality: One-to-Few, One-to-Many, One-to-Squillions

```mermaid
erDiagram
    CUSTOMER ||--o{ ORDER : "places (reference: orders.customerId)"
    ORDER ||--|{ ORDER_LINE : "contains (embedded array)"
    PRODUCT ||--o{ REVIEW : "has (reference + 10 newest embedded)"
    PRODUCT }o--o{ CATEGORY : "tagged with (array of category ids)"
    SENSOR ||--o{ READING_BUCKET : "emits (one bucket per hour)"
```

| Shape | Example | Model | Why |
| --- | --- | --- | --- |
| One-to-few | User and their 1-5 addresses | Embedded array | Always read together, tiny, bounded. |
| One-to-many (hundreds to low thousands) | Product and its part numbers | Array of child ids in the parent, or parent id in each child | Children are looked up individually; an id array is small. |
| One-to-squillions | Host and its log lines | Parent id in each child, never an array in the parent | An array would hit 16 MiB and rewriting it on each append is expensive. |
| Many-to-many | Products and categories | Array of ids on the side that is queried with `$in` (product.categoryIds), multikey index | No join table needed; index the array. |
| Tree | Category hierarchy | Parent reference plus an `ancestors` array | `{ ancestors: 'electronics' }` finds a whole subtree with one indexed query. |

```javascript
// Tree with materialised ancestors
db.categories.insertMany([
  { _id: 'electronics', parent: null, ancestors: [] },
  { _id: 'audio', parent: 'electronics', ancestors: ['electronics'] },
  { _id: 'headphones', parent: 'audio', ancestors: ['electronics', 'audio'] }
]);
db.categories.createIndex({ ancestors: 1 });
db.categories.find({ ancestors: 'electronics' });   // audio and headphones
```

### 2.4 Schema Design Patterns

#### Extended reference

Copy the few fields of a referenced document that you display with the parent, keep the id for everything else. Orders keep `customer: { _id, name }` so the order list renders without a `$lookup`. The copy is intentionally a snapshot; if the name must stay current, update copies asynchronously from a change stream (M3).

```javascript
db.orders.updateMany({ customerId: 'c-1' }, { $set: { customer: { _id: 'c-1', name: 'Acme' } } });
```

#### Subset

A product with 20,000 reviews should not carry them all. Keep the newest N in the product, the history in `reviews`. `$push` with `$sort` and `$slice` maintains the window in a single atomic update.

```javascript
db.reviews.insertOne(review);
db.products.updateOne(
  { _id: 'KB-001' },
  {
    $push: { recentReviews: { $each: [review], $sort: { at: -1 }, $slice: 10 } },
    $inc: { reviewCount: 1 }
  }
);
```

#### Computed

Maintain derived values at write time when they are read far more often than written: `reviewCount` above, a `ratingSum` for the average, an order `total`. The update that adds the review also updates the counters, in the same atomic write.

#### Bucket

One document per sensor per hour instead of one per reading. The upsert below starts a new bucket when the current one is full (`count < 60` stops matching).

```javascript
db.readings.updateOne(
  { sensorId: 'T-1', hour, count: { $lt: 60 } },
  { $push: { samples: { at, c: temp } }, $inc: { count: 1 }, $max: { maxC: temp } },
  { upsert: true }
);
```

For new time series workloads, prefer a **time series collection** (M4), which applies this pattern internally with columnar compression.

#### Outlier

Most authors have a handful of books; a few have hundreds. Design for the common case and flag the exception: embed up to a limit, set `hasOverflow: true`, and put the rest in an overflow collection that only the outliers' code path reads.

```javascript
const res = db.authors.updateOne(
  { _id: authorId, 'books.99': { $exists: false } },   // fewer than 100 books embedded
  { $push: { books: book } }
);
if (res.matchedCount === 0) {
  db.authors.updateOne({ _id: authorId }, { $set: { hasOverflow: true } });
  db.author_books_overflow.insertOne({ authorId, ...book });
}
```

`'books.99': { $exists: false }` is a cheap "array has fewer than 100 elements" test that works with an index-free filter on `_id`.

#### Schema versioning

Old and new shapes coexist. Each document records its `schemaVersion`; readers handle every live version, writers always write the newest, and a background job migrates the rest (Stage 5). From the example script:

```javascript
db.contacts.aggregate([
  {
    $project: {
      name: 1,
      phones: {
        $cond: [
          { $gte: [{ $ifNull: ['$schemaVersion', 1] }, 2] },
          '$phones',                                   // v2: array of { kind, number }
          [{ kind: 'main', number: '$phone' }]         // v1: single phone string
        ]
      }
    }
  }
]);
```

| Pattern | Problem | Cost |
| --- | --- | --- |
| Extended reference | A join on every list view | Copies can go stale |
| Subset | Huge documents, most of the data unused | Two writes per new child |
| Computed | Recomputing aggregates on each read | Write path must keep values right |
| Bucket | Billions of tiny documents, index bloat | Queries must unpack arrays |
| Outlier | A few documents break the size model | Two code paths |
| Schema versioning | Big-bang migrations | Readers handle several shapes |

### 2.5 Update Operators in Depth

All operators in one update are applied atomically to the matched document. From [`examples/mongosh/04-updates.js`](examples/mongosh/04-updates.js):

```javascript
db.users.updateOne(
  { _id: 1 },
  {
    $inc: { 'stats.visits': 1 },
    $min: { 'stats.bestMs': 95 },      // only lowers the value
    $max: { 'stats.peak': 30 },        // 30 < 40, so nothing changes
    $currentDate: { updatedAt: true },
    $rename: { legacyName: 'handle' }
  }
);
```

| Operator | Effect | Use case | Note |
| --- | --- | --- | --- |
| `$set` | Set a field, creating parents as needed | Most updates | `'a.b.c'` creates missing subdocuments. |
| `$unset` | Remove a field | Dropping deprecated fields | The value is ignored: `{ $unset: { f: '' } }`. |
| `$inc` | Add a number (negative to subtract) | Counters, stock | Creates the field at the increment if missing. Atomic under concurrency. |
| `$mul` | Multiply | Price changes | Missing field becomes 0 of the same type. |
| `$min` / `$max` | Set only if lower / higher | Best time, high-water marks | Compares using BSON order. |
| `$rename` | Move a field | Schema changes | Not for array elements. |
| `$currentDate` | Server time as date or timestamp | `updatedAt` | Uses the server clock, not the client's. |
| `$setOnInsert` | Set only when an upsert inserts | `createdAt` | Ignored on update. |

Two operators may not target the same path, or a path and its parent, in one update:

```javascript
db.users.updateOne({ _id: 1 }, { $set: { 'stats.visits': 0 }, $inc: { 'stats.visits': 1 } });
// MongoServerError: Updating the path 'stats.visits' would create a conflict at 'stats.visits' (code 40)
```

#### Updates with an aggregation pipeline

Since 4.2 the update argument may be a pipeline, which can read other fields of the same document:

```javascript
db.items.updateMany({}, [{ $set: { total: { $multiply: ['$price', '$qty'] } } }]);
```

Pipeline updates support `$set`/`$addFields`, `$unset`/`$project` and `$replaceWith`/`$replaceRoot`. They are how you express "set B from A" without a read-modify-write round trip.

### 2.6 Array Updates: Positional Operators and `arrayFilters`

```javascript
// $addToSet with $each: add only the values not present
db.users.updateOne({ _id: 1 }, { $addToSet: { roles: { $each: ['dev', 'admin'] } } });

// $push with $each and $slice: a capped list of the 3 newest
db.users.updateOne({ _id: 1 }, { $push: { logins: { $each: [i], $slice: -3 } } });

// $pull by condition and $pop from an end (-1 front, 1 back)
db.users.updateOne({ _id: 1 }, { $pull: { logins: { $lt: 4 } } });
db.users.updateOne({ _id: 1 }, { $pop: { roles: -1 } });

// $  : the first element matched by the query filter
db.users.updateOne({ _id: 1, 'scores.course': 'db201' }, { $set: { 'scores.$.passed': true } });

// $[] : every element
db.users.updateOne({ _id: 1 }, { $inc: { 'scores.$[].score': 1 } });

// $[low] : elements matching an arrayFilters condition
db.users.updateOne(
  { _id: 1 },
  { $set: { 'scores.$[low].retake': true } },
  { arrayFilters: [{ 'low.score': { $lt: 70 } }] }
);
```

```mermaid
flowchart LR
    S["scores: [db101 62, db201 88, db301 55]"] --> P1["$ with filter course db201"]
    P1 --> R1["only db201 changes"]
    S --> P2["$[]"]
    P2 --> R2["all three change"]
    S --> P3["$[low] with low.score < 70"]
    P3 --> R3["db101 and db301 change"]
```

| Operator | Targets | Needs the array in the query filter | Nested arrays |
| --- | --- | --- | --- |
| `$` | First matching element | Yes | One level only |
| `$[]` | All elements | No | Combine: `'a.$[].b.$[].c'` |
| `$[id]` + `arrayFilters` | Elements matching the filter | No | Yes, one identifier per level |

`$push` modifiers run in a fixed order whatever order you write them: `$each`, then `$position`, then `$sort`, then `$slice`.

### 2.7 Upserts, `findOneAndUpdate` and Write Results

An upsert inserts a document when the filter matches nothing. The new document is built from the filter's equality conditions plus the update. Two concurrent upserts with the same filter can both insert unless a **unique index** on the filter fields makes the second fail with E11000, which the driver may then retry as an update. Always back an upsert key with a unique index.

```javascript
db.counters.createIndex({ name: 1 }, { unique: true });

// A sequence generator: atomic, returns the new value
db.counters.findOneAndUpdate(
  { name: 'invoice' },
  { $inc: { seq: 1 } },
  { upsert: true, returnDocument: 'after' }
).seq;
```

| Method | Returns | Use when |
| --- | --- | --- |
| `updateOne` / `updateMany` | Counts (`matchedCount`, `modifiedCount`, `upsertedId`) | You do not need the document back. |
| `findOneAndUpdate` | The document before or after | Claim-a-job, decrement-and-return, sequences. |
| `findOneAndReplace` / `findOneAndDelete` | The document | Pop from a queue, swap a document atomically. |
| `replaceOne` | Counts | Writing a full aggregate you rebuilt in code. |

### 2.8 Bulk Writes and Ordered vs Unordered

```javascript
db.items.bulkWrite(
  [
    { insertOne: { document: { _id: 'c', price: 1, qty: 1 } } },
    { updateOne: { filter: { _id: 'a' }, update: { $inc: { qty: 1 } } } },
    { deleteOne: { filter: { _id: 'b' } } },
    { updateOne: { filter: { _id: 'z' }, update: { $set: { price: 7 } }, upsert: true } }
  ],
  { ordered: true }
);
// { insertedCount: 1, modifiedCount: 1, deletedCount: 1, upsertedCount: 1, ... }
```

`bulkWrite` is one round trip per batch, not a transaction: each operation is atomic on its own document, and with `ordered: true` a failure stops the remaining operations while earlier ones stay applied. Use `ordered: false` for imports and backfills where every independent write should be attempted and the server may apply them in parallel. MongoDB 8.0 adds a cross-collection `bulkWrite` command (V.3).

```mermaid
sequenceDiagram
    participant App
    participant S as mongod
    App->>S: bulkWrite [op1, op2 (fails), op3], ordered: true
    S-->>App: op1 applied, op2 error, op3 not attempted
    App->>S: bulkWrite [op1, op2 (fails), op3], ordered: false
    S-->>App: op1 and op3 applied, op2 error reported
```

### 2.9 Schema Validation with `$jsonSchema`

A validator is a query the server runs on every insert and update; documents that fail are rejected (or logged). From [`examples/mongosh/05-validation.js`](examples/mongosh/05-validation.js):

```javascript
db.createCollection('customers', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['email', 'name', 'tier'],
      properties: {
        email: { bsonType: 'string', pattern: '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$' },
        name: { bsonType: 'string', minLength: 1 },
        tier: { enum: ['free', 'pro', 'enterprise'] },
        seats: { bsonType: 'int', minimum: 1 },
        address: {
          bsonType: 'object',
          required: ['country'],
          properties: { country: { bsonType: 'string', minLength: 2, maxLength: 2 } }
        }
      }
    }
  },
  validationLevel: 'strict',
  validationAction: 'error'
});

db.customers.insertOne({ email: 'not-an-email', name: 'Bad', tier: 'gold' });
// MongoServerError: Document failed validation (code 121)
// err.errInfo.details lists each failing rule, e.g. tier: "value was not found in enum"
```

| Option | Values | Effect |
| --- | --- | --- |
| `validationLevel` | `strict` (default) | Validate every insert and update. |
| | `moderate` | Validate inserts and updates to documents that already pass; leave existing invalid documents alone. |
| | `off` | No validation. |
| `validationAction` | `error` (default) | Reject the write with code 121. |
| | `warn` | Accept the write and log the violation. |
| `bypassDocumentValidation` | per operation | Skip validation (needs the `bypassDocumentValidation` privilege). For migrations only. |

Rolling a validator out on a collection that already has data:

```javascript
// 1. Add it in warn mode
db.runCommand({ collMod: 'customers', validator: schema, validationAction: 'warn' });

// 2. Find the documents that violate it
db.customers.find({ $nor: [schema] });

// 3. Fix them, then switch to error
db.runCommand({ collMod: 'customers', validationAction: 'error' });
```

`bsonType: 'int'` is strict: `2.5` and also `2.0` sent as a double fail. Drivers in languages without an int/double distinction need care; in Node.js use `new Int32(2)` or validate with `bsonType: ['int', 'long', 'double']` plus `multipleOf: 1` if any whole number is acceptable.

### 2.10 Uniqueness, Collations and the Constraints MongoDB Does Not Have

Uniqueness is an index property, not a schema rule.

```javascript
db.customers.createIndex({ email: 1 }, { unique: true });
db.customers.insertOne({ email: 'ops@acme.test', name: 'Acme Again', tier: 'free' });
// MongoServerError: E11000 duplicate key error collection: learn_05_validation.customers
//   index: email_1 dup key: { email: "ops@acme.test" }   (code 11000)

// Case-insensitive uniqueness through a collation (strength 2 ignores case, not accents)
db.handles.createIndex({ handle: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });
db.handles.insertOne({ handle: 'Alex' });
db.handles.insertOne({ handle: 'ALEX' });   // E11000
```

Queries only use a collated index when they specify the same collation (`find(...).collation({ locale: 'en', strength: 2 })`). The starter's Mongoose schema takes the other route: it lowercases the email on write (`lowercase: true`), so a plain unique index works.

| Relational constraint | MongoDB equivalent |
| --- | --- |
| `PRIMARY KEY` | `_id` (unique, immutable) |
| `UNIQUE` | Unique index, optionally compound, partial or collated |
| `NOT NULL`, `CHECK` | `$jsonSchema` `required`, `bsonType`, `minimum`, `enum`, or a query validator with `$expr` |
| `FOREIGN KEY` | None. Enforce in code, embed the data, or clean up orphans from a change stream |
| `ON DELETE CASCADE` | None. Delete children in the same transaction, or embed them |
| Sequences | A counter document with `findOneAndUpdate` + `$inc` (2.7), or use ObjectId/UUID |

A unique index on a field that is missing in several documents treats all of them as `null` and rejects the second. Use a partial index (`partialFilterExpression: { email: { $exists: true } }`) when the field is optional.

### 2.11 Mongoose Schemas and Input Hygiene in the Starter

The starter's model (`src/models/userModel.ts`) shows client-side validation, a virtual, indexes and a hook:

```typescript
export const userSchema = new Schema<IUserDocument>(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email address format']
    },
    age: { type: Number, min: [0, 'Age cannot be negative'], max: [120, 'Age cannot exceed 120'] },
    // ...
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

userSchema.virtual('fullName').get(function (this: IUserDocument) {
  return `${this.firstName} ${this.lastName}`.trim();
});

userSchema.index({ department: 1, registrationDate: -1, _id: 1 });
userSchema.index({ tags: 1 });
```

| Line / API | Role | What happens at runtime |
| --- | --- | --- |
| `required`, `min`, `match` | Mongoose validators | Run in Node.js before the write. `findByIdAndUpdate` runs them only with `runValidators: true`, which the controller sets. |
| `unique: true` | Index declaration, **not** a validator | Mongoose creates a unique index (on `syncIndexes()` or `autoIndex`); the server enforces it with E11000. |
| `lowercase: true`, `trim` | Setters | Normalise before writing, so the unique index is effectively case-insensitive. |
| `timestamps: true` | Adds `createdAt`/`updatedAt` | Set by Mongoose on save and update. |
| `virtual('fullName')` | Computed on read | Not stored; serialised because `toJSON.virtuals` is on. |
| `schema.index(...)` | Secondary indexes | The compound index serves `?department=X` sorted by date (ESR, Stage 3). |

Mongoose validators protect only writes that go through Mongoose. A `$jsonSchema` validator protects the collection from every client, including scripts and other services. Production schemas usually have both: Mongoose for good error messages, the server validator as the backstop.

#### Operator injection

If a controller passes `req.body` straight into an update or filter, a client can send operators. With `PUT /api/users/:id` and body `{ "$unset": { "email": 1 } }`, Mongoose would forward the `$unset`. The starter copies only allow-listed fields (`src/sanitize.ts`):

```typescript
export function pickUpdatable(body: unknown): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!body || typeof body !== 'object' || Array.isArray(body)) return out;
  for (const key of UPDATABLE_USER_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, key)) {
      out[key] = (body as Record<string, unknown>)[key];
    }
  }
  return out;
}
```

The live test sends `{ age: 31, $unset: { email: 1 } }` and asserts that the email survives. For filters, Mongoose's `sanitizeFilter` option (or `mongoose.set('sanitizeFilter', true)`) wraps values that look like operators in `$eq`, and `queryString()` in the starter rejects query-string values that are not plain strings.

### 2.12 Pitfalls

| Pitfall | Symptom | Fix |
| --- | --- | --- |
| Unbounded array in a document | Writes slow down as the array grows, then `BSONObjectTooLarge` / "document exceeds maximum size" at 16 MiB | Reference children, or subset/bucket with `$slice`. |
| Designing from entities (one collection per table) | Every page needs several `$lookup`s | Redesign from the operation table (2.1). |
| Embedding data that changes independently | Mass `updateMany` to rename a customer across a million orders | Reference it, or accept a snapshot copy deliberately. |
| Conflicting operators on one path | `Updating the path 'x' would create a conflict at 'x'` (code 40) | Split into two updates or use a pipeline update. |
| `$` without the array in the filter | `The positional operator did not find the match needed from the query` | Put the array condition in the filter, or use `$[id]` with `arrayFilters`. |
| Upsert without a unique index | Duplicate documents under concurrent traffic | Unique index on the upsert key. |
| Validator added with `error` on old data | Every update to a legacy document fails with code 121 | Roll out with `warn`, find violators with `$nor: [schema]`, fix, then switch. |
| `bsonType: 'int'` with a double from the client | Code 121 for `seats: 2` sent from a driver as a double | Send an Int32 or accept `['int','long','double']`. |
| Unique index on an optional field | Second document without the field fails with E11000 on `null` | Partial unique index on `{ $exists: true }`. |
| `req.body` passed to `update` | Clients can `$unset` fields or overwrite `_id` | Allow-list fields (`pickUpdatable`). |
| Expecting `bulkWrite` to be all-or-nothing | Half-applied batches after an error | Use a transaction when the batch must be atomic. |

### 2.13 Best Practices

- Write the operation table before the first collection: every embedding decision should point at a row in it.
- Embed what is read together and bounded; reference what grows without limit or changes on its own.
- Put a hard number on every array ("at most 10 reviews", "60 samples per bucket") and enforce it in the update with `$slice` or a filter.
- Prefer one update with several operators over read-modify-write in application code: it is atomic and has no race window.
- Back every upsert key and natural key with a unique index: concurrency will find the gap otherwise.
- Use a server-side `$jsonSchema` validator for invariants and Mongoose validators for user-facing messages.
- Record `schemaVersion` from day one: it costs a few bytes and makes the first migration cheap.
- Never pass request bodies or query objects to the driver unfiltered: allow-list update fields and reject non-string filter values.

### 2.14 Hands-on Exercise

Add a `wishlists` feature to the example data.

1. In a new script `examples/mongosh/09-wishlist.js`, create a `wishlists` collection with a `$jsonSchema` validator: `userId` (string, required), `items` (array, `maxItems: 50`) of `{ sku: string, addedAt: date }`.
2. Write the "add to wishlist" update so that adding an existing SKU does nothing and the list never exceeds 50 items (newest kept). Hint: `$addToSet` cannot slice; filter on `'items.sku': { $ne: sku }` and use `$push` with `$each`, `$sort` and `$slice`.
3. Assert: adding the same SKU twice leaves one entry; adding 55 distinct SKUs leaves 50; inserting `{ userId: 1 }` fails with code 121.

Expected output: `ok` lines for the three assertions and `09-wishlist: all assertions passed`. The runner picks the file up automatically. Patterns to copy are in `04-updates.js` (`$push` with `$slice`) and `05-validation.js` (validator and `assertThrows`).

[Back to top ⤴️](#-table-of-contents)

---

## 3. Stage 3: The Aggregation Framework & Indexing

The aggregation framework is MongoDB's query language for anything beyond "find documents": grouping, joining, reshaping, windowing and writing results. Indexes decide whether any of it, and every `find`, runs in milliseconds or scans the whole collection. Prerequisites: Stages 1 and 2. Afterwards you can write multi-stage reports, design compound indexes with the ESR rule and prove them with `explain()`.

```mermaid
flowchart LR
    C["orders collection"] --> M["$match (uses an index when first)"]
    M --> U["$unwind items"]
    U --> L["$lookup customers"]
    L --> G["$group by region"]
    G --> S["$sort revenue"]
    S --> O["$merge into monthly_revenue"]
```

### 3.1 How a Pipeline Executes

A pipeline is an array of stages. Documents stream from the collection (or from an index) into the first stage, and each stage passes its output to the next. Some stages stream (`$match`, `$project`, `$unwind`): a document goes in and zero or more come out at once. Others block (`$group`, `$sort` without an index, `$bucket`): they must see every input before emitting anything, and they hold state in memory.

| Stage | Streams or blocks | Purpose |
| --- | --- | --- |
| `$match` | Streams | Filter. Uses an index only at the start of the pipeline. |
| `$project`, `$set`/`$addFields`, `$unset` | Streams | Reshape, compute fields. |
| `$unwind` | Streams | One output document per array element. |
| `$lookup` | Streams (runs a query per input) | Left outer join with another collection. |
| `$group` | Blocks | Group by a key, compute accumulators. |
| `$sort` | Blocks unless served by an index | Order documents. With a following `$limit` it keeps only the top N. |
| `$limit`, `$skip` | Streams | Truncate. |
| `$facet` | Blocks | Several sub-pipelines over the same input, one output document. |
| `$bucket`, `$bucketAuto` | Blocks | Histograms. |
| `$setWindowFields` | Blocks per partition | Running totals, ranks, moving averages. |
| `$merge`, `$out` | Last stage | Write the results to a collection. |

Memory: each blocking stage may use up to 100 MB of RAM. Since 6.0, `allowDiskUseByDefault` is on, so `$group` and `$sort` spill to temporary files instead of failing; the old error `Exceeded memory limit for $group, but didn't allow external sort` now appears only when disk use is disabled. Spilling works but is slow; an index or an earlier `$match` is the real fix. Each output document is still limited to 16 MiB, which matters for `$group` with `$push` and for `$facet`.

```mermaid
sequenceDiagram
    participant Client
    participant Planner as Query planner
    participant Exec as Pipeline
    Client->>Planner: aggregate([$match, $sort, $limit, $project])
    Planner->>Planner: move $match first, coalesce $sort+$limit into top-k
    Planner->>Exec: IXSCAN on { status: 1, at: -1 }
    Exec-->>Client: cursor with first batch
    Note over Planner,Exec: Leading $match and $sort are executed<br/>as part of the index scan
```

### 3.2 `$match`, `$project` and `$set`

From [`examples/mongosh/07-aggregation.js`](examples/mongosh/07-aggregation.js), a margin calculation:

```javascript
db.orders.aggregate([
  { $match: { _id: { $in: [1, 3] } } },
  {
    $project: {
      margin: {
        $round: [{ $multiply: [{ $divide: [{ $subtract: ['$total', '$cost'] }, '$total'] }, 100] }, 1]
      }
    }
  }
]);
// [ { _id: 1, margin: 33.3 }, { _id: 3, margin: 33.3 } ]
```

| Expression | Meaning |
| --- | --- |
| `'$total'` | The value of field `total` in the current document. |
| `'$customer.email'` | A nested field. |
| `'$$ROOT'`, `'$$CURRENT'` | The whole input document. |
| `'$$cid'` | A variable defined by `let` (in `$lookup`) or `$let`. |
| `{ $literal: '$5' }` | A string that starts with `$` without being treated as a path. |

`$project` with only inclusions keeps `_id` and the listed fields; `$set` (alias `$addFields`) keeps everything and adds or overwrites fields. Prefer `$set` when you are adding a field, because a later schema addition will not silently disappear from the output.

`$match` takes the same filter syntax as `find`. To compare fields, use `$expr`: `{ $match: { $expr: { $gt: ['$total', '$cost'] } } }`. `$expr` can use an index for equality and range comparisons against constants, but a field-to-field comparison always examines every candidate document.

### 3.3 `$group` and Accumulators

```javascript
db.orders.aggregate([
  { $match: { status: 'COMPLETED' } },
  {
    $group: {
      _id: '$customerId',
      revenue: { $sum: '$total' },
      orders: { $sum: 1 },
      avg: { $avg: '$total' }
    }
  },
  { $sort: { revenue: -1 } }
]);
// [ { _id: 'c2', revenue: 450, orders: 1, avg: 450 },
//   { _id: 'c1', revenue: 320, orders: 2, avg: 160 },
//   { _id: 'c3', revenue: 60,  orders: 1, avg: 60 } ]
```

| Accumulator | Result | Memory |
| --- | --- | --- |
| `$sum`, `$avg`, `$min`, `$max`, `$count` | One value per group | Constant |
| `$first`, `$last` | Value from the first or last document in the input order | Constant; put a `$sort` before the `$group` |
| `$top`, `$bottom`, `$topN`, `$bottomN` (5.2+) | Best N by a sort spec, without a prior `$sort` | N values per group |
| `$firstN`, `$lastN`, `$maxN`, `$minN` (5.2+) | N values | N values per group |
| `$push` | Array of all values | Grows with the group: watch the 16 MiB result limit |
| `$addToSet` | Array of distinct values | Grows with distinct values |
| `$stdDevPop`, `$percentile`, `$median` (7.0+) | Statistics | `$percentile` with `method: 'approximate'` is bounded |

`_id: null` groups the whole input into one document. `_id` can be a document for multi-key groups: `{ _id: { region: '$region', month: { $month: '$at' } } }`.

```javascript
// The most expensive order per customer, no $sort needed
db.orders.aggregate([
  { $group: { _id: '$customerId', top: { $top: { sortBy: { total: -1 }, output: ['$_id', '$total'] } } } }
]);
```

### 3.4 `$unwind` and Array Expressions

`$unwind` emits one document per array element, which is how you group by something inside an array:

```javascript
db.orders.aggregate([
  { $match: { status: 'COMPLETED' } },
  { $unwind: '$items' },
  { $group: { _id: '$items.sku', units: { $sum: '$items.qty' } } },
  { $sort: { units: -1, _id: 1 } },
  { $limit: 2 }
]);
// [ { _id: 'MS', units: 6 }, { _id: 'KB', units: 1 } ]
```

By default, documents whose array is missing, `null` or empty are dropped. `{ $unwind: { path: '$items', preserveNullAndEmptyArrays: true, includeArrayIndex: 'pos' } }` keeps them and records each element's index.

When you only need a per-document calculation over the array, array expressions avoid multiplying documents:

```javascript
db.orders.aggregate([
  {
    $project: {
      lineCount: { $size: '$items' },
      bigLines: { $filter: { input: '$items', as: 'i', cond: { $gte: ['$$i.price', 100] } } },
      skus: { $map: { input: '$items', as: 'i', in: '$$i.sku' } },
      units: { $sum: '$items.qty' },                       // $sum over an array path
      weighted: { $reduce: { input: '$items', initialValue: 0, in: { $add: ['$$value', { $multiply: ['$$this.qty', '$$this.price'] }] } } }
    }
  }
]);
```

| Need | Use | Why |
| --- | --- | --- |
| Group across documents by an array element | `$unwind` + `$group` | Each element must become its own group input. |
| Filter or transform elements within each document | `$filter`, `$map`, `$reduce`, `$sum: '$arr.f'` | No document explosion, no blocking stage. |
| Join per element | `$lookup` with `localField` on the array path | `$lookup` matches any element; no `$unwind` needed first. |

### 3.5 `$lookup`: Equality and Correlated Joins

```javascript
// Equality form: orders -> their customer, then revenue per region
db.orders.aggregate([
  { $match: { status: 'COMPLETED' } },
  { $lookup: { from: 'customers', localField: 'customerId', foreignField: '_id', as: 'customer' } },
  { $unwind: '$customer' },
  { $group: { _id: '$customer.region', revenue: { $sum: '$total' } } }
]);

// Correlated sub-pipeline: each customer's orders over 100
db.customers.aggregate([
  {
    $lookup: {
      from: 'orders',
      let: { cid: '$_id' },
      pipeline: [
        { $match: { $expr: { $and: [{ $eq: ['$customerId', '$$cid'] }, { $gt: ['$total', 100] }] } } },
        { $project: { _id: 1 } }
      ],
      as: 'big'
    }
  },
  { $project: { big: '$big._id' } }
]);
// [ { _id: 'c1', big: [1, 2] }, { _id: 'c2', big: [3] }, { _id: 'c3', big: [] } ]
```

Since 5.0 you can combine both forms: `localField`/`foreignField` for the equality join plus a `pipeline` for extra filtering, which lets the server use an index on `foreignField` and keeps the pipeline simple.

```javascript
{ $lookup: {
    from: 'reviews', localField: '_id', foreignField: 'productId',
    pipeline: [{ $match: { rating: { $gte: 4 } } }, { $sort: { createdAt: -1 } }, { $limit: 3 }],
    as: 'topPositiveReviews'
} }
```

```mermaid
flowchart LR
    O["each order (input stream)"] --> Q["query customers where _id = order.customerId"]
    Q --> IX{"index on customers._id?"}
    IX -->|"yes (always for _id)"| F["IXSCAN, 1 key"]
    IX -->|"no index on foreignField"| CS["COLLSCAN per input document"]
    F --> A["append array 'customer'"]
    CS --> A
```

Cost model: `$lookup` runs one query against `from` for each input document (the server caches results for repeated keys in some cases, and 6.0+ can use a hash join for small foreign collections without an index). Always index `foreignField`, put `$match`/`$limit` **before** the `$lookup`, and if you join on every request, consider embedding or an extended reference instead (2.4).

### 3.6 `$facet`, `$bucket` and Faceted Search

`$facet` runs several sub-pipelines over the same input and returns one document with one array per facet:

```javascript
db.orders.aggregate([
  { $match: { status: 'COMPLETED' } },
  {
    $facet: {
      total: [{ $count: 'n' }],
      page: [{ $sort: { at: -1 } }, { $limit: 2 }, { $project: { _id: 1 } }],
      priceBands: [
        { $bucket: { groupBy: '$total', boundaries: [0, 100, 250, 1000], default: 'other', output: { n: { $sum: 1 } } } }
      ]
    }
  }
]);
// { total: [{ n: 4 }], page: [{ _id: 5 }, { _id: 3 }],
//   priceBands: [{ _id: 0, n: 1 }, { _id: 100, n: 2 }, { _id: 250, n: 1 }] }
```

The starter's `GET /api/users/faceted` uses the same shape for "page of results plus total count plus per-department stats" in one round trip.

Limits that bite: sub-pipelines inside `$facet` cannot use indexes (they receive documents already fetched by the stages before `$facet`), so the preceding `$match` must be selective; the whole output is one document capped at 16 MiB; `$bucket` boundaries must be sorted and of one type, and values outside them need `default` or the stage fails. `$bucketAuto` picks boundaries for a requested number of buckets.

### 3.7 Window Functions with `$setWindowFields`

Window functions compute values over a range of neighbouring documents without collapsing them like `$group` does.

```javascript
db.orders.aggregate([
  { $match: { customerId: 'c1' } },
  {
    $setWindowFields: {
      partitionBy: '$customerId',
      sortBy: { at: 1 },
      output: {
        runningTotal: { $sum: '$total', window: { documents: ['unbounded', 'current'] } },
        movingAvg3: { $avg: '$total', window: { documents: [-2, 0] } },
        rank: { $rank: {} }
      }
    }
  }
]);
// runningTotal: 120, 320
```

| Window | Meaning |
| --- | --- |
| `documents: ['unbounded', 'current']` | From the first document of the partition to this one |
| `documents: [-2, 0]` | The two previous documents and this one |
| `range: [-7, 0], unit: 'day'` | Documents whose `sortBy` date is within the last 7 days |
| no window | The whole partition (for `$rank`, `$denseRank`, `$documentNumber`, `$shift`) |

### 3.8 Writing Results: `$out` vs `$merge`

```javascript
const monthly = [
  { $match: { status: 'COMPLETED' } },
  { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$at' } }, revenue: { $sum: '$total' } } },
  { $merge: { into: 'monthly_revenue', on: '_id', whenMatched: 'replace', whenNotMatched: 'insert' } }
];
db.orders.aggregate(monthly);
db.orders.aggregate(monthly);   // safe to rerun: same two documents
```

| | `$out` | `$merge` |
| --- | --- | --- |
| Target | Replaces the whole collection (atomically swaps in a temp collection) | Inserts, replaces, merges or keeps per document |
| Existing data | Dropped | Kept unless matched |
| Indexes on target | Preserved from the old collection | Preserved |
| Sharded target | Not supported | Supported |
| Other database | Yes (4.4+) | Yes |
| `on` field | n/a | Must be backed by a unique index on the target (`_id` by default) |
| Typical use | Full nightly rebuild of a small table | Incremental materialised views |

`whenMatched` accepts `replace`, `keepExisting`, `merge` (field-level merge), `fail`, or a pipeline that combines the existing document with `$$new`. With `whenMatched: [{ $set: { revenue: { $add: ['$revenue', '$$new.revenue'] } } }]` you can fold each day's delta into a running total.

### 3.9 Pipeline Optimisation

The server rewrites pipelines before running them. You can see the result with `explain()`:

| Optimisation | Before | After |
| --- | --- | --- |
| `$match` moves before `$project`/`$set` when it does not use computed fields | `[$set, $match]` | `[$match, $set]` |
| `$sort` + `$limit` coalescence | sort everything, keep 10 | top-10 heap, constant memory |
| `$lookup` + `$unwind` coalescence | build array, then split it | stream joined documents directly |
| Leading `$match` and `$sort` pushed into the query layer | scan, then filter | index scan |
| Adjacent `$match` stages combined | two filters | one `$and` filter |
| Dependency analysis | fetch whole documents | fetch only fields the pipeline uses |

What the optimiser cannot do for you:

1. Put the most selective `$match` first, on indexed fields, before `$unwind`, `$lookup` or `$group`.
2. Project away large fields early when later stages are blocking: less data per document held in memory.
3. Avoid `$unwind` followed by `$group` on the same `_id` just to filter an array: use `$filter`.
4. Read `explain` for `$group` stages reporting `usedDisk: true` or `spills`: the pipeline needs a better index or less data.

```javascript
db.orders.explain('executionStats').aggregate([
  { $match: { status: 'COMPLETED', at: { $gte: ISODate('2026-01-01') } } },
  { $sort: { at: -1 } },
  { $limit: 20 }
]);
```

### 3.10 B-Tree Indexes and How a Query Uses Them

Every collection has a unique index on `_id`. Secondary indexes are B-trees (WiredTiger stores them as separate files) whose keys are the indexed values in order, each pointing to a record id. Without a usable index, a query is a `COLLSCAN`: every document is read into the cache and tested.

```mermaid
flowchart TD
    R["root: keys split at Engineering"] --> I1["internal: Data .. DevOps"]
    R --> I2["internal: Engineering .. Engineering"]
    R --> I3["internal: Sales .. Support"]
    I2 --> L1["leaf: (Engineering, 199k, 31) -> rid 4410"]
    I2 --> L2["leaf: (Engineering, 198k, 47) -> rid 15"]
    I2 --> L3["leaf: (Engineering, 197k, 22) -> rid 871"]
    L1 --> D["FETCH document by record id"]
```

The planner enumerates candidate plans (one per usable index plus combinations), races them for a short trial on the first results, keeps the winner, and caches it in the **plan cache** keyed by the query shape. A cached plan is reused until its performance degrades past a threshold or the collection's indexes change. `explain('allPlansExecution')` shows the trial.

| `explain` field | Healthy value | Red flag |
| --- | --- | --- |
| Winning plan stages | `IXSCAN` → `FETCH`, or `IXSCAN` → `PROJECTION_COVERED` | `COLLSCAN`, `SORT` on large inputs |
| `nReturned` | What you asked for | |
| `totalKeysExamined` | Close to `nReturned` | Much larger: index range too wide |
| `totalDocsExamined` | Close to `nReturned`, or 0 for covered | Much larger: filter on non-indexed fields |
| `executionTimeMillis` | Within your latency budget | |
| `rejectedPlans` | Few | Many similar indexes: the planner wastes time racing them |

On 7.0+ eligible queries run in the slot-based execution engine and `explain` wraps the familiar tree in `winningPlan.queryPlan`, with the engine-level plan under `slotBasedPlan`. The `planStages()` helper in `examples/mongosh/lib/assert.js` walks the whole tree so it works with either engine.

### 3.11 Compound Indexes and the ESR Rule

A compound index sorts by its first field, then the second within ties, and so on. A query can use a prefix of it. The order of fields decides how much of the index a query can use, and the ESR rule gives the order for queries that mix equality, sort and range:

1. **Equality** fields first: they narrow the scan to one contiguous slice.
2. **Sort** fields next: inside that slice, keys are already in the requested order, so no `SORT` stage.
3. **Range** fields last (`$gt`, `$lt`, `$ne`, `$regex`, and `$in` when there is also a sort): they are checked while walking keys in sort order.

From [`examples/mongosh/08-indexes.js`](examples/mongosh/08-indexes.js), on 5,000 synthetic employees with the query `find({ dept: 'Engineering', age: { $gte: 30 } }).sort({ salary: -1 })`:

```javascript
// No index
let plan = db.people.find(filter).sort(sort).explain('executionStats');
planStages(plan);                              // [ 'SORT', 'COLLSCAN' ]
plan.executionStats.totalDocsExamined;         // 5000

// E-R-S: { dept: 1, age: 1, salary: -1 }
db.people.createIndex({ dept: 1, age: 1, salary: -1 }, { name: 'e_r_s' });
plan = db.people.find(filter).sort(sort).hint('e_r_s').explain('executionStats');
planStages(plan);                              // [ 'FETCH', 'SORT', 'IXSCAN' ]: still sorts in memory

// E-S-R: { dept: 1, salary: -1, age: 1 }
db.people.createIndex({ dept: 1, salary: -1, age: 1 }, { name: 'e_s_r' });
plan = db.people.find(filter).sort(sort).hint('e_s_r').explain('executionStats');
planStages(plan);                              // [ 'FETCH', 'IXSCAN' ]: no SORT
plan.executionStats.totalDocsExamined === plan.executionStats.nReturned;   // true
```

| Index | Pattern | What the plan does |
| --- | --- | --- |
| `{ age: 1, salary: -1, dept: 1 }` | R-S-E | Scans every age ≥ 30 across all departments; the range breaks salary order; in-memory `SORT`. |
| `{ dept: 1, age: 1, salary: -1 }` | E-R-S | Jumps to Engineering, scans ages ≥ 30, but salaries are only ordered within each age: `SORT` remains. |
| `{ dept: 1, salary: -1, age: 1 }` | E-S-R | Jumps to Engineering, walks salaries in descending order, checks `age` from the index key: no `SORT`, no wasted fetches. |

E-S-R may examine more index keys than E-R-S (it walks every Engineering salary and discards young employees), but it never sorts and it can stop after `limit(n)` results. With a `limit`, that difference decides whether the query takes 2 ms or 200 ms. Measure both with `explain` when the range is very selective.

Index direction matters only for compound sorts with mixed directions: `{ a: 1, b: -1 }` serves `sort({ a: 1, b: -1 })` and its exact reverse `sort({ a: -1, b: 1 })`, but not `sort({ a: 1, b: 1 })`.

```mermaid
flowchart LR
    Q["filter dept = E, age >= 30, sort salary desc"] --> ESR["{dept, salary, age}"]
    Q --> ERS["{dept, age, salary}"]
    ESR --> A1["keys in salary order"]
    A1 --> B1["filter age from key, stream results"]
    ERS --> A2["keys grouped by age"]
    A2 --> B2["fetch, then SORT all matches in memory"]
```

### 3.12 Reading `explain()` Output

```javascript
db.people.find({ dept: 'Engineering', age: { $gte: 30 } })
  .sort({ salary: -1 })
  .limit(20)
  .explain('executionStats');
```

Abridged output for the E-S-R index:

```text
queryPlanner.winningPlan:
  LIMIT (limitAmount 20)
    FETCH
      IXSCAN  indexName: e_s_r
              keyPattern: { dept: 1, salary: -1, age: 1 }
              indexBounds: dept: ["Engineering", "Engineering"]
                           salary: [MaxKey, MinKey]
                           age: [30, inf]
executionStats:
  nReturned: 20
  totalKeysExamined: 20
  totalDocsExamined: 20
  executionTimeMillis: 0
```

Read it bottom-up. `indexBounds` shows how much of each key the scan covers: a point interval on `dept`, the full range of `salary` (walked in order), and a range on `age` evaluated per key. Twenty keys examined for twenty documents returned is the ideal: the scan stopped as soon as the `LIMIT` was satisfied, and every examined key passed the `age` check. The three verbosity levels are `queryPlanner` (plan only, nothing executed), `executionStats` (runs the winning plan) and `allPlansExecution` (also reports the trial runs of rejected plans).

For aggregations, `db.coll.explain('executionStats').aggregate([...])` shows each stage with `nReturned` and `executionTimeMillisEstimate`, and whether the leading stages were absorbed into the query layer (`$cursor` stage).

### 3.13 Covered Queries

A query is covered when the filter, the sort and the projection use only fields in one index, so the server answers from index keys without fetching documents:

```javascript
db.people.find(
  { dept: 'Engineering', age: { $gte: 30 } },
  { _id: 0, dept: 1, salary: 1, age: 1 }
).sort({ salary: -1 }).hint('e_s_r').explain('executionStats');
// totalDocsExamined: 0, no FETCH stage
```

Conditions: every projected field is in the index; `_id` is excluded unless it is part of the index; no projected field is an array (multikey indexes cannot cover queries on the array field); and the filter does not test for `null`/missing on an indexed field in a way the index cannot answer. Covered queries matter most when documents are large or not in the cache.

### 3.14 Specialised Index Types

| Type | Create | Use for | Caveat |
| --- | --- | --- | --- |
| Multikey | `{ tags: 1 }` on an array field | Querying array elements | Automatic when a value is an array. A compound index may contain at most one array field per document. |
| Unique | `{ email: 1 }, { unique: true }` | Natural keys | Missing values count as `null` (2.10). |
| Partial | `{ email: 1 }, { partialFilterExpression: { active: true } }` | Indexing a subset | Used only when the query filter implies the partial filter. |
| Sparse | `{ phone: 1 }, { sparse: true }` | Skip documents without the field | Superseded by partial indexes; a sparse index is not used for sorts that would miss documents. |
| TTL | `{ createdAt: 1 }, { expireAfterSeconds: 3600 }` | Sessions, tokens, temporary data | Single date field (or array of dates); the TTL monitor runs every 60 s, so deletion is late, not exact. |
| Text | `{ title: 'text', body: 'text' }` | Basic keyword search with stemming | One per collection, no fuzzy matching. Atlas Search / MongoDB Search (M5) for real search. |
| 2dsphere | `{ location: '2dsphere' }` | GeoJSON points and shapes, `$near`, `$geoWithin` | Coordinates are `[longitude, latitude]`. |
| Hashed | `{ userId: 'hashed' }` | Hashed shard keys, equality only | No range queries. |
| Wildcard | `{ 'attrs.$**': 1 }` | Arbitrary keys in a sub-document | One field per query; compound wildcard indexes since 7.0. |
| Clustered collection | `createCollection('c', { clusteredIndex: { key: { _id: 1 }, unique: true } })` | Documents stored in `_id` order | Fast range scans on `_id`; chosen at creation. |

From the example script:

```javascript
db.people.createIndex({ tags: 1 });
db.people.find({ tags: 'mongodb' }).explain('executionStats');
// IXSCAN with isMultiKey: true, nReturned: 1667

db.people.createIndex({ email: 1 }, { name: 'email_active', partialFilterExpression: { active: true } });
db.people.find({ email: 'user1@corp.test', active: true });   // uses email_active
db.people.find({ email: 'user1@corp.test' });                 // cannot: might need inactive users

db.sessions.createIndex({ createdAt: 1 }, { expireAfterSeconds: 3600 });
```

```javascript
// Geospatial: places within 2 km of a point, nearest first
db.places.createIndex({ location: '2dsphere' });
db.places.find({
  location: { $near: { $geometry: { type: 'Point', coordinates: [-97.7431, 30.2672] }, $maxDistance: 2000 } }
});
```

### 3.15 Index Builds, Size and Maintenance

| Task | Command | Note |
| --- | --- | --- |
| List indexes | `db.c.getIndexes()` | Includes options such as `partialFilterExpression`. |
| Size per index | `db.c.stats().indexSizes` | Indexes compete with data for the WiredTiger cache. |
| Usage since restart | `db.c.aggregate([{ $indexStats: {} }])` | `accesses.ops` near 0 over weeks: candidate for removal. |
| Hide before dropping | `db.c.hideIndex('name')` / `unhideIndex` | The planner ignores a hidden index but it stays maintained, so un-hiding is instant. |
| Drop | `db.c.dropIndex('name')` | Writes get cheaper immediately. |
| Build | `db.c.createIndex(spec, opts)` | Since 4.2, builds hold an exclusive lock only briefly at start and end; on a replica set all data-bearing members build together. |
| Watch progress | `db.currentOp({ 'command.createIndexes': { $exists: true } })` | Shows the phase and keys processed. |

Every index makes each insert and each update of an indexed field more expensive, and uses cache memory. A collection can have at most 64 indexes; a well-designed one usually has fewer than ten. Remove indexes that are prefixes of other indexes (`{ a: 1 }` is redundant next to `{ a: 1, b: 1 }` unless it must be unique), and confirm with `$indexStats` and a hidden period before dropping.

In the example script the partial index on 90 % of documents is smaller than the full index on the same field, and `$indexStats` lists every index with its access counter.

### 3.16 The Starter's ESR Analyzer and Aggregation Sandbox

`POST /api/index-analyzer` (`src/controllers/indexAnalyzerController.ts`) applies the ESR rule mechanically: it classifies each filter field as equality or range, takes the sort fields, and emits an index in E, S, R order.

```bash
curl -s localhost:8080/api/index-analyzer -H 'content-type: application/json' \
  -d '{"filter":{"department":"Engineering","age":{"$gte":25}},"sort":{"salary":-1}}'
# "recommendedIndex": { "department": 1, "salary": -1, "age": 1 }
```

The test `should recommend compound index following Equality, Sort, Range order` pins the output. It treats `$in` as a range, which is correct when the query also sorts (an `$in` with a sort needs a merge of several sorted streams or a `SORT`), and conservative otherwise: with no sort, `$in` behaves like equality and could go first. Extending the analyzer to make that distinction is the stretch goal of the first example project.

`POST /api/aggregate` runs a client-supplied pipeline against `users`. A public endpoint like this is dangerous, so the controller refuses `$out`, `$merge` (they write data) and `$function`, `$accumulator`, `$where` (server-side JavaScript, deprecated since 8.0) anywhere in the pipeline, appends a `$limit: 1000`, and sets `maxTimeMS: 2000`:

```typescript
const forbidden = findForbiddenPipelineKey(pipeline);
if (forbidden) {
  res.status(400).json({ success: false, error: `${forbidden} is not allowed in the sandbox` });
  return;
}
// ...
const results = await UserModel.aggregate([...pipeline, { $limit: 1000 }]).option({ maxTimeMS: 2000 });
```

`$lookup` is still allowed, so a production version should also restrict `from` to an allow-list and run under a database user with read-only rights on one database (Stage 5).

### 3.17 Pitfalls

| Pitfall | Symptom | Fix |
| --- | --- | --- |
| `$match` after `$unwind`/`$lookup`/`$group` | Pipeline examines every document; slow even with indexes | Move filters to the first stage; filter on source fields. |
| `$lookup` without an index on `foreignField` | Time grows with input × foreign collection size | Index `foreignField`; `$match`/`$limit` before the join. |
| `$push` of every document in `$group` | `BSONObjectTooLarge` / "exceeds maximum document size" | `$topN`/`$firstN`, or count instead of collecting. |
| `$facet` over a large unfiltered input | Slow; sub-pipelines cannot use indexes | Selective `$match` and indexed `$sort` before `$facet`. |
| Spilling blocking stages | `usedDisk: true` in explain, queries slow down under load | Better index, earlier `$match`, `$sort`+`$limit`. |
| Index in E-R-S order | `SORT` stage in the plan; latency grows with matches | Reorder to E-S-R. |
| Unanchored or case-insensitive regex | `totalKeysExamined` equals index size | Anchored prefix on a normalised (lowercased) field, or a search index. |
| Partial index not used | `COLLSCAN` although the index exists | Include the partial filter condition in the query. |
| Two arrays in one compound index | `cannot index parallel arrays` | Index them separately or restructure. |
| TTL expected to be exact | Expired sessions still readable for up to a minute (or longer under load) | Also filter `expiresAt > now` in reads. |
| Too many similar indexes | Write latency up, `rejectedPlans` long, cache pressure | Remove prefixes and unused indexes (`$indexStats`, hide first). |
| Public pipelines | `$out`/`$merge` overwrite collections; `$where` runs JS | Guard stages (3.16), `maxTimeMS`, read-only user. |

### 3.18 Best Practices

- Start every pipeline with a selective, indexed `$match` and, where possible, an indexed `$sort`: they run as part of the index scan.
- Design compound indexes from real queries with ESR, then confirm with `explain('executionStats')`: intuition is wrong often enough to check.
- Aim for `totalKeysExamined ≈ totalDocsExamined ≈ nReturned`: it is the single best indicator of index fit.
- Add `_id` (or another unique field) to the end of sort indexes used for pagination: ties stay deterministic.
- Prefer array expressions over `$unwind` when the result is per document: no document explosion, no blocking.
- Materialise heavy reports with `$merge` on a schedule instead of running them per request: reads become simple `find`s.
- Hide an index for a full business cycle before dropping it: un-hiding is instant, rebuilding is not.
- Cap every client-reachable query with `maxTimeMS` and a `$limit`: one bad request should not take the server down.

### 3.19 Hands-on Exercise

Add a "top customers this quarter" endpoint backed by an index you justify with `explain`.

1. In `examples/mongosh/07-aggregation.js` (or a new `10-top-customers.js`), write a pipeline over `orders` that returns, for completed orders in Q1 2026, each customer's name, revenue and order count, top 2 by revenue. Use `$match`, `$group`, `$sort`, `$limit` and a `$lookup` placed *after* the `$limit` so it runs twice, not once per order.
2. Create the index that lets the `$match` use an `IXSCAN` and assert it with `planStages(db.orders.explain().aggregate(pipeline))`.
3. Add `GET /api/users/top-tags?limit=N` to the starter: return the N most common tags with counts using `$unwind` and `$group`, and a test in `test/live.test.ts`.

Expected output: `[ { name: 'Globex', revenue: 450, orders: 1 }, { name: 'Acme', revenue: 320, orders: 2 } ]`, an `ok` line confirming `IXSCAN`, and a passing live test whose first result is `{ _id: 'mongodb', n: 3 }`. The `runs a real aggregation pipeline` test already contains the tag pipeline you need for step 3.

[Back to top ⤴️](#-table-of-contents)

---

## 4. Stage 4: WiredTiger, Transactions & Consistency

This stage explains what happens to a write after the driver sends it: how WiredTiger caches, journals and checkpoints it, which guarantees each write concern and read concern buys, and when you need a multi-document transaction. Prerequisites: Stages 1-3, and a replica set for the transaction examples (a single-node replica set is enough). Afterwards you can choose durability settings per operation and write transactions that survive failover.

```mermaid
flowchart LR
    W["insertOne, w: majority"] --> C["WiredTiger cache: new version of the page in memory"]
    C --> J["journal record (group commit every 100 ms, or at once when j: true)"]
    C --> O["oplog entry on the primary"]
    O --> R["secondaries fetch and apply"]
    R --> Ack["majority acknowledged, reply to client"]
    C -->|"every 60 s"| CP["checkpoint: consistent snapshot to data files"]
```

### 4.1 The WiredTiger Storage Engine

WiredTiger has been the default engine since MongoDB 3.2. Each collection and each index is a separate B-tree file. On disk, pages are compressed (snappy by default for collections, prefix compression for indexes; zstd and zlib are options). In memory, the cache holds uncompressed pages, and WiredTiger uses multi-version concurrency control: a writer creates a new version of the document instead of locking readers out, and each reader sees a consistent snapshot. Conflicts are detected per document, so two clients updating different documents in the same collection never block each other.

| Concept | What it means for you |
| --- | --- |
| Document-level concurrency | Writes to different documents run in parallel; two writes to the same document serialise, and the loser of a conflict retries internally (outside transactions) or gets a `WriteConflict` (inside one). |
| Snapshots | A query sees data as of one point in time per yield period; long queries yield and may see later changes between yields unless they use `readConcern: 'snapshot'`. |
| Compression | Disk size is often 3-5x smaller than the cache size of the same data. Size the cache for the working set uncompressed. |
| Separate files per collection and index | Dropping a collection or index frees disk immediately. |

### 4.2 Cache Sizing and Eviction

The default cache is the larger of **50 % of (RAM − 1 GB)** and **256 MB**. The rest of the memory goes to the filesystem cache (which holds compressed pages), connections (about 1 MB each), and query execution such as sorts.

Eviction threads keep the cache within thresholds:

| Threshold (default) | When crossed |
| --- | --- |
| Cache used > 80 % (`eviction_target`) | Background eviction threads start evicting clean pages and writing dirty ones. |
| Dirty data > 5 % (`eviction_dirty_target`) | Background threads start writing dirty pages. |
| Cache used > 95 % (`eviction_trigger`) | Application threads are made to help evict before doing their own work: latency jumps. |
| Dirty data > 20 % (`eviction_dirty_trigger`) | Same: application threads stall on eviction. |

```javascript
// Is the cache under pressure?
const c = db.serverStatus().wiredTiger.cache;
const used = c['bytes currently in the cache'] / c['maximum bytes configured'];
const dirty = c['tracked dirty bytes in the cache'] / c['maximum bytes configured'];
print(`used ${(used * 100).toFixed(1)}%  dirty ${(dirty * 100).toFixed(1)}%`);
print(`app threads evicting: ${c['application threads page read from disk to cache count']}`);
```

M1 goes through the eviction algorithm and how to read these counters during an incident.

### 4.3 Checkpoints and the Journal

- **Checkpoint**: every 60 seconds WiredTiger writes a consistent snapshot of all data to the data files. After a crash, the server starts from the last checkpoint.
- **Journal**: a write-ahead log of changes since the last checkpoint. Records are flushed to disk in groups every 100 ms (`storage.journal.commitIntervalMs`), or immediately when a write asks for `j: true`. Recovery replays the journal on top of the last checkpoint.

A write acknowledged with `w: 1, j: false` can therefore be lost if the server crashes within that 100 ms window. With `w: 'majority'` the default `writeConcernMajorityJournalDefault: true` makes each member in the majority journal the write before it counts.

```mermaid
sequenceDiagram
    participant Client
    participant Cache as WiredTiger cache
    participant J as Journal file
    participant D as Data files
    Client->>Cache: update (w: 1, j: true)
    Cache->>J: append and fsync journal record
    J-->>Client: acknowledged
    Note over Cache,D: up to 60 s later
    Cache->>D: checkpoint writes dirty pages
    Note over J: journal before the checkpoint can be discarded
```

### 4.4 Atomicity Without Transactions

Every single-document write is atomic and isolated, however many fields, array elements and subdocuments it touches. `updateMany` is atomic per document, not for the whole set: a concurrent reader can see some documents updated and others not, and if the operation fails half-way, the updated documents stay updated.

Patterns that avoid transactions:

```javascript
// Conditional update: decrement stock only if enough is left (no read-check-write race)
db.inventory.updateOne({ sku: 'KB', stock: { $gte: 2 } }, { $inc: { stock: -2 } });   // matchedCount 0 = sold out

// Optimistic concurrency with a version field
const doc = db.carts.findOne({ _id: cartId });
const res = db.carts.updateOne(
  { _id: cartId, version: doc.version },
  { $set: { items: newItems }, $inc: { version: 1 } }
);
if (res.matchedCount === 0) { /* someone else changed it: reload and retry */ }
```

Combined with embedding (2.2), these cover most consistency needs.

### 4.5 Write Concern

| Setting | Acknowledged when | Survives |
| --- | --- | --- |
| `w: 0` | Never (fire and forget) | Nothing guaranteed; errors are not reported |
| `w: 1` | The primary applied it in memory | Client errors only; lost if the primary fails before replicating |
| `w: 1, j: true` | The primary journaled it | Primary crash and restart; not a failover |
| `w: 'majority'` (default since 5.0) | A majority of voting members applied and journaled it | Failover: a majority-committed write is never rolled back |
| `w: <n>` or a tag set | n members, or members matching tags | Custom placement, e.g. one per data centre |
| `wtimeout: 5000` | Return an error after 5 s waiting | The write is **not** undone; it may still replicate |

```javascript
db.orders.insertOne(order, { writeConcern: { w: 'majority', wtimeout: 5000 } });
```

### 4.6 Read Concern and Read Preference

Read concern controls which version of the data a read may return; read preference controls which member answers.

| Read concern | Returns | Use |
| --- | --- | --- |
| `local` (default) | Latest data on the queried member, possibly not majority-committed | Most reads |
| `available` | Like `local`; on sharded clusters may return orphaned documents | Lowest latency on sharded secondaries |
| `majority` | Data acknowledged by a majority: never rolled back | Reads that drive decisions after failover |
| `linearizable` | Majority data, and confirms the primary is still primary before returning | Single-document reads that must reflect every prior acknowledged write; slow |
| `snapshot` | A consistent snapshot across documents (and shards) | Transactions; multi-document reports |

| Read preference | Reads go to | Staleness |
| --- | --- | --- |
| `primary` (default) | The primary only | None (with `majority`, also rollback-safe) |
| `primaryPreferred` | Primary; secondaries during an election | Stale only during failover |
| `secondary` | Secondaries only | Replication lag; use `maxStalenessSeconds` (≥ 90) to bound it |
| `secondaryPreferred` | Secondaries; primary if none available | Replication lag |
| `nearest` | Lowest-latency member regardless of role | Replication lag |

Causal consistency: in a session with `causalConsistency: true` (the default for explicit sessions), and with `majority` read and write concern, a client reads its own writes even from secondaries, because each operation carries the cluster time of the previous one.

```mermaid
flowchart TD
    Q{"Must the read reflect your own last write?"} -->|yes| P["primary, or a causally consistent session"]
    Q -->|no| S{"Can it be seconds stale?"}
    S -->|yes| Sec["secondaryPreferred with maxStalenessSeconds"]
    S -->|no| P
    P --> RC{"Must it survive failover rollback?"}
    RC -->|yes| Maj["readConcern majority"]
    RC -->|no| Loc["readConcern local"]
```

### 4.7 Multi-Document Transactions

Since 4.0 (replica sets) and 4.2 (sharded clusters), a transaction groups reads and writes across documents and collections with snapshot isolation: either every write commits or none does. Use the driver's `withTransaction` helper, which retries the whole callback on `TransientTransactionError` (write conflicts, failover) and retries the commit on `UnknownTransactionCommitResult`.

```typescript
import mongoose from 'mongoose';

// Move money between two accounts atomically.
export async function transfer(fromId: string, toId: string, amount: number): Promise<void> {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(
      async () => {
        const accounts = mongoose.connection.collection('accounts');
        const debit = await accounts.updateOne(
          { _id: fromId, balance: { $gte: amount } },
          { $inc: { balance: -amount } },
          { session }
        );
        if (debit.matchedCount === 0) {
          throw new Error('Insufficient funds or unknown account'); // aborts, no retry
        }
        const credit = await accounts.updateOne({ _id: toId }, { $inc: { balance: amount } }, { session });
        if (credit.matchedCount === 0) {
          throw new Error('Unknown destination account');
        }
        await mongoose.connection
          .collection('ledger')
          .insertOne({ fromId, toId, amount, at: new Date() }, { session });
      },
      { readConcern: { level: 'snapshot' }, writeConcern: { w: 'majority' } }
    );
  } finally {
    await session.endSession();
  }
}
```

| Line / API | Role | What happens at runtime |
| --- | --- | --- |
| `startSession()` | Logical session | Carries the transaction number and cluster time. |
| `withTransaction(fn, opts)` | Start, run, commit, retry | Calls `fn`; on a transient error it aborts and calls `fn` again; on an ambiguous commit it retries `commitTransaction`. |
| `{ session }` on every operation | Join the transaction | An operation without it runs outside the transaction. |
| `balance: { $gte: amount }` | Guard in the filter | Combined with snapshot isolation, no other transfer can spend the same money. |
| Throwing a non-transient error | Abort | `withTransaction` aborts and rethrows; nothing is written. |

Limits and costs: a transaction should finish in well under 60 seconds (`transactionLifetimeLimitSeconds`), it holds a snapshot that pins old versions in the cache while it runs, writes to the same document from two transactions conflict (one gets `WriteConflict` and retries), and on sharded clusters a transaction touching several shards uses two-phase commit coordinated by one shard. Prefer embedding plus single-document atomic updates; reach for a transaction when an invariant really spans documents (ledger and balances, inventory reservations across warehouses).

**Retryable writes** (on by default with `retryWrites=true`) are different: a single write is retried once after a network error or failover, and the server deduplicates it by transaction number so it applies exactly once.

### 4.8 Pitfalls

| Pitfall | Symptom | Fix |
| --- | --- | --- |
| Transactions on a standalone | `Transaction numbers are only allowed on a replica set member or mongos` (code 20) | Run a replica set, even single-node: `mongod --replSet rs0` then `rs.initiate()`. |
| Forgetting `{ session }` on one call | That write commits even when the transaction aborts | Pass the session to every operation in the callback. |
| Long transactions | `TransactionExceededLifetimeLimitSeconds`, cache pressure from pinned snapshots | Keep transactions small; batch large jobs outside them. |
| `w: 1` for important writes | Acknowledged writes vanish after a failover (written to `rollback/`) | `w: 'majority'` (the default since 5.0; do not lower it). |
| `wtimeout` treated as failure | Write reported failed but present later | Treat it as "unknown"; make the operation idempotent and check. |
| Reading from secondaries after writing | User does not see the change they just made | Primary reads, or causally consistent sessions with majority concerns. |
| Cache above 95 % | p99 latency spikes, `application threads page read` counters climb | Reduce working set (indexes, projections), add RAM, or shard. |

### 4.9 Best Practices

- Keep `w: 'majority'` for anything you cannot lose: it is the only level immune to rollback.
- Model for single-document atomicity first and use transactions for the few invariants that span documents.
- Always use `withTransaction` instead of hand-written start/commit loops: retry rules are subtle.
- Make writes idempotent (upserts with natural keys, unique indexes): retries and timeouts then cannot double-apply.
- Watch cache fill and dirty ratios as first-class metrics: eviction stalls look like random latency.
- Run a replica set in development too: transactions, change streams and read concerns need one.

### 4.10 Hands-on Exercise

Start a single-node replica set (`docker run -d --name rs -p 27018:27017 mongo:8 --replSet rs0`, then `docker exec rs mongosh --eval 'rs.initiate()'`). Implement `transfer()` above against it in a script, run 50 concurrent transfers between three accounts, and assert that the total balance never changes and that no balance goes negative. Expected output: the final balances sum to the starting total, and some attempts log a retried `TransientTransactionError`. Solution notes: the pattern is the `transfer` function in 4.7; concurrency comes from `Promise.all` over 50 calls.

[Back to top ⤴️](#-table-of-contents)

---

## 5. Stage 5: Drivers, Mongoose, Security & Backup

This stage covers the application side of MongoDB (connection pools, Mongoose models, middleware and joins) and the operational basics every deployment needs: authentication, authorisation, encryption and backups. Prerequisites: Stages 1-4. Afterwards you can configure a production client, lock down users and roles, and restore a database to a point in time.

```mermaid
flowchart LR
    App["Service"] -->|"TLS, SCRAM-SHA-256 or x.509"| Mongo["mongod / mongos"]
    Mongo --> RBAC["RBAC: user -> roles -> privileges on resources"]
    App --> CSFLE["Client-side encryption library"]
    CSFLE -->|"data keys"| KMS["KMS: AWS, Azure, GCP, KMIP"]
    Mongo --> Backup["mongodump, snapshots, continuous backup"]
```

### 5.1 Driver Connection Pools and Client Lifecycle

Create **one** `MongoClient` (or one Mongoose connection) per process and reuse it; it is thread-safe and owns the connection pool and server monitoring. Opening a client per request exhausts server connections and adds a TLS handshake to every call.

| Option | Default | Guidance |
| --- | --- | --- |
| `maxPoolSize` | 100 | Per process. Total connections = processes × pool size; keep well under the server's limit. |
| `minPoolSize` | 0 | Keep a few warm connections for latency-sensitive services. |
| `maxIdleTimeMS` | 0 (never) | Close idle connections behind load balancers that drop idle TCP. |
| `serverSelectionTimeoutMS` | 30000 | Lower (2-5 s) so failures surface quickly. |
| `socketTimeoutMS` | 0 | Prefer `maxTimeMS` on operations over socket timeouts. |
| `retryWrites` / `retryReads` | true | Leave on. |
| `appName` | none | Always set. |

The same configuration in three drivers:

```typescript
// Node.js
const client = new MongoClient(uri, { maxPoolSize: 20, serverSelectionTimeoutMS: 2000, appName: 'orders' });
```

```java
// Java (sync driver)
MongoClientSettings settings = MongoClientSettings.builder()
    .applyConnectionString(new ConnectionString(uri))
    .applyToConnectionPoolSettings(b -> b.maxSize(20))
    .applyToClusterSettings(b -> b.serverSelectionTimeout(2, TimeUnit.SECONDS))
    .applicationName("orders")
    .build();
MongoClient client = MongoClients.create(settings);
```

```go
// Go
client, err := mongo.Connect(options.Client().
    ApplyURI(uri).
    SetMaxPoolSize(20).
    SetServerSelectionTimeout(2 * time.Second).
    SetAppName("orders"))
```

### 5.2 Mongoose with TypeScript

Mongoose adds schemas, casting, validation, middleware and population on top of the Node.js driver. Inferring the TypeScript type from the schema keeps them from drifting:

```typescript
import mongoose, { Schema, InferSchemaType, Model } from 'mongoose';

const customerSchema = new Schema(
  {
    companyName: { type: String, required: true, trim: true },
    tier: { type: String, enum: ['Standard', 'Enterprise'], default: 'Standard' },
    annualSpend: { type: Number, default: 0, min: 0 },
    billingEmail: { type: String, required: true, lowercase: true, trim: true }
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

export type Customer = InferSchemaType<typeof customerSchema>;

// Document middleware: `this` is the document. No `next` argument needed.
customerSchema.pre('save', function () {
  if (this.annualSpend >= 100000 && this.tier !== 'Enterprise') {
    this.tier = 'Enterprise';
  }
});

customerSchema.virtual('isHighValue').get(function () {
  return this.annualSpend > 50000;
});

export const CustomerModel: Model<Customer> = mongoose.model<Customer>('Customer', customerSchema);
```

Queries return Mongoose documents (with change tracking and getters). For read-only paths, `.lean()` returns plain objects and is several times cheaper.

### 5.3 Middleware, `populate()` and When to Drop Down to the Driver

| Middleware type | Hooks | `this` refers to |
| --- | --- | --- |
| Document | `validate`, `save`, `deleteOne` (document) | The document |
| Query | `find`, `findOne`, `updateOne`, `findOneAndUpdate`, `deleteMany`… | The `Query` object |
| Aggregate | `aggregate` | The `Aggregate` object |
| Model | `insertMany`, `bulkWrite` | The model |

`save()` loads and validates the document, runs document middleware, and sends only the changed paths as `$set`. `findByIdAndUpdate()` sends one `findAndModify` command: document `pre('save')` hooks do not run, and validators run only with `runValidators: true`.

`populate()` is an application-side join: Mongoose runs a second query (`find({ _id: { $in: ids } })`) and stitches results in Node.js. One level is fine; nested populates over lists turn into many round trips. Use `$lookup` when the join must filter or sort on the joined data, and embedding when the join runs on every request.

### 5.4 Authentication and Authorisation

```javascript
// Enable auth: start mongod with --auth (or security.authorization: enabled), then create the first admin
db.getSiblingDB('admin').createUser({
  user: 'admin',
  pwd: passwordPrompt(),
  roles: [{ role: 'userAdminAnyDatabase', db: 'admin' }, { role: 'clusterMonitor', db: 'admin' }]
});

// A least-privilege application user
db.getSiblingDB('admin').createUser({
  user: 'shopApp',
  pwd: passwordPrompt(),
  roles: [{ role: 'readWrite', db: 'shop' }, { role: 'read', db: 'catalog' }]
});

// A custom role: insert and find on one collection only
db.getSiblingDB('shop').createRole({
  role: 'ordersWriter',
  privileges: [{ resource: { db: 'shop', collection: 'orders' }, actions: ['insert', 'find'] }],
  roles: []
});
```

| Mechanism | Edition | Use |
| --- | --- | --- |
| SCRAM-SHA-256 | All (default) | Username and password; the password never crosses the wire. |
| x.509 certificates | All | Service and cluster-member authentication with TLS client certificates. |
| LDAP, Kerberos | Enterprise | Corporate directories. |
| OIDC / workload identity | Enterprise and Atlas (7.0+) | Single sign-on and cloud workload identities. |

`passwordPrompt()` keeps the password out of shell history. Replica set members authenticate to each other with a keyfile or x.509.

### 5.5 Encryption In Transit, At Rest and In Use

| Layer | How | Protects against |
| --- | --- | --- |
| In transit | TLS 1.2+ (`net.tls.mode: requireTLS`) for clients and members | Network sniffing |
| At rest | Encrypted storage engine (Enterprise, Atlas) or encrypted volumes | Stolen disks and backups |
| In use: CSFLE (4.2+) | Driver encrypts chosen fields with data keys from a KMS before sending | DBAs, server memory dumps, logs: the server stores ciphertext |
| In use: Queryable Encryption (7.0 GA equality, 8.0 range) | Like CSFLE, but the server can answer equality and range queries on encrypted fields | Same, while keeping those fields queryable |

CSFLE deterministic encryption supports equality only and leaks frequency (equal plaintexts produce equal ciphertexts). Queryable Encryption uses randomised encryption with encrypted index structures, so it supports equality (and range since 8.0) without that leak, at the cost of extra storage and write overhead. Fields that need neither querying nor sorting should use random-mode CSFLE.

### 5.6 Backup and Restore

| Method | Consistency | Speed | Point-in-time |
| --- | --- | --- | --- |
| `mongodump` / `mongorestore` | With `--oplog` on a replica set: consistent to the end of the dump | Slow for large data; rebuilds indexes on restore | To the end of the dump only |
| Filesystem / volume snapshot | Consistent if journal and data are on the same volume (or `fsyncLock`) | Fast | No, unless combined with oplog replay |
| Atlas or Ops Manager continuous backup | Consistent | Fast restores | Yes, to any second within the window |

```bash
# Logical backup of one database, gzip, consistent for a replica set
mongodump --uri="$URI" --db=shop --gzip --archive=shop-$(date +%F).gz

# Restore into a different database name
mongorestore --uri="$URI" --gzip --archive=shop-2026-11-01.gz --nsFrom='shop.*' --nsTo='shop_restore.*'

# Whole deployment with an oplog slice for consistency, then replay on restore
mongodump --uri="$URI" --oplog --out=/backups/full
mongorestore --uri="$URI" --oplogReplay /backups/full
```

A backup you have not restored is a hope. Restore into a scratch environment on a schedule, check document counts and a few application queries, and record how long it took: that is your real recovery time.

### 5.7 Online Schema Migrations

```mermaid
stateDiagram-v2
    [*] --> Expand: deploy readers for v1 and v2, writers emit v2
    Expand --> Backfill: batch-migrate v1 documents
    Backfill --> Backfill: next _id range, throttled by replication lag
    Backfill --> Contract: no v1 documents left
    Contract --> [*]: remove v1 code, tighten validator
```

1. **Expand**: deploy code that reads both shapes and writes the new one (schema versioning, 2.4).
2. **Backfill**: migrate old documents in batches, by `_id` range, with `bulkWrite` and `ordered: false`, throttled so replication lag stays low.
3. **Contract**: once `countDocuments({ schemaVersion: { $lt: 2 } })` is 0, remove old-shape code and tighten the validator.

```javascript
// Backfill v1 -> v2 in batches of 1,000, resumable from the last _id
let lastId = MinKey();
for (;;) {
  const batch = db.contacts
    .find({ _id: { $gt: lastId }, schemaVersion: { $exists: false } }, { phone: 1 })
    .sort({ _id: 1 }).limit(1000).toArray();
  if (batch.length === 0) break;
  db.contacts.bulkWrite(batch.map((d) => ({
    updateOne: {
      filter: { _id: d._id, schemaVersion: { $exists: false } },
      update: { $set: { schemaVersion: 2, phones: [{ kind: 'main', number: d.phone }] }, $unset: { phone: '' } }
    }
  })), { ordered: false });
  lastId = batch[batch.length - 1]._id;
}
```

The filter repeats `schemaVersion: { $exists: false }` so a document updated by the application between the read and the write is not overwritten.

### 5.8 Pitfalls

| Pitfall | Symptom | Fix |
| --- | --- | --- |
| New client per request | `connection pool cleared`, server at its connection limit, high latency | One client per process. |
| Auth disabled or bound to 0.0.0.0 without TLS | Database found and wiped by internet scanners | `--auth`, TLS, private networking, firewall. |
| App connects as an admin user | Bugs or injections can drop databases | Least-privilege `readWrite` on its own database. |
| Wrong `authSource` | `Authentication failed` with correct password | `authSource=admin` (or wherever the user lives). |
| `populate` in loops | Hundreds of queries per request | `$lookup`, embedding, or a single `$in` query. |
| Backups never restored | Restore fails or takes days during an incident | Scheduled restore drills with timing. |
| Losing the CSFLE master key | Encrypted fields unreadable forever | KMS with key rotation and backup policies. |

### 5.9 Best Practices

- One long-lived client per process, with `appName`, a bounded pool and a short server selection timeout.
- `.lean()` for read-only Mongoose queries: plain objects are cheaper to create and serialise.
- Enable auth and TLS everywhere, including development and CI: configuration drift starts in "temporary" environments.
- Grant each service a custom or built-in role scoped to its own database.
- Encrypt sensitive fields client-side when operators or logs must not see them.
- Test restores, not backups: measure the time and the data you get back.
- Migrate with expand, backfill, contract: no downtime and no big-bang deploy.

### 5.10 Hands-on Exercise

Add a read-only reporting user and prove the sandbox is safe even without the code guard: create a user with `read` on `learn_mongodb` only, connect the starter with it, and show that a pipeline ending in `$merge` fails with `not authorized` (code 13) even if you temporarily disable `findForbiddenPipelineKey`. Then back up `learn_mongodb` with `mongodump --archive`, drop it, restore it into `learn_mongodb_restore`, and compare `countDocuments()` on both. Expected output: the `$merge` call fails with code 13; counts match. Solution: the `createUser` call in 5.4 and the commands in 5.6.

[Back to top ⤴️](#-table-of-contents)

---

## 6. Stage 6: Replication, Sharding & Observability

This stage covers how MongoDB stays available (replica sets), how it scales out (sharding), and how to see what a cluster is doing. Prerequisites: Stages 1-5. Afterwards you can design a replica set topology, choose a shard key and diagnose a slow cluster from its metrics.

```mermaid
flowchart TB
    App["Application drivers"] --> R1["mongos"]
    App --> R2["mongos"]
    R1 --> CFG["Config server replica set: chunk metadata"]
    R1 --> S1["Shard A: replica set (P + 2 S)"]
    R1 --> S2["Shard B: replica set (P + 2 S)"]
    R2 --> S1
    R2 --> S2
```

### 6.1 Replica Set Architecture

A replica set is a group of `mongod` processes holding the same data: one **primary** accepts writes, **secondaries** copy the primary's oplog and apply it. Drivers discover the topology and send writes to the primary automatically.

```javascript
rs.initiate({
  _id: 'rs0',
  members: [
    { _id: 0, host: 'db1:27017', priority: 2 },
    { _id: 1, host: 'db2:27017', priority: 1 },
    { _id: 2, host: 'db3:27017', priority: 1 }
  ]
});
rs.status().members.map((m) => [m.name, m.stateStr, m.optimeDate]);
rs.printSecondaryReplicationInfo();   // lag per secondary
```

| Member type | Holds data | Votes | Use |
| --- | --- | --- | --- |
| Primary / secondary | Yes | Yes | Normal members. Up to 50 members, at most 7 voting. |
| Priority 0 | Yes | Yes | Never becomes primary (e.g. a member in a remote DC). |
| Hidden | Yes | Yes or no | Invisible to clients: backups, analytics. |
| Delayed | Yes | No (should be) | Applies the oplog N seconds late: protection from bad deletes. |
| Arbiter | No | Yes | Avoid: with an arbiter in a P-S-A set, losing one data member makes `w: 'majority'` writes block. |

### 6.2 Elections and Failover

Members send heartbeats every 2 seconds. If a secondary does not hear from the primary within `electionTimeoutMillis` (10 s by default), it calls an election (protocol version 1, Raft-like). A candidate needs votes from a majority of voting members and an oplog at least as recent as theirs; higher priority members call elections sooner. Drivers detect the new primary and retryable writes and reads cover the gap, which is typically a few seconds.

```mermaid
sequenceDiagram
    participant P as Primary (db1)
    participant S1 as Secondary (db2)
    participant S2 as Secondary (db3)
    P--xS1: heartbeats stop (network partition)
    Note over S1: 10 s electionTimeoutMillis
    S1->>S2: requestVote (term 8, last optime)
    S2-->>S1: vote granted
    Note over S1: majority (2 of 3): becomes primary
    Note over P: cannot see a majority: steps down to secondary
```

A primary that cannot reach a majority steps down on its own, so two primaries cannot both accept majority-acknowledged writes. A minority partition can still accept `w: 1` writes briefly before stepping down; those are the writes that get rolled back.

### 6.3 The Oplog and Rollback

The oplog (`local.oplog.rs`) is a capped collection of idempotent operations: an `$inc` is recorded as the resulting `$set`, so applying an entry twice gives the same result. Its default size is 5 % of free disk (bounded between about 990 MB and 50 GB), and since 4.4 `minRetentionHours` keeps entries for at least a given time. The **oplog window** (time between the first and last entry) is how long a secondary can be offline and still catch up without a full initial sync.

```javascript
rs.printReplicationInfo();   // configured size, used size, window in hours
```

**Rollback**: if a primary accepted writes that did not reach a majority and then lost its role, those writes are undone when it rejoins as a secondary. The undone documents are written as BSON files under the `rollback/` directory of the data path for manual recovery. Majority-acknowledged writes are never rolled back.

### 6.4 Sharded Clusters

A sharded collection is split into **chunks** (contiguous shard-key ranges, 128 MB by default since 6.0) spread over shards. `mongos` routers hold a cached routing table from the config servers and send each operation to the shards that own the relevant ranges. The **balancer** moves chunks so data is evenly distributed by size.

```javascript
sh.enableSharding('shop');   // optional since 6.0: shardCollection implies it
db.orders.createIndex({ customerId: 1, placedAt: 1 });
sh.shardCollection('shop.orders', { customerId: 1, placedAt: 1 });
sh.status();
db.orders.getShardDistribution();
```

| Query | Routing |
| --- | --- |
| Filter contains the full shard key or a prefix of it | Targeted to one or a few shards |
| Filter without the shard key | Scatter-gather: every shard runs it, `mongos` merges |
| Sort on the shard key | Merge-sorted from shards |
| `insertOne` | Exactly one shard, from the document's shard key |

M2 covers chunk migration, the balancer, resharding and `moveCollection` in depth.

### 6.5 Choosing a Shard Key

| Property | Why | Bad example |
| --- | --- | --- |
| High cardinality | Ranges can be split finely | `country` (≈ 200 values): jumbo chunks that cannot be split |
| Even frequency | No single value dominates | `status`, where 90 % are `COMPLETED` |
| Non-monotonic for write-heavy collections | Inserts spread across shards | `_id: ObjectId` or `createdAt` with ranged sharding: every insert hits the last chunk |
| Matches the main queries | Most reads are targeted | `{ _id: 'hashed' }` when every query filters by `customerId` |

| Strategy | Distribution | Range queries | Use |
| --- | --- | --- | --- |
| Ranged `{ customerId: 1, placedAt: 1 }` | By value ranges | Targeted | Queries by customer, then time |
| Hashed `{ deviceId: 'hashed' }` | Uniform | Scatter-gather | Write-heavy keys that are monotonic or skewed |
| Compound with hashed prefix `{ tenant: 'hashed', at: 1 }` (4.4+) | Uniform over tenants | Targeted per tenant | Multi-tenant time-ordered data |
| Zones | Ranges pinned to shard groups | Targeted | Data residency (EU documents on EU shards) |

Since 4.4 you can `refineCollectionShardKey` by adding suffix fields, and since 5.0 `reshardCollection` changes the key online.

### 6.6 Multi-Region Topologies

A five-member replica set across three regions survives the loss of any one region:

| Region | Members | Priority | Role |
| --- | --- | --- | --- |
| A (primary region) | 2 | 2, 1 | Normal operation runs here |
| B (secondary region) | 2 | 0.5, 0.5 | Takes over if A is lost |
| C (tie-breaker) | 1 | 0 | Voting data member, never primary |

If region A fails, B and C hold 3 of 5 votes and elect a primary in B. Use a data-bearing tie-breaker rather than an arbiter so `w: 'majority'` keeps working. Write latency includes a cross-region round trip for majority acknowledgement; for global write locality, shard with zones instead.

### 6.7 Monitoring and Diagnostics

```javascript
db.serverStatus().connections;                         // current, available, totalCreated
db.serverStatus().opcounters;                          // inserts, queries, updates per second (diff two samples)
db.currentOp({ active: true, secs_running: { $gt: 5 } });   // long-running operations
db.killOp(opid);

db.setProfilingLevel(1, { slowms: 100 });              // record operations slower than 100 ms
db.system.profile.find().sort({ ts: -1 }).limit(5);
```

```bash
mongostat --uri="$URI" 5     # inserts, queries, dirty %, used %, connections every 5 s
mongotop --uri="$URI" 5      # time spent reading and writing per collection
```

| Signal | Healthy | Investigate when |
| --- | --- | --- |
| Replication lag | Seconds | Growing steadily, or near the oplog window |
| Cache used / dirty | < 80 % / < 5 % | Sustained above, or application-thread eviction |
| Queues (`globalLock.currentQueue`, ticket usage) | Near 0 | Rising with latency |
| `totalDocsExamined / nReturned` in slow logs | ≈ 1 | ≫ 1: missing index |
| Connections | Stable | Steady growth: a client leaking pools |

Slow operations also appear in the server log as `Slow query` entries with the plan summary (`planSummary: COLLSCAN` is the first thing to grep for).

### 6.8 Pitfalls

| Pitfall | Symptom | Fix |
| --- | --- | --- |
| Two data members plus an arbiter | Majority writes block when one data member is down | Three data-bearing members. |
| Oplog window shorter than maintenance | Secondary goes `RECOVERING` / "too stale to catch up", needs initial sync | Larger oplog or `minRetentionHours`. |
| Monotonic ranged shard key | One shard takes every insert; balancer constantly moving chunks | Hashed or compound shard key. |
| Queries without the shard key | Latency grows with shard count | Include the key in hot queries, or pick a key that matches them. |
| Low-cardinality shard key | Jumbo chunks the balancer cannot move | Refine the key with a high-cardinality suffix. |
| Reading from lagging secondaries | Users see old data | Bound staleness or read from the primary. |
| Profiler at level 2 in production | Extra write load on every operation | Level 1 with a sensible `slowms`, or slow query logs. |

### 6.9 Best Practices

- Three data-bearing members per replica set at minimum; no arbiters.
- Size the oplog for at least a day of writes, longer than your longest maintenance window.
- Pick the shard key from the hottest queries and the write pattern, before the collection is large.
- Shard when one replica set cannot hold the working set or the write rate, not earlier: sharding adds operational cost.
- Alert on replication lag, cache pressure, queue depth and connection count.
- Keep slow query logging on and review the top shapes weekly.

### 6.10 Hands-on Exercise

Create a three-member replica set with Docker Compose on one network (`--replSet rs0` for each, `rs.initiate()` with the three hosts). Run the starter against it with `MONGODB_URI=mongodb://m1,m2,m3/learn_mongodb?replicaSet=rs0`, start a loop of `POST /api/users` requests, and stop the primary container. Expected output: one or two requests are delayed by a few seconds, none fail (retryable writes), and `rs.status()` shows a new primary. Then restart the old primary and confirm it rejoins as a secondary with no rollback (all writes were `w: 'majority'`).

[Back to top ⤴️](#-table-of-contents)

---

## M1. Masterclass: WiredTiger Internals: MVCC, Eviction & Checkpoints

### M1.1 How It Works Internally

Each WiredTiger table (a collection or an index) is a B-tree. When a page is read from disk it is decompressed into the cache. An update does not overwrite the record in place: WiredTiger prepends the new value to an **update chain** attached to that key, stamped with a transaction id and a commit timestamp. Readers walk the chain until they find the newest version visible to their snapshot. When no active reader needs the old versions any more, reconciliation writes the page with the newest value and older versions that are still needed move to the **history store** (`WiredTigerHS.wt`, since 4.4).

```mermaid
flowchart TD
    K["key: order 42"] --> U3["v3 status=SHIPPED (ts 130)"]
    U3 --> U2["v2 status=PAID (ts 120)"]
    U2 --> U1["v1 on-disk image status=NEW (ts 100)"]
    R1["reader snapshot at ts 125"] -.->|"skips v3, reads v2"| U2
    R2["reader snapshot at ts 140"] -.->|"reads v3"| U3
    E["eviction / reconciliation"] -->|"writes newest version to page"| Disk["data file"]
    E -->|"older versions still needed"| HS["history store"]
```

Snapshot history is kept for `minSnapshotHistoryWindowInSeconds` (default 300 s) so that snapshot reads at a recent cluster time, and transactions, can find old versions. Long-running transactions and snapshot cursors pin history and grow the cache's dirty and update-chain footprint, which is why Stage 4 recommends keeping transactions short.

Eviction runs on dedicated threads that walk the tree, pick pages by how recently they were used, and either drop clean pages or reconcile dirty ones. When they cannot keep up (cache above 95 % or dirty above 20 %), application threads are drafted to evict before they continue: the moment latency becomes unpredictable. A checkpoint every 60 s writes all dirty data as a new consistent version of each file and then discards journal records older than it.

### M1.2 Worked Example: Reading Cache Health in mongosh

```javascript
// Save as cache-report.js and run: mongosh "$URI" cache-report.js
function sample() {
  const c = db.serverStatus().wiredTiger.cache;
  return {
    max: c['maximum bytes configured'],
    used: c['bytes currently in the cache'],
    dirty: c['tracked dirty bytes in the cache'],
    readIntoCache: c['pages read into cache'],
    appEvict: c['application threads page read from disk to cache count'] || 0
  };
}
const a = sample();
sleep(10000);
const b = sample();
const pct = (x) => ((x / b.max) * 100).toFixed(1) + '%';
print(`cache used ${pct(b.used)}, dirty ${pct(b.dirty)}`);
print(`pages read into cache: ${((b.readIntoCache - a.readIntoCache) / 10).toFixed(0)}/s`);
print(`application-thread reads: ${((b.appEvict - a.appEvict) / 10).toFixed(0)}/s`);
```

Interpretation: a steady high page-read rate with the cache near 80 % means the working set does not fit (add RAM, remove unused indexes, project less, or shard). A rising dirty percentage means writes outpace eviction (slower disks, huge updates, long transactions). Counter names change between releases; check `db.serverStatus().wiredTiger.cache` on your version before wiring alerts to them.

### M1.3 Trade-offs: Storage Configuration Options

| Option | Benefit | Cost |
| --- | --- | --- |
| Default cache (50 % of RAM − 1 GB) | Leaves memory for the filesystem cache, which holds compressed pages | None: the right choice for a dedicated host |
| Larger `cacheSizeGB` | More uncompressed working set in memory | Less filesystem cache; risk of the OOM killer in containers |
| zstd block compression | Smaller disk and filesystem-cache footprint | Slightly more CPU per page read |
| No compression | Least CPU | 3-5x more disk and I/O |
| In-memory engine (Enterprise) | Predictable latency, no disk I/O | Data lost on restart unless replicated to durable members |
| Containers with memory limits | Isolation | Set `cacheSizeGB` explicitly: older versions sized the cache from host RAM, not the cgroup limit |

### M1.4 Production Checklist

- [ ] Working set (hot data + indexes, uncompressed) fits in the cache with headroom below 80 %.
- [ ] Alerts on cache used > 90 %, dirty > 15 %, and on application-thread eviction counters.
- [ ] `cacheSizeGB` set explicitly in containers.
- [ ] Data and journal on the same fast volume (snapshots stay consistent).
- [ ] No transactions or snapshot cursors running for minutes.
- [ ] Unused indexes removed (`$indexStats`): each one consumes cache.

[Back to top ⤴️](#-table-of-contents)

---

## M2. Masterclass: Sharding Internals: Chunks, the Balancer & Resharding

### M2.1 How Chunk Migration Works

The config server replica set stores, for each sharded collection, the list of chunks (shard-key ranges) and the shard that owns each. Since 6.0 the balancer looks at the **data size** per shard rather than chunk counts, and migrates ranges from the largest to the smallest shard when the difference exceeds a multiple of the range size. A migration copies documents while the source keeps serving traffic, then catches up on writes, then commits with a short critical section.

```mermaid
sequenceDiagram
    participant B as Balancer (config primary)
    participant Src as Donor shard
    participant Dst as Recipient shard
    participant Cfg as Config servers
    B->>Src: moveRange [k1, k2) to Dst
    Src->>Dst: recipient clones documents in range
    Src->>Dst: transfer writes made during the clone
    Note over Src: critical section: writes to the range wait
    Src->>Cfg: commit new owner, bump collection version
    Src-->>B: done
    Note over Src: range deleter removes orphaned documents later
```

Routers learn about the new owner when a shard rejects a request carrying a stale version; they refresh their routing table and retry. Documents left on the donor until the range deleter runs are **orphans**; queries through `mongos` filter them out.

### M2.2 Worked Example: Analyse, Shard and Reshard

```javascript
// 7.0+: measure a candidate key before committing to it
db.adminCommand({
  analyzeShardKey: 'shop.orders',
  key: { customerId: 1, placedAt: 1 },
  keyCharacteristics: true,
  readWriteDistribution: false
});
// numDistinctValues, mostCommonValues, monotonicity.type ('not monotonic' is what you want)

db.orders.createIndex({ customerId: 1, placedAt: 1 });
sh.shardCollection('shop.orders', { customerId: 1, placedAt: 1 });

// Later: the key turned out to be wrong. Reshard online (5.0+).
db.adminCommand({ reshardCollection: 'shop.orders', key: { tenantId: 'hashed', placedAt: 1 } });
db.getSiblingDB('admin').aggregate([
  { $currentOp: { allUsers: true, localOps: false } },
  { $match: { type: 'op', 'originatingCommand.reshardCollection': 'shop.orders' } }
]);   // remainingOperationTimeEstimatedSecs

// 8.0: move an unsharded collection to a specific shard, or undo sharding
db.adminCommand({ moveCollection: 'shop.audit', toShard: 'shardB' });
db.adminCommand({ unshardCollection: 'shop.small_lookup', toShard: 'shardA' });
```

Resharding builds a full copy of the collection, distributed by the new key, applies ongoing writes from the oplog, and blocks writes for about two seconds at the end to switch over. It needs free disk for a second copy and adds write load for its duration.

### M2.3 Trade-offs: Ways to Change Distribution

| Approach | Online | Cost | When |
| --- | --- | --- | --- |
| `refineCollectionShardKey` (4.4+) | Yes | Metadata only | Add a suffix to fix jumbo chunks |
| `reshardCollection` (5.0+) | Yes, ~2 s write block | Full copy, extra disk and I/O | The key is wrong for reads or writes |
| Zones (`sh.addShardToZone`, `updateZoneKeyRange`) | Yes | Balancer migrations | Data residency, hot/cold tiers |
| `moveCollection` / `unshardCollection` (8.0) | Yes | Copy of one collection | Collections that never needed sharding |
| Dump and reload | No | Downtime | Pre-5.0 clusters |

### M2.4 Production Checklist

- [ ] Shard key chosen with `analyzeShardKey` on production-like data.
- [ ] Hot queries include the shard key; scatter-gather queries are known and rare.
- [ ] Balancer window set if migrations hurt peak traffic (`sh.setBalancerState`, active window settings).
- [ ] Disk headroom for resharding (a full extra copy).
- [ ] `mongos` close to the application; at least two per deployment.
- [ ] Config servers on dedicated, monitored hosts (or a config shard, 8.0+, for small clusters).

[Back to top ⤴️](#-table-of-contents)

---

## M3. Masterclass: Change Streams & Event-Driven Architecture

### M3.1 How Change Streams Work

A change stream is an aggregation that tails the oplog through the regular query layer. Each event carries an `_id` **resume token**; storing the token and passing it back as `resumeAfter` or `startAfter` continues exactly after that event, as long as it is still in the oplog window. Streams require a replica set or sharded cluster and only return majority-committed changes, so a consumer never sees an event that is later rolled back.

```mermaid
flowchart LR
    W["writes on orders"] --> OP["oplog (majority committed)"]
    OP --> CS["$changeStream with $match"]
    CS --> C1["consumer: search indexer"]
    CS --> C2["consumer: email service"]
    C1 --> T1["resume token stored after each batch"]
    C2 --> T2["resume token stored after each batch"]
```

### M3.2 Worked Example: A Resumable Consumer in Node.js

```typescript
import { MongoClient, ResumeToken } from 'mongodb';

const client = new MongoClient(process.env.MONGODB_URI!, { appName: 'order-events' });
const db = client.db('shop');
const checkpoints = db.collection<{ _id: string; token: ResumeToken }>('stream_checkpoints');

async function run(): Promise<void> {
  const saved = await checkpoints.findOne({ _id: 'orders-to-email' });
  const stream = db.collection('orders').watch(
    [{ $match: { operationType: { $in: ['insert', 'update'] }, 'fullDocument.status': 'PAID' } }],
    { fullDocument: 'updateLookup', ...(saved ? { resumeAfter: saved.token } : {}) }
  );

  for await (const event of stream) {
    if (!('fullDocument' in event) || !event.fullDocument) continue;
    await sendReceipt(event.fullDocument);            // must be idempotent: may re-run after a crash
    await checkpoints.updateOne(
      { _id: 'orders-to-email' },
      { $set: { token: event._id } },
      { upsert: true }
    );
  }
}

async function sendReceipt(order: unknown): Promise<void> {
  console.log('receipt for', order);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
```

Delivery is at least once: if the process dies after `sendReceipt` but before saving the token, the event is processed again. Make handlers idempotent (for example, record sent receipts under a unique key). `fullDocument: 'updateLookup'` reads the current document at processing time, not the version at the time of the change; for exact before and after versions, enable `changeStreamPreAndPostImages` on the collection (6.0+) and request `fullDocumentBeforeChange` / `fullDocument: 'whenAvailable'`.

### M3.3 Trade-offs: Ways to React to Changes

| Approach | Ordering | Delivery | Operational cost |
| --- | --- | --- | --- |
| Change streams | Per collection/cluster, in commit order | At least once with stored resume tokens | Low; limited by the oplog window |
| Transactional outbox + change stream on the outbox | Per aggregate | At least once, event written atomically with the state change | Low; one extra insert per transaction |
| Kafka connector (source) | Per partition | At least once into Kafka | Kafka cluster to run |
| Polling `updatedAt > last` | Approximate | Misses deletes and same-millisecond updates | Simple, but load grows with frequency |
| Application dual writes | None | Lost events on partial failure | Avoid |

### M3.4 Production Checklist

- [ ] Resume tokens persisted after processing, not before.
- [ ] Handlers idempotent.
- [ ] Oplog window comfortably longer than the worst consumer outage.
- [ ] `$match` in the stream pipeline so consumers receive only what they need.
- [ ] Alert on consumer lag (event cluster time vs now).
- [ ] Handle `ChangeStreamHistoryLost` by rebuilding the consumer's state from a snapshot.

[Back to top ⤴️](#-table-of-contents)

---

## M4. Masterclass: Time Series Collections

### M4.1 How Time Series Storage Works

A time series collection applies the bucket pattern (2.4) for you. You insert one document per measurement; the server groups measurements with the same `metaField` value and nearby `timeField` values into internal bucket documents in `system.buckets.<name>`, stored column by column and compressed. Queries against the collection are rewritten to unpack buckets. Since 8.0, many aggregations on time series run with block processing, operating on columns instead of unpacked documents.

```mermaid
flowchart LR
    I["insert { ts, sensor: 'T-1', c: 21.4 }"] --> B{"open bucket for sensor T-1 covering ts?"}
    B -->|yes| A["append to columns ts[], c[]"]
    B -->|no| N["open a new bucket"]
    A --> S["system.buckets.readings: control.min, control.max, compressed columns"]
    N --> S
    Q["find / aggregate on readings"] --> U["unpack buckets, using control.min/max to skip"]
    U --> S
```

### M4.2 Worked Example: Sensor Readings

```javascript
db.createCollection('readings', {
  timeseries: { timeField: 'ts', metaField: 'sensor', granularity: 'minutes' },
  expireAfterSeconds: 60 * 60 * 24 * 30          // keep 30 days
});

const docs = [];
for (let m = 0; m < 600; m++) {
  docs.push({ ts: new Date(Date.UTC(2026, 4, 1, 0, m)), sensor: { id: 'T-1', site: 'austin' }, c: 20 + (m % 9) });
}
db.readings.insertMany(docs);

db.readings.createIndex({ 'sensor.id': 1, ts: -1 });

// Hourly averages for one sensor
db.readings.aggregate([
  { $match: { 'sensor.id': 'T-1', ts: { $gte: ISODate('2026-05-01T00:00:00Z'), $lt: ISODate('2026-05-01T10:00:00Z') } } },
  { $group: { _id: { $dateTrunc: { date: '$ts', unit: 'hour' } }, avgC: { $avg: '$c' }, maxC: { $max: '$c' } } },
  { $sort: { _id: 1 } }
]);

db.getCollection('system.buckets.readings').countDocuments();   // 1: all 600 readings fit one bucket
```

The `metaField` should hold what identifies a series (device, site) and rarely changes; put measurements in top-level fields. Choose `granularity` (or `bucketMaxSpanSeconds` and `bucketRoundingSeconds`, 6.3+) close to the interval between measurements of one series.

### M4.3 Trade-offs: Time Series Options

| Option | Strength | Weakness |
| --- | --- | --- |
| Time series collection | Automatic bucketing and compression, TTL, works with the aggregation framework | Updates and deletes are restricted compared with normal collections; one `metaField` |
| Manual bucket pattern (2.4) | Full control of bucket shape, pre-aggregated fields | You write the bucketing logic and its edge cases |
| One document per reading in a normal collection | Simple | Index and storage overhead grows with every reading |
| A dedicated TSDB (Prometheus, InfluxDB, ClickHouse) | Specialised query languages and downsampling | Another system to run and keep consistent |

### M4.4 Production Checklist

- [ ] `metaField` identifies a series and has bounded cardinality per bucket window.
- [ ] Granularity matches the real measurement interval.
- [ ] Inserts batched (`insertMany`, unordered) and roughly in time order per series.
- [ ] Secondary index on metadata plus time for the main query.
- [ ] Retention via `expireAfterSeconds`, sized against disk.
- [ ] Downsampled summaries written with `$merge` for long-range dashboards.

[Back to top ⤴️](#-table-of-contents)

---

## M5. Masterclass: Full-Text Search & Vector Search

### M5.1 How Search Indexes Work

`$text` indexes (3.14) live inside `mongod` and support basic stemming and stop words. Full-text and vector search use a separate process, `mongot`, which builds Apache Lucene indexes from the collection's change stream and answers the `$search` and `$vectorSearch` aggregation stages. It is built into Atlas; for self-managed deployments, MongoDB Search and Vector Search became available as a preview with 8.2. Check the current documentation for its support status before planning production use.

```mermaid
flowchart LR
    W["writes"] --> M["mongod"]
    M -->|"change stream"| T["mongot: Lucene indexes"]
    Q["aggregate: $search or $vectorSearch"] --> M
    M -->|"search request"| T
    T -->|"matching _ids + scores"| M
    M --> R["fetch documents, run later stages"]
```

Search indexes are eventually consistent: a document becomes searchable shortly after it is written, not in the same transaction.

### M5.2 Worked Example: Keyword and Semantic Search on Products

```javascript
// Search index with autocomplete on the title
db.products.createSearchIndex('product_search', {
  mappings: {
    dynamic: false,
    fields: {
      title: [{ type: 'string' }, { type: 'autocomplete' }],
      description: { type: 'string' },
      brand: { type: 'token' }
    }
  }
});

// Vector index over 1536-dimension embeddings
db.products.createSearchIndex({
  name: 'product_vectors',
  type: 'vectorSearch',
  definition: {
    fields: [
      { type: 'vector', path: 'embedding', numDimensions: 1536, similarity: 'cosine' },
      { type: 'filter', path: 'brand' }
    ]
  }
});

// Fuzzy keyword search
db.products.aggregate([
  { $search: { index: 'product_search', text: { query: 'mechanicl keybord', path: ['title', 'description'], fuzzy: { maxEdits: 2 } } } },
  { $limit: 5 },
  { $project: { title: 1, score: { $meta: 'searchScore' } } }
]);

// Semantic search with a pre-filter; queryVector comes from your embedding model
db.products.aggregate([
  { $vectorSearch: { index: 'product_vectors', path: 'embedding', queryVector, numCandidates: 200, limit: 5, filter: { brand: 'Acme' } } },
  { $project: { title: 1, score: { $meta: 'vectorSearchScore' } } }
]);
```

`numCandidates` controls the approximate nearest-neighbour search breadth: higher values improve recall and cost more. A common hybrid approach runs both stages and merges the rankings (reciprocal rank fusion) in a following `$group`, or with the `$rankFusion` stage where your version supports it.

### M5.3 Trade-offs: Search Options

| Option | Strengths | Weaknesses |
| --- | --- | --- |
| `$text` index | Built in, transactional, no extra process | No fuzzy matching, weak relevance, one per collection |
| Anchored `$regex` on a normalised field | Simple prefix search with a normal index | Prefix only |
| `$search` (Lucene via `mongot`) | Fuzzy, autocomplete, facets, synonyms, relevance tuning | Eventually consistent, extra resources |
| `$vectorSearch` | Semantic similarity in the same database as the data | Embeddings to generate and store; approximate results |
| External Elasticsearch/OpenSearch | Mature search features, separate scaling | Sync pipeline, two systems to keep consistent |

### M5.4 Production Checklist

- [ ] Static mappings (`dynamic: false`) so index size is predictable.
- [ ] Search nodes or `mongot` sized separately from `mongod` memory.
- [ ] Application tolerates a short indexing delay after writes.
- [ ] Embedding model and dimension count versioned with the index.
- [ ] Recall measured on a labelled sample when tuning `numCandidates`.
- [ ] Filters declared in the vector index for every field used in `filter`.

[Back to top ⤴️](#-table-of-contents)

---

## M6. Masterclass: Flagship Blueprint: a Multi-Tenant Commerce Platform

### M6.1 Architecture

A store platform for many merchants: catalogue, carts, checkout, order history, search, events and metrics. Every technique in the guide has a place in it.

```mermaid
flowchart TB
    API["API service (one MongoClient per process)"] --> RS["Sharded cluster: shard key { tenantId: 'hashed', _id: 1 }"]
    RS --> P["products: variants embedded, 10 newest reviews (subset), rating counters (computed)"]
    RS --> O["orders: lines embedded, customer snapshot (extended reference)"]
    RS --> C["carts: TTL 7 days, version field for optimistic updates"]
    RS --> OB["outbox: written in the checkout transaction"]
    OB -->|"change stream"| W["workers: email, search sync, analytics"]
    RS --> TS["metrics: time series collection"]
    RS --> S["search and vector indexes on products"]
    W --> MV["$merge: daily_sales per tenant"]
```

### M6.2 Where Each Piece Comes From

| Concern | Decision | Section |
| --- | --- | --- |
| Product page in one read | Embed variants, subset of reviews, computed rating | 2.2, 2.4 |
| Order integrity | Lines embedded; customer snapshot; `Decimal128` prices | 1.5, 2.4 |
| Checkout | Transaction: decrement stock with `$gte` guard, insert order, insert outbox event | 4.4, 4.7 |
| Cart edits | Single-document updates with a version field | 4.4 |
| Abandoned carts | TTL index on `updatedAt` | 3.14 |
| Order history | Index `{ tenantId: 1, customerId: 1, placedAt: -1, _id: 1 }`, keyset pagination | 1.9, 3.11 |
| Validation | `$jsonSchema` on orders and products, unique `{ tenantId, sku }` | 2.9, 2.10 |
| Reports | Nightly `$merge` into `daily_sales` | 3.8 |
| Events | Outbox collection + change stream consumers with stored resume tokens | M3 |
| Search | `$search` for keywords, `$vectorSearch` for "similar products" | M5 |
| Metrics | Time series collection with `metaField: { tenantId, endpoint }` | M4 |
| Scale-out | Hashed tenant prefix spreads tenants, every query carries `tenantId` | 6.5, M2 |
| Security | One role per service, TLS, CSFLE for customer PII | 5.4, 5.5 |
| Durability | `w: 'majority'`, retryable writes, 5-member multi-region replica sets per shard | 4.5, 6.6 |

### M6.3 Trade-offs in This Design

| Choice | Alternative | Why this one |
| --- | --- | --- |
| Hashed `tenantId` prefix | Ranged `tenantId` | Avoids hot shards from large tenants signing up together; tenant queries stay targeted. |
| Outbox + change stream | Publish to a broker inside the request | The event is committed with the order; no lost or phantom events. |
| Customer snapshot in orders | `$lookup` at read time | Orders must show the address used at purchase; history pages avoid a join. |
| Transactions only at checkout | Transactions everywhere | Checkout is the one invariant spanning collections; everything else is single-document. |
| `$merge` reports | Live aggregation per dashboard request | Dashboard reads become indexed `find`s. |

### M6.4 Production Checklist

- [ ] Every collection has a validator, its query indexes, and a documented maximum document size.
- [ ] Every query includes `tenantId`; a test fails any query shape without it.
- [ ] Checkout uses `withTransaction` and is idempotent on a client-supplied order key.
- [ ] Change stream workers persist resume tokens and alert on lag.
- [ ] Backups restored monthly into staging with timing recorded.
- [ ] Dashboards for cache pressure, replication lag, slow query shapes and balancer activity.
- [ ] Load test at twice the expected peak with production-sized documents.

[Back to top ⤴️](#-table-of-contents)

---

## 7. Stage 7: Staff MongoDB Engineer Interview Handbook & Cheatsheet

The questions below come from the earlier editions of this guide, corrected and regrouped. Each answer points to the section that covers the topic in depth.

### 7.1 Core Concepts (Q1-Q12)

#### Q1. What is the difference between BSON and JSON, and why does MongoDB use BSON?

JSON is a text format with strings, numbers, booleans, arrays, objects and null. BSON is MongoDB's binary encoding of documents. It adds types that applications need and JSON lacks: 32- and 64-bit integers, `Decimal128`, dates, `ObjectId`, binary data and UUIDs, regular expressions and timestamps. Each element carries a type tag, and strings and subdocuments carry their byte length, so the server can skip fields it does not need without parsing them, and drivers can map values to native types without guessing. The cost is that field names are repeated in every document, which is why compact field names matter at very large scale (1.5).

#### Q2. What is the 16 MB document limit, and how do you design around it?

A single BSON document can be at most 16 MiB. The limit keeps a single document from monopolising memory and network bandwidth. Hitting it is almost always a modelling error: an unbounded array (comments, log lines, followers) inside a parent. Fixes, in order of preference: reference the children from their own collection; keep a bounded subset in the parent and the rest elsewhere (subset pattern); group children into fixed-size buckets (bucket pattern); flag the rare oversized parents and move their overflow out (outlier pattern). Files larger than 16 MiB go to object storage with a reference in the document, or to GridFS, which splits them into 255 KB chunks in `fs.chunks` with metadata in `fs.files` (2.3, 2.4).

#### Q3. What is the difference between `$push` and `$addToSet`?

`$push` appends unconditionally, so duplicates are allowed, and it accepts the `$each`, `$position`, `$sort` and `$slice` modifiers, which makes it the tool for bounded, ordered lists. `$addToSet` appends only values not already present (comparing whole values, so for subdocuments field order matters) and accepts only `$each`. Use `$addToSet` for sets of scalars such as roles or tags (2.6).

#### Q4. How does the positional `$` operator work in array updates?

`$` stands for the index of the first array element matched by the query filter. `db.students.updateOne({ _id: 1, 'grades.course': 'CS101' }, { $set: { 'grades.$.passed': true } })` updates the CS101 element only. The array must appear in the filter, and `$` updates only the first match. To update every element use `$[]`; to update all elements matching a condition use `$[identifier]` with `arrayFilters` (2.6).

#### Q5. What does `$unwind` do with missing or empty arrays?

By default `$unwind` drops input documents whose array field is missing, `null` or empty, which silently removes them from later counts. `{ $unwind: { path: '$items', preserveNullAndEmptyArrays: true } }` keeps them with the field missing or null, and `includeArrayIndex` records each element's position (3.4).

#### Q6. What is a capped collection, and where is it used?

A fixed-size collection that preserves insertion order and overwrites the oldest documents when full. Inserts are cheap and reads in natural order return documents in insertion order, which suits recent-activity logs and buffers. You cannot delete individual documents or grow documents in place, sharding is not supported, and TTL indexes cannot be used. The replication oplog is a capped collection. For most new use cases a TTL index on a normal collection, or a time series collection, is more flexible.

#### Q7. What is a TTL index, and what are its constraints?

A single-field index on a date (or array of dates) with `expireAfterSeconds`. A background TTL monitor runs every 60 seconds and deletes documents whose date plus the TTL is in the past. Constraints: it cannot be a compound index (time series collections handle expiry differently), the field must hold BSON dates, deletion is late rather than exact (up to a minute, more under load), and capped collections do not support it. Reads that must not return expired data should also filter on the expiry time (3.14).

#### Q8. What is the difference between a partial index and a sparse index?

A sparse index contains entries only for documents that have the indexed field. A partial index contains entries only for documents matching an arbitrary `partialFilterExpression`, such as `{ status: 'ACTIVE', score: { $gt: 50 } }`, so it can express sparse behaviour (`{ field: { $exists: true } }`) and much more. Partial indexes are the recommended choice. Both are used only when the query guarantees it does not need the excluded documents: for a partial index, the query filter must imply the partial filter (3.14).

#### Q9. What is a collation, and when do you need one?

A collation defines language-specific string comparison: case sensitivity, accent sensitivity and ordering rules. `{ locale: 'en', strength: 2 }` compares case-insensitively. You can set one per collection, index or operation. A query uses a collated index only when it specifies the same collation, so a case-insensitive unique index needs every lookup to carry that collation. The alternative used by the starter is to normalise values (lowercase emails) on write (2.10).

#### Q10. How does `$lookup` with `localField`/`foreignField` differ from `$lookup` with a pipeline?

The equality form joins documents where `localField` equals `foreignField` (matching any element when either side is an array) and can use an index on `foreignField`. The pipeline form defines variables with `let` and runs a sub-pipeline on the foreign collection, allowing non-equality conditions in `$expr`, filtering, sorting, limiting and projection of the joined documents. Since 5.0 you can combine both: equality fields plus a pipeline for the extra conditions, which keeps the index use of the equality form (3.5).

#### Q11. What is the difference between `$merge` and `$out`?

`$out` replaces the target collection with the pipeline output: it writes to a temporary collection and swaps it in, so the old contents disappear (indexes are kept). It cannot write to a sharded collection. `$merge` writes into an existing collection document by document, matching on a unique `on` field, with `whenMatched` (`replace`, `merge`, `keepExisting`, `fail` or a pipeline) and `whenNotMatched` (`insert`, `discard`, `fail`). It supports sharded targets and incremental, rerunnable materialised views (3.8).

#### Q12. What is `$facet` used for, and what are its limits?

`$facet` runs several sub-pipelines over the same input documents in one stage and returns a single document with one array per facet. It is the standard way to return a page of results, a total count and filter counts (brands, price bands) in one round trip. Limits: sub-pipelines cannot use indexes, so the stages before `$facet` must narrow the input; the single output document is capped at 16 MiB (3.6).

### 7.2 Internals & Performance (Q13-Q24)

#### Q13. How does the WiredTiger cache work, and what happens when it fills up?

The cache holds uncompressed pages of collections and indexes. Its default size is the larger of 50 % of (RAM − 1 GB) and 256 MB; the remaining memory serves the filesystem cache (compressed pages), connections and query execution. Background eviction threads start working when the cache is 80 % full or dirty data exceeds 5 %. If usage reaches 95 % or dirty data reaches 20 %, application threads must evict pages before doing their own work, and latency becomes erratic. Remedies: shrink the working set (remove unused indexes, project fewer fields, archive cold data), add memory, or shard (4.2, M1).

#### Q14. What is the journal, and what does `j: true` add?

The journal is WiredTiger's write-ahead log of changes since the last checkpoint (checkpoints happen every 60 seconds). Journal records are flushed to disk in groups every 100 ms. `j: true` makes the server acknowledge a write only after its journal record is on disk, so the write survives a crash of that node. It does not protect against failover; for that you need `w: 'majority'`, which by default also requires the journal on each acknowledging member (4.3).

#### Q15. Explain the ESR rule for compound indexes.

For queries that combine equality filters, a sort and range filters, order the index fields Equality, then Sort, then Range. Equality fields narrow the scan to one contiguous slice of the B-tree. Within that slice, sort fields are already in order, so the server can stream results without an in-memory `SORT` stage and stop early at a `limit`. Range fields go last and are checked from the index key as the scan walks in sort order; placing a range before the sort field would split the slice into many sub-ranges whose sort order is not global, forcing a sort. `$in` behaves like equality without a sort and like a range with one (3.11).

#### Q16. What is a multikey index, and what are its limitations?

An index on a field that holds an array in at least one document; it gets one entry per element. A compound index may include at most one field that is an array in any given document, because indexing two arrays would need the cross product of their elements (`cannot index parallel arrays`). Multikey indexes cannot cover queries on the array field, and bounds on multikey fields cannot always be intersected, so a range query on an array field may scan more keys than expected. `$elemMatch` helps the planner combine bounds on the same element (3.14).

#### Q17. What is a covered query?

A query answered entirely from index keys: every field in the filter, sort and projection is in one index, `_id` is excluded from the projection unless it is part of the index, and none of the projected fields is an array. `explain` shows `totalDocsExamined: 0` and no `FETCH` stage. Covered queries matter most when documents are large or not in the cache (3.13).

#### Q18. What causes an in-memory `SORT` stage, and what limits apply?

A sort that no index can provide in order. The server collects all matching documents and sorts them, using up to 100 MB of memory. Before 4.4 the limit was 32 MB for `find`; since 6.0 `allowDiskUseByDefault` lets sorts spill to disk instead of failing with `Sort exceeded memory limit`. Spilling is a slow fallback: fix it with an index whose order serves the sort (ESR) or a `limit` that turns the sort into a bounded top-k (3.11).

#### Q19. How do you use `explain("executionStats")` to find a bad query?

Look at the winning plan (`COLLSCAN` means no index was used; `SORT` means an in-memory sort), then compare `nReturned`, `totalKeysExamined` and `totalDocsExamined`. Ideally all three are close. Many more keys than results means the index bounds are too wide (wrong field order); many more documents than results means filtering on fields that are not in the index. `allPlansExecution` shows the rejected candidates, which helps when the planner picks an unexpected index (3.12).

#### Q20. What is the oplog, and how do secondaries use it?

The oplog (`local.oplog.rs`) is a capped collection on every replica set member recording every change as an idempotent operation (an `$inc` is logged as the resulting `$set`). Secondaries fetch entries from their sync source with a tailable cursor and apply them in parallel batches, then write them to their own oplog so they can serve as sync sources. The oplog window (time span of retained entries) bounds how long a member can be offline before needing a full initial sync (6.3).

#### Q21. What is a rolled-back write, and where does the data go?

If a primary accepts writes that do not reach a majority and then loses its role (crash or partition), a new primary is elected without those writes. When the old primary rejoins, it finds its history diverged and undoes the writes after the common point. The undone documents are written as BSON files under the `rollback/` directory of its data path for manual inspection. Writes acknowledged with `w: 'majority'` are never rolled back (6.3).

#### Q22. What is the difference between read concern `majority` and `linearizable`?

`majority` returns data acknowledged by a majority of members as of the read's snapshot; it is never rolled back, but it may not include a write that was just acknowledged to another client a moment ago on a member that has not caught up. `linearizable` (primary only, single document filters) additionally confirms with a majority that the node is still primary before returning, so the read reflects every write acknowledged before it started. It is much slower and should be paired with `maxTimeMS` (4.6).

#### Q23. What is the difference between write concern `w: 1` and `w: "majority"`?

With `w: 1` the primary acknowledges once it has applied the write itself. If it fails before a secondary copies the write, a new primary takes over without it, and the write is rolled back. With `w: 'majority'` (the default since 5.0) acknowledgement waits until a majority of voting members have the write journaled, so it survives any failover. The latency cost is one replication round trip (4.5).

#### Q24. What is the difference between read concern `local` and `majority`?

`local` (the default) returns the newest data on the member queried, which may include writes not yet replicated to a majority and so could be rolled back. `majority` returns only majority-committed data, served from a snapshot at the majority commit point. Use `majority` when a read drives a decision that must stay true after a failover, and combine it with `w: 'majority'` writes in a causally consistent session to read your own writes from any member (4.6).

### 7.3 Architecture & Design (Q25-Q36)

#### Q25. How do multi-document ACID transactions work in MongoDB?

Transactions run in a client session. On a replica set (4.0+) the primary executes all operations against one WiredTiger snapshot (snapshot isolation) and writes all changes to the oplog as one entry or a chained set of entries at commit, so they replicate atomically. On a sharded cluster (4.2+) the first shard touched becomes the coordinator and runs a two-phase commit across the participating shards. Write conflicts between concurrent transactions abort one of them with a `TransientTransactionError` label; the driver's `withTransaction` retries such errors. Transactions default to a 60 s lifetime and should stay short because they pin old versions in the cache (4.7).

#### Q26. How does sharding work in MongoDB?

A sharded cluster has `mongos` routers, a config server replica set holding the metadata, and shards, each a replica set holding part of the data. A sharded collection is split into chunks (contiguous ranges of the shard key, 128 MB by default since 6.0). Routers cache the chunk map and send each operation to the shards owning the relevant ranges. The balancer migrates chunks to keep data size even across shards (6.4, M2).

#### Q27. What is the difference between ranged and hashed sharding?

Ranged sharding partitions by shard-key value ranges, so documents with nearby keys live together and range queries on the key are targeted to few shards; a monotonically increasing key sends all inserts to the last chunk. Hashed sharding partitions by a hash of the key, which spreads inserts evenly but turns range queries on the key into scatter-gather. Since 4.4, compound shard keys can hash one field (`{ tenantId: 'hashed', at: 1 }`), mixing even distribution with targeted per-tenant queries (6.5).

#### Q28. Why is a monotonically increasing value a bad ranged shard key?

Every new document has a key larger than all existing ones, so every insert goes to the chunk holding the maximum range, on one shard. That shard takes the entire write load while the others idle, and the balancer constantly migrates chunks away from it. Use a hashed key, a compound key starting with a well-distributed field, or a key such as `{ customerId, createdAt }` whose prefix spreads writes (6.5).

#### Q29. What is a scatter-gather query, and how do you avoid it?

A query whose filter does not include the shard key (or a prefix of it): `mongos` cannot tell which shards hold matching documents, so it sends the query to all of them and merges the results. Its latency is set by the slowest shard and its cost grows with shard count. Avoid it by choosing a shard key that appears in the hot queries, by adding the key to queries that can supply it, or by maintaining a secondary lookup collection sharded by the other access key (6.4).

#### Q30. What is a jumbo chunk, and how is it resolved?

A chunk that exceeds the maximum size and cannot be split because all its documents share one shard-key value (or a few). The balancer cannot move it, so data stays unbalanced. Resolve it by refining the shard key with a higher-cardinality suffix (`refineCollectionShardKey`, 4.4+), which makes the chunk splittable, or by resharding with a better key (5.0+). Prevent it by checking cardinality and frequency with `analyzeShardKey` before sharding (M2).

#### Q31. How does the schema versioning pattern avoid migration downtime?

Each document stores a `schemaVersion`. Application code reads every live version (normalising old shapes on read) and always writes the newest. A background job migrates old documents in throttled batches, using a filter that only matches still-old documents so concurrent application updates are not overwritten. When no old documents remain, the old-shape code and permissive validator rules are removed. There is no lock and no big-bang deploy (2.4, 5.7).

#### Q32. Explain the outlier pattern with an example.

Design for the typical document and special-case the rare large one. A social app where most users have a few hundred followers but celebrities have millions: embed up to N follower ids, and when a user exceeds N set `hasOverflow: true` and write further followers to an overflow collection. Only code paths that see the flag read the overflow. The common case stays one read; the outliers pay the extra cost (2.4).

#### Q33. What is the bucket pattern, and why use it for time series data?

One document per measurement creates billions of small documents with per-document and per-index-entry overhead. The bucket pattern groups measurements for one series and time window (for example one sensor, one hour) into a single document with an array of readings and precomputed summary fields. Document and index counts drop by the bucket size, and range queries read contiguous data. Time series collections (5.0+) implement this internally with columnar compression and are the default choice for new workloads (2.4, M4).

#### Q34. What is an arbiter, and why avoid it in production?

A replica set member that votes in elections but holds no data. It lets a two-data-member set elect a primary, but if one data member is down, a `w: 'majority'` write can no longer be acknowledged (only one data member can journal it) and majority reads stall, while the arbiter keeps the set "healthy" from an election standpoint. Three data-bearing members cost more disk but keep both availability and durability (6.1).

#### Q35. What is client-side field level encryption (CSFLE)?

The driver encrypts selected fields before they leave the application, using data encryption keys that are themselves encrypted by a customer master key in a KMS (AWS KMS, Azure Key Vault, Google Cloud KMS or KMIP). The server stores and replicates ciphertext and never holds the keys, so DBAs, logs, backups and memory dumps do not expose the plaintext. Deterministic encryption supports equality queries but reveals which values are equal; random encryption supports no queries (5.5).

#### Q36. What is Queryable Encryption, and how does it differ from CSFLE?

Queryable Encryption also encrypts fields on the client, but uses randomised encryption plus encrypted index metadata so the server can answer equality queries (GA in 7.0) and range queries (8.0) without learning the values or their frequency. It needs additional internal collections and adds storage and write overhead. Choose it over deterministic CSFLE when you need to query sensitive fields without leaking equality patterns (5.5).

### 7.4 Scenario & Debugging Questions (Q37-Q48)

#### Q37. A Mongoose `pre('save')` hook does not run for some updates. Why?

Document middleware such as `pre('save')` runs only on `doc.save()` and `Model.create()`. Query methods like `updateOne`, `findOneAndUpdate` and `findByIdAndUpdate` send a command directly and trigger query middleware (`pre('findOneAndUpdate')`), where `this` is the query, not a document. Either load the document and `save()` it, or register the logic as query middleware, and remember that update validators run only with `runValidators: true` (5.3).

#### Q38. How do Mongoose document middleware and query middleware differ in practice?

In document middleware (`save`, `validate`, document `deleteOne`) `this` is the document, so you can read and change its fields. In query middleware (`find`, `updateOne`, `findOneAndUpdate`, `deleteMany`…) `this` is the `Query`: you read or modify the filter (`this.getFilter()`) and the update (`this.getUpdate()`), but there is no document unless you fetch it. Typical uses: document hooks for hashing a password before save; query hooks for adding a `tenantId` to every filter or excluding soft-deleted documents (5.3).

#### Q39. An endpoint using `populate()` gets slower as data grows. What is happening?

`populate()` runs a second query per populated path (`find({ _id: { $in: ids } })`) and joins in Node.js. Nested populates, or populates inside loops over lists, multiply into many round trips, and the `$in` lists grow with page size. Diagnose with Mongoose debug logging (`mongoose.set('debug', true)`) to count queries per request. Fix by embedding or keeping an extended-reference copy of the displayed fields, by replacing it with one `$lookup` pipeline, or at least by populating once for the whole page (5.3).

#### Q40. When would you use `save()` versus `findByIdAndUpdate()`?

`save()` loads the document, runs casting, validation and document middleware in the application, and sends only the changed paths. It needs two round trips and is exposed to lost updates if another writer changes the document in between (use Mongoose versioning or a version field). `findByIdAndUpdate()` is one atomic `findAndModify` with update operators: better for counters and concurrent updates, but it skips document middleware and runs validators only with `runValidators: true` (5.3, 4.4).

#### Q41. A dashboard reads from secondaries with `nearest` and users report stale numbers. What do you check?

`nearest` picks the lowest-latency member regardless of role, so reads can hit a lagging secondary. Check `rs.printSecondaryReplicationInfo()` for lag and whether it spikes with write bursts or index builds. Bound staleness with `maxStalenessSeconds` (90 or more), read from the primary for numbers users have just changed, or use a causally consistent session. If secondaries lag because they are under-provisioned compared with the primary, fix that first (4.6).

#### Q42. Which read preference would you choose for each part of an application, and why?

Default to `primary`: it is the only mode without replication lag. Use `primaryPreferred` where reads must keep working during an election and slight staleness then is acceptable. Use `secondary` or `secondaryPreferred` with `maxStalenessSeconds` for analytics and exports that should not load the primary, ideally targeting hidden or tagged analytics members. Use `nearest` for latency-sensitive reads of slowly changing data in multi-region deployments. Remember that secondaries carry the same write load as the primary, so offloading reads rarely adds as much capacity as it seems (4.6).

#### Q43. Product search built on `$text` returns poor results. What are the options?

`$text` supports one text index per collection, stemming and stop words, but no fuzzy matching, no autocomplete and limited relevance control, so misspellings and partial words return nothing. Options: `$search` on Lucene indexes (Atlas, or MongoDB Search for self-managed deployments where available), which adds fuzzy matching, autocomplete, synonyms and facets; `$vectorSearch` for semantic matches; or an external search engine fed by a change stream. Consider the indexing delay of any separate index (M5).

#### Q44. A network partition isolates the primary. What happens to writes, and how is split-brain avoided?

The isolated primary cannot reach a majority, so it steps down within the election timeout and stops accepting writes; the majority side elects a new primary. Between the partition and the step-down, the old primary may still acknowledge `w: 1` writes, which are rolled back later. `w: 'majority'` writes on the minority side wait and time out instead of being acknowledged. Because a primary needs a majority of votes, two primaries cannot both acknowledge majority writes, which is how MongoDB avoids split-brain for durable data (6.2).

#### Q45. The primary of a three-member replica set crashes. Walk through the next 15 seconds.

Secondaries stop receiving heartbeats (sent every 2 s). After `electionTimeoutMillis` (10 s) one of them calls an election, requesting votes with its term and last oplog position; the other secondary grants the vote if the candidate's oplog is at least as recent as its own, and the candidate becomes primary with 2 of 3 votes. Drivers notice through server monitoring, rediscover the topology and route writes to the new primary; retryable writes and reads hide one failed attempt from the application. When the old primary returns, it rejoins as a secondary and rolls back any writes that never reached a majority (6.2, 6.3).

#### Q46. How would you design a multi-region deployment that survives a full region outage?

A five-member replica set across three regions: two members in the main region (higher priority), two in a second region, one voting, data-bearing, priority-0 member in a third region as tie-breaker. Any single region can fail and the remaining members still hold three of five votes. Clients use `w: 'majority'`, which costs one cross-region round trip per write; if that latency is too high for global users, shard with zones so each region's data has its primary locally. Test failover regularly (6.6).

#### Q47. How do you migrate a large collection to a new document shape without downtime?

Expand, backfill, contract. Deploy readers that understand both shapes and writers that produce the new one, tagged with `schemaVersion`. Backfill old documents in `_id` order in batches with unordered `bulkWrite`, filtering on "still old" so you never overwrite a fresh application write, and throttle on replication lag. Track progress with a count of old documents. When it reaches zero, remove the old-shape code and tighten the validator. Every step is resumable from the last `_id` processed (5.7).

#### Q48. What are change streams, and how do you build a reliable consumer?

Change streams expose majority-committed changes on a collection, database or deployment as a resumable cursor built on the oplog. A reliable consumer filters with a `$match` in the stream pipeline, processes each event idempotently, stores the event's resume token after processing, and resumes with `resumeAfter` after a restart. Delivery is at least once. Size the oplog window for the longest outage you must survive, alert on consumer lag, and handle `ChangeStreamHistoryLost` by rebuilding state from a snapshot (M3).

### 7.5 Staff Cheatsheet

| Need | MongoDB answer | Gotcha |
| --- | --- | --- |
| Atomic multi-field change | One `updateOne` with several operators | Two operators on one path is error 40 |
| Atomic multi-document change | `session.withTransaction()` | Replica set required; keep it short |
| Survive failover | `w: 'majority'` | `wtimeout` errors do not undo the write |
| Read your own writes | Primary, or causal session with majority concerns | `nearest` can be stale |
| Fast filtered + sorted list | Compound index in ESR order | Check `explain` for `SORT` |
| Deep pagination | Keyset on `{ sortKey, _id }` | `skip` cost grows with the page |
| Unique optional field | Partial unique index on `{ $exists: true }` | Missing values collide as `null` |
| Case-insensitive unique | Normalise on write, or collated index | Queries must use the same collation |
| Bounded array | `$push` with `$each` + `$slice` | Modifiers apply in fixed order |
| Exact money | `Decimal128` or integer cents | Doubles drift |
| Join on every request | Embed or extended reference | `$lookup` per request costs per input |
| Reports | `$merge` on a schedule | `on` needs a unique index |
| Expire data | TTL index | Up to ~60 s late |
| React to changes | Change stream + stored resume token | At least once; idempotent handlers |
| Time series | `createCollection` with `timeseries` | Choose `metaField` carefully |
| Scale writes | Shard on a high-cardinality, non-monotonic key | Queries without the key scatter |
| Fix a bad shard key | `reshardCollection` (5.0+) | Needs disk for a full copy |
| Find slow queries | Profiler level 1 / slow query log, `planSummary` | Level 2 adds load |
| Cache pressure | `serverStatus().wiredTiger.cache` | App-thread eviction = latency spikes |
| Protect PII from operators | CSFLE or Queryable Encryption | Key loss = data loss |

[Back to top ⤴️](#-table-of-contents)

---

## 🧪 Example Projects

| Project | Builds on | What you practise | Stretch goal |
| --- | --- | --- | --- |
| [Starter API](./src) and [mongosh examples](./examples/mongosh) (in this repo) | [Stage 1](#1-stage-1-foundations-the-document-model-bson--mongosh), [Stage 2](#2-stage-2-schema-design-update-operators--validation), [Stage 3](#3-stage-3-the-aggregation-framework--indexing) | CRUD, filters, validation, aggregation, ESR indexes, live tests against MongoDB 8 | Teach the ESR analyzer to treat `$in` as equality when there is no sort |
| Link shortener with click analytics | [1.7](#17-crud-in-mongosh), [2.7](#27-upserts-findoneandupdate-and-write-results), [3.8](#38-writing-results-out-vs-merge) | Natural-key `_id`, atomic `$inc` counters, upserts, daily `$merge` rollups | TTL-expiring links and per-country stats with `$group` |
| Blog with comments and tags | [2.2](#22-embedding-vs-referencing), [2.4](#24-schema-design-patterns), [3.5](#35-lookup-equality-and-correlated-joins) | Subset pattern for recent comments, multikey tag index, `$lookup` for authors | Full-text search with `$search` ([M5](#m5-masterclass-full-text-search--vector-search)) |
| Inventory and checkout service | [4.4](#44-atomicity-without-transactions), [4.7](#47-multi-document-transactions) | Conditional decrements, transactions, idempotent order keys | Outbox events consumed by a change stream ([M3](#m3-masterclass-change-streams--event-driven-architecture)) |
| IoT telemetry pipeline | [2.4](#24-schema-design-patterns), [M4](#m4-masterclass-time-series-collections) | Time series collections, `$dateTrunc` rollups, TTL retention | Compare storage with the manual bucket pattern |
| Multi-tenant SaaS backend | [2.11](#211-mongoose-schemas-and-input-hygiene-in-the-starter), [5.4](#54-authentication-and-authorisation), [6.5](#65-choosing-a-shard-key) | Tenant-scoped indexes and roles, query middleware adding `tenantId` | Shard with `{ tenantId: 'hashed', _id: 1 }` on a local cluster |
| Event-sourced bank ledger | [4.5](#45-write-concern), [4.7](#47-multi-document-transactions), [M3](#m3-masterclass-change-streams--event-driven-architecture) | Append-only ledger, majority writes, balance projections | Rebuild projections from the ledger with resumable change streams |
| Semantic product search | [3.6](#36-facet-bucket-and-faceted-search), [M5](#m5-masterclass-full-text-search--vector-search) | Vector index, `$vectorSearch` with filters, facets | Hybrid keyword + vector ranking |

## 📝 Cheat Sheets

### CLI / Commands

```bash
# Server and shell
docker run -d --name mongo -p 27017:27017 mongo:8
mongosh "mongodb://localhost:27017/shop"
mongosh "$URI" --quiet --eval 'db.runCommand({ ping: 1 })'
mongosh "$URI" --file script.js

# Replica set for local development
docker run -d --name rs -p 27018:27017 mongo:8 --replSet rs0
docker exec rs mongosh --eval 'rs.initiate()'

# Backup and restore
mongodump --uri="$URI" --db=shop --gzip --archive=shop.gz
mongorestore --uri="$URI" --gzip --archive=shop.gz --nsFrom='shop.*' --nsTo='shop_copy.*'
mongodump --uri="$URI" --oplog --out=/backups/full && mongorestore --uri="$URI" --oplogReplay /backups/full

# Import and export
mongoimport --uri="$URI" --collection=products --file=products.json --jsonArray
mongoexport --uri="$URI" --collection=orders --query='{"status":"PAID"}' --out=paid.json

# Live monitoring
mongostat --uri="$URI" 5
mongotop --uri="$URI" 5

# This repo
npm ci && npm run lint && npm test && npm run build
MONGODB_TEST_URI=mongodb://localhost:27017/learn_mongodb_test npm test
MONGODB_URI=mongodb://localhost:27017 bash examples/run-mongosh.sh
docker build -t learn-mongodb . && docker run -p 8080:8080 learn-mongodb
```

### mongosh Quick Reference

| Task | Code |
| --- | --- |
| Insert | `db.c.insertOne(doc)`, `db.c.insertMany(docs, { ordered: false })` |
| Find with projection and sort | `db.c.find({ a: { $gte: 1 } }, { a: 1, _id: 0 }).sort({ a: -1 }).limit(10)` |
| Nested field / array element | `{ 'address.city': 'Austin' }`, `{ items: { $elemMatch: { sku: 'A', qty: { $gte: 2 } } } }` |
| Update fields | `db.c.updateOne(f, { $set: { a: 1 }, $inc: { n: 1 }, $currentDate: { updatedAt: true } })` |
| Bounded array push | `{ $push: { log: { $each: [x], $slice: -50 } } }` |
| Update matching elements | `updateOne(f, { $set: { 'arr.$[e].done': true } }, { arrayFilters: [{ 'e.n': { $lt: 5 } }] })` |
| Upsert | `db.c.updateOne(f, { $set: s, $setOnInsert: { createdAt: new Date() } }, { upsert: true })` |
| Atomic read-modify-write | `db.c.findOneAndUpdate(f, u, { returnDocument: 'after' })` |
| Group | `db.c.aggregate([{ $match: f }, { $group: { _id: '$k', n: { $sum: 1 } } }, { $sort: { n: -1 } }])` |
| Join | `{ $lookup: { from: 'b', localField: 'bId', foreignField: '_id', as: 'b' } }` |
| Materialise | `{ $merge: { into: 'summary', on: '_id', whenMatched: 'replace' } }` |
| Compound index | `db.c.createIndex({ eq: 1, sort: -1, range: 1 })` |
| Partial unique index | `db.c.createIndex({ email: 1 }, { unique: true, partialFilterExpression: { email: { $exists: true } } })` |
| TTL index | `db.c.createIndex({ createdAt: 1 }, { expireAfterSeconds: 3600 })` |
| Explain | `db.c.find(f).sort(s).explain('executionStats')` |
| Index usage | `db.c.aggregate([{ $indexStats: {} }])` |
| Validator | `db.runCommand({ collMod: 'c', validator: { $jsonSchema: schema }, validationAction: 'error' })` |
| Replica set status | `rs.status()`, `rs.printReplicationInfo()`, `rs.printSecondaryReplicationInfo()` |
| Sharding | `sh.shardCollection('db.c', { k: 'hashed' })`, `sh.status()`, `db.c.getShardDistribution()` |
| Long operations | `db.currentOp({ active: true, secs_running: { $gt: 5 } })`, `db.killOp(opid)` |

## 📚 Resources

- [MongoDB Manual](https://www.mongodb.com/docs/manual/)
- [MongoDB release notes](https://www.mongodb.com/docs/manual/release-notes/)
- [MongoDB Shell (mongosh) documentation](https://www.mongodb.com/docs/mongodb-shell/)
- [Aggregation pipeline stages reference](https://www.mongodb.com/docs/manual/reference/operator/aggregation-pipeline/)
- [MongoDB Node.js driver documentation](https://www.mongodb.com/docs/drivers/node/current/)
- [MongoDB Database Tools](https://www.mongodb.com/docs/database-tools/)
- [Mongoose documentation](https://mongoosejs.com/docs/)
- [MongoDB server source repository](https://github.com/mongodb/mongo)
- [MongoDB Node.js driver repository](https://github.com/mongodb/node-mongodb-native)

## 🤝 Contributing

Contributions are welcome. Read the [contributing guide](https://github.com/TheLearningHubOrg/.github/blob/main/CONTRIBUTING.md) and the [code of conduct](https://github.com/TheLearningHubOrg/.github/blob/main/CODE_OF_CONDUCT.md) before you open a pull request. Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/), which drive the automated changelog. Run `npm test` and `bash examples/run-mongosh.sh` against a MongoDB 8 server before you push.

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [MongoDB](https://www.mongodb.com/) and its maintainers
- [Mongoose](https://mongoosejs.com/), [Express](https://expressjs.com/), [Vitest](https://vitest.dev/) and [Supertest](https://github.com/ladjs/supertest), used by the starter project
- The official [`mongo` Docker image](https://hub.docker.com/_/mongo), used by CI and the examples

## 🌐 Connect with me

- [Twitter](https://twitter.com/manthan_ank)
- [LinkedIn](https://www.linkedin.com/in/manthanank)
- [Facebook](https://www.facebook.com/manthanank/)
- [Instagram](https://www.instagram.com/manthan_ank/)
- [YouTube](https://www.youtube.com/@manthanank)
- [GitHub](https://github.com/manthanank)

## ☕ Support

If you like this learning repository and find it useful, consider buying me a coffee or sponsoring me through GitHub Sponsors. Your support helps me keep these guides up to date. Thank you!

[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-donate-FFDD00?logo=buymeacoffee&logoColor=000)](https://www.buymeacoffee.com/manthanank)

[![Sponsor Me](https://img.shields.io/badge/Sponsor-GitHub-green?logo=github)](https://github.com/sponsors/manthanank)

---

Show your support by 🌟 the repository.
