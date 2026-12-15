# Will the plug fit? A ten-minute tolerance lab

**For CAD, manufacturing and introductory mechanical design classes** · 6 single-answer questions · 1 point each · metric units

A plug tip fits through a panel. Its housing catches. Can the class predict which edge will stop it?

[**Download the Moodle XML question bank**](https://raw.githubusercontent.com/mm7382/pec-ai-agent-training/main/teaching/connector-clearance/clearance.xml) · [Inspect the XML](clearance.xml) · [Read the illustrated case](https://mm7382.github.io/pec-ai-agent-training/journal-connector-fit-en.html)

If your browser displays the XML, save the linked file as `clearance.xml`. This is an open-book practice set. The source file contains answers.

## Before class

1. In a Moodle course question bank, choose **Import** and **Moodle XML format**. Select a practice category and import the file once.
2. Preview **Fit 01** through **Fit 06**. Add the six questions to a practice quiz. Enable specific and general feedback after attempts so students can see how their reasoning affected the answer.
3. Keep the questions in sequence for a guided lesson. Each also stands alone. The file contains no student data, remote images or scripts. A link in the final explanation opens a public assembly checklist.

## Run the lesson

| Time | Student task | Listen for |
| --- | --- | --- |
| 0–2 min | Draw the panel, the metal tip and the housing. Mark what must pass through the opening. | A dimension for every part that enters the cutout |
| 2–6 min | Predict the tight edge. Check width and height separately. | A signed gap on each axis, with units |
| 6–8 min | Find the minimum width for a specified margin. | A distinction between touching and meeting a drawing requirement |
| 8–10 min | Explain how a physical sample could still fail. | A test for a corner, recess or assembly problem |

## No LMS? Try this at the board

A rectangular opening is **16.0 × 9.0 mm**. The housing is **14.6 × 8.4 mm**. The centre can move **0.50 mm horizontally** and **0.40 mm vertically**. Edges stay parallel. Predict which edge pair limits insertion. Now add **0.20 mm** to the opening height. Is that enough for a **0.05 mm** margin at every edge?

<details>
<summary>Show the calculation and a follow-up</summary>

The tight gap on either axis is half the difference in sizes minus the absolute centre offset. Use the minimum opening and maximum housing.

- Horizontal gap = (16.0 − 14.6) / 2 − 0.50 = **+0.20 mm**.
- Vertical gap = (9.0 − 8.4) / 2 − 0.40 = **−0.10 mm**. The housing overlaps the panel.
- At 9.20 mm the vertical gap becomes **0.00 mm**. The edges touch. For 0.05 mm clearance, the opening must be at least 8.40 + 2 × (0.40 + 0.05) = **9.30 mm** high.

Ask a partner to propose a smaller offset that would also work at 9.20 mm. The maximum permitted offset is **0.35 mm**. Check one proposal with the [offline CSV checker](../../connector_clearance.py).

This rectangular screen assumes straight insertion and parallel edges. Verify actual corner profiles, depth, latch access and seating on assembled parts.

</details>
