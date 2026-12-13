(() => {
    const preferred = matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    try {
        document.documentElement.dataset.theme = localStorage.getItem("aa-theme") || preferred;
    } catch {
        document.documentElement.dataset.theme = preferred;
    }
})();
