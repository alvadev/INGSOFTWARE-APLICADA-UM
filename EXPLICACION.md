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
