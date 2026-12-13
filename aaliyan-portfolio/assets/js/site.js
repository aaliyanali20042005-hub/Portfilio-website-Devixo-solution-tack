(() => {
    const get = (selector, root = document) => root.querySelector(selector);
    const all = (selector, root = document) => [...root.querySelectorAll(selector)];
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = matchMedia("(max-width: 790px)");
    const nav = get("#navigation");
    const menu = get("#menu");
    const theme = get("#theme");
    const header = get(".site-header");
    const topButton = get("#top");
    const toast = get("#toast");
    let toastTimer;

    function announce(message) {
        toast.textContent = message;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { toast.textContent = ""; }, 4200);
    }

    function setMenu(open, focus = false) {
        nav.hidden = mobile.matches && !open;
        nav.toggleAttribute("data-open", open);
        document.body.classList.toggle("menu-open", open);
        menu.setAttribute("aria-expanded", String(open));
        if (focus) (open ? get("a", nav) : menu).focus();
    }

    nav.dataset.enhanced = "";
    menu.hidden = false;
    theme.hidden = false;
    setMenu(false);
    menu.addEventListener("click", () => setMenu(nav.hidden, true));
    mobile.addEventListener("change", () => setMenu(false));
    nav.addEventListener("click", (event) => {
        if (event.target.closest("a") && mobile.matches) setMenu(false);
    });
    document.addEventListener("keydown", (event) => {
        if (!document.body.classList.contains("menu-open")) return;
        if (event.key === "Escape") setMenu(false, true);
        if (event.key === "Tab") {
            const last = all("a", nav).at(-1);
            if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                menu.focus();
            } else if (event.shiftKey && document.activeElement === menu) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === menu) {
                event.preventDefault();
                get("a", nav).focus();
            }
        }
    });

    const themeState = () => theme.setAttribute("aria-pressed", String(document.documentElement.dataset.theme !== "light"));
    themeState();
    theme.addEventListener("click", () => {
        const selected = document.documentElement.dataset.theme === "light" ? "dark" : "light";
        document.documentElement.dataset.theme = selected;
        try { localStorage.setItem("aa-theme", selected); } catch { /* Theme still applies to the current page. */ }
        themeState();
        announce(`${selected === "dark" ? "Dark" : "Light"} mode enabled.`);
    });

    function updateScroll() {
        const range = document.documentElement.scrollHeight - innerHeight;
        get(".progress").style.transform = `scaleX(${range > 0 ? Math.min(1, scrollY / range) : 0})`;
        header.classList.toggle("scrolled", scrollY > 12);
        topButton.hidden = scrollY < 350;
    }
    addEventListener("scroll", updateScroll, { passive: true });
    addEventListener("resize", updateScroll);
    updateScroll();
    topButton.addEventListener("click", () => {
        get(".brand").focus({ preventScroll: true });
        scrollTo({ top: 0, behavior: reduced.matches ? "instant" : "smooth" });
    });
    all("[data-year]").forEach((node) => { node.textContent = new Date().getFullYear(); });

    const typing = get("[data-typing]");
    if (typing && !reduced.matches) {
        const roles = typing.dataset.typing.split("|");
        let role = 0;
        let length = roles[0].length;
        let deleting = true;
        function type() {
            if (reduced.matches) {
                typing.textContent = roles[0];
                return;
            }
            const text = roles[role];
            typing.textContent = text.slice(0, length);
            if (deleting && length === 0) {
                role = (role + 1) % roles.length;
                deleting = false;
            } else if (!deleting && length === text.length) {
                deleting = true;
                setTimeout(type, 1450);
                return;
            }
            length += deleting ? -1 : 1;
            setTimeout(type, deleting ? 31 : 68);
        }
        setTimeout(type, 1700);
    }

    if ("IntersectionObserver" in window && !reduced.matches) {
        const observer = new IntersectionObserver((entries) => {
            entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
                observer.unobserve(target);
                target.classList.add("entered");
                if (target.dataset.counter) {
                    const value = Number(target.dataset.counter);
                    const start = performance.now();
                    function frame(now) {
                        const portion = Math.min((now - start) / 600, 1);
                        target.textContent = Math.round(value * portion);
                        if (portion < 1) requestAnimationFrame(frame);
                    }
                    requestAnimationFrame(frame);
                }
            });
        }, { threshold: .15 });
        all("[data-counter], .work, .tiles article").forEach((item) => observer.observe(item));
    }

    const slider = get(".slider");
    if (slider) {
        const slides = all("[data-slide]", slider);
        const status = get("[data-slide-status]", slider);
        const pause = get("[data-slide-pause]", slider);
        let current = 0;
        let timer;
        function move(step, manual = false) {
            slides[current].hidden = true;
            current = (current + step + slides.length) % slides.length;
            slides[current].hidden = false;
            status.setAttribute("aria-live", manual ? "polite" : "off");
            status.textContent = `${current + 1} of ${slides.length}`;
        }
        function syncTimer() {
            clearInterval(timer);
            if (!reduced.matches && !slider.matches(":hover, :focus-within") && pause.getAttribute("aria-pressed") === "false") {
                timer = setInterval(() => move(1), 6200);
            }
        }
        all("[data-slide-step]", slider).forEach((button) => button.addEventListener("click", () => move(Number(button.dataset.slideStep), true)));
        pause.addEventListener("click", () => {
            const paused = pause.getAttribute("aria-pressed") === "false";
            pause.setAttribute("aria-pressed", String(paused));
            pause.textContent = paused ? "Resume" : "Pause";
            syncTimer();
        });
        ["mouseenter", "mouseleave", "focusin"].forEach((name) => slider.addEventListener(name, syncTimer));
        slider.addEventListener("focusout", () => requestAnimationFrame(syncTimer));
        reduced.addEventListener("change", syncTimer);
        syncTimer();
    }

    const tabs = get("[data-tabs]");
    if (tabs) {
        const buttons = all('[role="tab"]', tabs);
        function select(button, focus = false) {
            buttons.forEach((item) => {
                const active = item === button;
                item.setAttribute("aria-selected", String(active));
                item.tabIndex = active ? 0 : -1;
                document.getElementById(item.getAttribute("aria-controls")).hidden = !active;
            });
            if (focus) button.focus();
        }
        buttons.forEach((button, index) => {
            button.addEventListener("click", () => select(button));
            button.addEventListener("keydown", (event) => {
                const keys = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: buttons.length - 1 };
                if (!Object.hasOwn(keys, event.key)) return;
                event.preventDefault();
                select(buttons[(keys[event.key] + buttons.length) % buttons.length], true);
            });
        });
    }

    const filters = get(".filters");
    if (filters) {
        const grid = get("#project-grid");
        const cards = all(".work", grid);
        const view = get("[data-view]", filters);
        const fields = filters.elements;
        function filterProjects() {
            const query = fields.query.value.trim().toLowerCase();
            const sort = fields.sort.value;
            const order = [...cards];
            if (sort !== "index") order.sort((a, b) => a.dataset.name.localeCompare(b.dataset.name) * (sort === "az" ? 1 : -1));
            let count = 0;
            order.forEach((card) => {
                const category = !fields.category.value || card.dataset.category === fields.category.value;
                const technology = !fields.technology.value || card.dataset.tools.split("|").includes(fields.technology.value);
                card.hidden = !(category && technology && card.textContent.toLowerCase().includes(query));
                grid.append(card);
                if (!card.hidden) count++;
            });
            get("#project-count").textContent = `${count} ${count === 1 ? "project" : "projects"}`;
            get("#empty").hidden = count !== 0;
        }
        filters.addEventListener("submit", (event) => event.preventDefault());
        filters.addEventListener("input", filterProjects);
        filters.addEventListener("reset", () => requestAnimationFrame(filterProjects));
        view.addEventListener("click", () => {
            const list = grid.classList.toggle("list");
            view.setAttribute("aria-pressed", String(list));
            view.textContent = list ? "Grid view" : "List view";
        });
    }

    const gallery = all("[data-gallery]");
    const dialog = get("#lightbox");
    if (dialog && typeof dialog.showModal === "function") {
        let current = 0;
        let opener;
        let startX;
        const frame = get("img", dialog);
        const zoom = get("[data-zoom]", dialog);
        function move(index) {
            current = (index + gallery.length) % gallery.length;
            const link = gallery[current];
            frame.src = link.href;
            frame.alt = get("img", link).alt;
            get("figcaption", dialog).textContent = get("figcaption", link.parentElement).textContent;
            frame.classList.remove("zoom");
            zoom.setAttribute("aria-pressed", "false");
        }
        gallery.forEach((link, index) => link.addEventListener("click", (event) => {
            event.preventDefault();
            opener = link;
            move(index);
            dialog.showModal();
        }));
        get("[data-close]", dialog).addEventListener("click", () => dialog.close());
        dialog.addEventListener("close", () => opener?.focus());
        all("[data-gallery-step]", dialog).forEach((button) => button.addEventListener("click", () => move(current + Number(button.dataset.galleryStep))));
        zoom.addEventListener("click", () => zoom.setAttribute("aria-pressed", String(frame.classList.toggle("zoom"))));
        dialog.addEventListener("keydown", (event) => {
            if (event.key === "ArrowLeft") move(current - 1);
            if (event.key === "ArrowRight") move(current + 1);
        });
        frame.addEventListener("touchstart", (event) => { startX = event.changedTouches[0].clientX; }, { passive: true });
        frame.addEventListener("touchend", (event) => {
            const distance = event.changedTouches[0].clientX - startX;
            if (Math.abs(distance) > 45 && !frame.classList.contains("zoom")) move(current + (distance > 0 ? -1 : 1));
        }, { passive: true });
    }

    const form = get("#inquiry");
    if (form) {
        const email = get("#contact-email");
        const fields = all("input:not([type=hidden]):not([name=bot-field]), select, textarea", form);
        const service = form.elements.service;
        const requested = new URLSearchParams(location.search).get("service");
        if ([...service.options].some((option) => option.value === requested)) service.value = requested;
        const message = form.elements.message;
        const status = get("#form-status");
        const submit = get("[type=submit]", form);
        submit.disabled = false;
        message.addEventListener("input", () => { get("#characters").textContent = `${message.value.length} / ${message.maxLength}`; });
        get("[data-copy]").addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(email.textContent.trim());
                announce("Email address copied.");
            } catch {
                announce("Copy the email address from the Contact details section.");
            }
        });
        const netlify = form.dataset.delivery === "netlify";
        if (netlify) {
            submit.textContent = "Send inquiry";
            status.textContent = "Your inquiry will be submitted through this site.";
        }
        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            if (submit.disabled) return;
            let firstError;
            for (const field of fields) {
                const value = field.value.trim();
                let error = "";
                if (field.required && (!value || (field.type === "checkbox" && !field.checked))) error = "This field is required.";
                else if (field.validity.typeMismatch) error = "Enter a valid email address.";
                else if (field.type === "tel" && value && (!/^\+?[\d\s().-]+$/.test(value) || (value.match(/\d/g) || []).length < 7 || (value.match(/\d/g) || []).length > 15)) error = "Enter a phone number with 7 to 15 digits.";
                else if (field.minLength > 0 && value.length < field.minLength) error = `Enter at least ${field.minLength} characters.`;
                else if (field.maxLength > 0 && value.length > field.maxLength) error = `Use no more than ${field.maxLength} characters.`;
                field.setAttribute("aria-invalid", String(Boolean(error)));
                get(`#${field.id}-error`).textContent = error;
                if (error && !firstError) firstError = field;
            }
            if (firstError) {
                status.textContent = "Review the highlighted fields.";
                firstError.focus();
                return;
            }
            if (!netlify) {
                const body = fields.filter((field) => !["subject", "privacy"].includes(field.name) && field.value.trim())
                    .map((field) => `${field.name}: ${field.tagName === "SELECT" ? field.selectedOptions[0].textContent : field.value.trim()}`).join("\n");
                status.textContent = "Email draft requested. Review and send it in your email app.";
                location.href = `${email.href}?subject=${encodeURIComponent(form.elements.subject.value.trim())}&body=${encodeURIComponent(body)}`;
                return;
            }
            submit.disabled = true;
            status.textContent = "Submitting inquiry…";
            try {
                const response = await fetch(location.pathname, {
                    method: "POST",
                    headers: { "Content-Type": "application/x-www-form-urlencoded" },
                    body: new URLSearchParams(new FormData(form))
                });
                if (!response.ok) throw new Error("Submission failed");
                form.reset();
                get("#characters").textContent = "0 / 1200";
                status.textContent = "Your inquiry was received.";
            } catch {
                status.textContent = "The inquiry could not be submitted. Try again or use the email link.";
            } finally {
                submit.disabled = false;
            }
        });
    }

    function openServiceLink() {
        if (!location.hash.startsWith("#service-")) return;
        const serviceDetail = document.getElementById(location.hash.slice(1));
        if (serviceDetail?.tagName === "DETAILS") serviceDetail.open = true;
    }
    openServiceLink();
    addEventListener("hashchange", openServiceLink);
})();
