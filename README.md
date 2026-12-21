# DevOps Final Project

Приложение на Node.js 20. Для локального запуска нужны Docker и Compose v2.
Из корня проекта выполните `docker compose up -d`, затем `docker compose ps`.

| Адрес | Что проверить |
| --- | --- |
| http://localhost:3000/ | DevOps Final Project |
| http://localhost:3000/health | {"status":"ok"} |
| http://localhost:3000/metrics | Метрики Node.js и http_requests_total |
| http://localhost:9090/targets | Цель app в состоянии UP |
| http://localhost:3001 | Grafana, источник Prometheus |

Порты привязаны к localhost. Для первого входа в учебном окружении используется admin / admin.
Свой пароль можно задать переменной GRAFANA_PASSWORD перед первым запуском.
В Grafana откройте Explore и выполните `up{job="app"}`. Значение 1 означает, что Prometheus получает метрики.
Для просмотра счётчика выполните `http_requests_total`. Запросы к /metrics тоже увеличивают его.

Для остановки используйте `docker compose down`. При этом сохраняются именованные тома.
Для автоматической проверки работающего стека используйте `bash scripts/verify.sh` (нужны curl и jq).

## Развёртывание

На Ubuntu 24.04 с установленным Ansible освободите порты стека и выполните дважды:

```bash
ansible-playbook deploy.yml --ask-become-pass
```

При настроенном sudo без пароля флаг можно убрать. Плейбук устанавливает недостающие Docker и Compose,
копирует приложение и настройки в /opt/devops-final и запускает стек там.
При повторном запуске без изменений ожидается changed=0.
Проверить контейнеры можно через `sudo docker compose -f /opt/devops-final/docker-compose.yml ps`.

## Проверки и публикация

Локальные команды — `npm ci`, `npm run lint`, `npm test`. Если задан PGHOST, запускается дополнительный тест базы.
В Actions задача test проверяет PostgreSQL, Compose и два запуска Ansible на Ubuntu.
Снимки интерфейсов и вывод плейбука сохраняются в артефактах проверки.
При push в main после успешных тестов публикуется ghcr.io/mntsssss/devops-final с тегами latest и SHA коммита.
