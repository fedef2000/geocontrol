# Requirements Document - GeoControl

Date: 19<sup>th</sup> of April 2025

Version: V1 - description of Geocontrol as described in the swagger

| Version number | Change                                                |
|:--------------:|:-----------------------------------------------------:|
| V1             | Description of Geocontrol as described in the swagger |

# Contents


- [Requirements Document - GeoControl](#requirements-document---geocontrol)
- [Contents](#contents)
- [Informal description](#informal-description)
- [Business Model](#business-model)
  - [Who are the customers of GeoControl?](#who-are-the-customers-of-geocontrol)
  - [Why do they need GeoControl?](#why-do-they-need-geocontrol)
  - [How does GeoControl generate revenue?](#how-does-geocontrol-generate-revenue)
- [Stakeholders](#stakeholders)
- [Context Diagram and interfaces](#context-diagram-and-interfaces)
  - [Context Diagram](#context-diagram)
  - [Interfaces](#interfaces)
- [Stories and personas](#stories-and-personas)
- [Functional and non functional requirements](#functional-and-non-functional-requirements)
  - [Functional Requirements](#functional-requirements)
  - [Non Functional Requirements](#non-functional-requirements)
- [Use case diagram and use cases](#use-case-diagram-and-use-cases)
  - [Use case diagram](#use-case-diagram)
    - [Use case 1, Login](#use-case-1-login)
        - [Scenario 1.1](#scenario-11)
    - [Use case 2, Logout](#use-case-2-logout)
    - [Use case 3, View all Users](#use-case-3-view-all-users)
        - [Scenario 3.1](#scenario-31)
    - [Use case 4, View a single User](#use-case-4-view-a-single-user)
        - [Scenario 4.1](#scenario-41)
    - [Use case 5, Create User](#use-case-5-create-user)
        - [Scenario 5.1](#scenario-51)
    - [Use case 6, Delete User](#use-case-6-delete-a-user)
      - [Scenario 6.1](#scenario-61)
    - [Use Case 7, Create Network](#use-case-7-create-network)
      - [Scenario 7.1](#scenario-71)
    - [Use Case 8, Create Gateway](#use-case-8-create-gateway)
      - [Scenario 8.1](#scenario-81)
    - [Use Case 9, Create Sensor](#use-case-9-create-sensor)
      - [Scenario 9.1](#scenario-91)
    - [Use Case 10, Update Network](#use-case-10-update-network)
      - [Scenario 10.1](#scenario-101)
    - [Use Case 11, Update Gateway](#use-case-11-update-gateway)
      - [Scenario 11.1](#scenario-111)
    - [Use Case 12 Update Sensor](#use-case-12-update-sensor)
      - [Scenario 12.1](#scenario-121)
    - [Use Case 13, Delete Network](#use-case-13-delete-network)
      - [Scenario 13.1](#scenario-131)
    - [Use Case 14, Delete Gateway](#use-case-14-delete-gateway)
      - [Scenario 14.1](#scenario-141)
    - [Use Case 15, Delete Sensor](#use-case-15-delete-sensor)
      - [Scenario 15.1](#scenario-151)
    - [Use Case 16, Create Measurement](#use-case-16-create-measurement)
      - [Scenario 16.1](#scenario-161)
    - [Use Case 17, Retrieve all Networks](#use-case-17-retrieve-all-networks)
      - [Scenario 17.1](#scenario-171)
    - [Use Case 18, Retrieve a single Network](#use-case-18-retrieve-a-single-network)
      - [Scenario 18.1](#scenario-181)
    - [Use Case 19, Retrieve all Gateways](#use-case-19-retrieve-all-gateways)
      - [Scenario 19.1](#scenario-191)
    - [Use Case 20, Retrieve a single Gateway](#use-case-20-retrieve-a-single-gateway)
      - [Scenario 20.1](#scenario-201)
    - [Use Case 21, Retrieve all Sensors](#use-case-21-retrieve-all-sensors)
      - [Scenario 21.1](#scenario-211)
    - [Use Case 22, Retrieve a single Sensor](#use-case-22-retrieve-a-single-sensor)
      - [Scenario 22.1](#scenario-221)
    - [Use Case 23, Retrieve Measurements from a Network](#use-case-23-retrieve-measurements-from-a-network)
      - [Scenario 23.1](#scenario-231)
    - [Use Case 24, Retrieve Measurements from a Sensor](#use-case-24-retrieve-measurements-from-a-sensor)
      - [Scenario 24.1](#scenario-241)
- [Glossary](#glossary)
- [System Design](#system-design)
- [Deployment Diagram](#deployment-diagram)

# Informal description

GeoControl is a software system designed for monitoring physical and environmental variables in various contexts: from hydrogeological analyses of mountain areas to the surveillance of historical buildings, and even the control of internal parameters (such as temperature or lighting) in residential or working environments.  
The system infrastructure is composed of sensors, which perform the measurements; gateways, which are connected to sensors via a serial interface and transmit the collected data to the API; and networks, which are logical groupings of multiple gateways.  
There are three types of users who can interact with the system: viewers, who can only consult the data; operators, who can view data and manage measurements, sensors, gateways, and networks; and administrators, who have full access, including the ability to create, modify, and delete users.

# Business Model

## Who are the customers of GeoControl?

GeoControl is aimed at both public organizations and private companies that need continuous and reliable monitoring of physical and environmental parameters. Typical customers include local administrations, environmental agencies, infrastructure managers, and companies operating in sectors such as energy, construction, or facility management.

## Why do they need GeoControl?

GeoControl provides an automated and reliable system for monitoring physical variables in real-time. This enables organizations to optimize operational processes, improve safety, prevent damage, and make informed decisions based on accurate environmental data.

## How does GeoControl generate revenue?

GeoControl was initially commissioned by the Union of Mountain Communities of the Piedmont region for monitoring hydrogeological conditions. But the system can be commercialized and offered to both public and private entities. Revenue comes from project commissions and licensing fees for the software.

# Stakeholders

| Stakeholder name  | Description                                                                           |
|:-----------------:|:-------------------------------------------------------------------------------------:|
| Commissioner      | Public entity that commissioned the development of GeoControl                         |
| Private companies | Customers who purchase GeoControl for their own monitoring needs                      |
| Developer team    | Technical team responsible for the design, development, and maintenance of the system |
| Administrator     | User with full control over the system, including user management                     |
| Operator          | User who manages networks, gateways, sensors, and measurements within the system      |
| Viewer            | User with read-only access to monitoring data                                         |
| Environment       | Physical value that is sensed and stored into the system                              |

# Context Diagram and interfaces

## Context Diagram

![context_diagram.png](img/context_diagram.png)

## Interfaces

| Actor        | Logical Interface | Physical Interface                |
|:------------:|:-----------------:|:---------------------------------:|
| Viewer       | Website           | screen and keyboard, mobile phone |
| Operator     | Website           | screen and keyboard, mobile phone |
| Administator | Website           | screen and keyboard, mobile phone |

# Stories and personas

Persona 1: Luca, System Administrator (Admin Role)

Background: Works for the Union of Mountain Communities. Manages the overall sensor infrastructure. Goals:
Add or remove users (operators/viewers).
Organize networks for different municipalities.
Ensure data reliability (no more than 6 lost measurements per sensor/year).
sensor performance through statistics and outliers.  
User Stories:  
As an admin, I want to create new users and assign them roles so that only authorized people can access the system.  
As an admin, I want to define monitoring networks and configure gateways/sensors to match physical locations.

Persona 2: Sofia, Environmental Engineer (Operator Role)

Background: Works in the field to install and manage sensor hardware. Goals:
Register and update gateways and sensors in the system.
Input and verify sensor measurements.
Analyze trends in environmental variables.  
User Stories:
As an operator, I want to register a new sensor so I can start collecting data from it.
As an operator, I want to update gateway information if a device is replaced or relocated.
As an operator, I want to insert measurement data collected from the field.

Persona 3: Marco, City Planner (Viewer Role)

Background: Uses data for urban planning and public safety decisions. Goals:
View current and historical data from sensors.
Access statistical reports and detect anomalies.
Use system output to make infrastructure decisions.  
User Stories:
As a viewer, I want to retrieve statistics and outliers for a sensor to assess environmental stability.
As a viewer, I want to download measurement history for documentation.

# Functional and non functional requirements

## Functional Requirements

| ID       | Description                                    |
|:--------:|:----------------------------------------------:|
| **FR 1** | **Authentication**                             |
| FR 1.1   | Login with username and password               |
| FR 1.2   | Logout                                         |
| **FR 2** | **Manage User**                                |
| FR 2.1   | Create User                                    |
| FR 2.2   | Delete User                                    |
| FR 2.3   | Retrieve User's information                    |
| **FR 3** | **Manage Topology**                            |
| FR 3.1   | Create Network                                 |
| FR 3.2   | Update Network                                 |
| FR 3.3   | Delete Network                                 |
| FR 3.4   | Create Gateway                                 |
| FR 3.5   | Update Gateway                                 |
| FR 3.6   | Delete Gateway                                 |
| FR 3.7   | Create Sensor                                  |
| FR 3.8   | Update Sensor                                  |
| FR 3.9   | Delete Sensor                                  |
| **FR 4** | **Manage Data**                                |
| FR 4.1   | Create measurement                             |
| FR 4.1.1 | Convert date format                            |
| FR 4.2   | Retrieve all measurements in a Network         |
| FR 4.3   | Retrieve all measurements of a specific Sensor |
| FR 4.4   | Retrieve only statistics in a Network          |
| FR 4.5   | Retrieve only statistics of a specific Sensor  |
| FR 4.6   | Retrieve only outliers in a network            |
| FR 4.7   | Retrieve only outliers of a specific Sensor    |
| FR 4.8   | Retrieve Network's information                 |
| FR 4.9   | Retrieve Gateway's information                 |
| FR 4.10  | Retrieve Sensor's information                  |
| **FR 5** | **Perform Statistical Analysis**               |
| FR 5.1   | Compute mean                                   |
| FR 5.2   | Compute variance                               |
| FR 5.3   | Compute thresholds                             |
| FR 5.4   | Flag outliers                                  |

## Non Functional Requirements

| ID    | Type        | Description                                                                                          | Refers to        |
|:-----:|:-----------:|:----------------------------------------------------------------------------------------------------:|:----------------:|
| NFR 1 | Reliability | No more than six measurements per year, per sensor, are lost                                         | FR 4.1           |
| NFR 2 | Efficiency  | Every sensors should store a value every 10 minutes                                                  | FR 4.1           |
| NFR 3 | Usability   | Time required to create a new user is less than 5 min for someone who's a computer user since 1 year | FR 2             |
| NFR 4 | Usability   | Time required for learn how to use the program for view data is 10 minutes                           | FR 4             |
| NFR 5 | Usability   | Time required to login is less than 1 min                                                            | FR 1             |
| NFR 6 | Portability | Website should be viewed from browser on PC and smartphone                                           |                  |
| NFR 7 | Security    | User must perform operations accordingly to its role                                                 | FR 2, FR 3, FR 4 |

# Use case diagram and use cases

## Use case diagram

![Use Case Diagram](img/usecase_diagram.png)

### Use case 1, Login

| Actors Involved  | User                                                                                                         |
|:----------------:|:------------------------------------------------------------------------------------------------------------:|
| Precondition     | User already has an account                                                                                  |
| Post condition   | User is authenticated and can access other functionalities based on its role                                  |
| Nominal Scenario | User inserts username and password and receives access token                                                  |
| Variants         | No variants                                                                                                   |
| Exceptions       | The user element object has a invalid data. Username or password doesn't match. Internal server error. |

##### Scenario 1.1

| Scenario 1.1   |                                                 |
|:--------------:|:-----------------------------------------------:|
| Precondition   | User has already an account                     |
| Post condition | User is authenticated                           |
| 1              | User inserts username                           |
| 2              | User inserts password                           |
| 3              | Server checks username passoword correspondence |
| 4              | Server sends access token                       |

### Use case 2, Logout

| Actors Involved  | User                                                        |
|:----------------:|:-----------------------------------------------------------:|
| Precondition     | User is already authenticated                               |
| Post condition   | User is logged out                                          |
| Nominal Scenario | User lost access to its token and the other functionalities |
| Variants         | No variants                                                 |
| Exceptions       | No exceptions                                               |

### Use case 3, View all Users

| Actors Involved  | Admin                                                                                                                                               |
|:----------------:|:---------------------------------------------------------------------------------------------------------------------------------------------------:|
| Precondition     | Admin is authenticated                                                                                                                              |
| Post condition   | The list of all user is displayed                                                                                                                   |
| Nominal Scenario | Admin can see all users and their information                                                                                                       |
| Variants         | No variants                                                                                                                                         |
| Exceptions       | The request is performed by a user with insufficient rights. The request is performed by a user without a valid token. Internal server error. |

##### Scenario 3.1

| Scenario 3.1   |                                                        |
|:--------------:|:------------------------------------------------------:|
| Precondition   | Admin is authenticated                                 |
| Post condition | Admin can see all the users                            |
| 1              | Admin request to see users                             |
| 2              | Servers checks permission                              |
| 3              | Server sends list of all users and success status code |

### Use case 4, View a single User

| Actors Involved  | Admin                                                                                                                                                                                         |
|:----------------:|:---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------:|
| Precondition     | Admin is authenticated                                                                                                                                                                        |
| Post condition   | The information of a single user is displayed                                                                                                                                                       |
| Nominal Scenario | Admin can see information of a user                                                                                                                                                         |
| Variants         | No variants                                                                                                                                                                                   |
| Exceptions       | The request is performed by a user with insufficient rights. The request is performed by a user without a valid token. Internal server error. The id of the requested user is not found |

##### Scenario 4.1

| Scenario 4.1   |                                                          |
|:--------------:|:--------------------------------------------------------:|
| Precondition   | Admin is authenticated                                   |
| Post condition | Information of the requested user is displayed           |
| 1              | The admin requests information of a specific user and the information is retrieved |
| 2              | Servers checks permission                                |
| 3              | Servers checks if user exists                            |
| 4              | Server sends user's information and success status code  |

### Use case 5, Create User

| Actors Involved  | Admin                                                                                                                                                                                                                  |
|:----------------:|:----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------:|
| Precondition     | Admin is authenticated                                                                                                                                                                                                 |
| Post condition   | A new user is created                                                                                                                                                                                                  |
| Nominal Scenario | Admin inserts username and password and a new user is created                                                                                                                                                          |
| Variants         | No variants                                                                                                                                                                                                            |
| Exceptions       | The request is performed by a user with insufficient rights. The request is performed by a user without a valid token. Internal server error. The data inserted is not valid. Inserted username is already used |

##### Scenario 5.1

| Scenario 5.1   |                                     |
|:--------------:|:-----------------------------------:|
| Precondition   | Admin is authenticated              |
| Post condition | A new user is created               |
| 1              | Admin inserts username              |
| 2              | Server checks if username is unique |
| 3              | Admin inserts password              |
| 4              | Server checks if passoword is valid |
| 5              | Server creates new entry            |
| 6              | Server sends message of success     |

### Use case 6, Delete User

| Actors Involved  | Admin                                                                                                                                                                               |
|:----------------:|:-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------:|
| Precondition     | Admin is authenticated                                                                                                                                                              |
| Post condition   | A user is deleted                                                                                                                                                                   |
| Nominal Scenario | Admin inserts a username and the corresponding user is removed                                                                                                                      |
| Variants         | No variants                                                                                                                                                                         |
| Exceptions       | The request is performed by a user with insufficient rights. The request is performed by a user without a valid token. Internal server error. Inserted username does not exist |

### Scenario 6.1

| Scenario 6.1   |                                                    |
|:--------------:|:--------------------------------------------------:|
| Precondition   | Admin is authenticated                             |
| Post condition | The user is deleted                                |
| 1              | The admin inputs Username of the User to be deleted |
| 2              | The system checks Username exists, OK              |
| 3              | The system deletes the User                        |
| 4              | The system sends confirmation (HTTP 204)           |

### Use Case 7, Create Network

| Actors Involved  | Admin or operator                                                                                                                                                                                                                          |
|:----------------:|:------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------:|
| Precondition     | User is authenticated as admin or operator                                                                                                                                                                                                 |
| Post condition   | A new Network is created                                                                                                                                                                                                                   |
| Nominal Scenario | The user inputs the Network parameters (code, name, description) and a new Network is created                                                       |
| Variants         | No variants                                                                                                                                                                                                                               |
| Exceptions       | The request is performed by a user with insufficient rights. The request is performed by a user without a valid token. The Network has invalid parameters. The NetworkCode is already in use. Internal server error. |

#### Scenario 7.1

| Scenario 7.1   |                                                                   |
|:--------------:|:-----------------------------------------------------------------:|
| Precondition   | Admin / Operator authenticated                                    |
| Post condition | The new Network is created                                        |
| 1              | The user inputs NetworkCode, name, description                   |
| 2              | The system checks that the Network parameters are valid, OK       |
| 3              | The system checks that the NetworkCode is not already in use, OK |
| 4              | The system creates Network and sends confirmation (HTTP 201)      |

### Use Case 8, Create Gateway

| Actors Involved  | Admin or operator                                                                                                                                                                                                                                                                                |
|:----------------:|:------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------:|
| Precondition     | User is authenticated as admin or operator                                                                                                                                                                                                                                                       |
| Post condition   | A new Gateway is created                                                                                                                                                                                                                                                                         |
| Nominal Scenario | The user inputs Network to attach the Gateway to and Gateway parameters (MAC, name, description) and the new Gateway is created.                                                                             |
| Variants         | No variants                                                                                                                                                                                                                                                                                                 |
| Exceptions       | The request is performed by a user with insufficient rights. The request is performed by a user without a valid token. The Gateway has invalid parameters. The GatewayMAC is already in use. Internal server error. The Network to which the Gateway should be attached to does not exist. |

#### Scenario 8.1

| Scenario 8.1   |                                                                          |
|:--------------:|:------------------------------------------------------------------------:|
| Precondition   | Admin / Operator authenticated                                           |
| Post condition | The new Gateway is created                                               |
| 1              | The user inputs the NetworkCode to which the Gateway should be attached  |
| 2              | The user inputs Gateway MAC address, name, description                   |
| 3              | The system checks NetworkCode exists, OK                                |
| 4              | The system checks that the Gateway parameters are valid, OK              |
| 5              | The system checks that the Gateway MAC address is not already in use, OK |
| 6              | The system creates the Gateway and sends confirmation (HTTP 201)         |

### Use Case 9, Create Sensor

| Actors Involved  | Admin or operator                                                                                                                                                                                                                                                                                  |
|:----------------:|:--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------:|
| Precondition     | User is authenticated as admin or operator                                                                                                                                                                                                                                                         |
| Post condition   | A Sensor is created                                                                                                                                                                                                                                                                                |
| Nominal Scenario | The user inputs NetworkCode and GatewayMAC to attach the Sensor to and Sensor parameters (MAC, name, description) and a new Sensor is created.                                                                           |
| Variants         | No variants                                                                                                                                                                                                                                                                                                   |
| Exceptions       | The request is performed by a user with insufficient rights. The request is performed by a user without a valid token. The Sensor has invalid parameters. The SensorMAC is already in use. Internal server error. The Network or Gateway to which the sensor should be attached to does not exist. |

#### Scenario 9.1

| Scenario 9.1   |                                                                                   |
|:--------------:|:---------------------------------------------------------------------------------:|
| Precondition   | Admin / Operator authenticated                                                    |
| Post condition | The new Sensor is created                                                   |
| 1              | The user inputs NetworkCode and GatewayMac to which the Sensor should be attached |
| 2              | The user inputs Sensor MAC address, name, description                             |
| 3              | The system checks NetworkCode and GatewayMAC exist, OK                            |
| 4              | The system checks that the Sensor parameters are valid, OK                        |
| 5              | The system checks that the Sensor MAC address is not already in use, OK           |
| 6              | The system sends confirmation (HTTP 201)                                          |

### Use Case 10, Update Network

| Actors Involved  | Admin or operator                                                                                                                                                                                                                                            |
|:----------------:|:------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------:|
| Precondition     | User is authenticated as admin or operator                                                                                                                                                                                                                   |
| Post condition   | The Network with code NetworkCode is updated                                                                                                                                                                                                                 |
| Nominal Scenario | The user inputs updated information for a Network and it is updated                                                                                                                                                                                                                               |
| Variants         | No variants                                                                                                                                                                                                                                                             |
| Exceptions       | The request is performed by a user with insufficient rights. The request is performed by a user without a valid token. The Network does not exist. A Network with new NetworkCode already exists. The Network has invalid parameters. Internal server error. |

#### Scenario 10.1

| Scenario 10.1  |                                                          |
|:--------------:|:--------------------------------------------------------:|
| Precondition   | Admin / Operator authenticated                           |
| Post condition | The Network with code NetworkCode is updated             |
| 1              | The user inputs NetworkCode of the network to be updated |
| 2              | The user inputs updated parameters                       |
| 3              | The system checks Network exists, OK                     |
| 4              | The system checks new NetworkCode is not in use, OK      |
| 5              | The system checks Network parameters are valid, OK       |
| 6              | The system update the network                            |
| 8              | The system attaches the Gateways to the new network      |
| 9              | The system sends confirmation (HTTP 204)                 |

### Use Case 11, Update Gateway

| Actors Involved  | Admin or operator                                                                                                                                                                                                                                                                     |
|:----------------:|:-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------:|
| Precondition     | User is authenticated as admin or operator                                                                                                                                                                                                                                            |
| Post condition   | The Gateway is updated                                                                                                                                                                                                                                                                |
| Nominal Scenario | The user inserts new information for a Gateway and it is updated                                                                                                                                                                                                                                                        |
| Variants         | No variants                                                                                                                                                                                                                                                                                      |
| Exceptions       | The request is performed by a user with insufficient rights. The request is performed by a user without a valid token. The Gateway's Network does not exist. The Gateway does not exist. New GatewayMAC is already in use. The Gateway has invalid parameters. Internal server error. |

#### Scenario 11.1

| Scenario 11.1  |                                                                         |
|:--------------:|:-----------------------------------------------------------------------:|
| Precondition   | Admin / Operator authenticated                                          |
| Post condition | The Nwtwork with MAC GatewayMAC is updated                              |
| 1              | The user inputs NetworkCode and GatewayMAC of the Gateway to be updated |
| 2              | The user inputs updated Gateway parameters                              |
| 3              | The system checks Gateway's network and Gateway exists, OK              |
| 4              | The system checks new MAC address is not in use, OK                     |
| 5              | The system checks Gateway parameters are valid, OK                      |
| 6              | The system updates the Gateway                                          |
| 8              | The system attaches the Sensors to the new Gateway                      |
| 9              | The system sends confirmation (HTTP 204)                                |

### Use Case 12, Update Sensor

| Actors Involved  | Admin or Operator                                                                                                                                                                                                                                                                                                      |
|:----------------:|:----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------:|
| Precondition     | User is authenticated as admin or operator                                                                                                                                                                                                                                                                             |
| Post condition   | The Sensor is updated                                                                                                                                                                                                                                                                                                  |
| Nominal Scenario | The user inserts new information for a Sensor and it is updated                                                                                                                                                                                                                                                                                        |
| Variants         | No variants                                                                                                                                                                                                                                                                                                                       |
| Exceptions       | The request is performed by a user with insufficient rights. The request is performed by a user without a valid token. The Sensor's Network does not exist. The Sensor's Gateway does not exist. The Sensor does not exist. New SensorMAC is already in use. The Sensor has invalid parameters. Internal server error. |

#### Scenario 12.1

| Scenario 12.1  |                                                                                   |
|:--------------:|:---------------------------------------------------------------------------------:|
| Precondition   | Admin / Operator authenticated                                                    |
| Post condition | The Sensor with MAC SensorMAC is updated                                          |
| 1              | The user inputs NetworkCode, GatewayMAC and SensorMAC of the Sensor to be updated |
| 2              | The user inputs updated Sensor parameters                                         |
| 3              | The system checks Sensor's network and sensor's gateway and sensor exist, OK      |
| 4              | The system checks new MAC address is not in use, OK                               |
| 5              | The system checks Sensor parameters are valid, OK                                 |
| 6              | The system updates the old Sensor                                                 |
| 8              | The system attaches the measurements for the new sensor                           |
| 9              | The system sends confirmation (HTTP 204)                                          |

### Use Case 13, Delete Network

| Actors Involved  | Admin or operator                                                                                                                                                        |
|:----------------:|:------------------------------------------------------------------------------------------------------------------------------------------------------------------------:|
| Precondition     | User is authenticated as admin or operator                                                                                                                               |
| Post condition   | The Network is deleted                                                                                                                                                   |
| Nominal Scenario | The user inserts a NetworkCode and the related Network is deleted                                                                                                                                         |
| Variants         | No variants                                                                                                                                                              |
| Exceptions       | The request is performed by a user with insufficient rights. The request is performed by a user without a valid token. The Network does not exist. Internal server error |

#### Scenario 13.1

| Scenario 13.1  |                                                          |
|:--------------:|:--------------------------------------------------------:|
| Precondition   | Admin / Operator authenticated                           |
| Post condition | The Network is deleted                                   |
| 1              | The user inputs NetworkCode of the Network to be deleted |
| 2              | The system checks Network exists, OK                     |
| 3              | The system deletes the network                           |
| 4              | The system sends confirmation (HTTP 204)                 |

### Use Case 14, Delete Gateway

| Actors Involved  | Admin or operator                                                                                                                                                                                               |
|:----------------:|:---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------:|
| Precondition     | User is authenticated as admin or operator                                                                                                                                                                      |
| Post condition   | The Gateway is deleted                                                                                                                                                                                          |
| Nominal Scenario | The user inserts a NetworkCode and a GatewayMAC and the related Gateway is deleted                                                                                                                                                                                |
| Variants         | No variants                                                                                                                                                                                                                |
| Exceptions       | The request is performed by a user with insufficient rights. The request is performed by a user without a valid token.  The Gateway's Network does not exist. The Gateway does not exist. Internal server error. |

#### Scenario 14.1

| Scenario 14.1  |                                                                                   |
|:--------------:|:---------------------------------------------------------------------------------:|
| Precondition   | Admin / Operator authenticated                                                    |
| Post condition | The Gateway is deleted                                                            |
| 1              | The user inputs Gateway's NetworkCode and GatewayMAC of the Gateway to be deleted |
| 2              | The system checks NetworkCode and GatewayMAC exist, OK                            |
| 3              | The system deletes the Gateway                                                    |
| 4              | The system sends confirmation (HTTP 204)                                          |

### Use Case 15, Delete Sensor

| Actors Involved  | Admin or operator                                                                                                                                                                                                                                 |
|:----------------:|:-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------:|
| Precondition     | User is authenticated as admin or operator                                                                                                                                                                                                        |
| Post condition   | The Sensor is deleted                                                                                                                                                                                                                             |
| Nominal Scenario | The user inserts a NetworkCode, a GatewayMAC and a SensorMAC and the related Sensor is deleted                                                                                                                                                                                                                   |
| Variants         | No variants                                                                                                                                                                                                                                                  |
| Exceptions       | The request is performed by a user with insufficient rights. The request is performed by a user without a valid token. The Sensor's network does not exist. The Sensor's Gateway does not exist. The Sensor does not exist. Internal server error. |

#### Scenario 15.1

| Scenario 15.1  |                                                                                                     |
|:--------------:|:---------------------------------------------------------------------------------------------------:|
| Precondition   | Admin / Operator authenticated                                                                      |
| Post condition | The Sensor is deleted                                                                               |
| 1              | The user inputs Sensor's NetworkCode, Sensor's GatewayMAC and SensorMAC of the sensor to be deleted |
| 2              | The system checks NetworkCode and GatewayMAC and SensorMAC exist, OK                                |
| 3              | The system deletes the Sensor                                                                       |
| 4              | The system sends confirmation (HTTP 204)                                                            |

### Use Case 16, Create Measurement

| Actors Involved  | Admin or operator                                                                                                                                                                                                                                                                   |
|:----------------:|:-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------:|
| Precondition     | User is authenticated as admin or operator                                                                                                                                                                                                                                          |
| Post condition   | A new measurement is created for the specified sensor                                                                                                                                                                                                                                                          |
| Nominal Scenario | A new measurement is added for the given sensor                                                                                                                                                                                                                                                |
| Variants         | No variants                                                                                                                                                                                                                                                                                    |
| Exceptions       | The request is performed by a user with insufficient rights. The request is performed by a user without a valid token. The Sensor's network does not exist. The Sensor's Gateway does not exist. The Sensor does not exist. The input parameters are invalid. Internal server error. |

#### Scenario 16.1

| Scenario 16.1  |                                                                                                                  |
|:--------------:|:----------------------------------------------------------------------------------------------------------------:|
| Precondition   | Admin / Operator authenticated                                                                                   |
| Post condition | The measurement is created                                                                                       |
| 1              | The user inputs sensor's NetworkCode, Sensor's GatewayMAC and SensorMAC of the sensor that performed the measure |
| 2              | The user inputs creationTimestamp (in Sensor's local timezone) and value                                         |
| 3              | The system checks NetworkCode and GatewayMAC and SensorMAC exist, OK                                             |
| 4              | The system checks measurements parameters validity, OK                                                           |
| 5              | The system converts the timestamp to ISO8601 (FR 4.4.1 )                                                         |
| 6              | The system stores the measurement                                                                                |
| 7              | The system sends confirmation (HTTP 201)                                                                         |

### Use Case 17, Retrieve all Networks

| Actors Involved  | User                                                                           |
|:----------------:|:------------------------------------------------------------------------------:|
| Precondition     | User is authenticated                                                          |
| Post condition   | All Networks are retrieved                                                     |
| Nominal Scenario | Information about all Networks is retrieved                                    |
| Variants         | No variants                                                                    |
| Exceptions       | The request is performed by a user without a valid token. Interal server error |

#### Scenario 17.1

| Scenario 17.1  |                                                                                                               |
|:--------------:|:-------------------------------------------------------------------------------------------------------------:|
| Precondition   | User authenticated                                                                                            |
| Post condition | The Network is retrieved                                                                                      |
| 1              | The user requests all Networks                                                                                |
| 2              | The system retrieves all Networks, all Gateways attached to each Network, all Sensors attached to each Gateway |
| 3              | The system sends the retrieved list of Networks + success code (HTTP 200)                                     |

### Use Case 18, Retrieve a single Network

| Actors Involved  | User                                                                                                        |
|:----------------:|:-----------------------------------------------------------------------------------------------------------:|
| Precondition     | User is authenticated                                                                                       |
| Post condition   | The Network is retrieved                                                                                    |
| Nominal Scenario | Information about a specific Network is retrieved                                                           |
| Variants         | No variants                                                                                                 |
| Exceptions       | The request is performed by a user without a valid token. Internal server error. The Network does not exist. |

#### Scenario 18.1

| Scenario 18.1  |                                                                                                                      |
|:--------------:|:--------------------------------------------------------------------------------------------------------------------:|
| Precondition   | User authenticated                                                                                                   |
| Post condition | The Network is retrieved                                                                                             |
| 1              | The user requests the Network with NetworkCode                                                                       |
| 2              | The system checks NetworkCode exists, OK                                                                             |
| 3              | The system retrieves Network information, all Gateways attached to the Network, all Sensors attached to each Gateway |
| 4              | The system sends the retrieved information + success code (HTTP 200)                                                 |

### Use Case 19, Retrieve all Gateways

| Actors Involved  | User                                                                                                        |
|:----------------:|:-----------------------------------------------------------------------------------------------------------:|
| Precondition     | User is authenticated                                                                                       |
| Post condition   | All Gateways attached to the network are retrieved                                                          |
| Nominal Scenario | Information about all Gateways in a Network are retrieved                                                   |
| Variants         | No variants                                                                                                 |
| Exceptions       | The request is performed by a user without a valid token. Internal server error. The Network does not exist. |

#### Scenario 19.1

| Scenario 19.1  |                                                                                                 |
|:--------------:|:-----------------------------------------------------------------------------------------------:|
| Precondition   | User authenticated                                                                              |
| Post condition | All Gateways attached to the Network are retrieved                                              |
| 1              | The user requests all Gateways belonging to the specific Network                                |
| 2              | The system checks NetworkCode exists, OK                                                        |
| 3              | The system retrieves all Gateways attached to the Network, all Sensors attached to each Gateway |
| 4              | The system sends the retrieved list of Gateways + success code (HTTP 200)                       |

#### Use Case 20, Retrieve a single Gateway

| Actors Involved  | User                                                                                                                                    |
|:----------------:|:---------------------------------------------------------------------------------------------------------------------------------------:|
| Precondition     | User is authenticated                                                                                                                   |
| Post condition   | The Gateway is retrieved                                                                                                                |
| Nominal Scenario | Information about a single Gateway is retrieved                                                                                         |
| Variants         | No variants                                                                                                                             |
| Exceptions       | The request is performed by a user without a valid token. Internal server error. The Network does not exist. The Gateway does not exist. |

### Scenario 20.1

| Scenario 20.1  |                                                                                  |
|:--------------:|:--------------------------------------------------------------------------------:|
| Precondition   | User authenticated                                                               |
| Post condition | The specific gateway is retrieved                                                |
| 1              | The user requests a specific Gateway belonging to the specific Network           |
| 2              | The system checks NetworkCode and GatewayMAC exist, OK                           |
| 3              | The system retrieves Gateway's information, all Sensors attached to each Gateway |
| 4              | The system sends the retrieved information + success code (HTTP 200)             |

### Use Case 21, Retrieve all Sensors

| Actors Involved  | User                                                                                                                                     |
|:----------------:|:----------------------------------------------------------------------------------------------------------------------------------------:|
| Precondition     | User is authenticated                                                                                                                    |
| Post condition   | All sensors connected to a specific Gateway are retrieved                                                                                |
| Nominal Scenario | Information about all sensors connected to a Gateway is retrieved                                                                       |
| Variants         | No variants                                                                                                                              |
| Exceptions       | The request is performed by a user without a valid token. Internal server error. The Network does not exist. The Gateway does not exist. |

#### Scenario 21.1

| Scenario 21.1  |                                                                         |
|:--------------:|:-----------------------------------------------------------------------:|
| Precondition   | User authenticated                                                      |
| Post condition | All sensors connected to a specific gateway are retrieved               |
| 1              | The user requests all Sensor connected to the specific gateway          |
| 2              | The system checks NetworkCode and GatewayMAC exists, OK                 |
| 3              | The system retrieves all Sensors attached to the Gateway                |
| 4              | The system sends the retrieved list of Sensor + success code (HTTP 200) |

### Use Case 22, Retrieve a single Sensor

| Actors Involved  | User                                                                                                                                                                |
|:----------------:|:-------------------------------------------------------------------------------------------------------------------------------------------------------------------:|
| Precondition     | User is authenticated                                                                                                                                               |
| Post condition   | The specific Sensor is retrieved                                                                                                                                    |
| Nominal Scenario | Information about a specific Sensor is retrieved                                                                                                                    |
| Variants         | No variants                                                                                                                                                         |
| Exceptions       | The request is performed by a user without a valid token. Internal server error. The Network does not exist. The Gateway does not exist. The Sensor does not exist. |

#### Scenario 22.1

| Scenario 22.1  |                                                                                                 |
|:--------------:|:-----------------------------------------------------------------------------------------------:|
| Precondition   | User authenticated                                                                              |
| Post condition | All Sensors connected to a specific Gateway are retrieved                                       |
| 1              | The user requests a specific Sensor connected to a specific Gateway attached to a given Network |
| 2              | The system checks NetworkCode and GatewayMAC and sensor exist, OK                              |
| 3              | The system retrieves sensor information                                                         |
| 4              | The system sends the retrieved information + success code (HTTP 200)                            |

### Use Case 23, Retrieve Measurements from a Network

| Actors Involved  | User                                                                                                                                                       |
|:----------------:|:----------------------------------------------------------------------------------------------------------------------------------------------------------:|
| Precondition     | User is authenticated                                                                                                                                      |
| Post condition   | The measurements from an entire Network are retrieved                                                                                                      |
| Nominal Scenario | Aggregated information about a Network is retrieved                                                                                                        |
| Variants         | Retrieve Stats (individual measurements are discarded from returned object), Retrieve Outliers (only outlier measurements are attached to returned object) |
| Exceptions       | The request is performed by a user without a valid token. Internal server error. Network does not exist.                                                   |

#### Scenario 23.1

| Scenario 23.1  |                                                                                                             |
|:--------------:|:-----------------------------------------------------------------------------------------------------------:|
| Precondition   | User authenticated                                                                                          |
| Post condition | The measurements from an entire network are retrieved                                                       |
| 1              | The user inputs NetworkCode and optionally filters (dateStart, dateEnd, sensorMACs)                         |
| 2              | The system checks NetworkCode exists, OK                                                                    |
| 3              | The system retrieves all measurements from Sensor connected to a Gateway belonging to the specified Network |
| 4              | The system discards measurements not compliant with the provided filters                                    |
| 5              | The system computes mean, variance, upperThreshold, lowerThreshold                                          |
| 6              | The system checks if each measurement is an outlier (value outside Threshold range)                         |
| 7              | The system sends retrieved information + success code (HTTP 200)                                                                     |

### Use Case 24, Retrieve Measurements from a Sensor

| Actors Involved  | User                                                                                                                                                       |
|:----------------:|:----------------------------------------------------------------------------------------------------------------------------------------------------------:|
| Precondition     | User is authenticated                                                                                                                                      |
| Post condition   | Measurements from the specified Sensor are retrieved                                                                                                               |
| Nominal Scenario | Aggregated information about a Sensor is retrieved                                                                                                         |
| Variants         | Retrieve Stats (individual measurements are discarded from returned object), Retrieve Outliers (only outlier measurements are attached to returned object) |
| Exceptions       | The request is performed by a user without a valid token. Internal server error. Network does not exist. Gateway does not exist. Sensor does not exist.    |

#### Scenario 24.1

| Scenario 24.1  |                                                                                                            |
|:--------------:|:----------------------------------------------------------------------------------------------------------:|
| Precondition   | User authenticated                                                                                         |
| Post condition | The measurements from a Sensor are retrieved                                                               |
| 1              | The user inputs NetworkCode, GatewayMAC, SensorMAC and optionally filters (dateStart, dateEnd, sensorMACs) |
| 2              | The system checks NetworkCode, GatewayMAC, SensorMAC exist, OK                                             |
| 3              | The system retrieves all measurements from Sensor connected to the specified Gateway                       |
| 4              | The system discards measurements not compliant with the provided filters                                   |
| 5              | The system computes mean, variance, upperThreshold, lowerThreshold                                         |
| 6              | The system checks if each measurement is an outlier (value outside Thresholds range)                        |
| 7              | The system sends retrieved information                                                                     |

# Glossary

![glossary.jpg](img/glossary.png)

# System Design

![system_design.jpg](img/system_design.png)

# Deployment Diagram

![DeploymentDiagram1.jpg](img/deployment_diagram.png)
