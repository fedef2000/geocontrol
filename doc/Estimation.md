# Project Estimation

Date: 19<sup>th</sup> of April 2025

Version: 1.0

# Estimation approach

# Estimate by size

### 

|                                                                                                         | Estimate |
| ------------------------------------------------------------------------------------------------------- | -------- |
| NC = Estimated number of classes to be developed                                                        | 30       |
| A = Estimated average size per class, in LOC                                                            | 120      |
| S = Estimated size of project, in LOC (= NC \* A)                                                       | 3600     |
| E = Estimated effort, in person hours (here use productivity 10 LOC per person hour)                    | 360      |
| C = Estimated cost, in euro (here use 1 person hour cost = 30 euro)                                     | 10800    |
| Estimated calendar time, in calendar weeks (Assume team of 4 people, 8 hours per day, 5 days per week ) |  2,25    |

# Estimate by product decomposition

### 

| component name       | Estimated effort (person hours) |
| -------------------- | ------------------------------- |
| requirement document | 40                              |
| design document      | 60                              |
| code                 | 200                             |
| unit tests           | 50                              |
| api tests            | 30                              |
| management documents | 20                              |

# 

# Estimate by activity decomposition

### 

| Activity name                    | Estimated effort (person hours) |
| -------------                    | ------------------------------- |
| Requirements identification  | 40                          |
| Project Design               | 30                          |
| Code implementation          | 200                         |
| Unit Testing                 | 50                          |
| API Testing                  | 50                          |
| Deployment                   | 20                          |
| Documentation                | 20                          |

### Gantt chart

![](img/Gantt.svg)

# Summary

Report here the results of the three estimation approaches. The estimates may differ. Discuss here the possible reasons for the difference

|                                    | Estimated effort    | Estimated duration     |
| ---------------------------------- | ------------------- | ---------------------- |
| estimate by size                   | 360                 | 2,25                   |
| estimate by product decomposition  | 400                 | 2,50                   |
| estimate by activity decomposition | 390                 | 2,43                   |

The estimates differ slightly due to the nature of each method:

Size-based estimating focuses on code volume and assumes a set productivity rate, which may overlook other project activities like documentation, testing, or communication overhead.

Product breakdown divides the project into deliverable components, resulting in a more complete, but slightly inflated—effort estimate due to probable overlaps or double-counting.

Activity decomposition addresses distinct tasks in the development process and frequently delivers a balanced perspective that is well linked with real project execution.

Overall, while all methods provide similar estimates, the differences emphasize the significance of selecting a strategy that is appropriate for the project's complexity and scale.
