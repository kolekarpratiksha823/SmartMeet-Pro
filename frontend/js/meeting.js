console.log("meeting.js loaded");

const socket = io("http://127.0.0.1:5000");

let username = "";
let meetingRoom = "";

let peerConnections = {};
let localStream;


let notificationInterval;

const servers = {
    iceServers: [
        {
            urls: "stun:stun.l.google.com:19302"
        }
    ]
};

// ======================
// Join Meeting
// ======================

async function joinMeeting() {
username = document.getElementById("username").value.trim();
meetingRoom = document.getElementById("meetingId").value.trim();

if (username === "") {
    alert("Enter Username");
    return;
}

if (meetingRoom === "") {
    alert("Enter Meeting ID");
    return;
}
    

    await startCamera();
    startTimer();
    startMeetingNotification();
    socket.emit("join_room", {
        room: meetingRoom,
        username: username
    });

    document.getElementById("notification").innerHTML =
        "Joined : " + meetingRoom;

    
}

// ======================
// Camera + Mic
// ======================

async function startCamera() {

    try {

        localStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true
        });

        document.getElementById("localVideo").srcObject = localStream;

    } catch (err) {

        console.error(err);
        alert(err.name + " : " + err.message);

    }

}

// ======================
// Peer Connection
// ======================

function createConnection(userId) {

    const pc = new RTCPeerConnection(servers);

    peerConnections[userId] = pc;

    localStream.getTracks().forEach(track => {
        pc.addTrack(track, localStream);
    });

    pc.ontrack = (event) => {

        let video = document.getElementById("remote_" + userId);

        if (!video) {

            video = document.createElement("video");

            video.id = "remote_" + userId;
            video.autoplay = true;
            video.playsInline = true;

            document.getElementById("remoteVideos").appendChild(video);

        }

        video.srcObject = event.streams[0];

    };

    pc.onicecandidate = (event) => {

        if (event.candidate) {

            socket.emit("ice_candidate", {

                room: meetingRoom,
                target: userId,
                candidate: event.candidate

            });

        }

    };

    return pc;

}

// ======================
// WebRTC Events
// ======================

socket.on("user_joined", async (data) => {

    const pc = createConnection(data.id);

    const offer = await pc.createOffer();

    await pc.setLocalDescription(offer);

    socket.emit("offer", {

        room: meetingRoom,
        target: data.id,
        offer: offer

    });

});

socket.on("offer", async (data) => {

    let pc = peerConnections[data.from];

    if (!pc) {
        pc = createConnection(data.from);
    }

    await pc.setRemoteDescription(
        new RTCSessionDescription(data.offer)
    );

    const answer = await pc.createAnswer();

    await pc.setLocalDescription(answer);

    socket.emit("answer", {

        room: meetingRoom,
        target: data.from,
        answer: answer

    });

});

socket.on("answer", async (data) => {

    const pc = peerConnections[data.from];

    if (pc) {

        await pc.setRemoteDescription(
            new RTCSessionDescription(data.answer)
        );

    }

});

socket.on("ice_candidate", async (data) => {

    const pc = peerConnections[data.from];

    if (pc) {

        await pc.addIceCandidate(
            new RTCIceCandidate(data.candidate)
        );

    }

});


// ======================
// Mic
// ======================

function toggleMic() {

    if (!localStream) return;

    const track = localStream.getAudioTracks()[0];

    track.enabled = !track.enabled;

    document.getElementById("notification").innerHTML =
        track.enabled ? "🎤 Mic ON" : "🔇 Mic OFF";

}

// ======================
// Camera
// ======================

function toggleCamera() {

    if (!localStream) return;

    const track = localStream.getVideoTracks()[0];

    track.enabled = !track.enabled;

    document.getElementById("notification").innerHTML =
        track.enabled ? "📷 Camera ON" : "📷 Camera OFF";

}

// ======================
// Leave Meeting
// ======================

function leaveMeeting() {
stopTimer();
showNotification("Meeting Ended");
    socket.emit("leave_room", {

        room: meetingRoom,
        username: username

    });

    
    clearInterval(notificationInterval);

    for (let id in peerConnections) {

    peerConnections[id].close();

}

     peerConnections = {};

    if (localStream) {

        localStream.getTracks().forEach(track => track.stop());

    }

    location.href = "dashboard.html";

}

// ======================
// Chat
// ======================

function sendMessage() {

    const msg = document.getElementById("chatInput").value;

    if (msg === "") return;

    socket.emit("chat", {

        room: meetingRoom,
        username: username,
        message: msg

    });

    document.getElementById("chatInput").value = "";

}

socket.on("chat", (data) => {

    document.getElementById("chatMessages").innerHTML +=

        "<p><b>" + data.username + " :</b> " +
        data.message + "</p>";

});

// ======================
// Browser Notification
// ======================

function startMeetingNotification() {

    if (!("Notification" in window)) return;

    Notification.requestPermission().then(permission => {

        if (permission === "granted") {

            notificationInterval = setInterval(() => {

                new Notification("SmartMeet Pro", {

                    body: "Meeting is running."

                });

            }, 300000);

        }

    });

}
// ======================
// All Participants
// ======================


socket.on("user_joined", (data) => {

    console.log(data.username + " joined meeting");

});



// ======================
// Participant Left
// ======================

socket.on("user_left", (data) => {

    const user = document.getElementById(data.id);

    if (user) {
        user.remove();
    }

});
socket.on("participants", (users) => {

    const list = document.getElementById("participantsList");

    if (!list) return;

    list.innerHTML = "";

    users.forEach(user => {

    list.innerHTML += `
        <li id="${user.id}">👤 ${user.username}</li>
    `;

});

});