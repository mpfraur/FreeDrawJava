export function navBar() {
    let nav = document.createElement("nav");
    nav.className = "navbar p-3 gap-2";
    nav.style.backgroundColor = "#16191c";

    let logout = document.createElement("button");
    logout.innerText = "Logout";
    logout.className = "btn btn-outline-light";
    logout.onclick = () => window.location.href = "/logout";

    let gallery = document.createElement("button");
    gallery.innerText = "Gallery";
    gallery.className = "btn btn-outline-light";
    gallery.onclick = () => window.location.href = "/galleries/list";

    let dashboard = document.createElement("button");
    dashboard.innerText = "Dashboard";
    dashboard.className = "btn btn-outline-light";
    dashboard.onclick = () => window.location.href = "/app/dashboard";

    console.log("Appended DASH!")
    nav.append(logout, gallery, dashboard);

    return nav;
}

document.body.prepend(navBar());
