// SmartMeet Pro Login

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", function (e) {

    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (email === "" || password === "") {
        alert("Please enter Email and Password.");
        return;
    }

    // Temporary Login
    // Backend जोडल्यावर API Call होईल.

    localStorage.setItem("userEmail", email);

    alert("Login Successful!");

    window.location.href = "dashboard.html";

});