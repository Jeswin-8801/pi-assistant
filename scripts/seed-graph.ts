#!/usr/bin/env ts-node

import { db } from '../.pi/db/system-graph';

async function main() {
  console.log('Seeding system graph with hardware, network, and service data...');

  // Hardware information
  const hw = await getHardwareInfo();
  await db.hardware.insert(hw);
  console.log('✓ Hardware info inserted');

  // Network interfaces
  const ifaces = await getNetworkInterfaces();
  for (const iface of ifaces) {
    await db.network.insert(iface);
  }
  console.log(`✓ Network interfaces inserted (${ifaces.length})`);

  // Systemd services
  const svcs = await getSystemdServices();
  for (const svc of svcs) {
    await db.services.insert(svc);
  }
  console.log(`✓ Systemd services inserted (${svcs.length})`);

  console.log('System graph seeded successfully!');
}

function getHardwareInfo(): { cpu: string; ram: string; storage: string } {
  return {
    cpu: process.env.CPU || 'unknown',
    ram: process.env.RAM || 'unknown',
    storage: process.env.STORAGE || 'unknown',
  };
}

async function getNetworkInterfaces(): { name: string; ip?: string; domain?: string }[] {
  const lines = await $`ip -o link show`.text().split('\n').map(l => l.trim());
  const names: string[] = [];
  for (const line of lines) {
    const m = line.match(/^[0-9]+:\s+([^:]+)/);
    if (m) names.push(m[1]);
  }
  const ips = await $`hostname -I`.text().trim().split(/\s+/);
  if (ips.length > 0 && ips[0]) {
    names[0] = ips[0];
  }
  const domain = await $`hostname -d`.text().trim();
  if (domain) names[0] = `${names[0]}, ${domain}`;
  return [{ name: names[0], ip: names[0] ?? '', domain: domain ?? '' }];
}

async function getSystemdServices(): { name: string; status: string }[] {
  try {
    const out = await $`systemctl list-units --type=service --state=running --no-pager | grep -oP '^\S+\.service'`.text();
    const lines = out.trim().split('\n');
    const res: { name: string; status: string }[] = [];
    for (const line of lines) {
      if (line.trim()) {
        res.push({ name: line.trim(), status: 'running' });
      }
    }
    return res;
  } catch {}
}
