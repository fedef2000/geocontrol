# Test Report

<The goal of this document is to explain how the application was tested, detailing how the test cases were defined and what they cover>

# Contents

- [Test Report](#test-report)
- [Contents](#contents)
- [Dependency graph](#dependency-graph)
- [Integration approach](#integration-approach)
- [Tests](#tests)
- [Coverage](#coverage)
  - [Coverage of FR](#coverage-of-fr)
  - [Coverage white box](#coverage-white-box)

# Dependency graph

     <report the here the dependency graph of GeoControl>

![Dependency Graph](img/dependency_graph.jpg)

# Integration approach

    <Write here the integration sequence you adopted, in general terms (top down, bottom up, mixed) and as sequence

    (ex: step1: unit A, step 2: unit A+B, step 3: unit A+B+C, etc)>

    <Some steps may  correspond to unit testing (ex step1 in ex above)>

    <One step will  correspond to API testing, or testing unit route.js>

We adopted a **bottom-up integration approach** for testing GeoControl. This strategy allowed us to build confidence progressively, starting from the core components (repositories and services) and advancing toward full system integration. The testing process followed these main steps:

### Step 1: Unit Testing of Repositories and Services

- **Modules tested:** All data repositories (e.g., `UserRepository`, `NetworkRepository`, `GatewayRepository`, `SensorRepository`, `MeasurementRepository`) and core business logic services.
- **Goal:** Validate correctness of isolated components responsible for data persistence and application logic.
- **Approach:** Bottom-up — this layer forms the foundation of the application.
- **Test Strategy:**
  - For each repository, we developed **two separate test suites**:
    - One with the **underlying database mocked**, allowing fast, isolated testing of query logic and method contracts.
    - One using an **in-memory SQLite database**, providing a more realistic environment to verify integration with actual database behavior (e.g., constraint enforcement, relations).

### Step 2: Integration of Controllers

- **Modules tested:** Controllers connected to the services tested in Step 1.
- **Goal:** Ensure that each controller correctly invokes its respective services and returns expected responses.
- **Approach:** Continued bottom-up integration.

### Step 3: Integration of API Routes

- **Modules tested:** Express.js route definitions and middleware.
- **Goal:** Validate that API endpoints are correctly wired to controllers and that middleware (e.g., authentication) behaves as expected.

### Step 4: End-to-End Testing

- **System tested:** Full application stack including frontend, backend, and database layers.
- **Goal:** Validate real-world user scenarios, from login to data operations, across all integrated components.

This structured bottom-up approach enabled us to thoroughly test the GeoControl application, ensuring robust and reliable behavior at each layer of the system before moving to full-stack testing.

# Tests

    <in the table below list the test cases defined For each test report the object tested, the test level (API, integration, unit) and the technique used to define the test case (BB/ eq partitioning, BB/ boundary, WB/ statement coverage, etc)> <split the table if needed>

### Legend

- **WB:** White Box
- **SC:** Statement coverage
- **DC:** Decision coverage

|              Test case name               |                                 Object(s) tested                                 | Test level  |  Technique used   |
| :---------------------------------------: | :------------------------------------------------------------------------------: | :---------: | :---------------: |
|           e2e get all networks            |                                 `GET /networks`                                  |     API     | Use case coverage |
|           e2e create a network            |                                 `POST /networks`                                 |     API     | Use case coverage |
|          e2e get single network           |                             `GET /networks/:netCode`                             |     API     | Use case coverage |
|           e2e delete a network            |                           `DELETE /networks/:netCode`                            |     API     | Use case coverage |
|           e2e update a network            |                            `PATCH /networks/:netCode`                            |     API     | Use case coverage |
|     e2e get all gateways in a network     |                        `GET /networks/:netCode/gateways`                         |     API     | Use case coverage |
|     e2e create a gateway in a network     |                        `POST /networks/:netCode/gateways`                        |     API     | Use case coverage |
|    e2e get single gateway in a network    |                  `GET /networks/:netCode/gateways/:gatewayCode`                  |     API     | Use case coverage |
|     e2e delete a gateway in a network     |                `DELETE /networks/:netCode/gateways/:gatewayCode`                 |     API     | Use case coverage |
|     e2e update a gateway in a network     |                 `PATCH /networks/:netCode/gateways/:gatewayCode`                 |     API     | Use case coverage |
|     e2e get all sensors in a gateway      |              `GET /networks/:netCode/gateways/:gatewayCode/sensors`              |     API     | Use case coverage |
|     e2e create a sensor in a gateway      |             `POST /networks/:netCode/gateways/:gatewayCode/sensors`              |     API     | Use case coverage |
|    e2e get single sensor in a gateway     |        `GET /networks/:netCode/gateways/:gatewayCode/sensors/:sensorCode`        |     API     | Use case coverage |
|     e2e delete a sensor in a gateway      |      `DELETE /networks/:netCode/gateways/:gatewayCode/sensors/:sensorCode`       |     API     | Use case coverage |
|     e2e update a sensor in a gateway      |       `PATCH /networks/:netCode/gateways/:gatewayCode/sensors/:sensorCode`       |     API     | Use case coverage |
|    e2e create measurements in a sensor    | `POST /networks/:netCode/gateways/:gatewayCode/sensors/:sensorCode/measurements` |     API     | Use case coverage |
|     e2e get measurements in a sensor      | `GET /networks/:netCode/gateways/:gatewayCode/sensors/:sensorCode/measurements`  |     API     | Use case coverage |
|       e2e get outliers in a sensor        |   `GET /networks/:netCode/gateways/:gatewayCode/sensors/:sensorCode/outliers`    |     API     | Use case coverage |
|         e2e get stats in a sensor         |     `GET /networks/:netCode/gateways/:gatewayCode/sensors/:sensorCode/stats`     |     API     | Use case coverage |
|     e2e get measurements in a network     |                      `GET /networks/:netCode/measurements`                       |     API     | Use case coverage |
|       e2e get outliers in a network       |                        `GET /networks/:netCode/outliers`                         |     API     | Use case coverage |
|        e2e get stats in a network         |                          `GET /networks/:netCode/stats`                          |     API     | Use case coverage |
|             e2e get all users             |                                   `GET /users`                                   |     API     | Use case coverage |
|             e2e create a user             |                                  `POST /users`                                   |     API     | Use case coverage |
|            e2e get single user            |                               `GET /users/:userId`                               |     API     | Use case coverage |
|             e2e delete a user             |                             `DELETE /users/:userId`                              |     API     | Use case coverage |
|          e2e authenticate a user          |                                   `POST /auth`                                   |     API     | Use case coverage |
|       authentication service errors       |                                 `authService.ts`                                 |    unit     |   WB SC, WB DC    |
|        test internal server error         |                                `errorService.ts`                                 |    unit     |   WB SC, WB DC    |
| test mapDAOtoDTO and removeNullAttributes |                                `mapperService.ts`                                |    unit     |       WB SC       |
|       test Statistics computations        |                                `statsService.ts`                                 |    unit     |   WB SC, WB DC    |
|         mapperService integration         |                               `UserRepository.ts`                                |    unit     |   WB SC, WB DC    |
|     CRUD operations on the Repository     |                              `NetworkRepository.ts`                              |    unit     |   WB SC, WB DC    |
|     CRUD operations on the Repository     |                              `GatewayRepository.ts`                              |    unit     |   WB SC, WB DC    |
|     CRUD operations on the Repository     |                              `SensorRepository.ts`                               |    unit     |   WB SC, WB DC    |
|     CRUD operations on the Repository     |                            `MeasurementRepository.ts`                            |    unit     |   WB SC, WB DC    |
|         mapperService integration         |                               `userController.ts`                                | integration |  Incremental BU   |
| mapperService and Repository integration  |                              `networkController.ts`                              | integration |  Incremental BU   |
| mapperService and Repository integration  |                              `gatewayController.ts`                              | integration |  Incremental BU   |
| mapperService and Repository integration  |                              `sensorController.ts`                               | integration |  Incremental BU   |
| mapperService and Repository integration  |                            `measurementController.ts`                            | integration |  Incremental BU   |
|   Repository and Controller integration   |                                 `userRoutes.ts`                                  | integration |  Incremental BU   |
|   Repository and Controller integration   |                                `networkRoutes.ts`                                | integration |  Incremental BU   |
|   Repository and Controller integration   |                                `gatewayRoutes.ts`                                | integration |  Incremental BU   |
|   Repository and Controller integration   |                                `sensorRoutes.ts`                                 | integration |  Incremental BU   |
|   Repository and Controller integration   |                              `measurementRoutes.ts`                              | integration |  Incremental BU   |

# Coverage

## Coverage of FR

    <Report in the following table the coverage of functional requirements and scenarios(from official requirements) >

| Functional Requirement or scenario | Test(s) |
| :--------------------------------: | :-----: |
|         FR1 Authentication         |   10    |
|          FR2 Manage users          |   24    |
|        FR3 Manage networks         |   42    |
|        FR4 Manage gateways         |   50    |
|         FR5 Manage sensors         |   42    |
|      FR6 Manage measurements       |   53    |

## Coverage white box

    Report here the screenshot of coverage values obtained with `jest --coverage`

![Coverage](img/coverageFR.jpg)
