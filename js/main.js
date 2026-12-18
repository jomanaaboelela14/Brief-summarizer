import * as pdfjsLib from "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.mjs";
pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.worker.mjs";
// Declaration of variables
var navBar = document.querySelector("nav");
var navContainer = document.querySelector(".navbar-container");
var homeSection = document.querySelector("#home");
var textInput = document.getElementById("textInput");
var fileInput = document.getElementById("fileInput");
var summaryLength = document.getElementById("summaryLength");
var summaryStyle = document.getElementById("summaryStyle");
var summaryResult = document.getElementById("summary-result");
var generateButton = document.getElementById("generate-btn");
var textError = document.getElementById("textError");
var groqApiKey = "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";
var groqApiUrl = "https://api.groq.com/openai/v1/chat/completions";
// NavBar color change
window.addEventListener("scroll", function () {
    if (window.scrollY >= homeSection.offsetHeight) {
        navBar.style.backgroundColor = "#23152C";
        navContainer.style.backgroundColor = "#23152C";
    } 
    else {
        navBar.style.backgroundColor = "black";
        navContainer.style.backgroundColor = "black";
    }
});
// Text Validation
function textValidation() {
    var text = textInput.value.trim();
    if (text.length === 0) {
        textError.textContent = "Please enter some text.";
        textError.classList.remove("d-none");
        return false;
    }
    textError.classList.add("d-none");
    return true;
}
// Input files
fileInput.addEventListener("change", function () {
    var file = fileInput.files[0];
    if (file) {
        var reader = new FileReader();
        reader.onload = async function () {
            try {
                if (file.name.toLowerCase().endsWith(".txt")) {
                    textInput.value = reader.result;
                }
                else if (file.name.toLowerCase().endsWith(".pdf")) {
                    var pdf = await pdfjsLib.getDocument({
                        data: new Uint8Array(reader.result)
                    }).promise;
                    var extractedText = "";
                    for (var pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
                        var page = await pdf.getPage(pageNumber);
                        var textContent = await page.getTextContent();
                        var pageText = textContent.items.map(function (item) {
                            return item.str || "";
                        }).join(" ");
                        extractedText += pageText + "\n";
                    }
                    textInput.value = extractedText.trim();
                }
                else if (file.name.toLowerCase().endsWith(".docx")) {
                    var result = await window.mammoth.extractRawText({
                        arrayBuffer: reader.result
                    });
                    textInput.value = result.value.trim();
                }
                if (textInput.value.trim() != "") {
                    textError.classList.add("d-none");
                }
                else {
                    textError.classList.remove("d-none");
                }
            }
            catch (error) {
                console.error("File reading failed:", error);
                textError.textContent = "Could not read this file. Please check that it is a valid, text-based PDF.";
                textError.classList.remove("d-none");
                textError.classList.add("alert-danger");
            }
        };
        if (file.name.toLowerCase().endsWith(".pdf") ||
            file.name.toLowerCase().endsWith(".docx")) {

            reader.readAsArrayBuffer(file);
        }
        else if (file.name.toLowerCase().endsWith(".txt")) {
            reader.readAsText(file);
        }
    }
});
// Input Text
textInput.addEventListener("input", function () {
    fileInput.value = "";
    if (textInput.value.trim() != "") {
        textError.classList.add("d-none");
    }
});
// Local storage
function saveSummary(summaryData) {
    var savedSummaries = JSON.parse(localStorage.getItem("briefSummaries")) || [];
    var newSummary = {
        summary: summaryData,
        length: summaryLength.value,
        style: summaryStyle.value,
        date: new Date().toLocaleString()
    };
    savedSummaries.push(newSummary);
    localStorage.setItem("briefSummaries", JSON.stringify(savedSummaries));
}
function getSavedSummaries() {
    var savedSummaries = JSON.parse(localStorage.getItem("briefSummaries")) || [];
    console.log(savedSummaries);
}

