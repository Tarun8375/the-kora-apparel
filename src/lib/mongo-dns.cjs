/* global require, process, module */
/* eslint-disable @typescript-eslint/no-require-imports */
const dns = require('node:dns');
const net = require('node:net');

// This changes Node's process-wide c-ares resolver, not the system DNS settings.
function configureMongoDns() {
  const configured = process.env.MONGODB_DNS_SERVERS;
  const value = configured === undefined && process.env.NODE_ENV === 'development'
    ? '8.8.8.8,8.8.4.4' : configured;
  if (!value || value.trim().toLowerCase() === 'system') return;
  const servers = value.split(',').map(server => server.trim());
  if (servers.some(server => !net.isIP(server))) throw new Error('MONGODB_DNS_SERVERS must contain comma-separated IP addresses or system');
  dns.setServers(servers);
}
module.exports = { configureMongoDns };
