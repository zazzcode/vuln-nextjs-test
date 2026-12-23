# Workshop routes (second MongoDB batch)

64 routes under `pages/api/workshop/` use the native `mongodb` driver against the in-memory server, with code in `lib/workshop/`.

**Test server.** The routes run against [mongodb-memory-server](https://www.npmjs.com/package/mongodb-memory-server) (installed: 11.4.0), which runs a real MongoDB 8.2.6 on loopback with synthetic data.

Every documented input uses harmless markers only (`42`, `zazzles-*`, seeded lab data). Read an effect back with a second request when the response does not show it.

## Shared code and limits

Shared code: `lib/workshop/client.js` (one connection and one seeding per process), `lib/workshop/queries.js` (filter-parameter helpers), `lib/workshop/people-repository.js`, `lib/workshop/route.js`, `lib/workshop/seed.js`, `lib/workshop/shape.js`, `lib/workshop/token.js`. Not covered: Mongoose and other object mappers, the App Router, change streams, time-series and search stages, and MongoDB-compatible services such as Amazon DocumentDB.

**First start.** The first MongoDB request in a fresh checkout downloads the `mongod` binary (MongoDB 8.2.6, about 80 MB). Run the unit suite once to fetch it.
