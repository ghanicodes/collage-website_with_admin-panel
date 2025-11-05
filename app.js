import { client } from "./config.js";


let signup = document.getElementById("signup")
if (signup) {
    signup.addEventListener("click", async function (e) {
        e.preventDefault();

        let full_name = document.getElementById("name").value.trim();
        let email = document.getElementById("email").value.trim();
        let phone = document.getElementById("phone").value.trim();
        let cnic = document.getElementById("cnic").value.trim();
        let password = document.getElementById("password").value.trim();

        if (!full_name || !email || !phone || !cnic || !password) {
            return Swal.fire("Error", "Please fill in all fields!", "warning");
        }
        try {
            const { data, error } = await client.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: { full_name, phone, cnic }
                }
            });
            if (error) {
                console.error("Supabase Error:", error.message);
                return Swal.fire("Error", error.message, "error");
            } else {
                console.log("Registered Successfully:", data);
                await Swal.fire("Success", "Signup Successful", "success");
                window.location.href = "login.html"
            }
        } catch (err) {
            console.error("JavaScript Error:", err);
            Swal.fire("Error", "Something went wrong", "error");
        }
    });
}


// Login code 

let login = document.getElementById("login");
if (login) {
    login.addEventListener("click", async function (e) {
        e.preventDefault();
        let email = document.getElementById("email").value.trim();
        let password = document.getElementById("password").value.trim();

        const { data, error } = await client.auth.signInWithPassword({ email, password });

        if (error) {
            return Swal.fire("Login Failed", error.message, "error");
        }

        localStorage.setItem("isLoggedIn", "true");
        console.log("Loggin Successfull");
        await Swal.fire("Success", "User Login Successful!", "success");
        window.location.href = "studentform.html";
    });
}


// Show avater in loggin user 


// ========== CHECK SESSION ON PAGE LOAD ==========
document.addEventListener("DOMContentLoaded", async function () {
    const { data: { session } } = await client.auth.getSession();
    const userDropdown = document.getElementById("userDropdown");

    if (!userDropdown) return;

    if (session) {
        // agar user logged in hai → avatar show karo
        userDropdown.style.display = "block";
    } else {
        // warna hide
        userDropdown.style.display = "none";
    }
});

// ========== TOGGLE DROPDOWN ==========
const userAvatar = document.getElementById("userAvatar");
if (userAvatar) {
    userAvatar.addEventListener("click", () => {
        const menu = document.getElementById("dropdownMenu");
        menu.style.display = menu.style.display === "block" ? "none" : "block";
    });
}

// ========== LOGOUT FUNCTION ==========
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
        const confirmLogout = await Swal.fire({
            title: "Are you sure?",
            text: "You will be logged out!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, logout!"
        });

        if (confirmLogout.isConfirmed) {
            // localStorage clear karo (agar use ho raha hai to)
            localStorage.removeItem("isLoggedIn");

            // Supabase session remove karo
            const { error } = await client.auth.signOut();

            if (!error) {
                // avatar hide karo
                document.getElementById("userDropdown").style.display = "none";

                // redirect
                window.location.href = "index.html";
            }
        }
    });
}


// Student Form code 

