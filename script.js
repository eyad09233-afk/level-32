// script.js - النسخة الكاملة بعد التعديل

document.addEventListener('DOMContentLoaded', () => {

  const supabaseUrl = "https://wsguwcgjauzbnckrdcfx.supabase.co";
  const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndzZ3V3Y2dqYXV6Ym5ja3JkY2Z4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgyNzk4MzksImV4cCI6MjA3Mzg1NTgzOX0.AqbQdJ4oMCVshmVXDcEZDDqxcPP0uaRhywMsffn6ntI";
  const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);

  // تعريف العناصر
  const nextBtn = document.getElementById('nextBtn');
  const showResultBtn = document.getElementById('showResultBtn');
  const backToPage1Btn = document.getElementById('backToPage1Btn');
  const loginBtn = document.getElementById('loginBtn');
  const userCircle = document.getElementById('userCircle');
  const logoutPopup = document.getElementById('logoutPopup');
  const purchaseConfirmBtn = document.getElementById('purchaseConfirmBtn');
  const loginPage = document.getElementById('loginPage');
  const home = document.getElementById('home');
  const pages = document.getElementById('pages');
  const purchaseModal = document.getElementById('purchaseModal');
  const purchaseCostSpan = document.getElementById('purchaseCost');
  const loginMessage = document.getElementById('loginMessage');
  const usernameInput = document.getElementById('usernameInput');
  const passwordInput = document.getElementById('passwordInput');
  const quizPageContainer = document.getElementById('quizPageContainer');
  const questionTitle = document.getElementById('questionTitle');
  const questionNumbers = document.getElementById('questionNumbers');
  const answerInput = document.getElementById('answerInput');
  const quizResult = document.getElementById('quizResult');
  const resultPage = document.getElementById('resultPage');
  const resultBackBtn = document.getElementById('resultBackBtn');

  let currentQuestions = [];
  let userAnswers = [];
  let currentDigitCount = 4;

  const LS_UNLOCKED_INNER = 'unlockedInnerBoxes';
  const LS_LOGGED_IN = 'userLoggedIn';
  const LS_USERNAME = 'username';

  // --- وظائف Supabase ---
  async function testConnection() {
    const { data, error } = await supabaseClient.from('progress3').select('*').limit(1);
    if (error) console.error('فشل الاتصال:', error.message);
    else console.log('نجح الاتصال:', data);
  }

  async function loginOrRegister(username, password) {
    try {
      const { data: user, error } = await supabaseClient.from('progress3').select('*').eq('username', username).eq('password', password).maybeSingle();
      if (error) { console.error(error.message); return null; }
      if (!user) {
        const { data: newUser, error: insertError } = await supabaseClient.from('progress3').insert([{ username, password, current_step: 1 }]).select().maybeSingle();
        if (insertError) { console.error(insertError.message); return null; }
        return newUser;
      }
      return user;
    } catch (err) { console.error(err); return null; }
  }

  async function updateprogress3(username, password, newStep) {
    const { data, error } = await supabaseClient.from('progress3').update({ current_step: newStep }).eq('username', username).eq('password', password).select();
    if (error) console.error(error.message);
    else console.log('تم تحديث التقدم:', data);
  }

  // --- وظائف التخزين المحلي ---
  function saveUnlockedInnerBoxes(id) {
    let unlocked = JSON.parse(localStorage.getItem(LS_UNLOCKED_INNER) || '[]');
    if (!unlocked.includes(id)) { unlocked.push(id); localStorage.setItem(LS_UNLOCKED_INNER, JSON.stringify(unlocked)); }
  }

  function loadUnlockedInnerBoxes() {
    let unlocked = JSON.parse(localStorage.getItem(LS_UNLOCKED_INNER) || '[]');
    unlocked.forEach(id => { const box = document.getElementById(id); if (box) box.classList.remove('locked'); });
  }

  function saveprogress3ToLocalStorage() {
    const progress3 = { currentIndex, userAnswers, currentDigitCount, currentQuestions: currentQuestions.map(q => ({ digits: q.digits, answer: q.answer })) };
    localStorage.setItem('quizprogress3', JSON.stringify(progress3));
  }

  function loadprogress3FromLocalStorage() {
    const progress3Str = localStorage.getItem('quizprogress3');
    if (!progress3Str) return false;
    try {
      const progress3 = JSON.parse(progress3Str);
      currentQuestions = progress3.currentQuestions;
      userAnswers = progress3.userAnswers;
      currentIndex = progress3.currentIndex;
      currentDigitCount = progress3.currentDigitCount;
      renderQuestion(currentIndex);
      pages.style.display = 'block';
      home.style.display = 'none';
      loginPage.style.display = 'none';
      quizPageContainer.classList.remove('hidden');
      return true;
    } catch { return false; }
  }

  // --- وظائف الواجهة ---
  function unlockInnerBox(id) { const box = document.getElementById(id); if (box && box.classList.contains('locked')) { box.classList.remove('locked'); saveUnlockedInnerBoxes(id); } }
  function lockAllInners() { ['number5_1digit','number6_1digit'].forEach(id => { const box = document.getElementById(id); if (box && !box.classList.contains('locked')) box.classList.add('locked'); }); }
  function showUserCircle(username) { if (!username) { userCircle.style.display = 'none'; return; } userCircle.textContent = username.charAt(0).toUpperCase(); userCircle.style.display = 'flex'; }
  function hideUserCircle() { userCircle.style.display = 'none'; }
  function toggleLogoutPopup() { logoutPopup.style.display = (logoutPopup.style.display === 'block') ? 'none' : 'block'; }
  function logout() {
    localStorage.removeItem(LS_LOGGED_IN);
    localStorage.removeItem(LS_USERNAME);
    localStorage.removeItem(LS_UNLOCKED_INNER);
    localStorage.removeItem('quizprogress3');
    loginPage.style.display = 'flex';
    home.style.display = 'none';
    pages.style.display = 'none';
    userCircle.style.display = 'none';
    logoutPopup.style.display = 'none';
    clearQuiz();
    lockAllInners();
  }
const testQuestions = generateQuestions();
console.log("🧮 عدد الأسئلة المولدة فعلاً:", testQuestions.length);

  // --- وظائف الأسئلة ---

// --- دالة توليد الأسئلة ---
// --- دوال توليد الأسئلة ---
 function generateQuestions() {
  const totalQuestions = 800;

  // --- 1️⃣ الباتشات القديمة ---
  const oldPatterns = [
    { digits: 3, floors: 4 },
    { digits: 3, floors: 5 },
    { digits: 3, floors: 6 },
  ];

  // --- 2️⃣ الباتشات الجديدة للضرب ---
  const newMultiplicationPatterns = [
    { digits1: 2, digits2: 1 }, // رقمين × رقم واحد
    { digits1: 2, digits2: 2 }, // رقمين × رقمين
    { digits1: 3, digits2: 1 }, // 3 أرقام × رقم واحد
  ];

  let questions = [];
  let oldIndex = 0;
  let newIndex = 0;

  // توليد الأسئلة حتى نصل للعدد المطلوب
  while (questions.length < totalQuestions) {
    // باتش قديم
    const oldPattern = oldPatterns[oldIndex % oldPatterns.length];
    const oldBatch = createBatch(oldPattern.digits, oldPattern.floors, 20);
    questions.push(...oldBatch);
    oldIndex++;

    if (questions.length >= totalQuestions) break;

    // باتش جديد
    const newPattern = newMultiplicationPatterns[newIndex % newMultiplicationPatterns.length];
    const newBatch = createMultiplicationBatch(newPattern.digits1, newPattern.digits2, 20);
    questions.push(...newBatch);
    newIndex++;
  }

  console.log("✅ عدد الأسئلة النهائي:", questions.length);
  return questions.slice(0, totalQuestions);
}



function createBatch(digitCount, floors, count) {
  const batch = [];

  for (let i = 0; i < count; i++) {
    let digits = [], minIndex = -1, valid = false;

    while (!valid) {
      digits = Array.from({ length: floors }, () => {
        // الرقم دائماً بعدد الخانات digitCount
        return Math.floor(Math.random() * (Math.pow(10, digitCount) - Math.pow(10, digitCount - 1)))
               + Math.pow(10, digitCount - 1);
      });

      // اختيار أصغر رقم للطرح
      let minDigit = Math.min(...digits.slice(1));
      minIndex = digits.indexOf(minDigit);

      if (digits[minIndex - 1] > minDigit) valid = true;
    }

    digits[minIndex] = -digits[minIndex]; // نجعل الرقم الأخير للطَرْح سالب
    const answer = digits.reduce((a, b) => a + b, 0);
    batch.push({ digits, answer });
  }

  return batch;
}


  // 🔧 دالة جديدة لإنشاء مجموعة أسئلة للضرب
  function createMultiplicationBatch(digits1, digits2, count) {
  const batch = [];

  for (let i = 0; i < count; i++) {
    const num1 = Math.floor(Math.random() * Math.pow(10, digits1 - 1)) + Math.pow(10, digits1 - 1);
    const num2 = Math.floor(Math.random() * Math.pow(10, digits2)) + 1; // الرقم الثاني عشوائي من 1 إلى 10^digits2 - 1
    const answer = num1 * num2;

    batch.push({ digits: [num1, num2], answer });
  }

  return batch;
}


  // --- دالة عرض السؤال ---
  function renderQuestion(index) {
    const q = currentQuestions[index];
    questionTitle.textContent = `السؤال ${index + 1} من ${currentQuestions.length}`;
    questionNumbers.innerHTML = '';

    // تحقق إذا السؤال ضرب
    const isMultiplication = q.digits.length === 2 || (q.digits.length === 2 && q.digits[0] > 99); 

    if (isMultiplication) {
      const text = q.digits.join(' × ');
      const div = document.createElement('div');
      div.textContent = text;
      questionNumbers.appendChild(div);
    } else {
      // أسئلة الجمع/طرح القديمة
      q.digits.forEach((d) => {
        const div = document.createElement('div');
        if (d < 0) {
          const spanNum = document.createElement('span');
          spanNum.textContent = Math.abs(d);
          const spanMinus = document.createElement('span');
          spanMinus.textContent = '-';
          spanMinus.classList.add('minus-sign');
          div.appendChild(spanNum);
          div.appendChild(spanMinus);
        } else {
          div.textContent = d;
        }
        questionNumbers.appendChild(div);
      });
    }

    questionNumbers.style.display = 'flex';
    answerInput.value = userAnswers[index] || '';
    answerInput.focus();

    if (index === currentQuestions.length - 1) {
      showResultBtn.classList.remove('hidden');
      nextBtn.classList.add('hidden');
      backToPage1Btn.classList.add('hidden');
    } else {
      showResultBtn.classList.add('hidden');
      nextBtn.classList.remove('hidden');
      backToPage1Btn.classList.add('hidden');
    }
  }



  function saveAnswer() {
    const val = answerInput.value.trim();
    if(val==='') {userAnswers[currentIndex]=''; return false;}
    const numVal = Number(val);
    if(isNaN(numVal)) return false;
    const digits = currentQuestions[currentIndex].digits;
    const negIndex = digits.findIndex(d=>d<0);
    if(negIndex<=0) return false;
    const minuend = digits[negIndex-1];
    const subtrahend = -digits[negIndex];
    if(subtrahend>=minuend) { alert('رقم الطرح يجب أن يكون أصغر من الرقم الذي فوقه.'); return false; }
    if(numVal !== currentQuestions[currentIndex].answer) { alert('الإجابة غير صحيحة'); return false; }
    userAnswers[currentIndex]=val;
    saveprogress3ToLocalStorage();
    return true;
  }
  

  function clearQuiz() {
    currentQuestions=[]; currentIndex=0; userAnswers=[];
    answerInput.value=''; questionNumbers.innerHTML=''; questionNumbers.style.display='none';
    questionTitle.textContent=''; quizResult.textContent=''; quizResult.classList.add('hidden');
    showResultBtn.classList.add('hidden'); backToPage1Btn.classList.add('hidden'); nextBtn.classList.add('hidden');
    localStorage.removeItem('quizprogress3');
  }



nextBtn.addEventListener('click', async () => {
  // أولًا نحفظ الإجابة الحالية ونتأكد إنها صحيحة
  const correct = saveAnswer();
  if (!correct) return; // لو الإجابة غلط، لا ينتقل للسؤال التالي

  // الانتقال للسؤال التالي فقط لو الإجابة صحيحة
  if (currentIndex < currentQuestions.length - 1) {
    currentIndex++;
    saveProgress();
    renderQuestion(currentIndex);

    // تحديث آخر سؤال في Supabase
    const username = localStorage.getItem('username');
    const password = localStorage.getItem('userPassword');
    if (username && password) {
      try {
        await supabaseClient
          .from('progress3')
          .update({ last_question: currentIndex })
          .eq('username', username)
          .eq('password', password);
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// نفس الشيء عند الضغط على Enter
answerInput.addEventListener('keydown', async (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    const correct = saveAnswer();
    if (!correct) return; // لو الإجابة غلط، لا ينتقل

    if (currentIndex < currentQuestions.length - 1) {
      currentIndex++;
      renderQuestion(currentIndex);

      // تحديث Supabase
      const username = localStorage.getItem('username');
      const password = localStorage.getItem('userPassword');
      if (username && password) {
        await supabaseClient
          .from('progress3')
          .update({ last_question: currentIndex })
          .eq('username', username)
          .eq('password', password);
      }
    } else {
      showResultBtn.click();
    }
  }
});



  resultBackBtn.addEventListener('click',()=>{ resultPage.classList.add('hidden'); home.style.display='flex'; pages.style.display='none'; });

  // --- أحداث لوحة المفاتيح ---
  // --- أزرار المنزل ---
  document.getElementById('number4_1digit').addEventListener('click', ()=>{ openPage(4); });
  document.getElementById('number5_1digit').addEventListener('click', ()=>{ if(document.getElementById('number5_1digit').classList.contains('locked')) return; openPage(5); });
  document.getElementById('number6_1digit').addEventListener('click', ()=>{ if(document.getElementById('number6_1digit').classList.contains('locked')) return; openPage(6); });
async function openPage(num){
  home.style.display='none';
  document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
  quizPageContainer.classList.remove('hidden');
  clearQuiz();
  currentQuestions = generateQuestions(num);
  userAnswers = new Array(800).fill('');

  // استرجاع آخر سؤال محفوظ من Supabase
  const username = localStorage.getItem('username');
  const password = localStorage.getItem('userPassword');
  let lastQuestion = 0;
  if(username && password){
    try {
      const { data, error } = await supabaseClient
        .from('progress3')
        .select('last_question')
        .eq('username', username)
        .eq('password', password)
        .maybeSingle();
      if(data && data.last_question) lastQuestion = data.last_question;
    } catch(err){
      console.error(err);
    }
  }

  // نبدأ من آخر سؤال محفوظ
  currentIndex = lastQuestion; // لأن currentIndex يبدأ من 0، last_question يمثل عدد الأسئلة التي حلها
  renderQuestion(currentIndex);
  pages.style.display='block';
  window.scrollTo({top:0, behavior:'smooth'});
}


  // --- شراء ---
  function openPurchaseModal(targetId,cost){ purchaseModal.classList.remove('hidden'); purchaseCostSpan.textContent=cost; }
  function closePurchaseModal(){ purchaseModal.classList.add('hidden'); }
  purchaseConfirmBtn.addEventListener('click',()=>{ alert('نظام النقاط تم إزالته'); closePurchaseModal(); });

  // --- تسجيل الدخول / تسجيل الخروج ---
 loginBtn.addEventListener('click', async () => {
  const username = usernameInput.value.trim();
  const password = passwordInput.value.trim();

  if (!username || !password) {
    loginMessage.textContent = 'الرجاء إدخال اسم المستخدم وكلمة المرور';
    return;
  }

  const user = await loginOrRegister(username, password);
  if (!user) {
    loginMessage.textContent = 'خطأ في تسجيل الدخول';
    return;
  }

  // ✅ حفظ بيانات الدخول
  localStorage.setItem('userLoggedIn', 'true');
  localStorage.setItem('username', username);
  localStorage.setItem('userPassword', password);

  loginPage.style.display = 'none';
  home.style.display = 'flex';
  showUserCircle(username);

  // ✅ فتح البوكسات اللي فتحها المستخدم قبل كده
  if (user.current_step >= 2) unlockInnerBox('number5_1digit');
  if (user.current_step >= 3) unlockInnerBox('number6_1digit');

  // ✅ جلب آخر سؤال من Supabase وفتحه تلقائيًا
  let lastQuestion = 0;
  try {
    const { data } = await supabaseClient
      .from('progress3')
      .select('last_question')
      .eq('username', username)
      .eq('password', password)
      .maybeSingle();

    if (data && data.last_question) lastQuestion = data.last_question;
  } catch (err) {
    console.error('خطأ في جلب آخر سؤال:', err);
  }

  // ✅ فتح مستوى الأسئلة اللي كان فيه المستخدم
  // (هنا بنفترض أنه كان في مستوى 4 أرقام مثلاً، عدّل حسب اسم الجدول عندك)
  if (lastQuestion > 0) {
    home.style.display = 'none';
    quizPageContainer.classList.remove('hidden');
    clearQuiz();
    currentQuestions = generateQuestions(4); // ← لو عندك مستوى 5 أو 6، تقدر تغيرها
    userAnswers = new Array(800).fill('');
    currentIndex = lastQuestion;
    renderQuestion(currentIndex);
    pages.style.display = 'block';
    console.log(`📦 تم استرجاع السؤال ${currentIndex + 1} بنجاح من Supabase`);
  }
});

async function updateQuestionprogress3(username, password, questionNumber) {
  try {
    const { data, error } = await supabaseClient
      .from('progress3')
      .update({ last_question: questionNumber })
      .eq('username', username)
      .eq('password', password)
      .select();
    if(error) console.error('خطأ في تحديث سؤال المستخدم:', error.message);
    else console.log('تم تحديث سؤال المستخدم:', data);
  } catch(err) {
    console.error(err);
  }
function saveAnswer() {
  const val = answerInput.value.trim();
  if(val==='') {userAnswers[currentIndex]=''; return false;}
  const numVal = Number(val);
  if(isNaN(numVal)) return false;
  const digits = currentQuestions[currentIndex].digits;
  const negIndex = digits.findIndex(d=>d<0);
  if(negIndex<=0) return false;
  const minuend = digits[negIndex-1];
  const subtrahend = -digits[negIndex];
  if(subtrahend>=minuend) { alert('رقم الطرح يجب أن يكون أصغر من الرقم الذي فوقه.'); return false; }
  if(numVal !== currentQuestions[currentIndex].answer) { alert('الإجابة غير صحيحة'); return false; }
  
  userAnswers[currentIndex]=val;
  saveprogress3ToLocalStorage();

  // --- تحديث رقم السؤال في Supabase ---
  const username = localStorage.getItem('username');
  const password = localStorage.getItem('userPassword');
  if(username && password){
    updateQuestionprogress3(username, password, currentIndex + 1); // +1 لأن السؤال يبدأ من 1
  }

  return true;
}


}
const username = localStorage.getItem('username');
const password = localStorage.getItem('userPassword');
if(username && password) {
  updateQuestionprogress3(username, password, currentIndex + 1); // رقم السؤال الحالي
}

  userCircle.addEventListener('click', toggleLogoutPopup);
  logoutPopup.addEventListener('click', logout);
  document.addEventListener('click',(e)=>{ if(!userCircle.contains(e.target)&&!logoutPopup.contains(e.target)) logoutPopup.style.display='none'; });

  // --- تحميل الحالة عند بداية الصفحة ---
 window.addEventListener('load', async () => {
  loadUnlockedInnerBoxes();

  const loggedIn = localStorage.getItem(LS_LOGGED_IN);
  const username = localStorage.getItem(LS_USERNAME);
  const password = localStorage.getItem('userPassword');

  if (loggedIn === 'true' && username && password) {
    loginPage.style.display = 'none';
    home.style.display = 'flex';
    pages.style.display = 'none';
    showUserCircle(username);

    let lastQuestion = 0;
    try {
      const { data } = await supabaseClient
        .from('progress3')
        .select('last_question')
        .eq('username', username)
        .eq('password', password)
        .maybeSingle();

      if (data && data.last_question) lastQuestion = data.last_question;
    } catch (err) {
      console.error(err);
    }

  } else {
    loginPage.style.display = 'flex';
    home.style.display = 'none';
    pages.style.display = 'none';
    hideUserCircle();
    lockAllInners();
  }
});


});
let currentIndex = 0;

// ✅ لما الصفحة تفتح، استرجع آخر سؤال من LocalStorage
document.addEventListener('DOMContentLoaded', () => {
  const savedIndex = localStorage.getItem('currentQuestionIndex');
  if (savedIndex !== null) {
    currentIndex = parseInt(savedIndex, 10);
    console.log("📦 تم استرجاع آخر سؤال:", currentIndex);
  } else {
    currentIndex = 0;
  }

  showQuestion(currentIndex); // استبدلها بدالتك اللي بتعرض السؤال
});

// ✅ كل ما المستخدم يغيّر السؤال أو يجاوب، خزّن التقدم
function saveProgress() {
  localStorage.setItem('currentQuestionIndex', currentIndex);
  console.log("💾 تم حفظ التقدم:", currentIndex);
}

// ✅ مثال: لما يجاوب أو يضغط “التالي”
function nextQuestion() {
  currentIndex++;
  saveProgress(); // نحفظ السؤال الجديد
  showQuestion(currentIndex); // نعرض السؤال الجديد
}
// ✅ تسجيل خروج تلقائي عند الخروج من الموقع أو تحديث الصفحة
window.addEventListener('beforeunload', () => {
  localStorage.removeItem('userLoggedIn');
  localStorage.removeItem('username');
  localStorage.removeItem('userPassword');
});


