#!/usr/bin/env bash
set -euo pipefail
mkdir -p artifacts
docker compose up -d
docker compose ps
bash scripts/verify.sh
docker compose down

python3 -m venv "$RUNNER_TEMP/ansible"
source "$RUNNER_TEMP/ansible/bin/activate"
pip install -q 'ansible-core>=2.18,<2.19'
ansible-playbook deploy.yml | tee artifacts/first.txt
docker compose -f /opt/devops-final/docker-compose.yml ps
bash scripts/verify.sh
node scripts/screenshots.js

ids() {
  docker compose -f /opt/devops-final/docker-compose.yml ps -q | sort
}
before=$(ids)
ansible-playbook deploy.yml | tee artifacts/second.txt
grep -E 'localhost +:.*changed=0 .*failed=0' artifacts/second.txt
test "$before" = "$(ids)"
echo "Container IDs are unchanged"
bash scripts/verify.sh
