# Cómo instalar y correr el proyecto en la laptop

Esta guía es para dejar todo andando en tu laptop y poder presentarlo en la
facultad aunque haya mala conexión. Se va a ir completando a medida que
agreguemos Docker, ELK, Ionic y Jenkins.

## 1. Programas a instalar (una sola vez, con buena conexión)

| Programa       | Versión                                 | Para qué                          |
| -------------- | --------------------------------------- | --------------------------------- |
| Git            | cualquiera reciente                     | Bajar el repositorio              |
| Java (JDK)     | **21** (por ejemplo Eclipse Temurin 21) | Compilar y correr el backend      |
| Node.js        | **22** LTS                              | Frontend Angular, Cypress e Ionic |
| Docker Desktop | reciente                                | Deploy, ELK, Jenkins              |
| VS Code        | opcional                                | Editar y mostrar el código        |

Para comprobar: `git --version`, `java -version`, `node -v`, `docker --version`.

No hace falta instalar Maven ni JHipster: el proyecto trae `./mvnw` (Maven
incluido). JHipster solo se usa para volver a generar desde el JDL:
`npm install -g generator-jhipster@9.4.0`.

## 2. Bajar el proyecto y las dependencias

```bash
git clone <URL-del-repo> blog
cd blog
npm install            # dependencias del frontend y Cypress (descarga Cypress)
./mvnw -DskipTests package   # descarga dependencias de Java y compila
```

En Windows usá `mvnw.cmd` en lugar de `./mvnw`, o la terminal Git Bash.

Hacé este paso **en tu casa**, con buena conexión. Después todo queda guardado en
la laptop (`node_modules`, `~/.m2`, `~/.cache/Cypress`) y funciona sin internet.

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

## 5. Deploy en Docker (paso 4)

Con Docker Desktop abierto:

```bash
./mvnw -Pprod -DskipTests package   # compila el .jar en modo producción
docker compose up -d --build        # arma la imagen y levanta app + PostgreSQL
```

Esperá unos 30 segundos y abrí http://localhost:8080 (admin / admin).
Ver los contenedores: `docker compose ps`. Ver los logs: `docker compose logs -f app`.
Apagar: `docker compose down` (los datos quedan guardados en un volumen;
`docker compose down -v` los borra).

Ojo: si ya tenés `./mvnw` corriendo, apagalo antes, porque los dos usan el puerto 8080.
Los tests de Cypress también funcionan contra la app en Docker.

## 6. Para no depender de internet el día de la presentación

- Hacé los pasos 2 a 4 al menos una vez antes, con conexión.
- Corré `docker compose up -d --build` al menos una vez en tu casa: así quedan
  descargadas las imágenes `eclipse-temurin:21-jre` y `postgres:18.6`. Después
  no necesita internet. Lo mismo va a pasar con ELK y Jenkins.
- Llevá también el repo clonado: Jenkins puede leerlo desde la carpeta local
  si en la facultad no hay acceso a GitHub.
