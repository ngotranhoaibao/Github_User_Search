const themeToggle = document.getElementById("themeToggle");
const Moon = document.querySelector(".moon-icon");
const Sun = document.querySelector(".sun-icon");
const erroMessage = document.querySelector("#errorMessage");
const loadingState = document.querySelector("#loadingState");
const userCard = document.querySelector("#userCard");
const searchButton = document.querySelector("#searchButton");
const buttonText = document.querySelector(".button-text");
const welcomeMessage = document.querySelector("#welcomeMessage");
const searchForm = document.querySelector("#searchForm");
// tạo sự kiện click cho button khi mà dark mode thì hiện moon icon
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-theme");
  if (document.body.classList.contains("dark-theme")) {
    localStorage.setItem("theme", "dark");
  } else {
    localStorage.setItem("theme", "light");
  }
});
let theme = localStorage.getItem("theme");
if (!theme) {
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  theme = systemDark ? "dark" : "light";
  localStorage.setItem("theme", theme);
}
if (theme === "dark") {
  document.body.classList.add("dark-theme");
} else {
  document.body.classList.remove("dark-theme");
}
//tạo function thêm class hide cho element
function hideElement(element) {
  element.classList.add("hide");
}
//tạo function remove class hide cho element
function showElement(element) {
  element.classList.remove("hide");
}

//tạo function ẩn errormessage, loadingstate, usercard, welcome message với class hide
function resetState() {
  hideElement(erroMessage);
  hideElement(loadingState);
  hideElement(userCard);
  hideElement(welcomeMessage);
}
//hiện thông báo lỗi ở #errorText
function showError(error) {
  resetState();
  erroMessage.querySelector("#errorText").textContent = error;
  showElement(erroMessage);
}
//hiện thông tin user
function showUser(user) {
  resetState();
//tạo format ngày thành dd/mm/yyyy
  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
  userCard.innerHTML = `
     <div class="user-card-content">
      <div class="user-info">
        <div class="user-avatar">
          <img src="${user.avatar_url}" alt="${user.login}" class="avatar" onerror="this.src='/diverse-user-avatars.png'">
        </div>
        <div class="user-details">
          <h2 class="user-name">${user.name || user.login}</h2>
          <a href="${user.html_url}" target="_blank" class="user-username">@${user.login}</a>
          <p class="user-bio">${user.bio || "This profile has no bio"}</p>
          <div class="user-stats">
            <div class="stat-badge"><span class="stat-number">${user.public_repos}</span> Repos</div>
            <div class="stat-badge"><span class="stat-number">${user.followers}</span> Followers</div>
            <div class="stat-badge"><span class="stat-number">${user.following}</span> Following</div>
          </div>
          <div class="user-meta">
            ${formatDate(user.created_at)}
          </div>
        </div>
      </div>
    </div>`;
  showElement(userCard);
}
//tạo function fetchGitHubUser lấy thông tin user từ github
async function fetchGitHubUser(username) {
  const res = await fetch(`https://api.github.com/users/${username}`);
  if (!res.ok) {
    if (res.status === 404) throw new Error("User not found");
    throw new Error("Failed to fetch user data");
  }
  return res.json();
}
//lấy dữ liệu ở ô input #usernameInput
const usernameInput = document.querySelector("#usernameInput");
//tạo function khi mà bắt đầu searchUser
async function searchUser() {
  const username = usernameInput.value.trim();
  if (username === "") {
    return;
  }
  // chữ ở buttonSearch đổi thành searching...
  buttonText.textContent = "Searching...";
  //bật trạng thái loading và trả về kết quả thì ẩn đi và đổi lại text trong buttonSearch
  resetState();
  showElement(loadingState);
  try {
    const user = await fetchGitHubUser(username);
    buttonText.textContent = "Search";
    hideElement(loadingState);
    showUser(user);
  } catch (error) {
    buttonText.textContent = "Search";
    hideElement(loadingState);
    showError(error.message);
  } finally {
    searchForm.reset();
  }
}
//tạo sự kiện submit cho form
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  searchUser();
  //nhấn enter trong ô input #usernameInput
  usernameInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      searchUser();
    }
  });
  
});
// Ẩn tất cả lúc trang vừa load và hiện mỗi welcomeMessage
document.addEventListener("DOMContentLoaded", () => {
  resetState();
  showElement(welcomeMessage);
});
