const audio = document.getElementById('bg-music');
const btn = document.getElementById('audioToggle');
const icon = document.getElementById('icon');
let isPlaying = false;  // هنغيرها بعد التشغيل

// تعيين الأيقونة بداية على mute
icon.classList.remove('fa-volume-up');
icon.classList.add('fa-volume-mute');

// محاولة تشغيل الصوت تلقائيًا عند تحميل الصفحة
window.addEventListener('load', () => {
  audio.muted = true; // نبدأ الصوت مكتوم (عشان المتصفح يسمح)
  audio.play().then(() => {
    // بعد ثانية نحاول نفك الكتم
    setTimeout(() => {
      audio.muted = false;
      isPlaying = true;
      icon.classList.remove('fa-volume-mute');
      icon.classList.add('fa-volume-up');
    }, 1000);
  }).catch(() => {
    // لو المتصفح رفض التشغيل التلقائي، يشتغل بعد أول scroll
    const startAudio = () => {
      audio.play().then(() => {
        audio.muted = false;
        isPlaying = true;
        icon.classList.remove('fa-volume-mute');
        icon.classList.add('fa-volume-up');
      });
      window.removeEventListener('scroll', startAudio);
    };
    window.addEventListener('scroll', startAudio);
  });
});

// زر التحكم في الصوت
btn.addEventListener('click', () => {
  if (isPlaying) {
    audio.pause();
    isPlaying = false;
    icon.classList.remove('fa-volume-up');
    icon.classList.add('fa-volume-mute');
  } else {
    audio.play().then(() => {
      audio.muted = false;
      isPlaying = true;
      icon.classList.remove('fa-volume-mute');
      icon.classList.add('fa-volume-up');
    }).catch(() => {
      // مشكلة في التشغيل
    });
  }
});


// تغير لون النافبار عند التمرير
window.addEventListener('scroll', () => {
  const navbar = document.querySelector('nav.navbar');
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

