# Imagen Docker de la app Blog (paso 4 del trabajo final).
#
# Antes hay que compilar el .jar en modo producción:
#   ./mvnw -Pprod -DskipTests package
# Después se arma la imagen:
#   docker build -t blog .

# Imagen base: solo Java 21 (JRE), sin herramientas de compilación.
FROM eclipse-temurin:21-jre

WORKDIR /app

# Copiamos el .jar que generó Maven (backend + frontend Angular juntos)
COPY target/blog-*.jar app.jar

# La app escucha en el puerto 8080
EXPOSE 8080

# Comando que se ejecuta al iniciar el contenedor
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
