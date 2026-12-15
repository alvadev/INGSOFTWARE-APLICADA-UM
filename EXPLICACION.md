# Trabajo final: app "Blog" en JHipster

## 1. Qué JDL elegimos y por qué

Usamos **`blog.jh`**, que viene del repositorio oficial de ejemplos
(https://github.com/jhipster/jdl-samples). Es el mismo ejemplo que se vio en la
Clase 3 ("Ejemplo JHipster App"), así que el profesor ya lo conoce.

Es el más fácil de explicar porque tiene **solo 3 entidades** y cada tipo de
relación aparece una vez:

| Entidad  | Campos                                                                            | Qué representa                     |
| -------- | --------------------------------------------------------------------------------- | ---------------------------------- |
| **Blog** | `name` (texto, obligatorio, mín. 3 letras), `handle` (texto, obligatorio, mín. 2) | Un blog. Lo crea un usuario.       |
| **Post** | `title` (texto, obligatorio), `content` (texto largo), `date` (fecha y hora)      | Una publicación dentro de un blog. |
| **Tag**  | `name` (texto, obligatorio, mín. 2)                                               | Una etiqueta, por ejemplo "java".  |

Relaciones:

- **Blog → User (ManyToOne)**: muchos blogs pueden ser de un mismo usuario. `User` ya viene hecho por JHipster (es el usuario que hace login).
- **Post → Blog (ManyToOne)**: un blog tiene muchos posts, cada post pertenece a un blog.
- **Post ↔ Tag (ManyToMany)**: un post puede tener varias etiquetas y una etiqueta puede estar en varios posts. Esto crea una tabla intermedia `rel_post__tag` en la base de datos.

Lo que va entre paréntesis, por ejemplo `Post{blog(name)}`, indica qué campo
se muestra en la pantalla para elegir la relación (se ve el nombre del blog y
no su id).

`pagination Post, Tag with infinite-scroll` hace que las listas de posts y tags
carguen más resultados al bajar con la rueda del mouse, en vez de mostrar todo
de una vez.

## 2. Configuración de la aplicación (bloque `application`)

| Opción               | Valor        | En palabras simples                                                                                                                                            |
| -------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `applicationType`    | `monolith`   | Backend y frontend van juntos en un solo programa (un `.jar`).                                                                                                 |
| `authenticationType` | `jwt`        | Al hacer login el servidor devuelve un _token_. Ese token se manda en cada pedido a la API. Esto es lo que vamos a usar en Cypress para hacer "login por API". |
| `buildTool`          | `maven`      | Se compila con `./mvnw`.                                                                                                                                       |
| `clientFramework`    | `angular`    | El frontend web está hecho en Angular (igual que en clase).                                                                                                    |
| `devDatabaseType`    | `h2Disk`     | En desarrollo usa una base H2 guardada en un archivo, sin instalar nada.                                                                                       |
| `prodDatabaseType`   | `postgresql` | En producción (Docker) usa PostgreSQL.                                                                                                                         |
| `testFrameworks`     | `[cypress]`  | Prepara Cypress para los tests E2E.                                                                                                                            |

Versión usada: **JHipster 9.4.0** (Spring Boot 4.1, Angular 22, Java 21).

## 3. Cómo se generó y cómo se corre

```bash
npm install -g generator-jhipster@9.4.0
jhipster jdl blog.jh          # genera todo el proyecto (más de 500 archivos)

./mvnw                        # levanta backend + frontend en http://localhost:8080
# usuario: admin / contraseña: admin
```

Para el desarrollo del frontend con recarga automática: en otra terminal `./npmw start`
(abre en http://localhost:9000).

Lo que generó JHipster, por capas (de abajo hacia arriba):

- `src/main/java/.../domain/` → clases `Blog`, `Post`, `Tag` (entidades JPA = tablas).
- `src/main/java/.../repository/` → acceso a la base de datos (Spring Data).
- `src/main/java/.../web/rest/` → la **API REST**: `BlogResource`, `PostResource`, `TagResource` (por ejemplo `GET /api/blogs`).
- `src/main/resources/config/liquibase/` → scripts que crean las tablas.
- `src/main/webapp/app/entities/` → pantallas Angular para listar, crear, editar y borrar.

## 4. Verificación hecha

- La app compila (`./mvnw package -DskipTests`).
- Arranca y responde `UP` en `/management/health`.
- Login por API: `POST /api/authenticate` con `admin/admin` devuelve el token.
- Con ese token se creó un blog con `POST /api/blogs` y se listó con `GET /api/blogs`.

## 5. Plan para el resto de los requisitos

| #   | Requisito                 | Cómo lo vamos a hacer                                                                                                                                                                      |
| --- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2   | Dos tests de unidad       | Tests JUnit propios en `src/test/java`, por ejemplo uno que verifique `equals` de `Blog` y otro sobre la relación Post ↔ Tag (`addTag`/`removeTag`). Se corren con `./mvnw test`.          |
| 3   | Tres tests E2E en Cypress | En `src/test/javascript/cypress/e2e/`. Hacen login con `cy.request('POST', '/api/authenticate')`, guardan el token y después prueban: crear un blog, crear un post y ver la lista de tags. |
| 4   | Deploy en Docker          | `./mvnw -Pprod jib:dockerBuild` crea la imagen y `docker compose -f src/main/docker/app.yml up` levanta la app con PostgreSQL.                                                             |
| 5   | Servidor de logs ELK      | Un `docker-compose` con Elasticsearch, Logstash y Kibana. Los contenedores mandan sus logs a Logstash (driver `gelf` de Docker) y se ven en Kibana.                                        |
| 6   | App Ionic                 | Proyecto Ionic + Angular aparte, que hace login contra `/api/authenticate` y lista/crea posts usando la API del blog.                                                                      |
| 7   | Ionic como PWA offline    | Se agrega el _service worker_ de Angular (`ng add @angular/pwa`) y se cachean las respuestas de la API, para que se vea la lista sin conexión.                                             |
| 8   | Jenkins + Docker Hub      | Un `Jenkinsfile` en el repo: clona, compila, corre tests, arma la imagen Docker y la sube a Docker Hub con tus credenciales.                                                               |

Nota: JHipster ya genera muchos tests automáticamente. Para la entrega
escribimos **nuestros propios** tests, así podés explicar cada línea.

## 6. Tests propios (pasos 2 y 3)

### Tests de unidad (JUnit)

Están en `src/test/java/com/jhipster/demo/blog/domain/`. No levantan Spring ni
la base de datos: crean objetos en memoria y verifican el resultado.

- **`BlogValidationUnitTest`**: comprueba las reglas del JDL para `Blog`
  (`name` mínimo 3 letras, `handle` obligatorio). Un blog con nombre `"ab"` tiene
  que dar un error en el campo `name`.
- **`PostTagUnitTest`**: comprueba la relación ManyToMany. Agregar y quitar tags
  de un post, y que `tag.addEntry(post)` actualice los dos lados.

Se corren con
`./mvnw test -Dtest='BlogValidationUnitTest,PostTagUnitTest' -Dsurefire.failIfNoSpecifiedTests=false`.

### Tests E2E (Cypress)

Están en `src/test/javascript/cypress/e2e/trabajo-final/`. Se corren con la app
levantada y `npm run e2e:trabajo-final`.

| Test                   | Login             | Qué prueba                                                                                  |
| ---------------------- | ----------------- | ------------------------------------------------------------------------------------------- |
| `01-crear-blog`        | **Por API**       | Crea un blog desde el formulario y lo busca en la lista.                                    |
| `02-crear-post`        | **Por API**       | Crea un blog por API y después, desde la pantalla, un post dentro de ese blog.              |
| `03-login-y-crear-tag` | Por el formulario | Primero prueba que con contraseña incorrecta aparece un error, después entra y crea un tag. |

**Login por API, explicado:** en vez de escribir usuario y contraseña en la
pantalla, el test hace `cy.request('POST', '/api/authenticate', {username, password})`.
El servidor responde con un token JWT. Ese token se guarda en el
`sessionStorage` del navegador con la clave `jhi-authenticationToken`, que es
donde la app Angular lo busca. Al abrir la página, la app ya está logueada. Es
más rápido y no depende de la pantalla de login.

`cy.intercept` sirve para "escuchar" el pedido que hace la pantalla al guardar,
así el test puede ver que el servidor respondió `201 Created` y leer el id nuevo.

### Test E2E en Playwright (extra, temas de la cátedra)

Además de Cypress hay un test en **Playwright** (la herramienta de Microsoft que
vimos en clase): `src/test/javascript/playwright/crear-y-borrar-blog.spec.ts`.
La configuración está en `playwright.config.ts`, en la raíz.

Qué hace, paso a paso:

1. **Login por API**: con `request.post('/api/authenticate', ...)` pide el token JWT.
2. Con `page.addInitScript` guarda el token en el `sessionStorage` antes de que
   cargue la página, igual que en Cypress. La app arranca logueada.
3. Crea un blog en `/blog/new`, espera la respuesta `201` del backend
   (`page.waitForResponse`) y verifica que el blog aparece en la lista.
4. Lo borra con el botón "Eliminar" de su fila, confirma en el diálogo y
   verifica que ya no está. Así el test deja la base como estaba.

Por qué así:

- **Selectores estables**: en `playwright.config.ts` pusimos
  `testIdAttribute: 'data-cy'`, entonces `page.getByTestId('name')` busca
  `data-cy="name"`. Son atributos pensados para los tests (lo que recomendó el
  profesor y la clase de Playwright), no ids ni clases CSS que cambian con el diseño.
- **Auto-espera**: Playwright espera solo a que cada elemento aparezca y se
  pueda usar. No hay `sleep` ni esperas fijas, por eso el test no "parpadea".
- **Diferencias con Cypress**: Playwright usa `async/await`, corre en Chromium,
  Firefox y WebKit con la misma API, y si un test falla guarda una captura y un
  _trace_ (grabación paso a paso) en `target/playwright/`.

Se corre con la app levantada: `npm run e2e:playwright` (sin ventana) o
`npm run e2e:playwright:ui` (con ventana, para mostrarlo en vivo).

## 7. Deploy en Docker (paso 4)

Archivos nuevos en la raíz del proyecto:

- **`Dockerfile`**: la "receta" de la imagen. Parte de una imagen que solo tiene
  Java 21 (`eclipse-temurin:21-jre`), copia el `.jar` de la app y lo ejecuta con
  `java -jar`. El `.jar` ya trae adentro el backend y el frontend Angular.
- **`docker-compose.yml`**: levanta **dos contenedores** que se ven entre sí por
  una red de Docker:
  - `postgresql`: la base de datos (en producción ya no se usa H2).
  - `app`: nuestra app. Se conecta a la base con la URL
    `jdbc:postgresql://postgresql:5432/blog`. `postgresql` es el nombre del otro
    servicio, Docker lo traduce a la dirección del contenedor.
- `depends_on` con `service_healthy` hace que la app espere a que la base esté lista.
- El volumen `postgres-data` guarda los datos aunque se apague el contenedor.
- Las variables `SPRING_...` cambian la configuración sin tocar el código
  (factor III de los 12 factores: configuración en el entorno).

Comandos: `./mvnw -Pprod -DskipTests package` y después `docker compose up -d --build`.

## 8. Servidor de logs ELK (paso 5)

Archivos: `docker-compose.elk.yml` y `elk/logstash.conf`.

- **Elasticsearch** (puerto 9200) guarda los logs y permite buscarlos.
- **Logstash** recibe los logs, los procesa y los manda a Elasticsearch.
- **Kibana** (http://localhost:5601) es la página web para verlos y buscarlos.

¿Cómo llegan los logs? Docker tiene "logging drivers". Al contenedor `app` le
pusimos el driver **`gelf`**: todo lo que la app escribe en la consola, Docker lo
manda por UDP a Logstash (puerto 12201). La app no sabe nada de ELK, no hubo que
tocar el código (factor XI de los 12 factores: los logs como flujo de eventos).

En `logstash.conf`, el filtro `grok` separa cada línea de Spring Boot en campos:
`log_level` (INFO, WARN, ERROR, DEBUG), `logger` (la clase) y `log_message`. Así en
Kibana se puede filtrar, por ejemplo, `log_level : "WARN"`.

Para que haya movimiento en la demo, con ELK la app usa nivel DEBUG para nuestro
paquete: cada pedido a la API escribe un log como
`REST request to save Blog : Blog{name='Blog con logs'...}`.

### Extra: dashboard y alerta en Kibana

El profe dijo que suma armar en Kibana un **tablero (dashboard)** y una **alerta**
cuando un evento se repite. Está todo en la carpeta `elk/kibana/` y **se carga solo**:
el contenedor `kibana-setup` espera a que Kibana esté listo, ejecuta
`cargar-kibana.sh` (que usa la API de Kibana con `curl`) y termina.

- **Data view** `blog-logs` (índices `blog-logs-*`): le dice a Kibana dónde están los logs.
- **Dashboard "Blog - Logs de la aplicación"** (`dashboard.ndjson`, exportado de Kibana):
  - Logins fallidos (cantidad).
  - Errores y advertencias (WARN + ERROR).
  - Logs por nivel (torta) y logs por nivel en el tiempo (barras por minuto).
  - Clases que más escriben logs.
  - Tabla con los últimos WARN y ERROR.
    Se actualiza solo cada 30 segundos y muestra la última hora.
- **Alerta "Muchos logins fallidos (posible ataque de fuerza bruta)"**
  (`alerta-logins-fallidos.json`): cada 1 minuto Kibana busca en Elasticsearch los
  logs con el texto `Login fallido`. Si en los últimos 5 minutos hay **5 o más**,
  la alerta se activa y escribe un aviso en el log de Kibana
  (conector "Server log", `conector.json`). Se ve en Kibana → Stack Management →
  Rules, con estado **Active**.

Para que haya un evento que contar, le agregamos a la app **un log propio**: en
`AuthenticateController.java`, cuando alguien pone mal el usuario o la contraseña,
se escribe `WARN ... Login fallido para el usuario 'admin'`. Antes ese caso no
dejaba un log claro.

¿Por qué sirve? Es la categoría **A09:2025 del OWASP Top 10, "Fallas en el
Registro, Alerta y Monitoreo de Seguridad"**: si nadie mira
los logs, un ataque de fuerza bruta (probar muchas contraseñas) pasa desapercibido.
De paso, al usuario se le quitan los saltos de línea antes de escribirlo en el log,
para que nadie pueda inventar líneas de log falsas (_log injection_).

## 9. App Ionic y PWA (pasos 6 y 7)

Carpeta `blog-ionic/`. Es una app Angular con componentes de **Ionic**
(`@ionic/angular`), con aspecto de app de celular.

- **Login** (`pages/login.page.ts`): llama a `POST /api/authenticate` y guarda el token.
- **Lista de posts** (`pages/posts.page.ts`): `GET /api/posts`. Muestra título, contenido, blog, fecha y tags.
- **Nuevo post** (`pages/post-nuevo.page.ts`): elige el blog (`GET /api/blogs`) y guarda con `POST /api/posts`.
- `services/api.service.ts` tiene todas las llamadas a la API, en un solo lugar.
- `services/token.interceptor.ts` agrega `Authorization: Bearer <token>` a cada pedido.
- `services/auth.guard.ts` manda al login si no hay token.

**Cómo llega a la API:** en Docker, la app Ionic la sirve un **nginx**
(`blog-ionic/nginx.conf`) en http://localhost:8100. nginx reenvía todo lo que
empieza con `/api` al contenedor `app`. Como para el navegador todo viene del
mismo lugar, no hay problemas de CORS.

**PWA y sin conexión:**

- `manifest.webmanifest`: nombre, íconos y colores. Permite "instalar" la app.
- **Service worker** (`ngsw-worker.js`, se agregó con `ng add @angular/pwa`): es un
  programa que el navegador deja corriendo entre la app y la red.
- `ngsw-config.json` dice qué guardar:
  - `assetGroups`: los archivos de la app (HTML, JS, CSS, íconos). Se guardan al
    abrirla por primera vez, así la app abre aunque no haya internet.
  - `dataGroups` → `api-blog`: las respuestas de `/api/posts` y `/api/blogs` con
    estrategia **`freshness`**: primero intenta la red; si no responde en 3
    segundos o no hay conexión, devuelve la última respuesta guardada.
- Sin conexión aparece un aviso amarillo y se desactiva el botón de nuevo post
  (crear necesita el servidor).

Probado: con la red cortada, al recargar se siguen viendo los posts (ver
`ionic-sin-conexion.png`).

## 10. Jenkins (paso 8)

Archivos: `Jenkinsfile`, `docker-compose.jenkins.yml` y la carpeta `jenkins/`.

El **`Jenkinsfile`** es el pipeline: la lista de etapas que Jenkins ejecuta:

1. **Checkout**: baja el código del repositorio.
2. **Seguridad del código** (extra): escanea el repositorio con Trivy (ver abajo).
3. **Tests de unidad**: si fallan, se corta acá y no se publica nada.
4. **Compilar .jar** en modo producción.
5. **Imagen Docker**: `docker build` con el mismo `Dockerfile` del paso 4, con dos
   etiquetas: el número de build (`usuario/blog:7`) y `latest`.
6. **Seguridad de la imagen** (extra): escanea la imagen recién armada con Trivy.
7. **Subir a Docker Hub**: `docker login` y `docker push`. El usuario y el token
   están guardados como credencial en Jenkins (id `dockerhub`), no en el código.

El servidor Jenkins corre en Docker (http://localhost:8081) y **se configura solo**
con _Configuration as Code_ (`jenkins/casc.yaml`): crea el usuario admin, la
credencial de Docker Hub y el job `blog`. El job revisa el repositorio cada 5
minutos (`pollSCM`) y, si hay commits nuevos, corre el pipeline.

Jenkins usa el Docker de la máquina (se monta `/var/run/docker.sock`), por eso
la imagen que arma queda en la misma laptop.

### Extra: pasos de seguridad en el pipeline (Trivy)

El profe dijo que suma agregar al pipeline pasos que analicen la seguridad del
código. Usamos **Trivy** (de Aqua Security, gratis y de código abierto), que viene
instalado en la imagen de Jenkins (`jenkins/Dockerfile`). Es un escáner: compara lo
que usa el proyecto contra una base de datos de **vulnerabilidades conocidas (CVE)**.

- **Seguridad del código** (`trivy fs`), antes de compilar. Revisa 3 cosas:
  - `vuln`: librerías con vulnerabilidades conocidas (`package-lock.json`, `pom.xml`).
  - `secret`: contraseñas o claves escritas en el código por error.
  - `misconfig`: malas configuraciones, por ejemplo un `Dockerfile` que corre como root.
- **Seguridad de la imagen** (`trivy image`), después de armarla. Revisa el sistema
  operativo base (Ubuntu) y todas las librerías Java que quedaron dentro del `.jar`.

Cada etapa muestra en la consola los problemas graves (**HIGH** y **CRITICAL**).
Si hay alguno **CRITICAL**, el build queda **UNSTABLE** (amarillo). No lo cortamos
en rojo para que la demo no se rompa si mañana aparece una vulnerabilidad nueva; en
un proyecto real se podría cortar y no subir la imagen.

**Lo que encontró de verdad:** el primer escaneo de la imagen mostró **4
vulnerabilidades CRÍTICAS en Tomcat 11.0.24** (el servidor web que trae Spring
Boot 4.1.1). Lo corregimos en el `pom.xml` forzando `tomcat.version` a 11.0.25, y
el escaneo pasó a 0 críticas. Ese es el sentido de tenerlo en la integración
continua: el problema se detecta solo, en cada build, antes de publicar la imagen.
Quedan algunas HIGH (por ejemplo en Jackson y en `@angular/router`) que se ven en el
reporte; se arreglan actualizando JHipster/Spring Boot cuando salga la versión nueva.

Esto se relaciona con lo que se ve en la materia sobre **DevSecOps** (seguridad
dentro del pipeline, "shift left": encontrar los problemas lo antes posible) y con
la categoría **A03:2025 del OWASP Top 10, "Fallas en la Cadena de Suministro de
Software"** (usar librerías de terceros con vulnerabilidades conocidas).

Sin internet, Trivy usa la base de vulnerabilidades que ya tenía guardada (volumen
`trivy-cache`), así que el pipeline funciona igual en la facultad.