// Registered 
let register = document.getElementById("register");
if (register) {
  register.addEventListener("click", async function (e) {
    e.preventDefault();

    let loader = document.getElementById("loader");
    loader.style.display = "flex";  // Loader show kar do

    try {
      let dob = document.getElementById("dob").value.trim();
      let rawCnic = document.getElementById("cnic").value.trim();
      let formattedCnic = formatCnic(rawCnic);
      let department = document.getElementById("department").value;
      department = department.charAt(0).toUpperCase() + department.slice(1);
      let campus = document.getElementById("campus").value;
      campus = campus.charAt(0).toUpperCase() + campus.slice(1);
      let imageInput = document.getElementById("image");

      if (!dob) {
        alert("Please select Date of Birth");
        loader.style.display = "none";  // Loader hide karo
        return;
      }
      if (!formattedCnic) {
        alert("CNIC must be exactly 13 digits.");
        loader.style.display = "none";
        return;
      }
      if (!department) {
        alert("Please select your department.");
        loader.style.display = "none";
        return;
      }
      if (!campus) {
        alert("Please select your Campus.");
        loader.style.display = "none";
        return;
      }

      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      if (sessionError || !sessionData.session) {
        loader.style.display = "none";
        return Swal.fire("Error", "User not logged in", "error");
      }
      const userId = sessionData.session.user.id;
      let imageUrl = null;

      const image = imageInput.files[0];
      if (image) {
        const filePath = `students/${userId}_${image.name}`;
        const { data: uploadData, error: uploadError } = await client.storage
          .from('student-images')
          .upload(filePath, image, {
            cacheControl: '3600',
            upsert: true
          });

        if (uploadError) {
          console.error("Image Upload Error:", uploadError.message);
          loader.style.display = "none";
          return Swal.fire("Error", "Image upload failed", "error");
        }
        const { data: { publicUrl } } = client.storage.from('student-images').getPublicUrl(filePath);
        imageUrl = publicUrl;
      }

      let user = {
        full_name: capitalizeWords(document.getElementById("full-name").value),
        father_name: capitalizeWords(document.getElementById("father-name").value),
        email: document.getElementById("email").value,
        dob: dob,
        cnic: formattedCnic,
        campus: campus,
        department: department,
        address: document.getElementById("address").value,
        image_url: imageUrl,
        user_id: userId,
        status: "Pending",
      };

      const { data, error } = await client.from('student-data').insert([user]);

      if (error) {
        console.error("Supabase Error:", error.message);
        loader.style.display = "none";
        return Swal.fire("Error", error.message, "error");
      } else {
        console.log("Registration Successful:", data);
        loader.style.display = "none";
        await Swal.fire("Success", "Registration Completed!", "success");
        window.location.href = "index.html";
      }
    } catch (err) {
      loader.style.display = "none";
      console.error(err);
      Swal.fire("Error", "Something went wrong!", "error");
    }
  });
}



// First Word Capitial 
function capitalizeWords(str) {
    return str.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}
function formatCnic(value) {
    const digits = value.replace(/\D/g, "").slice(0, 13);
    if (digits.length !== 13) return null;
    return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
}


// downloadCard 

window.addEventListener('load', () => {
    const downloadCard = document.getElementById('downloadCard'); 
    const approved = localStorage.getItem('studentApproved');

    if (approved === 'true' && downloadCard) {
        downloadCard.style.display = 'block'; 
        // localStorage.removeItem('studentApproved'); // optional
    }
    console.log("Download");
    
});






























































// const supabaseUrl = 'https://qgjidhmfrqbeemidpdaq.supabase.co'
// const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFnamlkaG1mcnFiZWVtaWRwZGFxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUyMzUyMDcsImV4cCI6MjA3MDgxMTIwN30.A6IyM9smhfBdHGGByQPuiAh-FcK5pBZRlcboVibOmrM'
// export const client = supabase.createClient(supabaseUrl, supabaseKey)
// console.log(client);












// let signup = document.getElementById("signup")
// if (signup) {
//     signup.addEventListener("click", async function (e) {
//         e.preventDefault();

//         let full_name = document.getElementById("name").value.trim();
//         let email = document.getElementById("email").value.trim();
//         let phone = document.getElementById("phone").value.trim();
//         let cnic = document.getElementById("cnic").value.trim();
//         let password = document.getElementById("password").value.trim();

//         if (!full_name || !email || !phone || !cnic || !password) {
//             return Swal.fire("Error", "Please fill in all fields!", "warning");
//         }
//         try {
//             const { data, error } = await client.auth.signUp({
//                 email: email,
//                 password: password,
//                 options: {
//                     data: { full_name, phone, cnic }
//                 }
//             });
//             if (error) {
//                 console.error("Supabase Error:", error.message);
//                 return Swal.fire("Error", error.message, "error");
//             } else {
//                 console.log("Registered Successfully:", data);
//                 await Swal.fire("Success", "Signup Successful", "success");
//                 window.location.href = "login.html"
//             }
//         } catch (err) {
//             console.error("JavaScript Error:", err);
//             Swal.fire("Error", "Something went wrong", "error");
//         }
//     });
// }

// let login = document.getElementById("login");
// if (login) {
//     login.addEventListener("click", async function (e) {
//         e.preventDefault();
//         let email = document.getElementById("email").value.trim();
//         let password = document.getElementById("password").value.trim();

