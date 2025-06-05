# Project Estimation part 2



Goal of this document is to compare actual effort and size of the project, vs the estimates made in task1.

## Computation of size

- LOC of production code (src/): **8,738**
- LOC of test code (test/): **8,718**
- **Total size:** 17,456 LOC

## Computation of effort

- Total effort spent (from timesheet, up to June 7, all activities except task4): **189 person-hours**

## Computation of productivity

- Productivity = (LOC of production code + LOC of test code) / effort
- Productivity = (8,738 + 8,718) / 189 ≈ **92.4 LOC/person-hour**

## Comparison

|                                        | Estimated (end of task 1) | Actual (June 7, end of task 3) |
| -------------------------------------- | ------------------------- | ------------------------------ |
| production code size                   | 3,600                     | 8,738                         |
| test code size                         | 80 (unit+api tests)       | 8,718                         |
| total size                             | 3,600                     | 17,456                        |
| effort                                 | 360 (by size est.)        | 189                           |
| productivity                           | 10 loc / hour             | 92.4 loc / hour               |

- **Estimated effort via activity decomposition technique:**
  - Requirements identification: 40
  - Project Design: 30
  - Code implementation: 200
  - Unit Testing: 50
  - API Testing: 50
  - Deployment: 20
  - Documentation: 20
  - **Total:** 410 person-hours

---

**Summary:**
- Actual LOC and productivity are much higher than estimated.
- Actual effort is lower than estimated by size/activity decomposition.
- Test code size is much higher than estimated, likely due to comprehensive test coverage.


