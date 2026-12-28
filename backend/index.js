const { onRequest } = require("firebase-functions/v2/https");
const app = require("./server");

exports.api = onRequest(
  { maxInstances: 2, memory: "256MiB", minInstances: 0 },
  app
);
