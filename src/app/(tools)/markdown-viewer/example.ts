export const EXAMPLE = `# Building a brick wall

A plan for the garden wall, ready for your review. Click a line number to
comment on that line, or select some text to comment on just that.

## Materials

| Item   | Amount | Note                 |
| ------ | ------ | -------------------- |
| Bricks | 480    | 60 for each square m |
| Mortar | 9 bags | 25 kg each           |

## Steps

1. Dig a trench **30 cm deep**
2. Pour the concrete base
   - Let it set for 3 days
   - Keep it damp in hot weather
3. Lay the first row and check that it is level
4. Offset every other row by half a brick

> Do not build in frost. The mortar will not set.

## How many bricks?

\`\`\`js
const width = 8;
const height = 1;
const bricks = width * height * 60;
\`\`\`

- [x] Measure the garden
- [ ] Order the bricks
`;
