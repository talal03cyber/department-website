// Dark mode button, works on every page
var btn = document.createElement("button");
btn.type = "button";
btn.className = "theme-btn";

function applyTheme(dark) {
  document.body.classList.toggle("dark", dark);
  btn.textContent = dark ? "Light mode" : "Dark mode";
}

var saved = false;
try { saved = localStorage.getItem("theme") === "dark"; } catch (e) {}
applyTheme(saved);

btn.onclick = function () {
  var dark = !document.body.classList.contains("dark");
  applyTheme(dark);
  try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
};

document.body.appendChild(btn);
