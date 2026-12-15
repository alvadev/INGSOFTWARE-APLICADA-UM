# Cómo instalar y correr el proyecto en la laptop

Esta guía es para dejar todo andando en tu laptop y poder presentarlo en la
facultad aunque haya mala conexión. Se va a ir completando a medida que
agreguemos Docker, ELK, Ionic y Jenkins.

## 1. Programas a instalar (una sola vez, con buena conexión)

| Programa       | Versión                                 | Para qué                          |
| -------------- | --------------------------------------- | --------------------------------- |
| Git            | cualquiera reciente                     | Bajar el repositorio              |
| Java (JDK)     | **21** (por ejemplo Eclipse Temurin 21) | Compilar y correr el backend      |
| Node.js        | **24 o más nuevo** (LTS)                | Frontend Angular, Cypress e Ionic |
| Docker Desktop | reciente                                | Deploy, ELK, Jenkins              |
| VS Code        | opcional                                | Editar y mostrar el código        |

Para comprobar: `git --version`, `java -version`, `node -v`, `docker --version`.

En Windows se instalan con winget (desde PowerShell; Windows pide permiso de administrador):

```powershell
winget install --id EclipseAdoptium.Temurin.21.JDK -e
winget install --id OpenJS.NodeJS.LTS -e
```

Ojo con Java: el proyecto acepta **solo el 21 (o el 25)**. Si tenés otro JDK instalado
(por ejemplo el 22), abrí una terminal nueva y fijate que `java -version` diga 21;
el instalador de Temurin pone su `JAVA_HOME` y lo deja primero en el PATH. Con Node
el proyecto pide 24 o más nuevo: con el 20 fallan Angular, Ionic y Cypress.

No hace falta instalar Maven ni JHipster: el proyecto trae `./mvnw` (Maven
incluido). JHipster solo se usa para volver a generar desde el JDL:
`npm install -g generator-jhipster@9.4.0`.

## 2. Bajar el proyecto y las dependencias

```bash
git clone https://github.com/alvadev/INGSOFTWARE-APLICADA-UM.git blog
cd blog
npm install            # dependencias del frontend y Cypress (descarga Cypress)
npx playwright install chromium   # descarga el navegador que usa Playwright
./mvnw -DskipTests package   # descarga dependencias de Java y compila
```

En Windows (PowerShell) usá `.\mvnw.cmd` en lugar de `./mvnw`, o la terminal Git Bash.
La primera compilación tarda bastante (en la laptop, unos 30 minutos) porque baja todo.

Hacé este paso **en tu casa**, con buena conexión. Después todo queda guardado en
la laptop (`node_modules`, `~/.m2`, `~/.cache/Cypress` y el Chromium de Playwright) y funciona sin internet.

## 3. Correr la aplicación

```bash
./mvnw
```

Abrir http://localhost:8080 y entrar con **admin / admin**.
En modo desarrollo usa una base H2 en un archivo (`target/h2db`), así que no
necesita ninguna base de datos instalada, y carga datos de ejemplo.

## 4. Correr los tests

Tests de unidad (paso 2 de la consigna):

```bash
./mvnw test -Dtest='BlogValidationUnitTest,PostTagUnitTest' -Dsurefire.failIfNoSpecifiedTests=false
```

Tests E2E con Cypress (paso 3). Con la app corriendo en otra terminal:

```bash
npm run e2e:trabajo-final     # corre los 3 tests sin ventana
npx cypress open              # abre Cypress con ventana, para mostrarlo en vivo
```

En `npx cypress open` elegí "E2E Testing", después un navegador, y abrí la
carpeta `trabajo-final`.

Test E2E en Playwright (crea un blog y lo borra). Con la app corriendo:

```bash
npm run e2e:playwright        # sin ventana, muestra el resultado en la terminal
npm run e2e:playwright:ui     # abre Playwright con ventana, para mostrarlo en vivo
npx playwright show-report target/playwright/reporte   # reporte HTML de la última corrida
```

