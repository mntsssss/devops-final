#!/usr/bin/env bash
set -euo pipefail

app=http://127.0.0.1:3000
prom=http://127.0.0.1:9090
grafana=http://127.0.0.1:3001

curl -fsS --retry 15 --retry-all-errors --retry-delay 2 "$app/" | grep -Fx 'DevOps Final Project'
curl -fsS "$app/health" | jq -e 'select(.status == "ok")'
curl -fsS "$app/metrics" > /tmp/final-metrics.txt
grep '^nodejs_version_info' /tmp/final-metrics.txt
grep '^http_requests_total ' /tmp/final-metrics.txt

for attempt in {1..45}; do
  if curl -fsS "$prom/api/v1/targets" | jq -e '.data.activeTargets[] |
    select(.labels.job == "app" and .health == "up") | {scrapeUrl, health}' &&
    curl -fsS "$grafana/api/health" | jq -e 'select(.database == "ok")'; then
    break
  fi
  sleep 2
done

curl -fsS "$prom/api/v1/targets" | jq -e '.data.activeTargets[] | select(.labels.job == "app" and .health == "up") | .health'
echo 'Grafana :3001 -> Prometheus -> app'
curl -fsS -u "admin:${GRAFANA_PASSWORD:-admin}" --get \
  "$grafana/api/datasources/proxy/uid/prometheus/api/v1/query" \
  --data-urlencode 'query=up{job="app"}' | jq -e '.data.result[] | select(.value[1] == "1")'
