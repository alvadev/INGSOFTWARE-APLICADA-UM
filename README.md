# Trabajo final - Ingeniería de Software Aplicada (UM)

**Español** | [English](README.en.md)

App **Blog** generada con JHipster a partir del modelo `blog.jh`, con tests de unidad,
tests E2E en Cypress y Playwright, deploy en Docker, servidor de logs ELK (con dashboard
y alerta en Kibana), app Ionic que funciona sin conexión (PWA) y un pipeline en Jenkins
que escanea la seguridad con Trivy y sube la imagen a Docker Hub.

## Qué hay en el proyecto

| # | Requisito | Dónde está |
|---|-----------|------------|
| 1 | App JHipster desde un modelo JDL | [`blog.jh`](blog.jh) (Blog, Post y Tag), código en `src/` |
| 2 | Dos tests de unidad | `src/test/java/.../domain/BlogValidationUnitTest.java` y `PostTagUnitTest.java` |
| 3 | Tres tests E2E en Cypress | `src/test/javascript/cypress/e2e/trabajo-final/` (dos hacen login por la API) |
| Extra | Test E2E en Playwright | `src/test/javascript/playwright/crear-y-borrar-blog.spec.ts` |
| 4 | Deploy en Docker | [`Dockerfile`](Dockerfile) y [`docker-compose.yml`](docker-compose.yml) (app + PostgreSQL + Ionic) |
| 5 | Servidor de logs ELK | [`docker-compose.elk.yml`](docker-compose.elk.yml) y carpeta `elk/` |
| Extra | Dashboard y alerta en Kibana | `elk/kibana/` (alerta por logins fallidos) |
| 6 y 7 | App Ionic que consume la API y funciona sin conexión (PWA) | carpeta [`blog-ionic/`](blog-ionic) |
| 8 | Jenkins que lee el repo y sube la imagen a Docker Hub | [`Jenkinsfile`](Jenkinsfile) y [`docker-compose.jenkins.yml`](docker-compose.jenkins.yml) |
| Extra | Pasos de seguridad en el pipeline | Trivy escanea el código y la imagen Docker dentro del `Jenkinsfile` |

## El modelo (JDL)

- **Blog**: nombre y handle. Cada blog pertenece a un usuario.
- **Post**: título, contenido y fecha. Cada post pertenece a un blog.
- **Tag**: nombre. Un post puede tener muchos tags y un tag puede estar en muchos posts.

Configuración: monolito, login con JWT, Maven, Angular, H2 en desarrollo y PostgreSQL en producción.

## Cómo correrlo rápido

Hace falta Java 21, Node.js y Docker Desktop.

```bash
# App en modo desarrollo (base H2, no necesita nada más)
./mvnw
# → http://localhost:8080  (usuario admin / contraseña admin)
```

```bash
# Tests de unidad
./mvnw test -Dtest='BlogValidationUnitTest,PostTagUnitTest' -Dsurefire.failIfNoSpecifiedTests=false

# Tests E2E (con la app corriendo)
npm run e2e:trabajo-final     # Cypress
npm run e2e:playwright        # Playwright
```

```bash
# Todo en Docker: app + PostgreSQL + Ionic
./mvnw -Pprod -DskipTests package
cd blog-ionic && npm install && npm run build && cd ..
docker compose up -d --build

# Lo mismo pero con ELK
docker compose -f docker-compose.yml -f docker-compose.elk.yml up -d --build

# Jenkins
docker compose -f docker-compose.jenkins.yml up -d --build
```

## Direcciones

| Servicio | URL | Usuario |
|----------|-----|---------|
| App JHipster | http://localhost:8080 | admin / admin |
| App Ionic (PWA) | http://localhost:8100 | admin / admin |
| Kibana | http://localhost:5601 | sin login |
| Elasticsearch | http://localhost:9200 | sin login |
| Jenkins | http://localhost:8081 | admin / admin |

## Pipeline de Jenkins

1. **Checkout**: baja el código del repositorio de GitHub.
2. **Seguridad del código**: Trivy busca librerías con vulnerabilidades, claves escritas en el código y malas configuraciones.
3. **Tests de unidad**: corre los dos tests de unidad.
4. **Compilar .jar**: arma la app en modo producción.
5. **Imagen Docker**: construye la imagen de la app.
6. **Seguridad de la imagen**: Trivy escanea la imagen ya armada.
7. **Subir a Docker Hub**: publica la imagen (se activa con el parámetro `SUBIR_A_DOCKERHUB`).

Si Trivy encuentra algo CRÍTICO, el build queda en amarillo (UNSTABLE) en lugar de verde.

## Tecnologías

JHipster 9.4.0 · Spring Boot · Angular · Java 21 · PostgreSQL · JUnit · Cypress · Playwright ·
Docker · Elasticsearch, Logstash y Kibana · Ionic · Angular Service Worker · Jenkins · Trivy

Documentación original de JHipster: https://www.jhipster.tech/documentation-archive/v9.4.0
