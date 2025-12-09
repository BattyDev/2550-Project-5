//Using window.onload to avoid the error Uncaught TypeError: Cannot set properties of null
window.onload = () => {
  const modal = document.getElementById("modal");
  const portrait = document.querySelector(".my-picture");
  const closeBtn = document.querySelector(".close");

  portrait.onclick = () => {
    modal.style.display = "block";
  };

  closeBtn.onclick = () => {
    modal.style.display = "none";
  };

  window.onclick = (event) => {
    if (event.target === modal) {
      modal.style.display = "none";
    }
  };
};