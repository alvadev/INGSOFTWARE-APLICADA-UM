# Imagen de Jenkins para el trabajo final.
# Parte de la imagen oficial (que ya trae Java 21) y le agrega:
#   - el cliente de Docker, para poder ejecutar "docker build" y "docker push"
#   - los plugins necesarios
#   - la configuración automática (Configuration as Code)

FROM jenkins/jenkins:2.580.3-lts-jdk21

# Cliente de Docker copiado de la imagen oficial "docker:cli"
COPY --from=docker:29-cli /usr/local/bin/docker /usr/local/bin/docker
COPY --from=docker:29-cli /usr/local/libexec/docker/cli-plugins /usr/local/libexec/docker/cli-plugins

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