//         const { data, error } = await client.auth.signInWithPassword({ email, password });

//         if (error) {
//             return Swal.fire("Login Failed", error.message, "error");
//         }

//         localStorage.setItem("isLoggedIn", "true");
//         await Swal.fire("Success", "User Login Successful!", "success");
//         window.location.href = "studentform.html";
//     });
// }



// document.addEventListener("DOMContentLoaded", async function () {
//     const { data: { session } } = await client.auth.getSession();
//     const userDropdown = document.getElementById("userDropdown");
//     if (!userDropdown) return;
//     userDropdown.style.display = session ? "block" : "none";
// });

// function toggleDropdown() {
//     const menu = document.getElementById("dropdownMenu");
//     menu.style.display = menu.style.display === "block" ? "none" : "block";
// }

// async function logoutUser() {
//     const confirmLogout = await Swal.fire({
//         title: "Are you sure?",
//         text: "You will be logged out!",
//         icon: "warning",
//         showCancelButton: true,
//         confirmButtonText: "Yes, logout!"
//     });

//     if (confirmLogout.isConfirmed) {
//         localStorage.removeItem("isLoggedIn");
//         const { error } = await client.auth.signOut();
//         if (!error) {
//             window.location.href = "index.html";
//         }
//     }
// }


// // Registered 
// let register = document.getElementById("register");
// if (register) {
//   register.addEventListener("click", async function (e) {
//     e.preventDefault();

//     let loader = document.getElementById("loader");
//     loader.style.display = "flex";  // Loader show kar do

//     try {
//       let dob = document.getElementById("dob").value.trim();
//       let rawCnic = document.getElementById("cnic").value.trim();
//       let formattedCnic = formatCnic(rawCnic);
//       let department = document.getElementById("department").value;
//       let imageInput = document.getElementById("image");

//       if (!dob) {
//         alert("Please select Date of Birth");
//         loader.style.display = "none";  // Loader hide karo
//         return;
//       }
//       if (!formattedCnic) {
//         alert("CNIC must be exactly 13 digits.");
//         loader.style.display = "none";
//         return;
//       }
//       if (!department) {
//         alert("Please select your department.");
//         loader.style.display = "none";
//         return;
//       }

//       const { data: sessionData, error: sessionError } = await client.auth.getSession();
//       if (sessionError || !sessionData.session) {
//         loader.style.display = "none";
//         return Swal.fire("Error", "User not logged in", "error");
//       }
//       const userId = sessionData.session.user.id;
//       let imageUrl = null;

//       const image = imageInput.files[0];
//       if (image) {
//         const filePath = `students/${userId}_${image.name}`;
//         const { data: uploadData, error: uploadError } = await client.storage
//           .from('student-images')
//           .upload(filePath, image, {
//             cacheControl: '3600',
//             upsert: true
//           });

//         if (uploadError) {
//           console.error("Image Upload Error:", uploadError.message);
//           loader.style.display = "none";
//           return Swal.fire("Error", "Image upload failed", "error");
//         }
//         const { data: { publicUrl } } = client.storage.from('student-images').getPublicUrl(filePath);
//         imageUrl = publicUrl;
//       }

//       let user = {
//         full_name: capitalizeWords(document.getElementById("full-name").value),
//         father_name: capitalizeWords(document.getElementById("father-name").value),
//         email: document.getElementById("email").value,
//         dob: dob,
//         cnic: formattedCnic,
//         department: department,
//         address: document.getElementById("address").value,
//         image_url: imageUrl,
//         user_id: userId,
//         status: "Pending",
//       };

//       const { data, error } = await client.from('student-data').insert([user]);

//       if (error) {
//         console.error("Supabase Error:", error.message);
//         loader.style.display = "none";
//         return Swal.fire("Error", error.message, "error");
//       } else {
//         console.log("Registration Successful:", data);
//         loader.style.display = "none";
//         await Swal.fire("Success", "Registration Completed!", "success");
//         window.location.href = "index.html";
//       }
//     } catch (err) {
//       loader.style.display = "none";
//       console.error(err);
//       Swal.fire("Error", "Something went wrong!", "error");
//     }
//   });
// }