// Generating the summary
generateButton.addEventListener("click", async function () {
    if (!textValidation()) return;
    var enteredText = textInput.value.trim();
    var successMessage = document.getElementById("successMessage");
    successMessage.classList.add("d-none");
    document.getElementById("loader").classList.remove("d-none");
    var enteredText = textInput.value.trim();
    var selectedLength = summaryLength.value;
    var selectedStyle = summaryStyle.value;
    summaryResult.textContent = "Generating summary...";
    var lengthInstruction = "";
    if (selectedLength === "short") {
        lengthInstruction = "Write a short summary in about 3 to 4 sentences.";
    }
    else if (selectedLength === "medium") {
        lengthInstruction = "Write a medium-length summary covering the main ideas.";
    }
    else {
        lengthInstruction = "Write a detailed summary covering all important ideas.";
    }
    var styleInstruction = "";
    if (selectedStyle === "bullet-points") {
        styleInstruction = "Present the summary as clear bullet points.";
    }
    else if (selectedStyle === "key-takeaways") {
        styleInstruction = "Present the summary as key takeaways with clear headings and bullet points.";
    }
    else {
        styleInstruction = "Present the summary as one well-organized paragraph.";
    }
    var requestBody = {
        model: "openai/gpt-oss-120b",
        messages: [
            {
                role: "user",
                content: "Summarize the following text. " + "Write the summary in the same language as the original text. " +
                    lengthInstruction + " " +
                    styleInstruction + "\n\n" +
                    enteredText
            }
        ],
        temperature: 0.1
    };
    try {
        var response = await fetch(groqApiUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + groqApiKey
            },
            body: JSON.stringify(requestBody)
        });
        var result = await response.json();
        if (response.ok) {
            var summaryData = result.choices[0].message.content;
            summaryResult.textContent = summaryData;
            saveSummary(summaryData);
            successMessage.classList.remove("d-none");
            successMessage.style.animation = "none";
            successMessage.offsetHeight;
            successMessage.style.animation = "celebrate 0.6s ease";
            document.getElementById("loader").classList.add("d-none");
        }
        else {
            summaryResult.textContent = "Error: " + result.error.message;
            document.getElementById("loader").classList.add("d-none");
            console.log("API Error:", result);
        }
    }
    catch (error) {
        summaryResult.textContent = "Error: Connection failed.";
        console.error("Error:", error);
        document.getElementById("loader").classList.add("d-none");
    }
});

var scrollTopBtn = document.getElementById("scrollTopBtn");

window.addEventListener("scroll", function () {
    if (window.scrollY > 300) {
        scrollTopBtn.classList.remove("d-none");
    } else {
        scrollTopBtn.classList.add("d-none");
    }
});

scrollTopBtn.addEventListener("click", function () {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});


getSavedSummaries();

