# DevOps End Sem: Cats vs Dogs

A small Node.js voting app with MongoDB, used for all the questions.

- GitHub: https://github.com/ahanyamariam/devops-end-sem
- Docker Hub: https://hub.docker.com/r/ahynie/cats-vs-dogs

| Question | Files |
|---|---|
| 1a Deployment, Service, scaling, rolling update | `k8s/deployment.yaml`, `k8s/service.yaml` |
| 1b Job, CronJob, ConfigMap, Secret, Helm | `k8s/`, `helm/cats-vs-dogs` |
| 2a CI/CD | `.github/workflows/cicd.yml`, `ci-runner/` |
| 2b Monitoring | `monitoring/` |
| 3 Node app, Git, CI, Docker, Compose | `server.js`, `Dockerfile`, `docker-compose.yml`, `.github/workflows/ci.yml` |

## Run with Docker Compose

```
cp .env.example .env        # set a password
docker compose up -d --build
```
Open http://localhost:3000

## Run on Kubernetes

```
cp k8s/secret.example.yaml k8s/secret.yaml        # set a password
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml -f k8s/secret.yaml -f k8s/mongo.yaml
kubectl apply -f k8s/deployment.yaml -f k8s/service.yaml
kubectl apply -f k8s/job.yaml -f k8s/cronjob.yaml
kubectl apply -k monitoring
```
App http://localhost:8081, Prometheus http://localhost:9090, Alertmanager http://localhost:9093, Grafana http://localhost:3001

## Helm

```
cp helm/secret-values.example.yaml helm/secret-values.yaml        # set a password
helm install demo helm/cats-vs-dogs -n catsdogs-helm --create-namespace -f helm/secret-values.yaml
helm upgrade demo helm/cats-vs-dogs -n catsdogs-helm -f helm/secret-values.yaml --set config.title="Cats vs Dogs Finals"
```

## What I observed while monitoring

**High traffic:** with about 540 requests per second all 4 pods went above 90% of their CPU limit and HighCPU fired. Memory stayed near 40 MB and Prometheus only showed 200 responses at the peak, so CPU is the limit here.

**Database down:** when MongoDB was stopped the app pods kept running but failed the readiness check, so available pods went from 4 to 0 and AppUnavailable fired after 30 seconds. When MongoDB came back the pods recovered on their own and the votes were still there.
