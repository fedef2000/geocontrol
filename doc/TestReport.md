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

We adopted a **bottom-up integration approach** for testing *GeoControl*. This strategy allowed us to build confidence progressively, starting from the core components (repositories and services) and advancing toward full system integration. The testing process followed these main steps:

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

| Test case name | Object(s) tested | Test level | Technique used |
| :------------: | :--------------: | :--------: | :------------: |
|                |                  |            |                |

# Coverage

## Coverage of FR

<Report in the following table the coverage of functional requirements and scenarios(from official requirements) >

| Functional Requirement or scenario | Test(s) |
| :--------------------------------: | :-----: |
|                FRx                 |         |
|                FRy                 |         |
|                ...                 |         |

## Coverage white box

Report here the screenshot of coverage values obtained with jest-- coverage