En la ventana de `e2e:playwright:ui` apretá el triángulo ▶ al lado del test y
mirá a la derecha cómo va haciendo cada paso. También anda contra Docker
(`docker compose up -d`), porque los dos usan http://localhost:8080.

## 5. Deploy en Docker (paso 4) + app Ionic

Con Docker Desktop abierto:

```bash
./mvnw -Pprod -DskipTests package          # compila el .jar en modo producción
cd blog-ionic && npm install && npm run build && cd ..   # compila la app Ionic
docker compose up -d --build               # levanta app + PostgreSQL + Ionic
```

Esperá unos 30 segundos y abrí:

- http://localhost:8080 → app JHipster (admin / admin)
- http://localhost:8100 → app Ionic (admin / admin). En Chrome usá F12 → "Toggle device toolbar" para verla como celular.

Ver los contenedores: `docker compose ps`. Ver los logs: `docker compose logs -f app`.
Apagar: `docker compose down` (los datos quedan guardados en un volumen;
`docker compose down -v` los borra).

Ojo: si ya tenés `./mvnw` corriendo, apagalo antes, porque los dos usan el puerto 8080.

**Si en Windows `docker compose up --build` falla con `changes out of order`** (pasa con
Docker Desktop viejo, por ejemplo el 4.27 con Docker 25), usá el armador de imágenes
clásico. En PowerShell, en la misma terminal, antes del `docker compose`:

```powershell
$env:DOCKER_BUILDKIT = "0"
```

Vale para esa terminal; en una terminal nueva hay que volver a ponerlo. Actualizar
Docker Desktop también lo arregla.

## 6. Mostrar la PWA sin conexión (paso 7)

1. Abrí http://localhost:8100 en Chrome, entrá y mirá la lista de posts.
2. Recargá una vez (así el service worker ya guardó todo).
3. F12 → pestaña **Network** → cambiá "No throttling" por **Offline**.
4. Recargá: la app abre igual, muestra los posts guardados y el aviso amarillo "Sin conexión".
5. En F12 → **Application** → _Service workers_ y _Cache storage_ se ve lo que guardó.

También podés apagar la app con `docker compose stop app` y recargar: los posts se siguen viendo.

Si querés probar la app Ionic en modo desarrollo (como en la clase 12), con la app
JHipster corriendo en el 8080: `npm install -g @ionic/cli` una vez, y después
`cd blog-ionic && ionic serve --port 8200` (abre http://localhost:8200; el 8100 lo
usa Docker). También funciona `ionic build` en vez de `npm run build`. En ese modo el
service worker está apagado; para lo offline usá la versión de Docker.

## 7. Servidor de logs ELK (paso 5)

```bash
docker compose -f docker-compose.yml -f docker-compose.elk.yml up -d --build
```

Tarda 1 o 2 minutos (Elasticsearch es pesado: dejale a Docker Desktop al menos
4 GB de memoria en Settings → Resources). Después:

1. Usá un poco la app (crear un blog, un post) para generar logs.
2. Abrí Kibana en http://localhost:5601. El data view, el dashboard y la alerta
   **ya están cargados** (los carga solo el contenedor `kibana-setup`; con
   `docker compose ... logs kibana-setup` se ve que dijo "OK").
3. Menú ☰ → **Dashboards** → **Blog - Logs de la aplicación**, o directo:
   http://localhost:5601/app/dashboards#/view/blog-dashboard
4. Menú ☰ → **Discover**: ahí están los logs uno por uno. Probá buscar
   `log_level : "WARN"` o `log_message : "Login fallido"`.

**Demo de la alerta (logins fallidos):** en http://localhost:8080 intentá entrar 5
veces con `admin` y una contraseña incorrecta (de 4 letras o más: una más corta la
app la rechaza de entrada y no cuenta como login fallido). Los logs viajan por UDP y alguno se puede perder, así que si el
contador queda en 4, probá una o dos veces más. En el dashboard sube el contador
"Logins fallidos" y en 1 minuto, como mucho, la alerta se activa: Menú ☰ →
**Stack Management** → **Rules** → "Muchos logins fallidos" → estado **Active**.
También se ve el aviso en el log de Kibana:

