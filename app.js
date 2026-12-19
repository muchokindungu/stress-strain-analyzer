import {
  transformStress,
  rectangularRosette,
  deltaRosette,
  planeStressFromStrain,
} from "./mechanics.js";
import { renderMohrsCircle, renderStressElement } from "./charts.js";

const PRESETS = {
  Stress_Case_1: {
    sigmaX: 80,
    sigmaY: -40,
    tauXY: 30,
    thetaDeg: 25,
    label: "σx=80, σy=-40, τxy=30 MPa, θ=25°",
    expected: "σ1=87.08, σ2=-47.08 MPa, θp1=13.28°, θp2=103.28°, σx'=81.55 MPa",
  },
  Stress_Case_2: {
    sigmaX: 0,
    sigmaY: 0,
    tauXY: 50,
    thetaDeg: 45,
    label: "σx=0, σy=0, τxy=50 MPa, θ=45°",
    expected: "σ1=50.00, σ2=-50.00 MPa, θp1=45.00°, θp2=135.00°, σx'=50.00 MPa",
  },
  Rectangle_Rosette: {
    type: "rectangular",
    eGPa: 200,
    nu: 0.3,
    epsA: 400,
    epsB: 250,
    epsC: -150,
    label: "Rect: εa=400, εb=250, εc=-150 με | E=200 GPa, ν=0.30",
    expected: "γxy=250.00 με, ε1=427.14, ε2=-177.14 με, θp1=12.23°, σ1=82.20, σ2=-10.77 MPa",
  },
  Delta_Rosette: {
    type: "delta",
    eGPa: 70,
    nu: 0.33,
    epsA: 300,
    epsB: 100,
    epsC: -200,
    label: "Delta: εa=300, εb=100, εc=-200 με | E=70 GPa, ν=0.33",
    expected: "γxy=346.41 με, ε1=357.33, ε2=-223.99 με, θp1=18.29°, σ1=22.27, σ2=-8.33 MPa",
  },
};

const $ = (id) => document.getElementById(id);

function renderKv(container, rows) {
  container.innerHTML = rows
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
    .join("");
}

function updateStress() {
  const state = {
    sigmaX: Number($("sigma-x").value) || 0,
    sigmaY: Number($("sigma-y").value) || 0,
    tauXY: Number($("tau-xy").value) || 0,
    thetaDeg: Number($("theta-deg").value) || 0,
  };
  $("theta-slider").value = state.thetaDeg;
  $("theta-readout").textContent = `${state.thetaDeg}°`;

  const res = transformStress(state);
  renderKv($("stress-outputs"), [
    ["Max Principal Stress σ₁", `${res.sigma1.toFixed(2)} MPa`],
    ["Min Principal Stress σ₂", `${res.sigma2.toFixed(2)} MPa`],
    ["Max Shear Stress τₘₐₓ", `${res.tauMax.toFixed(2)} MPa`],
    ["Avg Normal Stress", `${res.center.toFixed(2)} MPa`],
    ["Principal angle θₚ₁ (σ₁ axis)", `${res.thetaPrincipal1Deg.toFixed(2)}°`],
    ["Principal angle θₚ₂ (σ₂ axis)", `${res.thetaPrincipal2Deg.toFixed(2)}°`],
    ["Normal Stress σx' at θ", `${res.sigmaXPrime.toFixed(2)} MPa`],
    ["Normal Stress σy' at θ+90°", `${res.sigmaYPrime.toFixed(2)} MPa`],
    ["Shear Stress τx'y' at θ", `${res.tauXPrimeYPrime.toFixed(2)} MPa`],
  ]);

  renderMohrsCircle($("mohr-svg"), state, res);
  renderStressElement($("element-svg"), state, res);
}