// Log in and sign up
var signupForm = document.getElementById("signupForm");
var loginForm = document.getElementById("loginForm");
var signupName = document.getElementById("signupName");
var signupEmail = document.getElementById("signupEmail");
var signupPassword = document.getElementById("signupPassword");
var confirmPassword = document.getElementById("confirmPassword");
var loginEmail = document.getElementById("loginEmail");
var loginPassword = document.getElementById("loginPassword");
var loginMessage = document.getElementById("loginMessage");
var showLogin = document.getElementById("showLogin");
var showSignup = document.getElementById("showSignup");
var loginLink = document.getElementById("loginLink");
var signupLink = document.getElementById("signupLink");
function displayLogin() {
    signupForm.classList.add("d-none");
    loginForm.classList.remove("d-none");
}
function displaySignup() {
    loginForm.classList.add("d-none");
    signupForm.classList.remove("d-none");
}
showLogin.addEventListener("click", function (event) {
    event.preventDefault();
    displayLogin();
});
showSignup.addEventListener("click", function (event) {
    event.preventDefault();
    displaySignup();
});
loginLink.addEventListener("click", displayLogin);
signupLink.addEventListener("click", displaySignup);
function showMessage(element, message, type) {
    element.textContent = message;
    element.classList.remove("d-none", "alert-success", "alert-danger");
    element.classList.add("alert-" + type);
}
function nameValidation() {
    var regex = /^[A-Za-z ]+$/;
    var text = signupName.value.trim();
    if (regex.test(text)) {
        signupName.classList.add("is-valid");
        signupName.classList.remove("is-invalid");
        return true;
    }
    else {
        signupName.classList.remove("is-valid");
        signupName.classList.add("is-invalid");
        return false;
    }
}
function emailValidation() {
    var regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    var text = signupEmail.value.trim();
    if (regex.test(text)) {
        signupEmail.classList.add("is-valid");
        signupEmail.classList.remove("is-invalid");
        return true;
    }
    else {
        signupEmail.classList.remove("is-valid");
        signupEmail.classList.add("is-invalid");
        return false;
    }
}
function passwordValidation() {
    if (signupPassword.value.trim() != "") {
        signupPassword.classList.add("is-valid");
        signupPassword.classList.remove("is-invalid");
        return true;
    }
    else {
        signupPassword.classList.remove("is-valid");
        signupPassword.classList.add("is-invalid");
        return false;
    }
}
function confirmPasswordValidation() {
    if (confirmPassword.value != "" &&
        confirmPassword.value === signupPassword.value) {
        confirmPassword.classList.add("is-valid");
        confirmPassword.classList.remove("is-invalid");
        return true;
    }
    else {
        confirmPassword.classList.remove("is-valid");
        confirmPassword.classList.add("is-invalid");
        return false;
    }
}
function loginEmailValidation() {
    var regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (regex.test(loginEmail.value.trim())) {
        loginEmail.classList.add("is-valid");
        loginEmail.classList.remove("is-invalid");
        return true;
    }
    else {
        loginEmail.classList.remove("is-valid");
        loginEmail.classList.add("is-invalid");
        return false;
    }
}
function loginPasswordValidation() {
    if (loginPassword.value.trim() != "") {
        loginPassword.classList.add("is-valid");
        loginPassword.classList.remove("is-invalid");
        return true;
    }
    else {
        loginPassword.classList.remove("is-valid");
        loginPassword.classList.add("is-invalid");
        return false;
    }
}
signupName.addEventListener("input", nameValidation);
signupEmail.addEventListener("input", emailValidation);
signupPassword.addEventListener("input", function () {
    passwordValidation();
    if (confirmPassword.value != "") {
        confirmPasswordValidation();
    }
});
confirmPassword.addEventListener("input", confirmPasswordValidation);
loginEmail.addEventListener("input", function () {
    loginEmailValidation();
    loginMessage.classList.add("d-none");
});
loginPassword.addEventListener("input", function () {
    loginPasswordValidation();
    loginMessage.classList.add("d-none");
});
signupForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var validName = nameValidation();
    var validEmail = emailValidation();
    var validPassword = passwordValidation();
    var validConfirmPassword = confirmPasswordValidation();
    if (validName && validEmail && validPassword && validConfirmPassword) {
        localStorage.setItem("userName", signupName.value.trim());
        localStorage.setItem("userEmail", signupEmail.value.trim().toLowerCase());
        localStorage.setItem("userPassword", signupPassword.value);
        displayLogin();
        loginEmail.value = signupEmail.value.trim().toLowerCase();
        showMessage(loginMessage, "Account created successfully! Please log in.", "success");
        signupForm.reset();
        signupName.classList.remove("is-valid", "is-invalid");
        signupEmail.classList.remove("is-valid", "is-invalid");
        signupPassword.classList.remove("is-valid", "is-invalid");
        confirmPassword.classList.remove("is-valid", "is-invalid");
    }
});
loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var validEmail = loginEmailValidation();
    var validPassword = loginPasswordValidation();
    if (validEmail && validPassword) {
        var savedEmail = localStorage.getItem("userEmail");
        var savedPassword = localStorage.getItem("userPassword");
        var savedName = localStorage.getItem("userName");
        if (
            loginEmail.value.trim().toLowerCase() === savedEmail &&
            loginPassword.value === savedPassword
        ) {
            showMessage(loginMessage, "Welcome back, " + savedName + "!", "success");
        }
        else {
            showMessage(loginMessage, "Incorrect email or password.", "danger");
        }
    }
});