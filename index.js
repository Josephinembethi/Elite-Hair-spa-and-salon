    const toggle=document.querySelector(".menu-toggle");
const navLinks=document.querySelector(".nav-links");


toggle.addEventListener("click",()=>{
    navLinks.classList.toggle('active');
    toggle.classList.toggle('open');
})
 


new Swiper('.slide-wrapper', {
  
  spaceBetween:30,
  loop: true,

  
  pagination: {
    el: '.swiper-pagination',
    clickable:true,
    dynamicBullets:true,
  },


  navigation: {
    nextEl: '.swiper-button-next',
    prevEl: '.swiper-button-prev',
  },
 breakpoints:{
    0:{
        slidesPerView:1
    },
     768:{
        slidesPerView:2
    },
     1024:{
        slidesPerView:3
    },
  }
 
});

const myForm = document.getElementById("myform");

const myBtn=document.getElementById("mybtn")
const message=document.getElementById("message")


myBtn.addEventListener("click",event=>{
 message.textContent="Form Details submitted successfully,we will get back to you shortly"
message.target.style.color="Green"
});
myBtn.addEventListener("mouseup",event=>{
  myBtn.textContent="Send Message"
})
window
.onscroll=()=>{
  if(window.innerHeight+window.scrollY >= document.body.offsetHeight)
{
  document.querySelector('body').style.background='green' 
}else{
  document.querySelector('body').style.background='white';
}
}
