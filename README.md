# 2D Stress & Strain Rosette Analyzer
## E022-01-1261/2022
## 1. Equations

### 2D Stress Transformation

$$
\sigma_{\text{avg}} = \frac{\sigma_x + \sigma_y}{2}, \qquad R = \sqrt{\left(\frac{\sigma_x - \sigma_y}{2}\right)^2 + \tau_{xy}^2}
$$

$$
\sigma_1 = \sigma_{\text{avg}} + R, \qquad \sigma_2 = \sigma_{\text{avg}} - R, \qquad \tau_{\max} = R
$$

$$
\sigma_{x'} = \sigma_{\text{avg}} + \frac{\sigma_x - \sigma_y}{2}\cos(2\theta) + \tau_{xy}\sin(2\theta)
$$

$$
\sigma_{y'} = \sigma_{\text{avg}} - \frac{\sigma_x - \sigma_y}{2}\cos(2\theta) - \tau_{xy}\sin(2\theta)
$$

$$
\tau_{x'y'} = -\frac{\sigma_x - \sigma_y}{2}\sin(2\theta) + \tau_{xy}\cos(2\theta)
$$

Principal directions are obtained from the two candidate angles:

$$
\theta_a = \frac{1}{2}\operatorname{atan2}(2\tau_{xy},\, \sigma_x - \sigma_y), \qquad \theta_b = \theta_a + 90^\circ
$$

The angle yielding the larger normal stress is assigned to $\theta_{p1}$ ($\sigma_1$ axis), and the other to $\theta_{p2}$ ($\sigma_2$ axis).

### Strain Rosettes

* **Rectangular ($0^\circ, 45^\circ, 90^\circ$):**

  $$
  \varepsilon_x = \varepsilon_a, \qquad \varepsilon_y = \varepsilon_c, \qquad \gamma_{xy} = 2\varepsilon_b - (\varepsilon_a + \varepsilon_c)
  $$

* **Delta ($0^\circ, 60^\circ, 120^\circ$):**

  $$
  \varepsilon_x = \varepsilon_a, \qquad \varepsilon_y = \frac{2\varepsilon_b + 2\varepsilon_c - \varepsilon_a}{3}, \qquad \gamma_{xy} = \frac{2}{\sqrt{3}}(\varepsilon_b - \varepsilon_c)
  $$

### Principal Strains & Directions

$$
\varepsilon_{\text{avg}} = \frac{\varepsilon_x + \varepsilon_y}{2}, \qquad R_\varepsilon = \sqrt{\left(\frac{\varepsilon_x - \varepsilon_y}{2}\right)^2 + \left(\frac{\gamma_{xy}}{2}\right)^2}
$$

$$
\varepsilon_1 = \varepsilon_{\text{avg}} + R_\varepsilon, \qquad \varepsilon_2 = \varepsilon_{\text{avg}} - R_\varepsilon, \qquad \gamma_{\max} = 2R_\varepsilon
$$

$$
\theta_a = \frac{1}{2}\operatorname{atan2}(\gamma_{xy},\, \varepsilon_x - \varepsilon_y), \qquad \theta_b = \theta_a + 90^\circ
$$

The angle yielding the larger normal strain is assigned to $\theta_{p1}$ ($\varepsilon_1 / \sigma_1$ axis), and the other to $\theta_{p2}$ ($\varepsilon_2 / \sigma_2$ axis).

### Plane-Stress Hooke's Law

Before applying Hooke's law, strains are converted from microstrain ($\mu\varepsilon$) to dimensionless strain using a scaling factor of $10^{-6}$, and Young's modulus is converted from $\text{GPa}$ to $\text{MPa}$ ($E_{\text{MPa}} = E_{\text{GPa}} \times 1000$):

$$
\sigma_x = \frac{E}{1 - \nu^2}(\varepsilon_x + \nu\varepsilon_y), \qquad \sigma_y = \frac{E}{1 - \nu^2}(\varepsilon_y + \nu\varepsilon_x), \qquad \tau_{xy} = \frac{E}{2(1 + \nu)}\gamma_{xy}
$$

$$
\sigma_1 = \frac{E}{1 - \nu^2}(\varepsilon_1 + \nu\varepsilon_2), \qquad \sigma_2 = \frac{E}{1 - \nu^2}(\varepsilon_2 + \nu\varepsilon_1)
$$

## 2. Assumptions

* **Plane stress:** Out-of-plane stress components are zero ($\sigma_z = \tau_{xz} = \tau_{yz} = 0$).

* **Linear-elastic, homogeneous, isotropic material:** Hooke's law holds with constant $E$ and $\nu$.

* **Small deformations:** Infinitesimal strain theory applies; engineering shear strain is used ($\gamma_{xy} = 2\varepsilon_{xy}$).

* **Principal-axis uniqueness:** When $\sigma_1 = \sigma_2$ (or $\varepsilon_1 = \varepsilon_2$), all in-plane directions are principal and $\theta_{p1}, \theta_{p2}$ are non-unique.

## 3. Sign Conventions

* **Normal stresses and strains ($\sigma, \varepsilon$):** Positive (`+`) for tension, negative (`-`) for compression.

* **Shear stress ($\tau_{xy}$) and engineering shear strain ($\gamma_{xy}$):** Positive according to standard Cartesian plane-stress conventions.

* **Angles ($\theta, \theta_{p1}, \theta_{p2}$):** Measured counter-clockwise (CCW) from the positive $x$-axis in degrees, normalized to $(-180^\circ, 180^\circ]$.

* **Units:** Stress and modulus in $\text{MPa}$ (inputs for $E$ in $\text{GPa}$), strain in microstrain ($\mu\varepsilon = 10^{-6}$ dimensionless).

## 4. Validation

| Case | Inputs | Hand-Calculated Reference Outputs | 
| ----- | ----- | ----- | 
| `Stress_Case_1` | $\sigma_x = 80$, $\sigma_y = -40$, $\tau_{xy} = 30\text{ MPa}$, $\theta = 25^\circ$ | $\sigma_1 = 87.08$, $\sigma_2 = -47.08\text{ MPa}$, $\tau_{\max} = 67.08\text{ MPa}$, $\theta_{p1} = 13.28^\circ$, $\theta_{p2} = 103.28^\circ$, $\sigma_{x'} = 81.55$, $\sigma_{y'} = -41.55$, $\tau_{x'y'} = -26.57\text{ MPa}$ | 
| `Stress_Case_2` | $\sigma_x = 0$, $\sigma_y = 0$, $\tau_{xy} = 50\text{ MPa}$, $\theta = 45^\circ$ | $\sigma_1 = 50.00$, $\sigma_2 = -50.00\text{ MPa}$, $\tau_{\max} = 50.00\text{ MPa}$, $\theta_{p1} = 45.00^\circ$, $\theta_{p2} = 135.00^\circ$, $\sigma_{x'} = 50.00$, $\sigma_{y'} = -50.00$, $\tau_{x'y'} = 0.00\text{ MPa}$ | 
| `Rectangle_Rosette` | Rectangular ($0^\circ, 45^\circ, 90^\circ$): $\varepsilon_a = 400$, $\varepsilon_b = 250$, $\varepsilon_c = -150\ \mu\varepsilon$; $E = 200\text{ GPa}$, $\nu = 0.30$ | $\varepsilon_x = 400.00$, $\varepsilon_y = -150.00$, $\gamma_{xy} = 250.00\ \mu\varepsilon$; $\varepsilon_1 = 427.14$, $\varepsilon_2 = -177.14$, $\gamma_{\max} = 604.28\ \mu\varepsilon$; $\theta_{p1} = 12.23^\circ$, $\theta_{p2} = 102.23^\circ$; $\sigma_1 = 82.20$, $\sigma_2 = -10.77\text{ MPa}$ | 
| `Delta_Rosette` | Delta ($0^\circ, 60^\circ, 120^\circ$): $\varepsilon_a = 300$, $\varepsilon_b = 100$, $\varepsilon_c = -200\ \mu\varepsilon$; $E = 70\text{ GPa}$, $\nu = 0.33$ | $\varepsilon_x = 300.00$, $\varepsilon_y = -166.67$, $\gamma_{xy} = 346.41\ \mu\varepsilon$; $\varepsilon_1 = 357.33$, $\varepsilon_2 = -223.99$, $\gamma_{\max} = 581.32\ \mu\varepsilon$; $\theta_{p1} = 18.29^\circ$, $\theta_{p2} = 108.29^\circ$; $\sigma_1 = 22.27$, $\sigma_2 = -8.33\text{ MPa}$ | 