```bash
docker compose -f docker-compose.yml -f docker-compose.elk.yml logs kibana | grep ALERTA
```

En PowerShell, en vez de `grep ALERTA` va `Select-String ALERTA`.

Si alguna vez borrás el dashboard, se vuelve a cargar con:
`docker compose -f docker-compose.yml -f docker-compose.elk.yml run --rm kibana-setup`

Para apagar todo: `docker compose -f docker-compose.yml -f docker-compose.elk.yml down`.

## 8. Jenkins (paso 8)

Una sola vez: crear un **Access Token** en Docker Hub (Account settings →
Personal access tokens, con permiso Read & Write) y copiar la configuración:

```bash
cp .env.example .env
# editar .env: DOCKERHUB_USER, DOCKERHUB_TOKEN y (GIT_REPO_URL ya apunta al repo de GitHub)
docker compose -f docker-compose.jenkins.yml up -d --build
```

En PowerShell, en vez de `cp` va `copy .env.example .env`, y el `.env` se edita con
`notepad .env`.

Abrí http://localhost:8081 (admin / admin). Ya está el job **blog** creado.
Entrá → **Build with Parameters** → **Build**. En "Stage View" se ven las etapas.
La primera vez el botón dice **Build Now** (sin parámetros), porque Jenkins recién
conoce el parámetro SUBIR_A_DOCKERHUB después de leer el Jenkinsfile en ese primer
build; esa primera vez intenta subir la imagen, así que conviene tener ya el `.env`
completo. Pasa lo mismo **cada vez que se reinicia Jenkins** (por ejemplo después de
cambiar el `.env`), porque la configuración automática vuelve a crear el job.

Memoria: con 8 GB de RAM, apagá la app y ELK antes de correr un build
(`docker compose -f docker-compose.yml -f docker-compose.elk.yml stop`), porque el
build compila Java y Angular y usa mucha memoria.
Las etapas **Seguridad del código** y **Seguridad de la imagen** muestran en
**Console Output** la tabla de Trivy con las vulnerabilidades HIGH y CRITICAL. Si
hubiera alguna CRITICAL, el build queda amarillo (UNSTABLE) en vez de verde.
Al terminar, la imagen aparece en tu cuenta de Docker Hub como `<usuario>/blog`.

Sin internet en la facultad: poné `GIT_REPO_URL=file:///repo` en `.env` (lee la
carpeta del proyecto, solo lo que tenga commit) y al correr el build destildá
**SUBIR_A_DOCKERHUB**: arma la imagen pero no la sube.

La primera vez el build tarda (descarga dependencias de Maven y Node, y Trivy baja
su base de vulnerabilidades: unos 1,1 GB de descarga y 3,5 GB en disco). En la
laptop el primero tardó unos 14 minutos. Las siguientes son más rápidas.

## 9. Lista para el día de la presentación (sin depender de internet)

Hacé todo esto en tu casa, con buena conexión, al menos una vez:

- [ ] Pasos 2 a 4 (dependencias de Java, Node, Cypress y Playwright quedan guardadas).
- [ ] `cd blog-ionic && npm install`.
- [ ] Levantar una vez la app, ELK y Jenkins con los comandos de arriba. Así quedan
      descargadas todas las imágenes: `eclipse-temurin:21-jre`, `postgres:18.6`,
      `nginx:1.29-alpine`, `elasticsearch`, `logstash` y `kibana` 8.19.26, `jenkins/jenkins`, `docker:29-cli`
      y `aquasec/trivy:0.77.0`.
- [ ] Correr el build de Jenkins una vez (deja lista la caché de Maven y la base de
      vulnerabilidades de Trivy; sin internet se usa la guardada).
- [ ] Comprobar con `docker images` que están todas.

El día de la presentación, abrí Docker Desktop un rato antes y levantá todo con
anticipación: Elasticsearch y Jenkins tardan en arrancar.
