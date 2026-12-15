// Pipeline de integración continua (paso 8 del trabajo final).
//
// Jenkins lee este archivo del repositorio y ejecuta las etapas (stages) en orden:
//   1. Bajar el código del repositorio
//   2. Seguridad del código: escanear el código con Trivy
//   3. Correr los tests de unidad
//   4. Compilar el .jar en modo producción
//   5. Armar la imagen Docker
//   6. Seguridad de la imagen: escanear la imagen con Trivy
//   7. Subir la imagen a Docker Hub
// Si una etapa falla, las siguientes no se ejecutan.
//
// Las etapas de seguridad muestran los problemas graves (HIGH y CRITICAL).
// Si encuentran alguno CRITICAL, el build queda "UNSTABLE" (amarillo) en vez de verde.
// No lo cortamos (rojo) para que la demo siga aunque salga una vulnerabilidad nueva;
// en un proyecto real se podría cortar ahí y no subir la imagen.

pipeline {
    agent any

    parameters {
        booleanParam(name: 'SUBIR_A_DOCKERHUB', defaultValue: true,
            description: 'Destildar para probar sin internet: arma la imagen pero no la sube')
    }

    environment {
        // Nombre de la imagen en Docker Hub: <usuario>/blog
        IMAGEN = "${env.DOCKERHUB_USER ?: 'local'}/blog"
        // Opciones de Trivy que usan todas las etapas de seguridad:
        //   sin barra de progreso, sin buscar actualizaciones de Trivy y usando la base
        //   de vulnerabilidades ya descargada (se actualiza una vez en "Seguridad del código").
        TRIVY = 'trivy --no-progress --skip-version-check --skip-db-update --skip-java-db-update'
    }

    options {
        timestamps()
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    stages {
        stage('Checkout') {
            steps {
                // Baja el código del repositorio configurado en el job
                checkout scm
            }
        }

        stage('Seguridad del código') {
            steps {
                // Actualiza la base de vulnerabilidades conocidas (CVE). Sin internet sigue
                // con la que ya tenía guardada (volumen trivy-cache).
                sh 'trivy image --download-db-only --no-progress --skip-version-check && trivy image --download-java-db-only --no-progress --skip-version-check || echo "Sin internet: se usa la base de vulnerabilidades guardada"'

                // Escanea los archivos del repositorio:
                //   vuln      -> librerías con vulnerabilidades conocidas (package-lock.json, pom.xml)
                //   secret    -> contraseñas o claves escritas en el código
                //   misconfig -> malas configuraciones (por ejemplo en los Dockerfile)
                sh "${TRIVY} fs --offline-scan --scanners vuln,secret,misconfig --severity HIGH,CRITICAL --skip-dirs node_modules,blog-ionic/node_modules,target ."

                // Control: si hay algo CRITICAL, el build queda amarillo (UNSTABLE)
                catchError(buildResult: 'UNSTABLE', stageResult: 'UNSTABLE', message: 'Trivy encontró problemas CRÍTICOS en el código') {
                    sh "${TRIVY} fs --offline-scan --scanners vuln,secret,misconfig --severity CRITICAL --exit-code 1 --quiet --skip-dirs node_modules,blog-ionic/node_modules,target ."
                }
            }
        }

        stage('Tests de unidad') {
            steps {
                sh 'chmod +x mvnw'
                sh "./mvnw -ntp test -Dtest='BlogValidationUnitTest,PostTagUnitTest' -Dsurefire.failIfNoSpecifiedTests=false"
            }
            post {
                always {
                    // Muestra el resultado de los tests en la página del build
                    junit 'target/surefire-reports/*.xml'
                }
            }
        }

        stage('Compilar .jar') {
            steps {
                sh './mvnw -ntp -Pprod clean package -DskipTests'
            }
        }

        stage('Imagen Docker') {
            steps {
                // Usa el Dockerfile de la raíz del proyecto.
                // Dos etiquetas: el número de build (ej. blog:7) y "latest".
                sh "docker build -t ${IMAGEN}:${BUILD_NUMBER} -t ${IMAGEN}:latest ."
            }
        }

        stage('Seguridad de la imagen') {
            steps {
                // Escanea la imagen ya armada: el sistema operativo base (Ubuntu) y
                // todas las librerías Java que quedaron dentro del .jar (Spring, Tomcat, Jackson...)
                sh "${TRIVY} image --scanners vuln --severity HIGH,CRITICAL ${IMAGEN}:${BUILD_NUMBER}"

                catchError(buildResult: 'UNSTABLE', stageResult: 'UNSTABLE', message: 'Trivy encontró vulnerabilidades CRÍTICAS en la imagen') {
                    sh "${TRIVY} image --scanners vuln --severity CRITICAL --exit-code 1 --quiet ${IMAGEN}:${BUILD_NUMBER}"
                }
            }
        }

        stage('Subir a Docker Hub') {
            when {
                expression { params.SUBIR_A_DOCKERHUB }
            }
            steps {
                // Las credenciales se guardan en Jenkins (id "dockerhub"), nunca en el código
                withCredentials([usernamePassword(credentialsId: 'dockerhub',
                        usernameVariable: 'DH_USER', passwordVariable: 'DH_TOKEN')]) {
                    sh 'echo "$DH_TOKEN" | docker login -u "$DH_USER" --password-stdin'
                    sh "docker push ${IMAGEN}:${BUILD_NUMBER}"
                    sh "docker push ${IMAGEN}:latest"
                }
            }
            post {
                always {
                    sh 'docker logout || true'
                }
            }
        }
    }

    post {
        success {
            echo "Listo: imagen ${IMAGEN}:${BUILD_NUMBER}"
        }
    }
}