// // First Word Capitial 
// function capitalizeWords(str) {
//     return str.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
// }
// function formatCnic(value) {
//     const digits = value.replace(/\D/g, "").slice(0, 13);
//     if (digits.length !== 13) return null;
//     return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
// }



// let adminLogin = document.getElementById("admin-login");
// if (adminLogin) {
//     adminLogin.addEventListener("click", async function (e) {
//         e.preventDefault();
//         let adminEmail = document.getElementById("admin-email").value.trim();
//         let adminPassword = document.getElementById("admin-password").value.trim();

//         const { data, error } = await client.auth.signInWithPassword({ email: adminEmail, password: adminPassword });

//         if (error) {
//             return Swal.fire("Admin Login Failed", error.message, "error");
//         }

//         if (adminEmail === "ghani@gmail.com") {
//             localStorage.setItem("isAdmin", "true");
//             await Swal.fire("Success", "Admin Login Successful!", "success");
//             window.location.href = "admin-dashboard.html";
//         } else {
//             Swal.fire("Access Denied", "You are not admin", "error");
//         }
//     });
// }

// function logout() {
//     localStorage.removeItem("isLoggedIn");
//     client.auth.signOut();
//     window.location.href = "index.html"
// }

// let adminLogout = document.getElementById("admin_logout");
// if (adminLogout) {
//     adminLogout.addEventListener("click", function () {
//         localStorage.removeItem("isAdmin");
//         Swal.fire("Logged Out", "Admin Logout Successful!", "success");
//         window.location.href = "index.html";
//     });
// }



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

// async function render(){
// const { data, error } = await client
//   .from('student-data')
//   .select('*')
  
//   if (error){
//       console.log("Error" + error.message);   
//       return;
//     }else{
//         console.log("Data" , data);    
//     }

//     let showData = document.getElementById("admin_show_data")
//       data.forEach(element => {
        
//         let statusHtml = `<td>${element.status}</td>`;

//           if (element.status === "Pending") {
//             statusHtml = `
//               <td>
//                 ${element.status}<br/>
//                 <button onclick="approveStudent('${element.id}')">Approve</button>
//               </td>
//             `;
//           }

//         showData.innerHTML += `
//          <tr>
//             <td>${element.full_name}</td>
//             <td>${element.father_name}</td>
//             <td>${element.dob}</td>
//             <td>${element.email}</td>
//             <td>${element.cnic}</td>
//             <td>${element.department}</td>
//             <td>${element.address}</td>
//             <td><img src="${element.image_url}" alt="Student Image" width="50"></td>
//             <td>${statusHtml}</td>
//         </tr>
//         `       
//       });
// }




// async function approveStudent(id) {
//   // Fetch student first
//   const { data: studentData, error: fetchError } = await client
//     .from("student-data")
//     .select("*")
//     .eq("id", id)
//     .single();

//   if (fetchError || !studentData) {
//     console.error("Error fetching student:", fetchError);
//     return alert("Failed to fetch student data");
//   }

//   const rollNo = await generateRollNo();

// console.log("Generated Roll No:", rollNo);

//   // Update status
//   const { error: updateError } = await client
//     .from("student-data")
//     .update({ status: "Approved", roll_no: rollNo })
//     .eq("id", id);

//   if (updateError) {
//     console.error("Error updating:", updateError);
//     return alert("Failed to approve");
//   }

//   alert("Data Check send email");
// console.log(studentData);
// console.log(studentData.email);


//   // Send email
//   emailjs.send("service_vejc7yq", "template_ggv057u", {
//     email: studentData.email,
//     to_name: studentData.full_name,
//     roll_no: rollNo
//     //  message: `Hi ${studentData.full_name},\n\nCongratulations! Your admission form has been approved.\nYour Roll Number is: ${rollNo}\n\nPlease visit the Website and download your admit card using this Roll Number.\n\nThank you!`
//   })
//   .then(() => {
// Swal.fire("Success", "Student approved and notification email is being sent.", "success");
//     location.reload();
//   })
//   .catch((err) => {
//     console.error("Email sending failed:", err);
//     alert("Approved, but failed to send email.");
//     location.reload();
//   });
// }

// // Random Roll no 
// function generateRollNo() {
//   const letters = "AB"; 
//   const numbers = Math.floor(1000 + Math.random() * 9000);
//   return letters + numbers;
// }




// render()      