function updateRosette() {
  const type = $("rosette-type").value;
  const inputs = {
    epsA: Number($("eps-a").value) || 0,
    epsB: Number($("eps-b").value) || 0,
    epsC: Number($("eps-c").value) || 0,
  };
  const eGPa = Number($("e-gpa").value) || 200;
  const nu = Number($("nu").value) || 0.3;

  if (type === "rectangular") {
    $("eps-a-text").innerHTML = "ε<sub>a</sub> (0°, με)";
    $("eps-b-text").innerHTML = "ε<sub>b</sub> (45°, με)";
    $("eps-c-text").innerHTML = "ε<sub>c</sub> (90°, με)";
  } else {
    $("eps-a-text").innerHTML = "ε<sub>a</sub> (0°, με)";
    $("eps-b-text").innerHTML = "ε<sub>b</sub> (60°, με)";
    $("eps-c-text").innerHTML = "ε<sub>c</sub> (120°, με)";
  }

  const comp =
    type === "rectangular" ? rectangularRosette(inputs) : deltaRosette(inputs);
  const ps = planeStressFromStrain({ ...comp, eGPa, nu });

  renderKv($("rosette-outputs"), [
    ["Normal Strain ε<sub>x</sub>", `${comp.epsX.toFixed(2)} με`],
    ["Normal Strain ε<sub>y</sub>", `${comp.epsY.toFixed(2)} με`],
    ["Shear Strain γ<sub>xy</sub>", `${comp.gammaXY.toFixed(2)} με`],
    ["Max Principal Strain ε₁", `${ps.eps1.toFixed(2)} με`],
    ["Min Principal Strain ε₂", `${ps.eps2.toFixed(2)} με`],
    ["Max shear strain γₘₐₓ", `${ps.gammaMax.toFixed(2)} με`],
    ["Principal angle θₚ₁", `${ps.thetaPrincipal1Deg.toFixed(2)}°`],
    ["Principal angle θₚ₂", `${ps.thetaPrincipal2Deg.toFixed(2)}°`],
    ["Max principal stress σ₁", `${ps.sigma1.toFixed(2)} MPa`],
    ["Min principal stress σ₂", `${ps.sigma2.toFixed(2)} MPa`],
  ]);

  $("send-to-mohr").onclick = () => {
    $("sigma-x").value = ps.sigmaX.toFixed(2);
    $("sigma-y").value = ps.sigmaY.toFixed(2);
    $("tau-xy").value = ps.tauXY.toFixed(2);
    $("theta-deg").value = ps.thetaPrincipal1Deg.toFixed(2);
    document.querySelector('[data-tab="stress"]').click();
    updateStress();
  };
}

// Tabs
document.querySelectorAll(".tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    $(`tab-${btn.dataset.tab}`).classList.add("active");
  });
});

// Events
["sigma-x", "sigma-y", "tau-xy", "theta-deg"].forEach((id) =>
  $(id).addEventListener("input", updateStress)
);
$("theta-slider").addEventListener("input", (e) => {
  $("theta-deg").value = e.target.value;
  updateStress();
});
["rosette-type", "e-gpa", "nu", "eps-a", "eps-b", "eps-c"].forEach((id) =>
  $(id).addEventListener("input", updateRosette)
);

// Presets & Validation Table
function applyPreset(key) {
  const p = PRESETS[key];
  if (!p) return;
  if (p.sigmaX !== undefined) {
    $("sigma-x").value = p.sigmaX;
    $("sigma-y").value = p.sigmaY;
    $("tau-xy").value = p.tauXY;
    $("theta-deg").value = p.thetaDeg;
    document.querySelector('[data-tab="stress"]').click();
    updateStress();
  } else {
    $("rosette-type").value = p.type;
    $("e-gpa").value = p.eGPa;
    $("nu").value = p.nu;
    $("eps-a").value = p.epsA;
    $("eps-b").value = p.epsB;
    $("eps-c").value = p.epsC;
    document.querySelector('[data-tab="rosette"]').click();
    updateRosette();
  }
}

$("preset-select").addEventListener("change", (e) => applyPreset(e.target.value));

$("validation-tbody").innerHTML = Object.entries(PRESETS)
  .map(
    ([key, p]) => `
    <tr>
      <td>${key}</td>
      <td>${p.label}</td>
      <td>${p.expected}</td>
      <td><button class="small-btn" data-load="${key}">Load</button></td>
    </tr>
  `
  )
  .join("");

document.querySelectorAll("[data-load]").forEach((btn) => {
  btn.addEventListener("click", () => applyPreset(btn.dataset.load));
});

updateStress();
updateRosette();