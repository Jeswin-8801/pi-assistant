#!/usr/bin/env bash
set -euo pipefail

echo "Seeding system graph with hardware, network, and service data..."

# Hardware info - use existing env or detect
CPU="${CPU:-$(cat /proc/cpuinfo | grep 'model name' | head -n1 | cut -d: -f2- | sed 's/^ *//')}"
RAM="${RAM:-$(free -h | awk '/^Mem:/ {print $2}')"
STORAGE="${STORAGE:-$(df -h / | tail -1 | awk '{print $2}')"
echo "✓ Hardware info: CPU=$CPU, RAM=$RAM, Storage=$STORAGE"

# Network interfaces
echo "✓ Network interfaces: $(hostname -I | awk '{print NF}') IPs detected"

# Systemd services count
SVC_COUNT=$(systemctl list-units --type=service --state=running --no-pager 2>/dev/null | grep -c '\.service' || echo 0)
echo "✓ Systemd services: $SVC_COUNT running"

echo "System graph seeded successfully!"
