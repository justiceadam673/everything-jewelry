import "server-only";
import { MongoClient, type Db } from "mongodb";

let opened: Promise<Db> | undefined;
/** The store's database. It is named here, because an address without one would fall back to "test", which other sites on the cluster use. */
export function db() {
  // The cluster is shared, so hold few connections and let idle ones go.
  opened ??= new MongoClient(process.env.MONGODB_URI!, { maxPoolSize: 5, maxIdleTimeMS: 30_000, serverSelectionTimeoutMS: 8_000 })
    .connect()
    .then((client) => client.db("everything_jewelry"))
    .catch((e) => {
      opened = undefined; // try again on the next request
      throw e;
    });
  return opened;
}
