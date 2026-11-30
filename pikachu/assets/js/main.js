document.querySelector(".ca button").addEventListener("click", () => {
  // Get the text inside the <p> tag
  const textToCopy = document.querySelector(".ca p").textContent;

  // Copy the text to clipboard
  navigator.clipboard
    .writeText(textToCopy)
    .then(() => {
      alert("Text copied to clipboard: " + textToCopy);
    })
    .catch((err) => {
      console.error("Failed to copy text: ", err);
    });
});
