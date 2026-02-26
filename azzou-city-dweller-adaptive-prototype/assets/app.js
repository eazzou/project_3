// City Dweller — Adaptive Prototype JS (no backend)
(function(){
  const path = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  const isLogin = path.includes("login");
  const authed = localStorage.getItem("cd_authed") === "1";
  if(!isLogin && !authed){
    location.href = "login.html";
    return;
  }

  function setActiveNav(){
    const links = document.querySelectorAll("[data-nav]");
    links.forEach(a=>{
      const target = (a.getAttribute("href") || "").toLowerCase();
      if(target === path) a.classList.add("active");
      else a.classList.remove("active");
    });
  }
  setActiveNav();

  const user = localStorage.getItem("cd_user") || "Guest";
  document.querySelectorAll("[data-user]").forEach(el=> el.textContent = user);

  document.addEventListener("keydown", (e)=>{
    if(e.key === "/" && !e.metaKey && !e.ctrlKey){
      const input = document.querySelector("[data-search]");
      if(input){
        e.preventDefault();
        input.focus();
      }
    }
  });

  const savedKey = "cd_saved";
  function loadSaved(){
    try{ return JSON.parse(localStorage.getItem(savedKey) || "[]"); }catch{ return []; }
  }
  function writeSaved(arr){
    localStorage.setItem(savedKey, JSON.stringify(arr));
  }
  function updateSaveButtons(){
    const saved = new Set(loadSaved());
    document.querySelectorAll("[data-save]").forEach(btn=>{
      const id = btn.getAttribute("data-save");
      const isSaved = saved.has(id);
      btn.textContent = isSaved ? "Saved" : "Save";
      btn.classList.toggle("secondary", isSaved);
    });
  }
  updateSaveButtons();

  document.addEventListener("click", (e)=>{
    const saveBtn = e.target.closest("[data-save]");
    if(saveBtn){
      const id = saveBtn.getAttribute("data-save");
      const saved = loadSaved();
      const idx = saved.indexOf(id);
      if(idx >= 0) saved.splice(idx, 1);
      else saved.push(id);
      writeSaved(saved);
      updateSaveButtons();
    }

    const logoutBtn = e.target.closest("[data-logout]");
    if(logoutBtn){
      localStorage.removeItem("cd_authed");
      location.href = "login.html";
    }
  });

  const savedMount = document.querySelector("[data-saved-mount]");
  if(savedMount){
    const saved = loadSaved();
    const all = window.CD_DATA?.items || [];
    const savedItems = all.filter(x=> saved.includes(x.id));
    if(savedItems.length === 0){
      savedMount.innerHTML = `<div class="tile">
        <div>
          <div class="title">Nothing saved yet</div>
          <div class="meta">Save events, places, or transit alerts from Explore.</div>
        </div>
        <div class="row">
          <a class="btn" href="home.html">Go to Explore</a>
        </div>
      </div>`;
    } else {
      savedMount.innerHTML = savedItems.map(x=>`
        <div class="item">
          <div class="icon">★</div>
          <div>
            <h3>${x.title}</h3>
            <p>${x.desc}</p>
            <div class="row" style="margin-top:10px">
              <span class="badge">${x.tag}</span>
              <span class="badge">${x.when}</span>
            </div>
          </div>
          <div class="right">
            <button class="btn secondary" data-save="${x.id}">Saved</button>
          </div>
        </div>
      `).join("");
    }
    updateSaveButtons();
  }
})();