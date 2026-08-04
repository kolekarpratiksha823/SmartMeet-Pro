let timerInterval;
let seconds = 0;

function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        seconds++;

        const hrs = String(Math.floor(seconds / 3600)).padStart(2, "0");
        const mins = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
        const secs = String(seconds % 60).padStart(2, "0");

        const timer = document.getElementById("timer");

        if (timer) {
            timer.innerHTML = hrs + ":" + mins + ":" + secs;
        }
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
}

function resetTimer() {
    clearInterval(timerInterval);
    seconds = 0;

    const timer = document.getElementById("timer");

    if (timer) {
        timer.innerHTML = "00:00:00";
    }
}