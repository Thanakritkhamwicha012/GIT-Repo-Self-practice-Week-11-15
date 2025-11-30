function monitorSystem() {

  function init() {
    const subtitleInput = document.getElementById("subtitleInput");
    const pwdInput = document.getElementById("pwdInput");

    subtitleInput.addEventListener("input", showSubtitle);
    pwdInput.addEventListener("input", checkPasswordSafety);
  }

  function showSubtitle() {
    const text = document.getElementById("subtitleInput").value.trim();
    const box = document.getElementById("subtitleBox");

    box.textContent = text === "" ? "Waiting for subtitle..." : text;
  }

  function checkPasswordSafety() {
    const pwd = document.getElementById("pwdInput").value;

    const bar = document.getElementById("pwdBar");
    const label = document.getElementById("pwdText");

    let score = 0;

    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[a-z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    switch (score) {
      case 0:
        bar.style.width = "0%";
        label.textContent = "Safety Level: -";
        break;
      case 1:
        bar.style.width = "25%";
        bar.style.backgroundColor = "red";
        label.textContent = "Safety Level: Weak";
        break;
      case 2:
        bar.style.width = "50%";
        bar.style.backgroundColor = "orange";
        label.textContent = "Safety Level: Medium";
        break;
      case 3:
        bar.style.width = "70%";
        bar.style.backgroundColor = "dodgerblue";
        label.textContent = "Safety Level: Good";
        break;
      case 4:
      case 5:
        bar.style.width = "100%";
        bar.style.backgroundColor = "green";
        label.textContent = "Safety Level: Excellent";
        break;
    }
  }

  return { init };
}

const { init } = monitorSystem();
init();
