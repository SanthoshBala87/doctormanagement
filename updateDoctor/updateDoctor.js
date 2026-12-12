import * as doctorValidation from "../utilities/doctorValidation.js";

const receivedDoctorId = document.querySelector("#received-doctor-id");
const receivedDoctorName = document.querySelector("#received-doctor-name");
const receivedDoctorEmail = document.querySelector("#received-doctor-email");
const receivedDoctorAge = document.querySelector("#received-doctor-age");
const receivedDoctorPhoneNumber = document.querySelector(
  "#received-doctor-phone-number",
);

const resetButton = document.querySelector("#reset-button");
const submitButton = document.querySelector("#submit-button");

const addDataSection = document.querySelector(".add-data");

const doctorId = document.querySelector("#doctor-id");
const doctorIdError = document.querySelector(".doctor-id-error");

const getDetails = document.querySelector("#get-doctor-details");

const loadingContainer=document.querySelector(".loading-container");
const updateLoadingContainer=document.querySelector(".update-loading-container");

const doctorDetailsContainer=document.querySelector(".doctor-details-container");

getDetails.addEventListener("click", getId);
function getId() {
  getDetails.disabled = true;
  const errors = {};
  if (validateId(errors)) {
    setIdError(errors);
    getDetails.disabled = false;
    return;
  }
  setIdError(errors);
  getDoctorData();
  getDetails.disabled = false;
}

function validateId(errors) {
  const id = doctorId.value.trim();
  if (id === "" || !/^DID[0-9]{1,}$/.test(id)) {
    errors.doctorId = "Please enter a valid id !";
    return true;
  }
  return false;
}
function setIdError(errors) {
  if (errors.doctorId) {
    doctorIdError.textContent = errors.doctorId;
    doctorValidation.displayBlock(doctorIdError);
  } else {
    doctorIdError.textContent = "";
    doctorValidation.displayNone(doctorIdError);
  }
}

async function getDoctorData(){
  doctorValidation.displayNone(getDetails);
  doctorValidation.displayFlex(loadingContainer);
    const id = doctorId.value.trim().split("DID")[1];
    const response = await fetch(
      `https://doctor-management-api-7u18.onrender.com/api/doctor/${id}`,
    );
    if(!response.ok){
        const error=await response.json();
        doctorValidation.displayBlock(doctorIdError);
        doctorValidation.displayFlexNone(loadingContainer);
        doctorValidation.displayBlock(getDetails);
        doctorIdError.textContent=error.exceptions.exception;
        return;
    }
    doctorValidation.displayNone(doctorIdError);
    doctorIdError.textContent ="";
    const data=await response.json();
    setDoctorData(data);
    doctorValidation.displayFlexNone(loadingContainer);
    doctorValidation.displayBlock(getDetails);
    doctorValidation.displayBlock(doctorDetailsContainer);
}

function setDoctorData(data) {
  doctorValidation.doctorName.value = data.doctorName;
  doctorValidation.doctorEmail.value = data.doctorEmail;
  doctorValidation.doctorAge.value = data.doctorAge;
  doctorValidation.doctorPhoneNumber.value = data.doctorPhoneNumber;
  doctorValidation.doctorName.focus();
}

resetButton.addEventListener("click", resetDetails);
function resetDetails() {
  doctorValidation.doctorName.value = "";
  doctorValidation.doctorEmail.value = "";
  doctorValidation.doctorAge.value = "";
  doctorValidation.doctorPhoneNumber.value = "";
  doctorValidation.doctorName.focus();
}

submitButton.addEventListener("click", submitDetails);
function submitDetails() {
  submitButton.disabled = true;
  if (!doctorValidation.validateDetails()) {
    submitButton.disabled = false;
    return;
  }
  editDoctorDetails();
  submitButton.disabled = false;
}

async function editDoctorDetails() {
  doctorValidation.displayNone(doctorValidation.errorDataSection);
  doctorValidation.displayNone(addDataSection);
  doctorValidation.displayNone(resetButton);
  doctorValidation.displayNone(submitButton);
  doctorValidation.displayFlex(updateLoadingContainer);
  try {
    const id = doctorId.value.trim().split("DID")[1];
    const response = await fetch(
      `https://doctor-management-api-7u18.onrender.com/api/doctor/${id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(doctorData()),
      },
    );
    if (!response.ok) {
      const error = await response.json();
      doctorValidation.assignErrors(error);
      showData(doctorValidation.errorDataSection);
      doctorValidation.displayFlexNone(updateLoadingContainer);
      doctorValidation.displayBlock(resetButton);
      doctorValidation.displayBlock(submitButton);
      return;
    }
    const data = await response.json();
    postData(data);
    showData(addDataSection);
    doctorValidation.displayFlexNone(updateLoadingContainer);
    doctorValidation.displayBlock(resetButton);
    doctorValidation.displayBlock(submitButton);
    doctorValidation.displayNone(doctorDetailsContainer);
  } catch (exception) {
    doctorValidation.displayFlexNone(updateLoadingContainer);
    doctorValidation.displayBlock(resetButton);
    doctorValidation.displayBlock(submitButton);
  }
}

function doctorData() {
  const doctorDetails = {
    doctorName: doctorValidation.doctorName.value.trim(),
    doctorEmail: doctorValidation.doctorEmail.value.trim(),
    doctorAge: doctorValidation.doctorAge.value.trim(),
    doctorPhoneNumber: doctorValidation.doctorPhoneNumber.value.trim(),
  };
  return doctorDetails;
}

function postData(data) {
  doctorValidation.displayBlock(addDataSection);
  receivedDoctorId.textContent = data.doctorId;
  receivedDoctorName.textContent = data.doctorName;
  receivedDoctorEmail.textContent = data.doctorEmail;
  receivedDoctorAge.textContent = data.doctorAge;
  receivedDoctorPhoneNumber.textContent = data.doctorPhoneNumber;
}
let id;
function showData(variable) {
  clearTimeout(id);
  id = setTimeout(() => {
    doctorValidation.displayNone(variable);
    const errorMessages = document.querySelectorAll(".errors");
    for (let li of errorMessages) {
      li.remove();
    }
  }, 5000);
}
