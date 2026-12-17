# Why a growing planet can look the same size

[繁體中文](geometry.zh-TW.md) · [Try the experiment](https://solar-fold.ywcheng.chatgpt.site/lab/?lang=en&p=.24&utm_source=github&utm_content=tech)

| Shaded surface at 24% | Same vertices, wireframe on |
|---|---|
| ![The cap above a flat disk](../public/social/lab.jpg) | ![A grid illustrates the join between cap and disk](../public/social/grid.jpg) |

## 1. Decide what the slider means

The original sphere has radius one. Let **p** be the fraction of its volume that has crossed the plane. Let **h** be the height of that lower spherical cap. Integrating the circular cross sections from the south pole gives

```text
p = (π h² (1 − h/3)) / (4π/3) = h²(3 − h)/4,   0 ≤ h ≤ 2
```

A constant-speed slider removes equal volumes in equal times. Near the poles the cross section is small, so the plane must move faster there. Solve the cubic on its monotone branch with `cut = h − 1`.

```js
const cut = -2 * Math.sin(Math.asin(1 - 2*p) / 3);
const aperture = Math.sqrt(Math.max(0, 1 - cut*cut));
```

The exact endpoints are set explicitly in [model.js](../lab/model.js). At the equator `p = 0.5`, the cut is zero and the aperture is widest. After that, the aperture shrinks. Using its radius for the whole disk would make the planet disappear at the end.

## 2. Give accumulated material a separate radius

The film needs a readable initial imprint and a large final disk. The spreading law is an artistic choice. The cap volume calculation above is exact.

```text
late    = max(0, (p − 0.18)/(1 − 0.18))
spread  = 12.3p + 11.7 late²
edge    = 1.15 × (1 − smoothstep(0.06, 0.42, p)) × aperture
radius  = hypot(spread, edge)
```

The aperture supplies the first visible print. The second term in `spread` then accelerates the expansion as the last material falls in. The disk starts at radius zero and finishes at 24. Its final area is 576 times the sphere's original **projected circle**, or 144 times the original **spherical surface area**. No claim of physical area conservation is intended.

## 3. Keep a single seam

[mesh.js](../lab/mesh.js) revolves a two-part meridian through 360°. Its parameter runs from −1 at the outer rim, through 0 at the contact ring, to +1 at the north pole. The lower rows have `y = 0`. The upper rows bend into them. At the contact ring both pieces share the same radius, latitude and vertex row.

The very last longitude repeats the first position exactly. Its horizontal UV is 1 instead of 0, so the final triangles interpolate over a small interval. The shader samples periodic coordinates and uses screen-space derivatives to antialias the grid. The grid is a subset of the mesh coordinates, drawn in the shader for clarity.

## 4. Check the camera

In an orthographic camera, the projected diameter in pixels along the major axis is

```text
screen width × radius / horizontal half-span
```

Double both radius and half-span and the screen diameter stays the same. Lock the camera at 24%, then step the slider forward. Repeat with it unlocked. The mesh equations are identical in both runs. The automatic camera lets the disk occupy more of the view as it grows, then pulls back to keep the rim visible.

The edge view keeps a tiny positive elevation to keep the plane visible on a pixel grid. It gives you a thin sliver even when no cap remains.

## 5. Verify the boundaries

Run `npm test`. The tests invert the cubic at 20,001 sample points, check that each sampled radius grows, compare the meridian on both sides of the join, and inspect the buffer after scrubbing. The same mesh holds all states from a sphere to a plane.

[Back to the project](../README.md)
