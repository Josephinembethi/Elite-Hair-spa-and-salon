
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://wubhvuggvxzhiugighsd.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind1Ymh2dWdndnh6aGl1Z2lnaHNkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkxNDM3NjQsImV4cCI6MjA5NDcxOTc2NH0.H55iSMTpZhSdIOgT56yL-4YSP-CklHWVWVj3Ig2un_U";


const db = createClient(SUPABASE_URL, SUPABASE_KEY);

const form = document.getElementById("bookingForm");
const successMsg = document.getElementById("booking-success");

if (form) {
  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const submitBtn = form.querySelector(".submit-btn");
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Submitting...";
    submitBtn.disabled = true;

    const nameVal    = document.getElementById("name").value.trim();
    const phoneVal   = document.getElementById("phone").value.trim();
    const emailVal   = document.getElementById("email").value.trim();
    const serviceVal = document.getElementById("service").value;
    const dateVal    = document.getElementById("date").value;
    const messageVal = document.getElementById("message").value.trim();

    if (!nameVal || !phoneVal || !emailVal || !serviceVal || !dateVal) {
      alert("Please fill in all required fields.");
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
      return;
    }

    const booking = {
      name:    nameVal,
      phone:   phoneVal,
      email:   emailVal,
      service: serviceVal,
      message: messageVal || null,
      status:  "pending"
    };

    console.log("Sending booking:", booking);

    try {
      const { data, error } = await db
        .from("bookings_salon")
        .insert([booking])
        .select();

      if (error) {
        console.error("Supabase error:", error.message);
        alert("Error: " + error.message);
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      } else {
        console.log("Success:", data);
        successMsg.style.display = "block";
        successMsg.scrollIntoView({ behavior: "smooth" })
        form.requestFullscreen();
        setTimeout(()=>{
            successMsg.style.display="none"
        },5000)
      }

    } catch (err) {
      console.error("Unexpected error:", err);
      alert("Unexpected error: " + err.message);
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  });
}