---
name: design-principles
description: Use before choosing an architecture, interface, or interaction with more than one plausible design.
---

# Design principles

*Capy-edition addition.*

1. Name who will use the result and what must become easier. Write one invariant that must hold even when an operation fails or runs twice.
2. Draw the data and its owners. If two workers can change the same thing, try giving them separate outputs before adding a lock.
3. Compare doing nothing, removing or reusing something, and building the smallest new thing. Test the uncertainty that could change the choice. A prototype should answer one question, not become a second implementation.
4. Pick the option a maintainer can explain without tracing three adapters. Record the tradeoff and what evidence would make you revisit it.

For user-visible changes, drive the actual interaction. For a boundary, check both a valid request and a failure the caller can recover from.
