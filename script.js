// Dark Mode Toggle
function toggleDarkMode() {
  document.body.classList.toggle("dark-mode");
}

// Like Button Animation
function toggleLike(btn) {
  btn.classList.toggle("liked");
}
// Image Preview
document
  .getElementById("imageInput")
  ?.addEventListener("change", function (event) {
    const file = event.target.files[0];
    const preview = document.getElementById("previewImage");

    if (file) {
      preview.src = URL.createObjectURL(file);
      preview.style.display = "block";
    }
  });
