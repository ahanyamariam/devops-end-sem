// scheduled task: delete votes older than RETENTION_DAYS
const { connect, DB_NAME } = require("../db");

async function main() {
  const days = Number(process.env.RETENTION_DAYS || 30);
  const client = connect();
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const { deletedCount } = await client.db(DB_NAME).collection("votes").deleteMany({ at: { $lt: cutoff } });
  console.log(`deleted ${deletedCount} votes older than ${days} days`);
  await client.close();
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
