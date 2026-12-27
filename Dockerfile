FROM node:24-alpine AS frontend
WORKDIR /ui
COPY web/package*.json ./
RUN npm ci
COPY web/ .
RUN npm run build
FROM maven:3.9-eclipse-temurin-21 AS backend
WORKDIR /project
COPY pom.xml .
COPY src src
COPY --from=frontend /ui/dist web/dist
RUN mvn -B package
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=backend /project/target/hireready-1.0.jar app.jar
RUN mkdir data && chown 10001:10001 data
USER 10001
EXPOSE 8080
ENTRYPOINT ["java","-jar","app.jar"]
