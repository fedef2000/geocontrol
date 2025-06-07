# Project Estimation part 2

Goal of this document is to compare actual effort and size of the project, vs the estimates made in task1.

## Computation of size

output of `cloc ./src --include-lang=TypeScript`

|       Language                     | Files    | Blank     | Comment	| Code        |
| ---------------------------------- | ---------|---------- | ----------|-------------|
| TypeScript                        | 50       | 346       | 434     | 2095        |
| SUM                               | 50       | 346       | 434     | 2095        |

output of `cloc ./test --include-lang=TypeScript`

|       Language                     | Files    | Blank     | Comment	| Code        |
| ---------------------------------- | ---------|---------- | ----------|-------------|
| TypeScript                        | 41       | 1832      | 64      | 8738 |
| SUM                               | 41       | 1832      | 64      | 8738 |


## Computation of effort

- Total effort spent (from timesheet, up to June 7, all activities except task4): **189 person-hours**

## Computation of productivity

- Productivity = (2095 + 8,738) / 189 = 57.3 LOC/person-hour

## Comparison

|                                        | Estimated (end of task 1) | Actual (June 7, end of task 3) |
| -------------------------------------- |---------------------------|--------------------------------|
| production code size                   | unkown                    | 2,095                          |
| test code size                         | unkown                    | 8,718                          |
| total size                             | 3,600                     | 10,833                         |
| effort                                 | 360 (by size est.)        | 189                            |
| productivity                           | 10 loc / hour             | 57.3 loc / hour                |

- **Estimated effort via activity decomposition technique:**
  - Requirements identification: 40
  - Project Design: 30
  - Code implementation: 200
  - Unit Testing: 50
  - API Testing: 50
  - Deployment: 20
  - Documentation: 20
  - **Total:** 410 person-hours



