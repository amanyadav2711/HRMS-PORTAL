FROM maven:3.9-eclipse-temurin-21 AS build
ARG MODULE
ARG APP_NAME
WORKDIR /src
COPY ${MODULE}/pom.xml .
COPY ${MODULE}/src ./src
RUN if [ ! -f src/main/resources/application.properties ]; then printf 'spring.application.name=%s\nspring.config.import=configserver:http://config:8888\n' "$APP_NAME" > src/main/resources/application.properties; fi
RUN --mount=type=cache,target=/root/.m2,sharing=locked mvn -B -ntp -DskipTests package && cp target/*.jar /app.jar
FROM eclipse-temurin:21-jre-jammy
WORKDIR /app
COPY --from=build /app.jar app.jar
USER 10001
ENTRYPOINT ["java","-jar","app.jar"]
