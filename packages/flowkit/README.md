# power-flowkit

Write Power Automate cloud flows as Python, check them, and package them as a Dataverse solution, from the Power
Platform starter.

```python
from flowkit import Flow, chain, dataverse, recurrence

flow = Flow(name="Close stale site visits", key="StaleVisits", trigger=recurrence(...), actions=chain({...}))
```

- A flow is a `flows/<name>/flow.py` that defines `flow = Flow(...)`; `chain()` runs its actions one after the other.
- `check()` finds the mistakes the designer would only show at run time (unknown references, wrong `runAfter`,
  functions that do not exist).
- `write_project()` writes each flow's `flow.json` and one solution zip per solution, ready to import.

It uses only the standard library. Install it with `uv add power-flowkit`; it is imported as `flowkit`.

Projects made from the starter get it with the rest of the kit (`pnpm kit:update`), which pins the starter's
version. A change to it is a pull request to `packages/flowkit` in https://github.com/TC-Program-Integration/power-kit.

Guide: https://tc-program-integration.github.io/docs/guide/5-flows/build-a-flow/
