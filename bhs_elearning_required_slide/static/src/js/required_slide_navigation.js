/** @odoo-module **/

import { rpc } from "@web/core/network/rpc";

document.addEventListener("click", async (event) => {
    const badge = event.target.closest(".o_wslides_js_slide_toggle_is_required");
    if (!badge) {
        return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    const id = Number(badge.dataset.slideId);
    if (!id) {
        return;
    }
    badge.style.pointerEvents = "none";
    try {
        const required = await rpc("/slides/slide/toggle_is_required", { slide_id: id });
        badge.classList.toggle("bh-badge-warning", required);
        badge.classList.toggle("text-bg-light", !required);
        window.location.reload();
    } catch (error) {
        badge.style.pointerEvents = "";
        console.error("Could not toggle required slide", error);
    }
}, true);

const selector = ".o_wslides_js_slides_list_slide_link, .o_wslides_lesson_aside_list_link a, .next-slide-link";

function slideId(link) {
    const id = link.dataset.slideId || link.dataset.id;
    if (id) {
        return Number(id);
    }
    const match = new URL(link.href, window.location.href).pathname.match(/-(\d+)$/);
    return match ? Number(match[1]) : null;
}

function showMissingRequirement(required, href) {
    const modal = document.querySelector("#missing_requirement_modal");
    if (!modal) {
        window.location.assign(required.url);
        return;
    }
    const target = modal.querySelector("#modal_required_slide");
    if (target) {
        const url = new URL(required.url, window.location.origin);
        if (new URL(href, window.location.href).searchParams.has("fullscreen")) {
            url.searchParams.set("fullscreen", "1");
        }
        target.href = url.toString();
        target.textContent = required.name;
    }
    const backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop fade show";
    document.body.appendChild(backdrop);
    modal.classList.add("show");
    modal.style.display = "block";
    modal.setAttribute("aria-modal", "true");
    document.body.classList.add("modal-open");
    const close = () => {
        modal.classList.remove("show");
        modal.style.display = "none";
        modal.removeAttribute("aria-modal");
        document.body.classList.remove("modal-open");
        backdrop.remove();
    };
    modal.querySelector("[data-bs-dismiss='modal']")?.addEventListener("click", close, { once: true });
    backdrop.addEventListener("click", close, { once: true });
}

document.addEventListener("click", async (event) => {
    const link = event.target.closest(selector);
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) {
        return;
    }
    const href = link.getAttribute("href");
    const id = slideId(link);
    if (!href || href === "#" || !id) {
        return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    try {
        const required = await rpc("/slides/slide/required_slide", { slide_id: id });
        if (required && !required.can_skip) {
            showMissingRequirement(required, href);
        } else {
            window.location.assign(href);
        }
    } catch (error) {
        console.error("Could not check required slide", error);
    }
}, true);
