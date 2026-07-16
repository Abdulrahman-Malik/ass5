var contactName = document.getElementById("nameInput");
var contactPhone = document.getElementById("phoneInput");
var contactEmail = document.getElementById("emailInput");
var contactAddress = document.getElementById("addressInput");
var contactGroup = document.getElementById("groupInput");
var contactNotes = document.getElementById("notesInput");
var contactFavorite = document.getElementById("favoriteInput");
var contactEmergency = document.getElementById("emergencyInput");
var contactPhoto = document.getElementById("photoInput");
var photoPreview = document.getElementById("photoPreview");
var contactId = document.getElementById("contactId");
var contactsList = document.getElementById("contactsList");
var favoritesList = document.getElementById("favoritesList");
var emergencyList = document.getElementById("emergencyList");
var searchInput = document.getElementById("searchInput");
var contactForm = document.getElementById("contactForm");
var contactModal = document.getElementById("contactModal");
var modalTitle = document.getElementById("contactModalTitle");
var saveBtn = document.getElementById("saveBtn");
var emptyState = document.getElementById("emptyState");
var modal = bootstrap.Modal.getOrCreateInstance(contactModal);
var storageKey = "contacthub_contacts";
var currentIndex = null;
var allContacts = [];
if (localStorage.getItem(storageKey) !== null) {
  allContacts = JSON.parse(localStorage.getItem(storageKey));
} else {
  allContacts = [{
    id: crypto.randomUUID(),
    name: "عبدالرحمن احمد علي",
    phone: "01095448473",
    email: "neweypt2015@gmail.com",
    address: "Assuit",
    group: "Family",
    notes: "",
    image: "",
    favorite: false,
    emergency: false,
  }];
  saveToLocalStorage();
}
displayContacts();
function saveToLocalStorage() {
  localStorage.setItem(storageKey, JSON.stringify(allContacts));
}
function validateName() {
  var regex = /^[a-zA-Z\u0600-\u06FF\s]{2,50}$/;
  var isValid = regex.test(contactName.value.trim());
  contactName.setCustomValidity(isValid ? "" : "Invalid name");
  return isValid;
}
function validatePhone() {
  var regex = /^01[0125][0-9]{8}$/;
  var isValid = regex.test(contactPhone.value.trim());
  contactPhone.setCustomValidity(isValid ? "" : "Invalid phone");
  return isValid;
}
function validateEmail() {
  var regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var email = contactEmail.value.trim();
  var isValid = email === "" || regex.test(email);
  contactEmail.setCustomValidity(isValid ? "" : "Invalid email");
  return isValid;
}
function validateForm() {
  validateName();
  validatePhone();
  validateEmail();
  return contactForm.checkValidity();
}
function getContactData() {
  return {
    id: contactId.value || crypto.randomUUID(),
    name: contactName.value.trim(),
    phone: contactPhone.value.trim(),
    email: contactEmail.value.trim(),
    address: contactAddress.value.trim(),
    group: contactGroup.value || "Other",
    notes: contactNotes.value.trim(),
    image: photoPreview.getAttribute("data-image") || "",
    favorite: contactFavorite.checked,
    emergency: contactEmergency.checked,
  };
}
function addContact() {
  contactForm.classList.add("was-validated");
  if (!validateForm()) return;
  allContacts.unshift(getContactData());
  saveToLocalStorage();
  displayContacts();
  closeModal();
  showSuccessMessage("Contact saved successfully");
}
function updateContact() {
  contactForm.classList.add("was-validated");
  if (currentIndex === null || !validateForm()) return;
  allContacts.splice(currentIndex, 1, getContactData());
  saveToLocalStorage();
  displayContacts();
  closeModal();
  showSuccessMessage("Contact updated successfully");
}
function clearForm() {
  contactForm.reset();
  contactForm.classList.remove("was-validated");
  contactId.value = "";
  contactPhoto.value = "";
  photoPreview.removeAttribute("data-image");
  photoPreview.innerHTML = '<i class="bi bi-person-fill"></i>';
  currentIndex = null;
  modalTitle.innerHTML = "Add New Contact";
  saveBtn.innerHTML = '<i class="bi bi-check-lg"></i> Save Contact';
}
function closeModal() {
  modal.hide();
  clearForm();
}
function getContactsAfterSearch() {
  var term = searchInput.value.toLowerCase().trim();
  var result = [];
  for (var i = 0; i < allContacts.length; i++) {
    var contact = allContacts[i];
    var text = `${contact.name} ${contact.phone} ${contact.email} ${contact.address} ${contact.group}`.toLowerCase();
    if (text.includes(term)) result.push(contact);
  }
  return result;
}
function displayContacts() {
  var cartoona = "";
  var contactsToShow = getContactsAfterSearch();
  for (var i = 0; i < contactsToShow.length; i++) {
    cartoona += createContactCard(contactsToShow[i]);
  }
  contactsList.innerHTML = cartoona;
  emptyState.classList.toggle("d-none", contactsToShow.length !== 0);
  displayStats();
  displaySmallLists();
}
function createContactCard(contact) {
  var realIndex = allContacts.findIndex((item) => item.id === contact.id);
  return `<article class="col-md-6">
    <div class="card shadow-sm border-0 rounded-4 overflow-hidden">
      <div class="card-body d-flex gap-3">
        <div class="initial-box">${getContactImage(contact)}</div>
        <div class="flex-grow-1">
          <h3 class="h6 fw-bold mb-3 text-end">${contact.name}</h3>
          ${createContactLine("phone", "bi-telephone-fill", contact.phone)}
          ${createContactLine("email", "bi-envelope-fill", contact.email || "No email")}
          ${createContactLine("address", "bi-geo-alt-fill", contact.address || "No address")}
          <span class="badge text-primary bg-primary-subtle">${contact.group}</span>
        </div>
      </div>
      <div class="card-footer bg-light d-flex justify-content-between align-items-center">
        <div class="d-flex gap-2">
          <button class="btn btn-primary btn-sm" type="button"><i class="bi bi-telephone-fill"></i></button>
          <button onclick="openGmail(${realIndex})" class="btn btn-primary btn-sm" type="button"><i class="bi bi-envelope-fill"></i></button>
        </div>
        <div class="d-flex gap-3">
          <button onclick="toggleFavorite(${realIndex})" class="icon-btn ${contact.favorite ? "text-warning" : ""}" type="button"><i class="bi bi-star"></i></button>
          <button onclick="toggleEmergency(${realIndex})" class="icon-btn ${contact.emergency ? "text-danger" : ""}" type="button"><i class="bi bi-heart"></i></button>
          <button onclick="preUpdate(${realIndex})" class="icon-btn" type="button"><i class="bi bi-pencil-fill"></i></button>
          <button onclick="deleteContact(${realIndex})" class="icon-btn text-secondary" type="button"><i class="bi bi-trash-fill"></i></button>
        </div>
      </div>
    </div>
  </article>`;
}
function createContactLine(type, icon, text) {
  return `<p class="text-muted mb-2"><span class="line-icon ${type}"><i class="bi ${icon}"></i></span>${text}</p>`;
}
function getContactImage(contact) {
  if (contact.image) return `<img class="contact-photo" src="${contact.image}" alt="${contact.name}">`;
  return contact.name.charAt(0);
}
function deleteContact(index) {
  Swal.fire({
    title: "Delete contact?",
    text: `Are you sure you want to delete ${allContacts[index].name}?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#6d28d9",
    cancelButtonColor: "#6c757d",
    confirmButtonText: "Yes, delete",
  }).then(function (result) {
    if (result.isConfirmed) {
      allContacts.splice(index, 1);
      saveToLocalStorage();
      displayContacts();
      Swal.fire("Deleted", "Contact deleted successfully", "success");
    }
  });
}
function openGmail(index) {
  var email = allContacts[index].email;
  if (!email) {
    Swal.fire("No email", "This contact does not have an email address", "info");
    return;
  }
  window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${email}`, "_blank");
}
function preUpdate(index) {
  currentIndex = index;
  var contact = allContacts[index];
  contactId.value = contact.id;
  contactName.value = contact.name;
  contactPhone.value = contact.phone;
  contactEmail.value = contact.email;
  contactAddress.value = contact.address;
  contactGroup.value = contact.group;
  contactNotes.value = contact.notes;
  photoPreview.setAttribute("data-image", contact.image || "");
  photoPreview.innerHTML = contact.image ? `<img src="${contact.image}" alt="${contact.name}">` : '<i class="bi bi-person-fill"></i>';
  contactFavorite.checked = contact.favorite;
  contactEmergency.checked = contact.emergency;
  modalTitle.innerHTML = "Edit Contact";
  saveBtn.innerHTML = '<i class="bi bi-check-lg"></i> Update Contact';
  modal.show();
}
function toggleFavorite(index) {
  allContacts[index].favorite = !allContacts[index].favorite;
  saveToLocalStorage();
  displayContacts();
}
function toggleEmergency(index) {
  allContacts[index].emergency = !allContacts[index].emergency;
  saveToLocalStorage();
  displayContacts();
}
function displayStats() {
  document.getElementById("totalCount").innerHTML = allContacts.length;
  document.getElementById("favoriteCount").innerHTML = allContacts.filter((contact) => contact.favorite).length;
  document.getElementById("emergencyCount").innerHTML = allContacts.filter((contact) => contact.emergency).length;
  document.getElementById("contactsSubtitle").innerHTML = `Manage and organize your ${allContacts.length} contacts`;
}
function createSmallList(type, emptyText) {
  var cartoona = "";
  for (var i = 0; i < allContacts.length; i++) {
    if (allContacts[i][type]) {
      cartoona += `<article class="d-flex align-items-center gap-2 text-start mb-2"><span class="mini-initial">${getContactImage(allContacts[i])}</span><div><strong class="d-block">${allContacts[i].name}</strong><span class="small">${allContacts[i].phone}</span></div></article>`;
    }
  }
  return cartoona || `<p class="side-empty">${emptyText}</p>`;
}
function displaySmallLists() {
  favoritesList.innerHTML = createSmallList("favorite", "No favorites yet");
  emergencyList.innerHTML = createSmallList("emergency", "No emergency contacts");
}
function showSuccessMessage(message) {
  Swal.fire({
    title: "Done",
    text: message,
    icon: "success",
    confirmButtonColor: "#6d28d9",
    timer: 1400,
  });
}
contactForm.addEventListener("submit", function (event) {
  event.preventDefault();
  if (currentIndex === null) addContact();
  else updateContact();
});
searchInput.addEventListener("input", displayContacts);
contactModal.addEventListener("hidden.bs.modal", clearForm);
document.getElementById("changePhotoBtn").addEventListener("click", function () {
  contactPhoto.click();
});
contactPhoto.addEventListener("change", function () {
  var file = contactPhoto.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function () {
    photoPreview.setAttribute("data-image", reader.result);
    photoPreview.innerHTML = `<img src="${reader.result}" alt="Contact photo">`;
  };
  reader.readAsDataURL(file);
});
