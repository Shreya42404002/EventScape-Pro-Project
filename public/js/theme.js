function toggleTheme() {
  const root = document.documentElement;
  root.classList.toggle("dark");

  localStorage.setItem(
    "theme",
    root.classList.contains("dark") ? "dark" : "light"
  );
  updateThemeIcon();
}

function updateThemeIcon() {
  const icon = document.getElementById("themeIcon");
  if (!icon) return;
  icon.textContent =
    document.documentElement.classList.contains("dark") ? "☀️" : "🌙";
}

(function () {
  if (localStorage.getItem("theme") === "dark") {
    document.documentElement.classList.add("dark");
  }
  updateThemeIcon();
})();
