// Pipeline de integración continua (paso 8 del trabajo final).
//
// Jenkins lee este archivo del repositorio y ejecuta las etapas (stages) en orden:
//   1. Bajar el código del repositorio
//   2. Correr los tests de unidad
//   3. Compilar el .jar en modo producción
//   4. Armar la imagen Docker
//   5. Subir la imagen a Docker Hub
// Si una etapa falla, las siguientes no se ejecutan.

pipeline {
    agent any

    parameters {
        booleanParam(name: 'SUBIR_A_DOCKERHUB', defaultValue: true,
            description: 'Destildar para probar sin internet: arma la imagen pero no la sube')
    }

    environment {
        // Nombre de la imagen en Docker Hub: <usuario>/blog
        IMAGEN = "${env.DOCKERHUB_USER ?: 'local'}/blog"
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
