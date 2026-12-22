# Matrix Operations

Small vanilla web app for basic matrix operations (no dependencies, no build step).

## Operations
- Addition: `A + B`
- Subtraction: `A - B`
- Scalar multiplication: `k * A`
- Matrix multiplication: `A * B`

## Use
1. Open `index.html` in a browser (or serve the folder with a static server).
2. Pick an operation.
3. Edit matrix values and use `+/- row/col` to resize.
4. Click **Compute** to see result `C`.

The code panel shows a C example for the selected operation.  
Dimension/inputs are validated (same size for add/sub, `A.cols == B.rows` for multiply, numeric `k` for scalar).
