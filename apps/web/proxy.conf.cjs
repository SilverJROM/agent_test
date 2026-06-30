const bindHost = process.env.AGENT_TEST_BIND_HOST;
const targetHost = !bindHost || bindHost === "0.0.0.0" ? "127.0.0.1" : bindHost;
const targetPort = process.env.AGENT_TEST_API_PORT || "3000";

module.exports = {
  "/api": {
    target: process.env.AGENT_TEST_API_PROXY_TARGET || `http://${targetHost}:${targetPort}`,
    secure: false,
    changeOrigin: true
  }
};
