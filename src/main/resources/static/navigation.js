export function navBar() {
    let nav = document.createElement("nav");
    nav.className = "navbar p-3 gap-2";
    nav.style.backgroundColor = "black";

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

    let backButton = document.createElement("button");
    backButton.innerText = "Back";
    backButton.className = "btn btn-outline-light";
    backButton.onclick = () => window.history.back();

    let forwardButton = document.createElement("button");
    forwardButton.innerText = "Forward";
    forwardButton.className = "btn btn-outline-light";
    forwardButton.onclick = () => window.history.forward();

    console.log("Appended DASH!")
    nav.append(backButton, logout, gallery, dashboard, forwardButton);

    return nav;
}

document.body.prepend(navBar());
