
pipeline {
    agent any

    tools {
        nodejs 'NodeJS-22'
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'Mini-Notes repository is connected!'
            }
        }

        stage('Build Information') {
            steps {
                echo 'Jenkins pipeline is running successfully!'
                echo 'Next, we will add testing and Docker stages.'
            }
        }

        stage('Node.js Setup Check') {
            steps {
                echo 'Checking Node.js and npm versions...'
                sh 'node --version'
                sh 'npm --version'
            }
        }
    }
}
