function showNotification(message) {

    if (!("Notification" in window)) {
        alert(message);
        return;
    }

    if (Notification.permission === "granted") {

        new Notification("SmartMeet Pro", {
            body: message,
            icon: "https://cdn-icons-png.flaticon.com/512/1827/1827370.png"
        });

    } else if (Notification.permission !== "denied") {

        Notification.requestPermission().then(permission => {

            if (permission === "granted") {

                new Notification("SmartMeet Pro", {
                    body: message
                });

            }

        });

    } else {

        alert(message);

    }

}