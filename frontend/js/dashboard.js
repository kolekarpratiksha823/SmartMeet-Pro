// ===============================
// SmartMeet Pro Dashboard
// ===============================

// Welcome User

window.onload = function () {

    const user = localStorage.getItem("userName");

    if (user) {

        document.getElementById("welcomeUser").innerHTML =
            "Welcome, " + user + " 👋";

    }

}


// ===============================
// Create Meeting
// ===============================

function createMeeting() {

    const meetingId =
        "SM-" + Math.floor(Math.random() * 1000000);

    localStorage.setItem("meetingId", meetingId);

    alert("Meeting Created!\n\nMeeting ID : " + meetingId);

    window.location.href =
        "meeting.html?id=" + meetingId;

}


// ===============================
// Join Meeting
// ===============================

function joinMeeting() {

    const meetingId =
        document.getElementById("meetingId").value.trim();

    if (meetingId == "") {

        alert("Please Enter Meeting ID");

        return;

    }

    localStorage.setItem("meetingId", meetingId);

    window.location.href =
        "meeting.html?id=" + meetingId;

}


// ===============================
// Logout
// ===============================

function logout() {

    if (confirm("Are you sure you want to Logout?")) {

        localStorage.clear();

        window.location.href = "login.html";

    }

}