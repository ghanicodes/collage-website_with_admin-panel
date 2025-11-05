
import { client } from "./config.js";



// Admin login code 

let adminLogin = document.getElementById("admin-login");
if (adminLogin) {
    adminLogin.addEventListener("click", async function (e) {
        e.preventDefault();
        let adminEmail = document.getElementById("admin-email").value.trim();
        let adminPassword = document.getElementById("admin-password").value.trim();

        const { data, error } = await client.auth.signInWithPassword({ 
            email: adminEmail, 
            password: adminPassword 
        });
        if (error) {
            return Swal.fire("Admin Login Failed", error.message, "error");
        }
             console.log(data);
             
               // 2. Check Admin Campus from `admins` table
        const { data: adminData, error: adminError } = await client
            .from("admins")
            .select("campus")
            .eq("email", adminEmail)
            .single();

        if (adminError || !adminData) {
            return Swal.fire("Access Denied", "This email is not registered as admin", "error");
        }

        // 3. Save campus in localStorage
        localStorage.setItem("campus", adminData.campus.toLowerCase());
        localStorage.setItem("isAdminLoggedIn", "true"); 


        // 4. Redirect
        await Swal.fire("Success", "Admin Login Successful!", "success");
        window.location.href = "admin-dashboard.html";
    });
}
            //  purana sirf 1 admin ka code 
//         if (adminEmail === "ghani@gmail.com") {
//             localStorage.setItem("isAdmin", "true");
//             await Swal.fire("Success", "Admin Login Successful!", "success");
//             window.location.href = "admin-dashboard.html";
//         } else {
//             Swal.fire("Access Denied", "You are not admin", "error");
//         }
//     });
// }

// Admin logout code 
let adminLogout = document.getElementById("admin_logout");
if (adminLogout) {
    adminLogout.addEventListener("click", async function () {
        localStorage.removeItem("campus"); 
        localStorage.removeItem("isAdminLoggedIn"); 

        const { error } = await client.auth.signOut();

        if (error) {
            return Swal.fire("Error", error.message, "error");
        }

        await Swal.fire("Logged Out", "Admin Logout Successful!", "success");
        window.location.href = "index.html";
    });
}

// Aj ka time wagaira 

// const currentDate = document.getElementById('current-date');
// if (currentDate) {
//     const options = {
//         weekday: 'long',
//         year: 'numeric',
//         month: 'long',
//         day: 'numeric',
//     };
//     currentDate.textContent = new Date().toLocaleDateString('en-US', options);
// }


// ======================= Render Student Data =======================








// sab correct hai bs gulshan nh a rha . 
async function render() {
    let campus = localStorage.getItem("campus");

    // Show campus name 
    let showCampus = document.getElementById("showCampus");
    let formattedCampus = campus.charAt(0).toUpperCase() + campus.slice(1).toLowerCase();
    showCampus.innerHTML = formattedCampus;
    console.log(formattedCampus);

    const { data, error } = await client
        .from("student-data")
        .select("*");

    if (error) {
        console.log("Error:", error.message);
        return;
    }

    //  data.forEach(item => console.log("Campus in DB:", item.campus));
    // console.log("Campus from login:", campus);

    let filtered = campus === "super admin" 
        ? data 
        : data.filter(item => item.campus.trim().toLowerCase() === campus.trim().toLowerCase());


    console.log("Filtered Data:", filtered);


    const showData = document.getElementById("admin_show_data");
    showData.innerHTML = ""; // Clear table before rendering

    filtered.forEach((element) => {
        let statusHtml = `
            ${element.status === "Pending" 
                ? `<button class="approve-btn" data-id="${element.id}">Approve</button>` 
                : element.status
            }
        `;

        showData.innerHTML += `
            <tr id="row-${element.id}">
                <td>${element.full_name}</td>
                <td>${element.father_name}</td>
                <td>${element.dob}</td>
                <td>${element.email}</td>
                <td>${element.cnic}</td>
                <td>${element.campus}</td>
                <td>${element.department}</td>
                <td>${element.address}</td>
                <td><img src="${element.image_url}" alt="Student Image" width="50"></td>
                <td class="status-cell">${statusHtml}</td>
            </tr>
        `;
    });

    // Add click event for all approve buttons
    document.querySelectorAll(".approve-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
            const id = btn.getAttribute("data-id");
            await approveStudent(id);

            // Update status and show roll no instantly
            const row = document.getElementById(`row-${id}`);
            row.querySelector(".status-cell").innerHTML = `Approved <br/>Roll No: ${row.dataset.rollNo || generateRollNo()}`;
        });
    });
}

// ======================= Approve Student Function =======================
async function approveStudent(id) {
    const { data: studentData, error: fetchError } = await client
        .from("student-data")
        .select("*")
        .eq("id", id)
        .single();

    if (fetchError || !studentData) {
        console.error("Error fetching student:", fetchError);
        return alert("Failed to fetch student data");
    }

    const rollNo = generateRollNo();
    console.log("Generated Roll No:", rollNo);

    const { error: updateError } = await client
        .from("student-data")
        .update({ status: "Approved", roll_no: rollNo })
        .eq("id", id);

    if (updateError) {
        console.error("Error updating:", updateError);
        return alert("Failed to approve");
    }

    localStorage.setItem("studentApproved", "true");
    alert(`Student Approved ✅\nRoll No: ${rollNo}`);

    const row = document.getElementById(`row-${id}`);
    row.dataset.rollNo = rollNo;
}

// ======================= Random Roll No Generator =======================
function generateRollNo() {
    const letters = "AB";
    const numbers = Math.floor(1000 + Math.random() * 9000);
    return letters + numbers;
}

// ======================= Call render on page load =======================

  render();