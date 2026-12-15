# Imagen de Jenkins para el trabajo final.
# Parte de la imagen oficial (que ya trae Java 21) y le agrega:
#   - el cliente de Docker, para poder ejecutar "docker build" y "docker push"
#   - Trivy, el escáner de seguridad que usa la etapa "Seguridad" del Jenkinsfile
#   - los plugins necesarios
#   - la configuración automática (Configuration as Code)

FROM jenkins/jenkins:2.580.3-lts-jdk21

# Cliente de Docker copiado de la imagen oficial "docker:cli"
COPY --from=docker:29-cli /usr/local/bin/docker /usr/local/bin/docker
COPY --from=docker:29-cli /usr/local/libexec/docker/cli-plugins /usr/local/libexec/docker/cli-plugins

# Trivy (de Aqua Security): busca vulnerabilidades conocidas (CVE) en las librerías,
# contraseñas olvidadas en el código y malas configuraciones en los Dockerfile.
COPY --from=aquasec/trivy:0.77.0 /usr/local/bin/trivy /usr/local/bin/trivy

# Git: permitir leer el repositorio montado aunque sus archivos sean de otro usuario
USER root
RUN git config --system --add safe.directory '*'
USER jenkins

# Plugins de Jenkins
COPY plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --plugin-file /usr/share/jenkins/ref/plugins.txt

# Configuración automática: usuario admin, credencial de Docker Hub y el job "blog"
COPY casc.yaml /var/jenkins_home/casc.yaml
ENV CASC_JENKINS_CONFIG=/var/jenkins_home/casc.yaml
# Salteamos el asistente de instalación porque la configuración ya viene hecha
ENV JAVA_OPTS="-Djenkins.install.runSetupWizard=false -Dhudson.plugins.git.GitSCM.ALLOW_LOCAL_CHECKOUT=true"
