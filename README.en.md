# Final project - Applied Software Engineering (UM)

[Español](README.md) | **English**

A **Blog** app generated with JHipster from the `blog.jh` model, with unit tests,
E2E tests in Cypress and Playwright, a Docker deployment, an ELK log server (with a Kibana
dashboard and alert), an Ionic app that works offline (PWA), and a Jenkins pipeline
that runs security scans with Trivy and pushes the image to Docker Hub.

## What's in the project

| # | Requirement | Where it is |
|---|-------------|-------------|
| 1 | JHipster app from a JDL model | [`blog.jh`](blog.jh) (Blog, Post and Tag), code in `src/` |
| 2 | Two unit tests | `src/test/java/.../domain/BlogValidationUnitTest.java` and `PostTagUnitTest.java` |
| 3 | Three Cypress E2E tests | `src/test/javascript/cypress/e2e/trabajo-final/` (two of them log in through the API) |
| Extra | Playwright E2E test | `src/test/javascript/playwright/crear-y-borrar-blog.spec.ts` |
| 4 | Docker deployment | [`Dockerfile`](Dockerfile) and [`docker-compose.yml`](docker-compose.yml) (app + PostgreSQL + Ionic) |
| 5 | ELK log server | [`docker-compose.elk.yml`](docker-compose.elk.yml) and the `elk/` folder |
| Extra | Kibana dashboard and alert | `elk/kibana/` (alert on failed logins) |
| 6 & 7 | Ionic app that consumes the API and works offline (PWA) | [`blog-ionic/`](blog-ionic) folder |
| 8 | Jenkins that reads the repo and pushes the image to Docker Hub | [`Jenkinsfile`](Jenkinsfile) and [`docker-compose.jenkins.yml`](docker-compose.jenkins.yml) |
| Extra | Security steps in the pipeline | Trivy scans the code and the Docker image in the `Jenkinsfile` |

## The model (JDL)

- **Blog**: name and handle. Each blog belongs to a user.
- **Post**: title, content and date. Each post belongs to a blog.
- **Tag**: name. A post can have many tags and a tag can be on many posts.

Configuration: monolith, JWT login, Maven, Angular, H2 in development and PostgreSQL in production.

## Quick start

You need Java 21, Node.js and Docker Desktop.

```bash
# App in development mode (H2 database, nothing else needed)
./mvnw
# → http://localhost:8080  (user admin / password admin)
```

```bash
# Unit tests
./mvnw test -Dtest='BlogValidationUnitTest,PostTagUnitTest' -Dsurefire.failIfNoSpecifiedTests=false

# E2E tests (with the app running)
npm run e2e:trabajo-final     # Cypress
npm run e2e:playwright        # Playwright
```

```bash
# Everything in Docker: app + PostgreSQL + Ionic
./mvnw -Pprod -DskipTests package
cd blog-ionic && npm install && npm run build && cd ..
docker compose up -d --build

# The same, plus ELK
docker compose -f docker-compose.yml -f docker-compose.elk.yml up -d --build

# Jenkins
docker compose -f docker-compose.jenkins.yml up -d --build
```

## URLs

| Service | URL | Login |
|---------|-----|-------|
| JHipster app | http://localhost:8080 | admin / admin |
| Ionic app (PWA) | http://localhost:8100 | admin / admin |
| Kibana | http://localhost:5601 | no login |
| Elasticsearch | http://localhost:9200 | no login |
| Jenkins | http://localhost:8081 | admin / admin |

## Jenkins pipeline

1. **Checkout**: gets the code from the GitHub repository.
2. **Code security**: Trivy looks for libraries with known vulnerabilities, secrets written in the code, and misconfigurations.
3. **Unit tests**: runs the two unit tests.
4. **Build .jar**: builds the app in production mode.
5. **Docker image**: builds the app image.
6. **Image security**: Trivy scans the finished image.
7. **Push to Docker Hub**: publishes the image (enabled with the `SUBIR_A_DOCKERHUB` parameter).

If Trivy finds anything CRITICAL, the build turns yellow (UNSTABLE) instead of green.

## Technologies

JHipster 9.4.0 · Spring Boot · Angular · Java 21 · PostgreSQL · JUnit · Cypress · Playwright ·
Docker · Elasticsearch, Logstash and Kibana · Ionic · Angular Service Worker · Jenkins · Trivy

Original JHipster documentation: https://www.jhipster.tech/documentation-archive/v9.4.0
