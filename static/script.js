const userList = document.getElementById("userList");
const message = document.getElementById("message");

function updateSummary(users) {
    const available = users.filter(user => user.available === 1).length;
    document.getElementById("total").textContent = users.length;
    document.getElementById("available").textContent = available;
    document.getElementById("busy").textContent = users.length - available;
}

function renderUsers(users) {
    userList.innerHTML = "";

    if (!users.length) {
        userList.innerHTML = '<p class="message">No team members found.</p>';
        return;
    }

    users.forEach(user => {
        const isAvailable = user.available === 1;
        const row = document.createElement("div");
        row.className = "user-row";

        const member = document.createElement("div");
        const name = document.createElement("span");
        name.className = "member-name";
        name.textContent = user.name;

        const role = document.createElement("span");
        role.className = "member-role";
        role.textContent = user.role;
        member.append(name, role);

        const status = document.createElement("span");
        status.className = "status " + (isAvailable ? "available" : "busy");
        status.textContent = isAvailable ? "AVAILABLE" : "BUSY";

        const toggleWrap = document.createElement("div");
        toggleWrap.className = "toggle-wrap";

        const label = document.createElement("label");
        label.className = "switch";

        const input = document.createElement("input");
        input.type = "checkbox";
        input.checked = isAvailable;
        input.setAttribute("aria-label", "Toggle availability for " + user.name);

        const slider = document.createElement("span");
        slider.className = "slider";
        label.append(input, slider);

        const toggleText = document.createElement("span");
        toggleText.className = "toggle-label";
        toggleText.textContent = isAvailable ? "Available" : "Busy";

        input.addEventListener("change", async () => {
            input.disabled = true;
            message.textContent = "Updating " + user.name + "...";

            try {
                const response = await fetch("/api/users/" + user.id, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ available: input.checked })
                });

                const updated = await response.json();
                if (!response.ok) throw new Error(updated.error || "Update failed");

                message.textContent = "Availability updated successfully.";
                await loadUsers();
            } catch (error) {
                message.textContent = error.message;
                await loadUsers();
            }
        });

        toggleWrap.append(label, toggleText);
        row.append(member, status, toggleWrap);
        userList.appendChild(row);
    });

    updateSummary(users);
}

async function loadUsers() {
    try {
        const response = await fetch("/api/users");
        if (!response.ok) throw new Error("Could not load team members.");
        const users = await response.json();
        renderUsers(users);
    } catch (error) {
        message.textContent = error.message;
    }
}

loadUsers();
