const test = require('node:test')
const assert = require('node:assert')
test('blocks private addresses', () => {
  process.env.GOOGLE_CLOUD_PROJECT ??= 'demo'
  const { privateIp } = require('./index.js')
  for (const ip of ['127.0.0.1', '10.1.2.3', '169.254.169.254', '192.168.0.4', '172.20.0.1', '::1', 'fd00::1', '::ffff:10.0.0.1']) assert.ok(privateIp(ip), ip)
  for (const ip of ['8.8.8.8', '151.101.1.1', '2606:4700::1']) assert.ok(!privateIp(ip), ip)
})
